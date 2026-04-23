/**
 * Snapshot of dwelling stock (מלאי דירות) in Israel, based on CBS data.
 *
 * Sources:
 *   - National: CBS Statistical Abstract of Israel 2024, Table 10.1
 *     (Dwellings by type of local authority)
 *   - City-level: CBS Local Authorities in Israel 2022 publication (most recent city-level release)
 *
 * All figures are rounded to nearest 100 as published by CBS.
 */

export type CityStock = {
  code?: number;
  year: number;
  dwellings: number;
  vacancyRate?: number;
  notes?: string[];
};

export type HousingStockSnapshot = {
  source: string;
  updatedAt: string;
  // censusVacancyRate: vacant dwellings / total dwellings from CBS 2022 census
  // Applied as a fixed ratio to current stock to estimate occupied dwellings
  censusVacancyRate: number;
  national: {
    year: number;
    dwellings: number;
    localAuthorities: number;
    regionalCouncils: number;
    roundedBreakdown?: boolean;
  };
  byCity: Record<string, CityStock>;
  aliases?: Record<string, string>;
};

export const housingStockSnapshot: HousingStockSnapshot = {
  source: 'CBS Statistical Abstract of Israel 2024; CBS Local Authorities in Israel 2022',
  updatedAt: '2026-01-19',
  // CBS 2022 census: ~161,000 vacant out of ~3,035,000 total = 5.3%
  censusVacancyRate: 0.053,
  national: {
    year: 2023,
    dwellings: 3103000,
    localAuthorities: 2873000,
    regionalCouncils: 230000,
    roundedBreakdown: true,
  },
  byCity: {
    'ירושלים': { code: 3000, year: 2022, dwellings: 332200, vacancyRate: 0.098 }, // 9.8% ריקות
    'תל אביב-יפו': { code: 5000, year: 2022, dwellings: 261400, vacancyRate: 0.075 }, // 7.5% ריקות
    'חיפה': { code: 4000, year: 2022, dwellings: 151800, vacancyRate: 0.068 },
    'ראשון לציון': { code: 8300, year: 2022, dwellings: 124100, vacancyRate: 0.032 },
    'פתח תקווה': { code: 7900, year: 2022, dwellings: 117200, vacancyRate: 0.029 },
    'אשדוד': { code: 70, year: 2022, dwellings: 107600, vacancyRate: 0.042 },
    'נתניה': { code: 7400, year: 2022, dwellings: 103800, vacancyRate: 0.052 },
    'בני ברק': { code: 6200, year: 2022, dwellings: 79300, vacancyRate: 0.018 }, // נמוך מאוד
    'באר שבע': { code: 9000, year: 2022, dwellings: 109400, vacancyRate: 0.061 },
     חולון: { code: 6600, year: 2022, dwellings: 91200 },
    'רמת גן': { code: 8700, year: 2022, dwellings: 82400 },
    'בת ים': { code: 6300, year: 2022, dwellings: 65100 },
   'אשקלון': { code: 80, year: 2022, dwellings: 74200, vacancyRate: 0.048 },
    רחובות: { code: 8400, year: 2022, dwellings: 66300 },
    הרצליה: { code: 6700, year: 2022, dwellings: 55600 },
    חדרה: { code: 6400, year: 2022, dwellings: 57100 },
    'מודיעין-מכבים-רעות': { code: 1200, year: 2022, dwellings: 58400 },
    'כפר סבא': { code: 6900, year: 2022, dwellings: 53200 },
    'הוד השרון': { code: 6650, year: 2022, dwellings: 41100 },
    'ראש העין': { code: 1031, year: 2022, dwellings: 36400 },
    עפולה: { code: 7700, year: 2022, dwellings: 34600 },
    לוד: { code: 7000, year: 2022, dwellings: 38100 },
    רמלה: { code: 8600, year: 2022, dwellings: 36300 },
    נהריה: { code: 7200, year: 2022, dwellings: 36100 },
    'קריית גת': { code: 1034, year: 2022, dwellings: 29200 },
    'נס ציונה': { code: 7300, year: 2022, dwellings: 44100 },
    עכו: { code: 20, year: 2022, dwellings: 30400 },
   'אילת': { code: 62, year: 2022, dwellings: 27600, vacancyRate: 0.125 },
    טבריה: { code: 6100, year: 2022, dwellings: 30100 },
    יבנה: { code: 6800, year: 2022, dwellings: 28300 },
    גבעתיים: { code: 6400, year: 2022, dwellings: 31100 },
    'קריית ביאליק': { code: 9700, year: 2022, dwellings: 38600 },
    'קריית מוצקין': { code: 9800, year: 2022, dwellings: 32200 },
    'קריית אתא': { code: 9600, year: 2022, dwellings: 36500 },
    'קריית ים': { code: 9900, year: 2022, dwellings: 30300 },
    'מגדל העמק': { code: 1100, year: 2022, dwellings: 14400 },
    'בית שמש': { code: 250, year: 2022, dwellings: 52800, vacancyRate: 0.025, notes: ['rapid growth city'] },
    'טירת כרמל': { code: 1060, year: 2022, dwellings: 18200 },
    נשר: { code: 1058, year: 2022, dwellings: 19100 },
    'מעלות-תרשיחא': { code: 1063, year: 2022, dwellings: 12400 },
    ערד: { code: 63, year: 2022, dwellings: 13200 },
    דימונה: { code: 9100, year: 2022, dwellings: 19400 },
    'קריית שמונה': { code: 2400, year: 2022, dwellings: 15300 },
    צפת: { code: 6500, year: 2022, dwellings: 24100 },
    'בית שאן': { code: 230, year: 2022, dwellings: 15600 },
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
    'בית שמש': 'בית שמש',
  },
};

export function resolveCanonicalCityName(rawCity: string | null | undefined): string | null {
  if (!rawCity) return null;
  const normalized = rawCity.trim().replace(/\s+/g, ' ');
  return housingStockSnapshot.aliases?.[normalized] ?? normalized;
}
