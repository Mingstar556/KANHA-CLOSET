// Cambodian boutique sizing matrix mapping Weight (kg) x Height (cm) -> S | M | L | XL

export const WEIGHT_BANDS = [
  { id: 'w1', label: '38–45 kg', min: 38, max: 45 },
  { id: 'w2', label: '46–52 kg', min: 46, max: 52 },
  { id: 'w3', label: '53–59 kg', min: 53, max: 59 },
  { id: 'w4', label: '60–67 kg', min: 60, max: 67 },
  { id: 'w5', label: '68–80 kg', min: 68, max: 80 },
];

export const HEIGHT_BANDS = [
  { id: 'h1', label: '145–153 cm', min: 145, max: 153 },
  { id: 'h2', label: '154–160 cm', min: 154, max: 160 },
  { id: 'h3', label: '161–167 cm', min: 161, max: 167 },
  { id: 'h4', label: '168–178 cm', min: 168, max: 178 },
];

// Row = weight band (light -> heavier), Col = height band (shorter -> taller)
export const SIZE_MATRIX = [
  ['S', 'S', 'S', 'M'],
  ['S', 'M', 'M', 'M'],
  ['M', 'M', 'L', 'L'],
  ['L', 'L', 'L', 'XL'],
  ['XL', 'XL', 'XL', 'XL'],
];

export function recommendSize(weightKg, heightCm) {
  const wIdx = WEIGHT_BANDS.findIndex((b) => weightKg <= b.max);
  const resolvedW = wIdx === -1 ? WEIGHT_BANDS.length - 1 : wIdx;
  const hIdx = HEIGHT_BANDS.findIndex((b) => heightCm <= b.max);
  const resolvedH = hIdx === -1 ? HEIGHT_BANDS.length - 1 : hIdx;

  // Handle inputs smaller than first band gracefully
  const finalW = weightKg < WEIGHT_BANDS[0].min ? 0 : resolvedW;
  const finalH = heightCm < HEIGHT_BANDS[0].min ? 0 : resolvedH;

  return {
    size: SIZE_MATRIX[finalW][finalH],
    weightIndex: finalW,
    heightIndex: finalH,
    bust:
      SIZE_MATRIX[finalW][finalH] === 'S'
        ? '78–83 cm'
        : SIZE_MATRIX[finalW][finalH] === 'M'
          ? '84–88 cm'
          : SIZE_MATRIX[finalW][finalH] === 'L'
            ? '89–94 cm'
            : '95–102 cm',
    waist:
      SIZE_MATRIX[finalW][finalH] === 'S'
        ? '62–66 cm'
        : SIZE_MATRIX[finalW][finalH] === 'M'
          ? '67–71 cm'
          : SIZE_MATRIX[finalW][finalH] === 'L'
            ? '72–77 cm'
            : '78–85 cm',
  };
}
