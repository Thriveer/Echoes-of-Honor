export function getCurrentYear(now: Date = new Date()): number {
  return now.getFullYear()
}

export function buildYearRange(minYear: number, maxYear: number = getCurrentYear()): number[] {
  const years: number[] = []
  for (let y = maxYear; y >= minYear; y -= 1) years.push(y)
  return years
}
