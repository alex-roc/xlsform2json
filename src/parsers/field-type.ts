import { XLSFormParseError } from '../errors.js'

export type FieldTypeDescriptor =
  | { kind: 'text' }
  | { kind: 'integer' }
  | { kind: 'decimal' }
  | { kind: 'date' }
  | { kind: 'time' }
  | { kind: 'dateTime' }
  | { kind: 'geopoint' }
  | { kind: 'acknowledge' }
  | { kind: 'note' }
  | { kind: 'select_one'; listName: string }
  | { kind: 'select_multiple'; listName: string }
  | { kind: 'select_one_from_file'; sourceFile: string }
  | { kind: 'select_multiple_from_file'; sourceFile: string }
  | { kind: 'component'; componentName: string }

const SIMPLE_TYPES = new Set([
  'text',
  'integer',
  'decimal',
  'date',
  'time',
  'dateTime',
  'geopoint',
  'acknowledge',
  'note',
])

export function parseFieldType(typeStr: string, rowNumber: number): FieldTypeDescriptor {
  const trimmed = typeStr.trim()

  if (SIMPLE_TYPES.has(trimmed)) {
    return { kind: trimmed as 'text' | 'integer' | 'decimal' | 'date' | 'time' | 'dateTime' | 'geopoint' | 'acknowledge' | 'note' }
  }

  // select_one <list_name>
  const selectOneMatch = trimmed.match(/^select_one\s+(\S+)$/)
  if (selectOneMatch) {
    return { kind: 'select_one', listName: selectOneMatch[1] }
  }

  // select_multiple <list_name>
  const selectMultipleMatch = trimmed.match(/^select_multiple\s+(\S+)$/)
  if (selectMultipleMatch) {
    return { kind: 'select_multiple', listName: selectMultipleMatch[1] }
  }

  // select_one_from_file <file>
  const selectOneFromFileMatch = trimmed.match(/^select_one_from_file\s+(\S+)$/)
  if (selectOneFromFileMatch) {
    return { kind: 'select_one_from_file', sourceFile: selectOneFromFileMatch[1] }
  }

  // select_multiple_from_file <file>
  const selectMultipleFromFileMatch = trimmed.match(/^select_multiple_from_file\s+(\S+)$/)
  if (selectMultipleFromFileMatch) {
    return { kind: 'select_multiple_from_file', sourceFile: selectMultipleFromFileMatch[1] }
  }

  // component <ComponentName>
  const componentMatch = trimmed.match(/^component\s+(\S+)$/)
  if (componentMatch) {
    return { kind: 'component', componentName: componentMatch[1] }
  }

  throw new XLSFormParseError(
    `Unsupported field type "${trimmed}" at row ${rowNumber}`,
    { rowNumber }
  )
}
