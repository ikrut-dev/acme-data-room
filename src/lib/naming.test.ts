import { describe, expect, it } from 'vitest'
import { hasDuplicateName, makeUniqueFileName, normalizeName } from './naming'

describe('naming utilities', () => {
  it('normalizes surrounding and repeated whitespace', () => {
    expect(normalizeName('  Material   Contracts  ')).toBe('Material Contracts')
  })

  it('detects duplicate names case-insensitively', () => {
    expect(hasDuplicateName('Financials.PDF', ['financials.pdf'])).toBe(true)
  })

  it('keeps an available file name unchanged', () => {
    expect(makeUniqueFileName('report.pdf', ['schedule.pdf'])).toBe('report.pdf')
  })

  it('adds a numbered suffix before the extension', () => {
    expect(makeUniqueFileName('report.pdf', ['report.pdf'])).toBe('report (1).pdf')
  })

  it('finds the next available duplicate suffix', () => {
    expect(makeUniqueFileName('report.pdf', ['report.pdf', 'report (1).pdf', 'REPORT (2).PDF'])).toBe('report (3).pdf')
  })
})
