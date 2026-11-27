// Only lay out already classified reference bounds for charts and cards.
export function displayRange(min: number | null, max: number | null) {
  return min != null && max != null && min <= max ? { min, max } : null;
}
