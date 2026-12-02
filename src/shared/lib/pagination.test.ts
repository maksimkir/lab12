import { describe, expect, it } from 'vitest'
import { getPageItems } from './pagination'

describe('getPageItems', () => {
  it('shows neighbours and gaps', () => {
    expect(getPageItems(1, 1)).toEqual([1])
    expect(getPageItems(1, 3)).toEqual([1, 2, 3])
    expect(getPageItems(6, 12)).toEqual([1, 'gap', 5, 6, 7, 'gap', 12])
    expect(getPageItems(12, 12)).toEqual([1, 'gap', 11, 12])
  })
})
