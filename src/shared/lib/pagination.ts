/** Номери сторінок навколо поточної: 1 … 4 5 6 … 12. */
export function getPageItems(page: number, totalPages: number): Array<number | 'gap'> {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages].filter((item) => item >= 1 && item <= totalPages).sort((a, b) => a - b)
  return sorted.flatMap((item, index) => (index > 0 && item - sorted[index - 1] > 1 ? ['gap' as const, item] : [item]))
}
