import { NextRequest, NextResponse } from 'next/server';
import {
  housingStockSnapshot,
  resolveCanonicalCityName,
} from '@/lib/housingStockSnapshot';
import {
  householdsSnapshot,
  resolveHouseholdsCity,
  projectHouseholds,
  projectHouseholdsToDate,
} from '@/lib/householdsSnapshot';

const CBS_BASE_URL = 'https://apis.cbs.gov.il/series/data/list';

const SERIES_IDS = {
  starts: 674180,          // broken — kept for future recovery
  completions: 674280,     // גמר בנייה — סך הכל
  activeStock: 674320,     // בבנייה פעילה — סך הכל (used to derive starts)
  populationTotal: 3763,   // אוכלוסייה קבועה, בסוף התקופה, סך הכל (monthly, in thousands)
};

const REVALIDATE_SECONDS = 60 * 60;

type Obs = {
  TimePeriod: string;
  Value: string | number;
};

type SeriesResponse = {
  update: string | null;
  obs: Obs[];
  error: string | null;
};

async function fetchCbsSeries(id: number): Promise<SeriesResponse> {
  const url = `${CBS_BASE_URL}?id=${id}&format=json&download=false`;

  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'housing-dashboard/1.0',
      },
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        update: null,
        obs: [],
        error: `CBS request failed for series ${id}: ${res.status} ${text.slice(0, 200)}`,
      };
    }

    const json = await res.json();
    const series = json?.DataSet?.Series?.[0];

    return {
      update: series?.update ?? null,
      obs: Array.isArray(series?.obs) ? (series.obs as Obs[]) : [],
      error: null,
    };
  } catch (error) {
    return {
      update: null,
      obs: [],
      error: error instanceof Error ? error.message : 'Unknown fetch error',
    };
  }
}

function parseObsPeriod(period: string): { year: number; month: number | null } | null {
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(period);
  if (!match) return null;

  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : null;

  if (!Number.isFinite(year)) return null;
  if (month !== null && (!Number.isFinite(month) || month < 1 || month > 12)) return null;

  return { year, month };
}

function aggregateByYear(obs: Obs[]) {
  const map = new Map<number, number>();

  for (const item of obs) {
    const parsed = parseObsPeriod(String(item.TimePeriod));
    const value = Number(item.Value);

    if (!parsed || !Number.isFinite(value)) continue;

    map.set(parsed.year, (map.get(parsed.year) || 0) + value);
  }

  return map;
}

function getLatestObservedPeriod(obs: Obs[]) {
  let latest: { year: number; month: number } | null = null;

  for (const item of obs) {
    const parsed = parseObsPeriod(String(item.TimePeriod));
    if (!parsed || parsed.month === null) continue;

    if (
      !latest ||
      parsed.year > latest.year ||
      (parsed.year === latest.year && parsed.month > latest.month)
    ) {
      latest = { year: parsed.year, month: parsed.month };
    }
  }

  return latest;
}

function avg(values: number[]) {
  if (!values.length) return 1;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function round(n: number) {
  return Math.round(n);
}

function getLatestObsValue(obs: Obs[]) {
  const rows = obs
    .map((item) => {
      const parsed = parseObsPeriod(String(item.TimePeriod));
      const value = Number(item.Value);

      if (!parsed || !Number.isFinite(value)) return null;

      return {
        year: parsed.year,
        month: parsed.month ?? 12,
        value,
      };
    })
    .filter((x): x is { year: number; month: number; value: number } => x !== null)
    .sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    });

  return rows[0] ?? null;
}

function normalizePopulationValue(value: number) {
  // בהרבה סדרות של הלמ״ס אוכלוסייה מגיעה באלפים
  return value < 100_000 ? Math.round(value * 1000) : Math.round(value);
}

function getYearProgress(now: Date) {
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const endOfYear = new Date(now.getFullYear() + 1, 0, 1);

  return Math.max(
    0,
    Math.min(
      1,
      (now.getTime() - startOfYear.getTime()) /
        (endOfYear.getTime() - startOfYear.getTime())
    )
  );
}

function getRecentAverage(map: Map<number, number>, count = 3) {
  const years = [...map.keys()].sort((a, b) => b - a).slice(0, count);
  if (!years.length) return 0;
  return round(years.reduce((sum, year) => sum + (map.get(year) || 0), 0) / years.length);
}

function getNationalStockAtYearEnd(
  targetYear: number,
  completionsByYear: Map<number, number>
) {
  const baseYear = housingStockSnapshot.national.year;
  let dwellings = housingStockSnapshot.national.dwellings;

  if (targetYear > baseYear) {
    for (let year = baseYear + 1; year <= targetYear; year++) {
      dwellings += completionsByYear.get(year) || 0;
    }
  } else if (targetYear < baseYear) {
    for (let year = baseYear; year > targetYear; year--) {
      dwellings -= completionsByYear.get(year) || 0;
    }
  }

  return dwellings;
}

function getCurrentNationalDwellingsEstimate(
  now: Date,
  completionsByYear: Map<number, number>
) {
  const asOfYear = now.getFullYear();
  const availableYears = [...completionsByYear.keys()].sort((a, b) => a - b);
  const latestAvailableYear = availableYears.length
    ? availableYears[availableYears.length - 1]
    : housingStockSnapshot.national.year;

  const recentCompletionsAvg = getRecentAverage(completionsByYear, 3);

  // יש נתון חלקי/מלא לשנה הנוכחית
  if (asOfYear <= latestAvailableYear) {
    const stockAtLastFullYear = getNationalStockAtYearEnd(asOfYear - 1, completionsByYear);
    const currentYearCompletions = completionsByYear.get(asOfYear) || 0;
    return stockAtLastFullYear + currentYearCompletions;
  }

  // אין עדיין נתון לשנה הנוכחית → משלימים פרו־רטה לפי התקדמות השנה
  let dwellings = getNationalStockAtYearEnd(latestAvailableYear, completionsByYear);

  for (let year = latestAvailableYear + 1; year < asOfYear; year++) {
    dwellings += recentCompletionsAvg;
  }

  dwellings += round(recentCompletionsAvg * getYearProgress(now));

  return dwellings;
}

export async function GET(req: NextRequest) {
  const now = new Date();
  const asOfYear = now.getFullYear();
  const asOfDate = now.toISOString();

  const { searchParams } = new URL(req.url);
  const requestedCity = searchParams.get('city');
  const canonicalCity = resolveCanonicalCityName(requestedCity);
  const canonicalHouseholdsCity = resolveHouseholdsCity(requestedCity);

  const [startsRaw, completionsRaw, activeRaw, populationRaw] = await Promise.all([
    fetchCbsSeries(SERIES_IDS.starts),
    fetchCbsSeries(SERIES_IDS.completions),
    fetchCbsSeries(SERIES_IDS.activeStock),
    fetchCbsSeries(SERIES_IDS.populationTotal),
  ]);

  const directStartsByYear = aggregateByYear(startsRaw.obs);
  const completionsByYear = aggregateByYear(completionsRaw.obs);
  const activeByYear = aggregateByYear(activeRaw.obs);

  const latestObservedCompletionsPeriod = getLatestObservedPeriod(completionsRaw.obs);

  const latestPopulationObs = getLatestObsValue(populationRaw.obs);
  const latestNationalPopulation = latestPopulationObs
    ? normalizePopulationValue(latestPopulationObs.value)
    : null;

  // Derive starts: starts_N = completions_N + (active_N − active_{N-1})
  const derivedStartsByYear = new Map<number, number>();
  for (const [year, completions] of completionsByYear) {
    const active = activeByYear.get(year);
    const activePrev = activeByYear.get(year - 1);
    if (active !== undefined && activePrev !== undefined) {
      const derived = completions + (active - activePrev);
      if (derived > 0) derivedStartsByYear.set(year, derived);
    }
  }

  // Prefer direct CBS starts; fall back to derived
  const startsByYear = directStartsByYear.size > 0 ? directStartsByYear : derivedStartsByYear;
  const startsSource: 'direct' | 'derived' | 'none' =
    directStartsByYear.size > 0 ? 'direct' : derivedStartsByYear.size > 0 ? 'derived' : 'none';

  const years = Array.from(
    new Set([...startsByYear.keys(), ...completionsByYear.keys()])
  ).sort((a, b) => a - b);

  const weightedBuildMonths = 37.8;
  const lagYears = Math.round(weightedBuildMonths / 12);

  const realizationRates = years
    .map((year) => {
      const sourceYear = year - lagYears;
      const starts = startsByYear.get(sourceYear);
      const completions = completionsByYear.get(year);

      if (!starts || !completions || starts <= 0) return null;

      const ratio = completions / starts;
      if (!Number.isFinite(ratio) || ratio <= 0 || ratio > 1.5) return null;

      return ratio;
    })
    .filter((x): x is number => x !== null);

  const realizationRate = avg(realizationRates);

  // ── Households context ──────────────────────────────────────────────────────
  const cityHouseholdsData =
    canonicalHouseholdsCity && householdsSnapshot.byCity[canonicalHouseholdsCity]
      ? householdsSnapshot.byCity[canonicalHouseholdsCity]
      : null;

  const householdsBase = cityHouseholdsData ?? householdsSnapshot.national;
  const currentHouseholdsEstimate = projectHouseholdsToDate(householdsBase, now);

  // ── Stock context ───────────────────────────────────────────────────────────
  const cityStock =
    canonicalCity && housingStockSnapshot.byCity[canonicalCity]
      ? housingStockSnapshot.byCity[canonicalCity]
      : null;

  const currentNationalDwellingsEstimate = getCurrentNationalDwellingsEstimate(
    now,
    completionsByYear
  );

  let currentDwellingsEstimate = currentNationalDwellingsEstimate;
  let stockEstimateMethod = 'national-snapshot-plus-completions';
  let estimationQuality: 'high' | 'medium' | 'low' = 'high';

  if (cityStock) {
    const nationalStockAtCityBaseYear = getNationalStockAtYearEnd(
      cityStock.year,
      completionsByYear
    );

    if (nationalStockAtCityBaseYear > 0) {
      currentDwellingsEstimate = round(
        cityStock.dwellings *
          (currentNationalDwellingsEstimate / nationalStockAtCityBaseYear)
      );
      stockEstimateMethod = 'city-snapshot-scaled-by-national-stock-growth';
      estimationQuality = 'medium';
    } else {
      currentDwellingsEstimate = cityStock.dwellings;
      stockEstimateMethod = 'city-official-snapshot-fallback';
      estimationQuality = 'low';
    }
  }

  // Prefer city-specific vacancy rate if available; otherwise fall back to national census rate
  const vacancyRate =
    cityStock?.vacancyRate ?? housingStockSnapshot.censusVacancyRate;

  const vacantDwellings = round(currentDwellingsEstimate * vacancyRate);
  const occupiedDwellings = currentDwellingsEstimate - vacantDwellings;

  const snapshotSurplusDeficit = occupiedDwellings - currentHouseholdsEstimate;
  const snapshotDwellingsPerHousehold =
    currentHouseholdsEstimate > 0
      ? Number((occupiedDwellings / currentHouseholdsEstimate).toFixed(3))
      : null;

  // ── Historical chart rows ────────────────────────────────────────────────────
  const historical = years.map((year) => ({
    year,
    starts: startsByYear.get(year) || 0,
    completions: completionsByYear.get(year) || 0,
    forecastCompletions: null as number | null,
    households: null as number | null,
    surplusDeficit: null as number | null,
    dwellingsPerHousehold: null as number | null,
    kind: 'actual' as const,
  }));

  const latestYearFromData = years.length ? Math.max(...years) : asOfYear;
  const latestYear = Math.max(latestYearFromData, asOfYear);

  const recentCompletionYears = [...completionsByYear.keys()]
    .sort((a, b) => b - a)
    .slice(0, 3);

  const recentCompletionsAvg = recentCompletionYears.length
    ? round(
        recentCompletionYears.reduce(
          (sum, year) => sum + (completionsByYear.get(year) ?? 0),
          0
        ) / recentCompletionYears.length
      )
    : 0;

  // ── Forecast chart rows ──────────────────────────────────────────────────────
  let cumulativeNewDwellings = 0;

  const forecast = Array.from({ length: 8 }, (_, i) => {
    const year = latestYear + i + 1;
    const sourceYear = year - lagYears;
    const startsUsed = startsByYear.get(sourceYear) || 0;

    const forecastCompletions =
      startsUsed > 0
        ? round(startsUsed * realizationRate)
        : recentCompletionsAvg;

    cumulativeNewDwellings += forecastCompletions;

    const projectedTotalDwellings =
      currentNationalDwellingsEstimate + cumulativeNewDwellings;

    const projectedOccupied = round(
      projectedTotalDwellings * (1 - housingStockSnapshot.censusVacancyRate)
    );

    const projectedHouseholds = projectHouseholds(
      householdsSnapshot.national,
      year
    );

    const surplusDeficit = projectedOccupied - projectedHouseholds;
    const dwellingsPerHousehold =
      projectedHouseholds > 0
        ? Number((projectedOccupied / projectedHouseholds).toFixed(3))
        : null;

    return {
      year,
      starts: null as number | null,
      completions: null as number | null,
      forecastCompletions,
      households: projectedHouseholds,
      surplusDeficit,
      dwellingsPerHousehold,
      startsSourceYear: sourceYear,
      startsUsed,
      kind: 'forecast' as const,
    };
  });

  const degraded = !years.length;

  return NextResponse.json({
    status: degraded ? 'degraded' : 'ok',

    stock: {
      national: housingStockSnapshot.national,
      city: canonicalCity
        ? {
            requestedName: requestedCity,
            matchedName: cityStock ? canonicalCity : null,
            data: cityStock,
          }
        : null,
      availableCities: Object.keys(housingStockSnapshot.byCity).sort(),
    },

    households: {
      national: {
        year: householdsSnapshot.national.year,
        households: householdsSnapshot.national.households,
        annualGrowth: householdsSnapshot.national.annualGrowth,
        currentEstimate: projectHouseholdsToDate(householdsSnapshot.national, now),
        population: latestNationalPopulation
          ? {
              year: latestPopulationObs?.year ?? null,
              month: latestPopulationObs?.month ?? null,
              value: latestNationalPopulation,
              sourceSeriesId: SERIES_IDS.populationTotal,
            }
          : null,
      },
      city: canonicalHouseholdsCity
        ? {
            matchedName: cityHouseholdsData ? canonicalHouseholdsCity : null,
            data: cityHouseholdsData,
          }
        : null,
    },

    snapshot: {
      year: asOfYear,
      asOfDate,
      dataCutoff: latestObservedCompletionsPeriod
        ? `${latestObservedCompletionsPeriod.year}-${String(
            latestObservedCompletionsPeriod.month
          ).padStart(2, '0')}`
        : null,
      dwellings: currentDwellingsEstimate,
      vacantDwellings,
      occupiedDwellings,
      vacancyRate,
      households: currentHouseholdsEstimate,
      population: latestNationalPopulation,
      householdsMethod: cityHouseholdsData
        ? 'city-households-projected-from-snapshot'
        : 'national-households-projected-from-snapshot',
      populationSeriesId: SERIES_IDS.populationTotal,
      surplusDeficit: snapshotSurplusDeficit,
      dwellingsPerHousehold: snapshotDwellingsPerHousehold,
      scope: cityStock && cityHouseholdsData ? 'city' : 'national',
      stockUpdatedVia: cityStock ? 'snapshot' : 'completions-rollup',
      stockEstimateMethod,
      estimationQuality,
    },

    flow: {
      weightedBuildMonths,
      lagYears,
      realizationRate: Number(realizationRate.toFixed(3)),
      householdGrowthRate: Number(
        ((householdsBase.annualGrowth / householdsBase.households) * 100).toFixed(2)
      ),
      startsSeriesUpdatedAt: startsRaw.update,
      completionsSeriesUpdatedAt: completionsRaw.update,
      activeStockSeriesUpdatedAt: activeRaw.update,
      populationSeriesUpdatedAt: populationRaw.update,
      forecastMethod: startsSource !== 'none' ? 'starts-lag' : 'completions-avg-3y',
      forecastBaseline: startsSource !== 'none' ? null : recentCompletionsAvg,
      startsSource,
    },

    chart: degraded ? forecast : [...historical, ...forecast],

    methodology: {
      officialStock:
        'Annual official stock snapshot from CBS dwellings registry publication',
      forecast:
        'Forecast = starts shifted by weighted build duration and multiplied by historical realization rate',
      surplusDeficit:
        'Surplus/deficit = occupied dwellings estimate as of open date minus projected households as of open date',
      dwellingsPerHousehold:
        'Dwellings per household = occupied dwellings / households. Above 1.0 = surplus capacity; below 1.0 = structural deficit.',
      cityCoverage:
        'City-level current stock is estimated by scaling the official city snapshot with national stock growth since the city snapshot year',
      illegalUnits:
        'Not included as headline metric because no single official national CBS series exists',
    },

    debug: {
      startsError: startsRaw.error,
      completionsError: completionsRaw.error,
      populationError: populationRaw.error,
      yearsFound: years.length,
      asOfDate,
      dataCutoff: latestObservedCompletionsPeriod,
      latestPopulationObs,
      latestNationalPopulation,
    },

    generatedAt: new Date().toISOString(),
  });
}
