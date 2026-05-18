/**
 * Snapshot of dwelling stock (מלאי דירות) in Israel, based on CBS data.
 *
 * Sources:
 *   - National + City-level: CBS Dwellings and Buildings in Israel, 2025
 *     (נתוני שנה עדכניים — מלאי דירות לפי יישוב 2025)
 *
 * All figures are from the official CBS release comparing 2025 vs 2024.
 * vacancy rates per city: from CBS 2022 census where available, otherwise national rate applied.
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
  source: 'CBS Dwellings and Buildings in Israel, 2025 (נתוני שנה עדכניים)',
  updatedAt: '2026-01-19',
  // CBS 2022 census: ~161,000 vacant out of ~3,035,000 total = 5.3%
  censusVacancyRate: 0.013,
  national: {
    year: 2025,
    dwellings: 3025855,
    localAuthorities: 2760000,
    regionalCouncils: 255855,
    roundedBreakdown: true,
  },
  byCity: {
    'ירושלים':          { year: 2025, dwellings: 251885, vacancyRate: 0.025 },
    'תל אביב-יפו':      { year: 2025, dwellings: 222760, vacancyRate: 0.020 },
    'חיפה':             { year: 2025, dwellings: 127118, vacancyRate: 0.013 },
    'ראשון לציון':      { year: 2025, dwellings: 90202,  vacancyRate: 0.032 },
    'פתח תקווה':        { year: 2025, dwellings: 89331,  vacancyRate: 0.029 },
    'באר שבע':          { year: 2025, dwellings: 86085,  vacancyRate: 0.061 },
    'נתניה':            { year: 2025, dwellings: 82568,  vacancyRate: 0.052 },
    'רמת גן':           { year: 2025, dwellings: 72313  },
    'אשדוד':            { year: 2025, dwellings: 71238,  vacancyRate: 0.042 },
    'חולון':            { year: 2025, dwellings: 68956  },
    'אשקלון':           { year: 2025, dwellings: 61600,  vacancyRate: 0.048 },
    'בת ים':            { year: 2025, dwellings: 54345  },
    'בני ברק':          { year: 2025, dwellings: 49051,  vacancyRate: 0.018 },
    'רחובות':           { year: 2025, dwellings: 51353  },
    'הרצלייה':          { year: 2025, dwellings: 42199  },
    'חדרה':             { year: 2025, dwellings: 37231  },
    'כפר סבא':          { year: 2025, dwellings: 35156  },
    'בית שמש':          { year: 2025, dwellings: 33976,  vacancyRate: 0.025, notes: ['rapid growth city'] },
    'גבעתיים':          { year: 2025, dwellings: 25678  },
    'ראש העין':         { year: 2025, dwellings: 23163  },
    'אילת':             { year: 2025, dwellings: 21470,  vacancyRate: 0.125 },
    'קריית אתא':        { year: 2025, dwellings: 22779  },
    'הוד השרון':        { year: 2025, dwellings: 21717  },
    'עפולה':            { year: 2025, dwellings: 23340  },
    'קריית מוצקין':     { year: 2025, dwellings: 20803  },
    'מודיעין-מכבים-רעות': { year: 2025, dwellings: 31027 },
    'קריית ביאליק':     { year: 2025, dwellings: 19113  },
    'טבריה':            { year: 2025, dwellings: 18030  },
    'יבנה':             { year: 2025, dwellings: 16800  },
    'עכו':              { year: 2025, dwellings: 18785  },
    'קריית ים':         { year: 2025, dwellings: 17765  },
    'נס ציונה':         { year: 2025, dwellings: 14478  },
    'לוד':              { year: 2025, dwellings: 26780  },
    'רמלה':             { year: 2025, dwellings: 26229  },
    'קריית גת':         { year: 2025, dwellings: 23011  },
    'דימונה':           { year: 2025, dwellings: 14626  },
    'מגדל העמק':        { year: 2025, dwellings: 10217  },
    'טירת כרמל':        { year: 2025, dwellings: 11873  },
    'נשר':              { year: 2025, dwellings: 10210  },
    'מעלות-תרשיחא':     { year: 2025, dwellings: 7900   },
    'ערד':              { year: 2025, dwellings: 9570   },
    'קריית שמונה':      { year: 2025, dwellings: 9201   },
    'צפת':              { year: 2025, dwellings: 10626  },
    'בית שאן':          { year: 2025, dwellings: 6102   },
    'אבו גוש':          { year: 2025, dwellings: 2208   },
    'אבו סנאן':         { year: 2025, dwellings: 3805   },
    'אבן יהודה':        { year: 2025, dwellings: 4073   },
    'אום אל-פחם':       { year: 2025, dwellings: 16935  },
    'אופקים':           { year: 2025, dwellings: 10635  },
    'אור יהודה':        { year: 2025, dwellings: 13532  },
    'אור עקיבא':        { year: 2025, dwellings: 9590   },
    'אורנית':           { year: 2025, dwellings: 2279   },
    'אזור':             { year: 2025, dwellings: 3984   },
    'אכסאל':            { year: 2025, dwellings: 3536   },
    'אלעד':             { year: 2025, dwellings: 7400   },
    'אריאל':            { year: 2025, dwellings: 5913   },
    'באקה אל-גרביה':    { year: 2025, dwellings: 8062   },
    'באר יעקב':         { year: 2025, dwellings: 10798  },
    'גבעת זאב':         { year: 2025, dwellings: 4751   },
    'גבעת שמואל':       { year: 2025, dwellings: 9686   },
    'גדרה':             { year: 2025, dwellings: 8663   },
    'גן יבנה':          { year: 2025, dwellings: 6819   },
    'גני תקווה':        { year: 2025, dwellings: 8154   },
    'דאלית אל-כרמל':    { year: 2025, dwellings: 5397   },
    'זכרון יעקב':       { year: 2025, dwellings: 7888   },
    'חריש':             { year: 2025, dwellings: 11781  },
    'יהוד-מונסון':      { year: 2025, dwellings: 10479  },
    'יקנעם עילית':      { year: 2025, dwellings: 8260   },
    'ירוחם':            { year: 2025, dwellings: 3679   },
    'כרמיאל':           { year: 2025, dwellings: 17171  },
    'מבשרת ציון':       { year: 2025, dwellings: 8411   },
    'מודיעין עילית':    { year: 2025, dwellings: 11291  },
    'מעלה אדומים':      { year: 2025, dwellings: 10170  },
    'נהריה':            { year: 2025, dwellings: 26701  },
    'נוף הגליל':        { year: 2025, dwellings: 17550  },
    'נתיבות':           { year: 2025, dwellings: 14301  },
    'נצרת':             { year: 2025, dwellings: 18691  },
    'פרדס חנה-כרכור':   { year: 2025, dwellings: 15614  },
    'קדימה-צורן':       { year: 2025, dwellings: 6352   },
    'קריית אונו':       { year: 2025, dwellings: 16144  },
    'קריית טבעון':      { year: 2025, dwellings: 6270   },
    'קריית מלאכי':      { year: 2025, dwellings: 8492   },
    'ראמה':             { year: 2025, dwellings: 2516   },
    'ראש פינה':         { year: 2025, dwellings: 1148   },
    'רהט':              { year: 2025, dwellings: 6830   },
    'רמת השרון':        { year: 2025, dwellings: 16723  },
    'רעננה':            { year: 2025, dwellings: 27884  },
    'שדרות':            { year: 2025, dwellings: 10979  },
    'שפרעם':            { year: 2025, dwellings: 12468  },
    'טייבה':            { year: 2025, dwellings: 11343  },
    'טמרה':             { year: 2025, dwellings: 8852   },
    'עומר':             { year: 2025, dwellings: 2630   },
    'ביתר עילית':       { year: 2025, dwellings: 8578   },
    'בנימינה-גבעת עדה': { year: 2025, dwellings: 4339   },
    'מזכרת בתיה':       { year: 2025, dwellings: 4446   },
    'מיתר':             { year: 2025, dwellings: 2922   },
    'פרדסייה':          { year: 2025, dwellings: 2109   },
    'קלנסווה':          { year: 2025, dwellings: 5352   },
    'שוהם':             { year: 2025, dwellings: 6841   },
    'טירה':             { year: 2025, dwellings: 7102   },
  },
  aliases: {
    'ת"א':              'תל אביב-יפו',
    'תל אביב':          'תל אביב-יפו',
    'Tel Aviv':         'תל אביב-יפו',
    'tel aviv':         'תל אביב-יפו',
    'Jerusalem':        'ירושלים',
    'jerusalem':        'ירושלים',
    'י-ם':              'ירושלים',
    'י"ם':              'ירושלים',
    'Haifa':            'חיפה',
    'haifa':            'חיפה',
    'Beer Sheva':       'באר שבע',
    'beer sheva':       'באר שבע',
    'באר-שבע':          'באר שבע',
    'Ashdod':           'אשדוד',
    'Netanya':          'נתניה',
    'מודיעין':          'מודיעין-מכבים-רעות',
    'הרצליה':           'הרצלייה',
  },
};

export function resolveCanonicalCityName(rawCity: string | null | undefined): string | null {
  if (!rawCity) return null;
  const normalized = rawCity.trim().replace(/\s+/g, ' ');
  return housingStockSnapshot.aliases?.[normalized] ?? normalized;
}
