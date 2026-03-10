import { describe, it, expect } from 'vitest'
import { parseFieldType } from '../../src/parsers/field-type.js'
import { XLSFormParseError } from '../../src/errors.js'

describe('parseFieldType', () => {
  it('parses simple types', () => {
    expect(parseFieldType('text', 2)).toEqual({ kind: 'text' })
    expect(parseFieldType('integer', 2)).toEqual({ kind: 'integer' })
    expect(parseFieldType('decimal', 2)).toEqual({ kind: 'decimal' })
    expect(parseFieldType('date', 2)).toEqual({ kind: 'date' })
    expect(parseFieldType('time', 2)).toEqual({ kind: 'time' })
    expect(parseFieldType('dateTime', 2)).toEqual({ kind: 'dateTime' })
    expect(parseFieldType('geopoint', 2)).toEqual({ kind: 'geopoint' })
    expect(parseFieldType('acknowledge', 2)).toEqual({ kind: 'acknowledge' })
    expect(parseFieldType('note', 2)).toEqual({ kind: 'note' })
  })

  it('parses select_one with list name', () => {
    expect(parseFieldType('select_one gender', 2)).toEqual({ kind: 'select_one', listName: 'gender' })
    expect(parseFieldType('select_one   country', 3)).toEqual({ kind: 'select_one', listName: 'country' })
  })

  it('parses select_multiple with list name', () => {
    expect(parseFieldType('select_multiple tags', 2)).toEqual({ kind: 'select_multiple', listName: 'tags' })
  })

  it('parses select_one_from_file', () => {
    expect(parseFieldType('select_one_from_file facilities.csv', 2)).toEqual({
      kind: 'select_one_from_file',
      sourceFile: 'facilities.csv',
    })
  })

  it('parses select_multiple_from_file', () => {
    expect(parseFieldType('select_multiple_from_file items.csv', 2)).toEqual({
      kind: 'select_multiple_from_file',
      sourceFile: 'items.csv',
    })
  })

  it('parses component type', () => {
    expect(parseFieldType('component ConsentBanner', 2)).toEqual({
      kind: 'component',
      componentName: 'ConsentBanner',
    })
  })

  it('throws XLSFormParseError for unsupported types', () => {
    expect(() => parseFieldType('unknown_type', 5)).toThrowError(XLSFormParseError)
    expect(() => parseFieldType('begin_group', 5)).toThrowError(XLSFormParseError)
  })

  it('includes row number in error', () => {
    try {
      parseFieldType('bogus', 7)
    } catch (e) {
      expect(e).toBeInstanceOf(XLSFormParseError)
      expect((e as XLSFormParseError).rowNumber).toBe(7)
    }
  })
})
