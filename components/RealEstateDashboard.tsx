'use client';

import React, { useEffect, useMemo, useState, startTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Loader2,
  Home,
  BarChart3,
  Clock3,
  Building2,
  MapPinned,
  Users,
  TrendingUp,
  TrendingDown,
  Ghost,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Legend,
} from 'recharts';

type CityStock = {
  code?: number;
  year: number;
  dwellings: number;
  vacancyRate?: number;
  notes?: string[];
} | null;

type HousingResponse = {
  stock: {
    national: {
      year: number;
      dwellings: number;
      localAuthorities: number;
      regionalCouncils: number;
      roundedBreakdown?: boolean;
    };
    city: {
      requestedName: string | null;
      matchedName: string | null;
      data: CityStock;
    } | null;
    availableCities: string[];
  };
  households: {
    national: {
      year: number;
      households: number;
      annualGrowth: number;
    };
    city: {
      matchedName: string | null;
      data: {
        year: number;
        households: number;
        annualGrowth: number;
        notes?: string[];
      } | null;
    } | null;
  };
  snapshot: {
    year: number;
    asOfDate: string;
    dataCutoff: string | null;
    dwellings: number;
    vacantDwellings: number;
    occupiedDwellings: number;
    vacancyRate: number;
    households: number;
    surplusDeficit: number;
    dwellingsPerHousehold: number | null;
    scope: 'city' | 'national';
    stockUpdatedVia: 'snapshot' | 'completions-rollup';
    stockEstimateMethod: string;
    estimationQuality: 'high' | 'medium' | 'low';
  };
  flow: {
    weightedBuildMonths: number;
    lagYears: number;
    realizationRate: number;
    householdGrowthRate: number;
    startsSeriesUpdatedAt: string | null;
    completionsSeriesUpdatedAt: string | null;
    activeStockSeriesUpdatedAt: string | null;
    forecastMethod: 'starts-lag' | 'completions-avg-3y';
    forecastBaseline: number | null;
    startsSource: 'direct' | 'derived' | 'none';
  };
  chart: Array<{
    year: number;
    starts: number | null;
    completions: number | null;
    forecastCompletions: number | null;
    households: number | null;
    surplusDeficit: number | null;
    dwellingsPerHousehold: number | null;
    kind: 'actual' | 'forecast';
    startsSourceYear?: number;
    startsUsed?: number;
  }>;
  methodology: {
    officialStock: string;
    forecast: string;
    surplusDeficit: string;
    dwellingsPerHousehold: string;
    cityCoverage: string;
    illegalUnits: string;
  };
  generatedAt: string;
};

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined) return ' ';
  return new Intl.NumberFormat('he-IL').format(value);
}

function formatSigned(value: number | null | undefined) {
  if (value === null || value === undefined) return ' ';
  const formatted = new Intl.NumberFormat('he-IL').format(Math.abs(value));
  return value >= 0 ? `+${formatted}` : `−${formatted}`;
}

export default function RealEstateDashboard() {
  const [data, setData] = useState<HousingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  useEffect(() => {
    startTransition(() => {
      setLoading(true);
      setError('');
    });

    const query = selectedCity
      ? `/api/housing?city=${encodeURIComponent(selectedCity)}`
      : '/api/housing';

    fetch(query)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || json.error) {
          throw new Error(json.message || json.error || 'Unknown error');
        }
        return json;
      })
      .then((json: HousingResponse) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        setError('שגיאה בטעינת הנתונים מהשרת');
        setLoading(false);
      });
  }, [selectedCity]);

  const latestActual = useMemo(() => {
    if (!data) return null;
    const rows = data.chart.filter((r) => r.kind === 'actual' && r.completions !== null);
    return rows.length ? rows[rows.length - 1] : null;
  }, [data]);

  const firstForecast = useMemo(() => {
    if (!data) return null;
    const rows = data.chart.filter((r) => r.kind === 'forecast' && r.forecastCompletions !== null);
    return rows.length ? rows[0] : null;
  }, [data]);

  const displayedStock = useMemo(() => {
    if (!data) return null;

    const isCity = !!data.stock.city?.data;
    const isRolledUp = data.snapshot.stockUpdatedVia === 'completions-rollup';

    return {
      title: isCity
        ? `מלאי אפקטיבי   ${data.stock.city?.matchedName}`
        : 'מלאי אפקטיבי   ישראל',
      value: data.snapshot.occupiedDwellings,
      subtitle: isCity
        ? `לאחר הפחתת ${(data.snapshot.vacancyRate * 100).toFixed(1)}% דירות רפאים`
        : isRolledUp
          ? `מעודכן ל-${data.snapshot.year} אחרי הפחתת דירות רפאים`
          : `snapshot ${data.snapshot.year} אחרי הפחתת דירות רפאים`,
    };
  }, [data]);

  const forecastRows = useMemo(() => {
    if (!data) return [];
    return data.chart.filter((r) => r.kind === 'forecast');
  }, [data]);

  const completionsChartData = useMemo(() => {
    if (!data) return [];
    const actual = data.chart.filter((r) => r.kind === 'actual').slice(-10);
    const forecast = data.chart.filter((r) => r.kind === 'forecast').slice(0, 3);
    const bridged = actual.map((r, i) =>
      i === actual.length - 1 ? { ...r, forecastCompletions: r.completions } : r
    );
    return [...bridged, ...forecast];
  }, [data]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F8FAFC] px-4" dir="rtl">
        <div className="flex items-center rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="mr-3 text-lg font-medium text-slate-800">טוען נתוני דיור...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6" dir="rtl">
        <div className="mx-auto max-w-4xl">
          <Alert className="border-red-200 bg-red-50 text-red-800">
            <AlertDescription>{error || 'אירעה שגיאה לא ידועה'}</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const { snapshot } = data;
  const surplusIsPositive = snapshot.surplusDeficit >= 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-3 py-4 text-slate-900 sm:px-5 sm:py-8" dir="rtl">
      <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6">

{/* ── Header (Light Version) ── */}
        <header className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="px-5 py-6 sm:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="mb-3 inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-600/20">
                  מודיעין דיור - הלמ״ס
                </p>
                <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                  דשבורד דיור לאומי
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                  תמונת מצב עדכנית: מלאי דירות, צרכי משקי בית, ותחזיות בנייה לשנים הקרובות.
                </p>
              </div>

              <div className="w-full md:max-w-xs">
                <label className="mb-2 block text-sm font-medium text-slate-700">חיפוש לפי עיר</label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-base font-medium text-slate-900 shadow-sm outline-none transition-colors hover:bg-slate-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">ישראל (כלל הארץ)</option>
                  {data.stock.availableCities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 text-sm sm:grid-cols-4">
              <div>
                <span className="block text-slate-500 mb-1">שנת בסיס מדד</span>
                <strong className="text-slate-900 text-base">{snapshot.year}</strong>
              </div>
              <div>
                <span className="block text-slate-500 mb-1">טווח תחזית</span>
                <strong className="text-slate-900 text-base">{forecastRows.length} שנים</strong>
              </div>
              <div>
                <span className="block text-slate-500 mb-1">מקור נתונים</span>
                <strong className="text-slate-900 text-base">הלמ״ס (CBS)</strong>
              </div>
              <div>
                <span className="block text-slate-500 mb-1">עדכון אחרון</span>
                <strong className="text-slate-900 text-base">{data.flow.completionsSeriesUpdatedAt || ' '}</strong>
              </div>
            </div>
          </div>
        </header>
        {/* ── City alerts ── */}
        {selectedCity && !data.stock.city?.data && (
          <Alert className="rounded-xl border-amber-200 bg-amber-50 text-amber-900 shadow-sm">
            <AlertDescription className="font-medium">
              אין נתוני עיר נפרדים עבור &quot;{selectedCity}&quot;   מוצגים כרגע נתונים ארציים.
            </AlertDescription>
          </Alert>
        )}
        {selectedCity && data.stock.city?.data && (
          <Alert className="rounded-xl border-blue-200 bg-blue-50 text-blue-900 shadow-sm">
            <AlertDescription className="font-medium">
              מוצג מלאי ספציפי עבור {data.stock.city.matchedName}. שימו לב שגרף התחלות/סיומים נשאר ברמה הארצית.
            </AlertDescription>
          </Alert>
        )}

        {/* ── KPI row 1: Stock + Households + Ratio ── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="rounded-xl shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-600">{displayedStock?.title}</p>
                  <h3 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
                    {formatNumber(displayedStock?.value)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{displayedStock?.subtitle}</p>
                </div>
                <div className="rounded-xl bg-blue-50 p-2.5">
                  <Home className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-600">דירות רפאים (ריקות)</p>
                  <h3 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
                    {formatNumber(snapshot.vacantDwellings)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {(snapshot.vacancyRate * 100).toFixed(1)}% מהמלאי · מפקד CBS 2022
                  </p>
                </div>
                <div className="rounded-xl bg-slate-100 p-2.5">
                  <Ghost className="h-6 w-6 text-slate-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-600">
                    משקי בית  {' '}
                    {snapshot.scope === 'city' && data.stock.city?.matchedName
                      ? data.stock.city.matchedName
                      : 'ישראל'}
                  </p>
                  <h3 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
                    {formatNumber(snapshot.households)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">תחזית לשנת {snapshot.year}</p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-2.5">
                  <Users className="h-6 w-6 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-600">דירות למשק בית</p>
                  <h3 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
                    {snapshot.dwellingsPerHousehold?.toFixed(3) ?? ' '}
                  </h3>
                  <p className="mt-1 text-xs font-medium">
                    {snapshot.dwellingsPerHousehold && snapshot.dwellingsPerHousehold >= 1 ? (
                      <span className="text-emerald-600">עודף קיבולת משוער</span>
                    ) : (
                      <span className="text-red-600">גירעון מבני משוער</span>
                    )}
                  </p>
                </div>
                <div className="rounded-xl bg-violet-50 p-2.5">
                  <BarChart3 className="h-6 w-6 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── KPI row 2: Surplus/Deficit + Completions + Forecast ── */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="rounded-xl shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-600">עודף / חוסר מצטבר ({snapshot.year})</p>
                  <h3 className={`mt-2 text-2xl font-black sm:text-3xl ${surplusIsPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatSigned(snapshot.surplusDeficit)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {surplusIsPositive ? 'מספר הדירות מעל הצורך הבסיסי' : 'מספר הדירות החסרות בשוק'}
                  </p>
                </div>
                <div className={`rounded-xl p-2.5 ${surplusIsPositive ? 'bg-emerald-50' : 'bg-red-50'}`}>
                  {surplusIsPositive
                    ? <TrendingUp className="h-6 w-6 text-emerald-600" />
                    : <TrendingDown className="h-6 w-6 text-red-600" />}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-600">
                    סיומי בנייה בפועל{latestActual ? ` (${latestActual.year})` : ''}
                  </p>
                  <h3 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
                    {formatNumber(latestActual?.completions ?? null)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    עודכן לאחרונה: {data.flow.completionsSeriesUpdatedAt || ' '}
                  </p>
                </div>
                <div className="rounded-xl bg-teal-50 p-2.5">
                  <Building2 className="h-6 w-6 text-teal-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-600">
                    תחזית סיומים{firstForecast ? ` (${firstForecast.year})` : ''}
                  </p>
                  <h3 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
                    {formatNumber(firstForecast?.forecastCompletions ?? null)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    מחושב בפיגור {data.flow.lagYears} שנים × מקדם {data.flow.realizationRate}
                  </p>
                </div>
                <div className="rounded-xl bg-purple-50 p-2.5">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Chart 1: Surplus/Deficit forecast ── */}
        <Card className="overflow-hidden rounded-xl shadow-sm border border-slate-200">
          <CardHeader className="bg-white border-b border-slate-100 pb-4">
            <CardTitle className="text-lg text-slate-800">תחזית עודף / חוסר דיור לפי שנה</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              {selectedCity
                ? 'תחזית מגמה ארצית   הלמ״ס אינו מספק נתוני סיומים ברמת העיר'
                : 'עמודות מעל קו האפס מייצגות יתרה; עמודות מתחתיו מייצגות גירעון דיור.'}
            </p>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 bg-white">
            <div className="h-[300px] w-full sm:h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forecastRows}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="year" tick={{ fill: '#64748B', fontSize: 13 }} tickLine={false} axisLine={{ stroke: '#CBD5E1' }} />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 13 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      new Intl.NumberFormat('he-IL', { notation: 'compact' }).format(v)
                    }
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    labelStyle={{ textAlign: 'right', fontWeight: 'bold', color: '#1E293B', marginBottom: '4px' }}
                    itemStyle={{ textAlign: 'right' }}
                    formatter={(value, name) => [
                      typeof value === 'number' ? formatSigned(value) : ' ',
                      String(name ?? ''),
                    ]}
                  />
                  <ReferenceLine y={0} stroke="#94A3B8" strokeWidth={1} />
                  <Bar
                    dataKey="surplusDeficit"
                    name="עודף / חוסר"
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={60}
                  />
                  <Line
                    type="monotone"
                    dataKey="dwellingsPerHousehold"
                    name="דירות למשק בית"
                    stroke="#F59E0B"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#F59E0B', strokeWidth: 2, stroke: '#FFF' }}
                    activeDot={{ r: 6 }}
                    yAxisId={0}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-4 text-center text-xs text-slate-400">
              מבוסס על: מלאי snapshot רשמי + תחזית סיומי בנייה (התחלות × מקדם מימוש) אל מול גידול לינארי של משקי בית.
            </p>
          </CardContent>
        </Card>

        {/* ── Chart 2: Completions vs Forecast ── */}
        <Card className="overflow-hidden rounded-xl shadow-sm border border-slate-200">
          <CardHeader className="bg-white border-b border-slate-100 pb-4">
            <CardTitle className="text-lg text-slate-800">סיומי בנייה בפועל אל מול קו התחזית</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 bg-white">
            <div className="h-[300px] w-full sm:h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={completionsChartData}>
                  <defs>
                    <linearGradient id="forecastFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="year" tick={{ fill: '#64748B', fontSize: 13 }} tickLine={false} axisLine={{ stroke: '#CBD5E1' }} />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 13 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      new Intl.NumberFormat('he-IL', { notation: 'compact' }).format(v)
                    }
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    labelStyle={{ textAlign: 'right', fontWeight: 'bold', color: '#1E293B', marginBottom: '4px' }}
                    itemStyle={{ textAlign: 'right' }}
                    formatter={(value, name) => [
                      typeof value === 'number' ? new Intl.NumberFormat('he-IL').format(value) : ' ',
                      String(name ?? ''),
                    ]}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                  <Area
                    type="monotone"
                    dataKey="forecastCompletions"
                    name=" תחזית סיומי בנייה"
                    stroke="#8B5CF6"
                    fill="url(#forecastFill)"
                    strokeWidth={3}
                    connectNulls={false}
                    dot={{ r: 4, fill: '#8B5CF6', strokeWidth: 2, stroke: '#FFF' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="completions"
                    name=" סיומי בנייה בפועל "
                    stroke="#10B981"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#10B981', strokeWidth: 2, stroke: '#FFF' }}
                    connectNulls={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-4 text-center text-xs text-slate-400">
              התחזית מבוססת על התחלות בנייה שהוזזו {data.flow.lagYears} שנים קדימה בהכפלת מקדם מימוש של {data.flow.realizationRate}
            </p>
          </CardContent>
        </Card>

        {/* ── Params + Methodology ── */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="rounded-xl shadow-sm border border-slate-200">
            <CardHeader className="bg-slate-50 border-b border-slate-100">
              <CardTitle className="flex items-center gap-2 text-base text-slate-800">
                <Clock3 className="h-5 w-5 text-blue-500" />
                פרמטרים מנחים לחיזוי
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-5 text-sm text-slate-600">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span>זמן בנייה משוקלל</span>
                <strong className="text-slate-900">{data.flow.weightedBuildMonths} חודשים</strong>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span>פיגור המשמש לחיזוי (Lag)</span>
                <strong className="text-slate-900">{data.flow.lagYears} שנים</strong>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span>מקדם מימוש היסטורי</span>
                <strong className="text-slate-900">{data.flow.realizationRate}</strong>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span>קצב צמיחת משקי בית משוער</span>
                <strong className="text-slate-900">{data.flow.householdGrowthRate}% / שנה</strong>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span>שיטת בניית תחזית סיומים</span>
                <strong className={`text-slate-900 ${data.flow.forecastMethod === 'completions-avg-3y' ? 'text-amber-600' : ''}`}>
                  {data.flow.forecastMethod === 'starts-lag'
                    ? `התחלות גזורות (${data.flow.startsSource})`
                    : `ממוצע 3 שנים (${formatNumber(data.flow.forecastBaseline)})`}
                </strong>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span>עדכון סדרת התחלות הבנייה</span>
                <strong className="text-slate-900" dir="ltr">{data.flow.startsSeriesUpdatedAt || ' '}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>עדכון סדרת סיומי הבנייה</span>
                <strong className="text-slate-900" dir="ltr">{data.flow.completionsSeriesUpdatedAt || ' '}</strong>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-sm border border-slate-200">
            <CardHeader className="bg-slate-50 border-b border-slate-100">
              <CardTitle className="flex items-center gap-2 text-base text-slate-800">
                <MapPinned className="h-5 w-5 text-emerald-500" />
                מתודולוגיה והגדרות
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-5 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-800 block mb-1">נתוני מלאי רשמיים:</strong>
                הנתונים נשאבים מפרסומי המלאי השנתיים של הלשכה המרכזית לסטטיסטיקה (מרשם הדירות).
              </p>
              <p>
                <strong className="text-slate-800 block mb-1">חישוב עודף/חוסר (Surplus/Deficit):</strong>
                מחושב כהפרש בין הדירות המאוכלסות בפועל (בניכוי דירות רפאים) לבין המספר החזוי של משקי הבית לאותה שנה.
              </p>
              <p>
                <strong className="text-slate-800 block mb-1">יחס דירות למשק בית:</strong>
                מדד המשקף את הרוויה בשוק. ערך מעל 1.0 מצביע על פוטנציאל לעודף קיבולת, בעוד שערך נמוך מ-1.0 מרמז על גירעון מבני.
              </p>
              <p>
                <strong className="text-slate-800 block mb-1">פילוח ברמת עיר:</strong>
                מלאי הדירות העירוני הנוכחי מוערך על ידי הכפלת נתוני המלאי הרשמיים בעיר בשיעור הגידול הארצי, מרגע שנת העדכון האחרונה בעיר. יחידות דיור לא חוקיות/מפוצלות לרוב אינן משתקפות במדד זה.
              </p>
            </CardContent>
          </Card>
        </div>

        <footer className="mt-8 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          © 2026 כל הזכויות שמורות לפיני וינר
        </footer>

      </div>
    </div>
  );
}