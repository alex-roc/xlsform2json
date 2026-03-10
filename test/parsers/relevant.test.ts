import { describe, it, expect } from 'vitest'
import { parseRelevant } from '../../src/parsers/relevant.js'

describe('parseRelevant', () => {
  it('returns null for null input', () => {
    expect(parseRelevant(null)).toBeNull()
  })

  it('returns null for empty string', () => {
    expect(parseRelevant('')).toBeNull()
    expect(parseRelevant('   ')).toBeNull()
  })

  it('parses single equality condition with single quotes', () => {
    const result = parseRelevant("${likes_pizza} = 'yes'")
    expect(result).toEqual({
      raw: "${likes_pizza} = 'yes'",
      conditions: [{ field: 'likes_pizza', operator: '=', value: 'yes' }],
      logic: null,
    })
  })

  it('parses single inequality condition', () => {
    const result = parseRelevant("${name} != ''")
    expect(result).toEqual({
      raw: "${name} != ''",
      conditions: [{ field: 'name', operator: '!=', value: '' }],
      logic: null,
    })
  })

  it('parses comparison operators', () => {
    expect(parseRelevant('${age} >= 18')).toMatchObject({
      conditions: [{ field: 'age', operator: '>=', value: '18' }],
      logic: null,
    })
    expect(parseRelevant('${age} > 0')).toMatchObject({
      conditions: [{ field: 'age', operator: '>', value: '0' }],
      logic: null,
    })
    expect(parseRelevant('${age} <= 100')).toMatchObject({
      conditions: [{ field: 'age', operator: '<=', value: '100' }],
      logic: null,
    })
    expect(parseRelevant('${age} < 65')).toMatchObject({
      conditions: [{ field: 'age', operator: '<', value: '65' }],
      logic: null,
    })
  })

  it('parses AND compound expression', () => {
    const result = parseRelevant("${a} = 'x' and ${b} != ''")
    expect(result).toEqual({
      raw: "${a} = 'x' and ${b} != ''",
      conditions: [
        { field: 'a', operator: '=', value: 'x' },
        { field: 'b', operator: '!=', value: '' },
      ],
      logic: 'and',
    })
  })

  it('parses OR compound expression', () => {
    const result = parseRelevant("${status} = 'active' or ${status} = 'pending'")
    expect(result).toEqual({
      raw: "${status} = 'active' or ${status} = 'pending'",
      conditions: [
        { field: 'status', operator: '=', value: 'active' },
        { field: 'status', operator: '=', value: 'pending' },
      ],
      logic: 'or',
    })
  })

  it('returns raw-only for complex/unparseable expression', () => {
    const result = parseRelevant('position(..) = 1')
    expect(result).toEqual({
      raw: 'position(..) = 1',
      conditions: null,
      logic: null,
    })
  })

  it('is case-insensitive for and/or', () => {
    const result = parseRelevant("${a} = '1' AND ${b} = '2'")
    expect(result?.logic).toBe('and')
    expect(result?.conditions).toHaveLength(2)
  })
})
