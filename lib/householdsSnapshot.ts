/**
 * Snapshot of households (משקי בית) in Israel, based on CBS data.
 *
 * Sources:
 *   - National: CBS Statistical Abstract of Israel 2024, Table 2.1
 *   - City-level: CBS Population Census 2022 (אומדן מפקד האוכלוסין 2022)
 *   - Growth rates: CBS medium population projection scenario, publication no. 1823
 *
 * NOTE: Households ≠ dwellings. Surplus = dwellings − households.
 */

export type CityHouseholds = {
  year: number;
  households: number;
  annualGrowth: number;
  notes?: string[];
};

export type HouseholdsSnapshot = {
  source: string;
  updatedAt: string;
  national: {
    year: number;
    households: number;
    annualGrowth: number;
  };
  byCity: Record<string, CityHouseholds>;
  aliases?: Record<string, string>;
};

export const householdsSnapshot: HouseholdsSnapshot = {
  source: 'CBS Population Census 2022 (אומדן מפקד האוכלוסין 2022); CBS Statistical Abstract of Israel 2024',
  updatedAt: '2026-04-23',
  national: {
    year: 2023,
    households: 2795000,
    annualGrowth: 38000,
  },
  byCity: {
    // All city figures from CBS Population Census 2022, rounded to nearest 100
    ירושלים: { year: 2022, households: 269900, annualGrowth: 4500 },
    'תל אביב-יפו': { year: 2022, households: 210300, annualGrowth: 1500, notes: ['high density, many small units'] },
    חיפה: { year: 2022, households: 115900, annualGrowth: 1000 },
    'ראשון לציון': { year: 2022, households: 92900, annualGrowth: 2500 },
    'פתח תקווה': { year: 2022, households: 90300, annualGrowth: 2000 },
    נתניה: { year: 2022, households: 80500, annualGrowth: 1700 },
    'באר שבע': { year: 2022, households: 81600, annualGrowth: 1200 },
    אשדוד: { year: 2022, households: 74100, annualGrowth: 1800 },
    חולון: { year: 2022, households: 71000, annualGrowth: 600 },
    'רמת גן': { year: 2022, households: 69300, annualGrowth: 500 },
    'בני ברק': { year: 2022, households: 49800, annualGrowth: 1200 },
    'בת ים': { year: 2022, households: 53200, annualGrowth: 500 },
    אשקלון: { year: 2022, households: 52400, annualGrowth: 1200 },
    רחובות: { year: 2022, households: 51000, annualGrowth: 1000 },
    הרצליה: { year: 2022, households: 40600, annualGrowth: 400 },
    חדרה: { year: 2022, households: 37500, annualGrowth: 700 },
    'כפר סבא': { year: 2022, households: 35700, annualGrowth: 600 },
    'בית שמש': { year: 2022, households: 32600, annualGrowth: 2000, notes: ['rapid growth city'] },
    גבעתיים: { year: 2022, households: 24100, annualGrowth: 150 },
    נהריה: { year: 2022, households: 23800, annualGrowth: 300 },
    'ראש העין': { year: 2022, households: 23700, annualGrowth: 800 },
    אילת: { year: 2022, households: 22300, annualGrowth: 300 },
    'קריית אתא': { year: 2022, households: 22100, annualGrowth: 200 },
    'הוד השרון': { year: 2022, households: 22200, annualGrowth: 500 },
    עפולה: { year: 2022, households: 21400, annualGrowth: 400 },
    'קריית מוצקין': { year: 2022, households: 19500, annualGrowth: 150 },
    'מודיעין-מכבים-רעות': { year: 2022, households: 27900, annualGrowth: 1500 },
    'קריית ביאליק': { year: 2022, households: 17500, annualGrowth: 200 },
    טבריה: { year: 2022, households: 17000, annualGrowth: 200 },
    יבנה: { year: 2022, households: 17000, annualGrowth: 400 },
    עכו: { year: 2022, households: 17800, annualGrowth: 200 },
    'קריית ים': { year: 2022, households: 15700, annualGrowth: 150 },
    'נס ציונה': { year: 2022, households: 15300, annualGrowth: 500 },
    לוד: { year: 2022, households: 26700, annualGrowth: 500 },
    רמלה: { year: 2022, households: 24900, annualGrowth: 500 },
    'קריית גת': { year: 2022, households: 20200, annualGrowth: 500 },
    דימונה: { year: 2022, households: 13000, annualGrowth: 100 },
    'מגדל העמק': { year: 2022, households: 9400, annualGrowth: 150 },
    'טירת כרמל': { year: 2022, households: 10600, annualGrowth: 100 },
    נשר: { year: 2022, households: 9800, annualGrowth: 100 },
    ערד: { year: 2022, households: 9200, annualGrowth: 100 },
    'קריית שמונה': { year: 2022, households: 9200, annualGrowth: 100 },
    צפת: { year: 2022, households: 10900, annualGrowth: 150 },
    'בית שאן': { year: 2022, households: 6600, annualGrowth: 100 },
  },
  aliases: {
    'ת"א': 'תל אביב-יפו',
    'תל אביב': 'תל אביב-יפו',
    'Tel Aviv': 'תל אביב-יפו',
    'tel aviv': 'תל אביב-יפו',
    Jerusalem: 'ירושלים',
    jerusalem: 'ירושלים',
    'י-ם': 'ירושלים',
    'י"ם': 'ירושלים',
    Haifa: 'חיפה',
    haifa: 'חיפה',
    'Beer Sheva': 'באר שבע',
    'beer sheva': 'באר שבע',
    'באר-שבע': 'באר שבע',
    Ashdod: 'אשדוד',
    Netanya: 'נתניה',
    מודיעין: 'מודיעין-מכבים-רעות',
  },
};

export function resolveHouseholdsCity(rawCity: string | null | undefined): string | null {
  if (!rawCity) return null;
  const normalized = rawCity.trim().replace(/\s+/g, ' ');
  return householdsSnapshot.aliases?.[normalized] ?? normalized;
}

export function projectHouseholds(
  base: CityHouseholds | typeof householdsSnapshot.national,
  targetYear: number
): number {
  const delta = targetYear - base.year;
  const annualRate = base.annualGrowth / base.households;
  return Math.round(base.households * Math.pow(1 + annualRate, delta));
}

export function projectHouseholdsToDate(
  base: CityHouseholds | typeof householdsSnapshot.national,
  asOfDate: Date
): number {
  const baseDate = new Date(base.year, 0, 1);
  const yearsDelta =
    (asOfDate.getTime() - baseDate.getTime()) /
    (365.2425 * 24 * 60 * 60 * 1000);

  const annualRate = base.annualGrowth / base.households;
  return Math.round(base.households * Math.pow(1 + annualRate, yearsDelta));
}


