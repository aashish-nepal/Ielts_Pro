/**
 * IELTS raw-score-to-band conversion tables. IELTS does not publish a single
 * fixed table (each test administration is equated slightly differently),
 * so these are the commonly used approximate tables published across IELTS
 * preparation resources. They are for practice estimation only.
 */
type BandRow = { min: number; band: number };

const LISTENING_TABLE: BandRow[] = [
  { min: 39, band: 9 },
  { min: 37, band: 8.5 },
  { min: 35, band: 8 },
  { min: 32, band: 7.5 },
  { min: 30, band: 7 },
  { min: 26, band: 6.5 },
  { min: 23, band: 6 },
  { min: 18, band: 5.5 },
  { min: 16, band: 5 },
  { min: 13, band: 4.5 },
  { min: 11, band: 4 },
  { min: 8, band: 3.5 },
  { min: 6, band: 3 },
  { min: 4, band: 2.5 },
  { min: 0, band: 2 },
];

const ACADEMIC_READING_TABLE: BandRow[] = [
  { min: 39, band: 9 },
  { min: 37, band: 8.5 },
  { min: 35, band: 8 },
  { min: 33, band: 7.5 },
  { min: 30, band: 7 },
  { min: 27, band: 6.5 },
  { min: 23, band: 6 },
  { min: 19, band: 5.5 },
  { min: 15, band: 5 },
  { min: 13, band: 4.5 },
  { min: 10, band: 4 },
  { min: 8, band: 3.5 },
  { min: 6, band: 3 },
  { min: 4, band: 2.5 },
  { min: 0, band: 2 },
];

const GENERAL_READING_TABLE: BandRow[] = [
  { min: 40, band: 9 },
  { min: 39, band: 8.5 },
  { min: 37, band: 8 },
  { min: 36, band: 7.5 },
  { min: 34, band: 7 },
  { min: 32, band: 6.5 },
  { min: 30, band: 6 },
  { min: 27, band: 5.5 },
  { min: 23, band: 5 },
  { min: 19, band: 4.5 },
  { min: 15, band: 4 },
  { min: 12, band: 3.5 },
  { min: 9, band: 3 },
  { min: 6, band: 2.5 },
  { min: 0, band: 2 },
];

function rawScoreToBand(raw: number, table: BandRow[]): number {
  const clamped = Math.max(0, Math.min(40, Math.round(raw)));
  const row = table.find((r) => clamped >= r.min);
  return row?.band ?? 0;
}

export function listeningBand(raw: number): number {
  return rawScoreToBand(raw, LISTENING_TABLE);
}

export function readingBand(raw: number, module: "ACADEMIC" | "GENERAL_TRAINING"): number {
  return rawScoreToBand(raw, module === "ACADEMIC" ? ACADEMIC_READING_TABLE : GENERAL_READING_TABLE);
}

/**
 * Official IELTS rounding: average of the 4 component bands rounds up to the
 * next half band at .25, and up to the next whole band at .75. .0 and .5
 * averages are unchanged.
 */
export function roundOverallBand(average: number): number {
  const whole = Math.floor(average);
  const frac = average - whole;
  if (frac < 0.25) return whole;
  if (frac < 0.75) return whole + 0.5;
  return whole + 1;
}

export function overallBand(scores: {
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
}): number {
  const average = (scores.listening + scores.reading + scores.writing + scores.speaking) / 4;
  return roundOverallBand(average);
}
