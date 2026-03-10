import { parseFieldType } from '../parsers/field-type.js'
import { parseRelevant } from '../parsers/relevant.js'
import type { FieldDefinition, ValidationDescriptor } from '../types/output.js'
import type { RawSurveyRow } from '../types/xlsform.js'

function buildValidation(row: RawSurveyRow): ValidationDescriptor {
  return {
    required: row.required?.toLowerCase() === 'yes',
    constraint: row.constraint,
    constraintMessage: row.constraintMessage,
  }
}

function parseParameters(raw: string | null): Record<string, string> {
  if (!raw) return {}
  const result: Record<string, string> = {}
  const pairs = raw.trim().split(/\s+/)
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=')
    if (eqIdx === -1) continue
    const key = pair.slice(0, eqIdx)
    const value = pair.slice(eqIdx + 1)
    if (key) result[key] = value
  }
  return result
}

export function buildField(row: RawSurveyRow): FieldDefinition {
  const descriptor = parseFieldType(row.type, row.rowNumber)
  const visibleWhen = parseRelevant(row.relevant)
  const validation = buildValidation(row)

  const base = {
    name: row.name,
    label: row.label,
    hint: row.hint,
    visibleWhen,
    validation,
  }

  switch (descriptor.kind) {
    case 'text':
      return { ...base, type: 'text' }
    case 'integer':
      return { ...base, type: 'integer' }
    case 'decimal':
      return { ...base, type: 'decimal' }
    case 'date':
      return { ...base, type: 'date' }
    case 'time':
      return { ...base, type: 'time' }
    case 'dateTime':
      return { ...base, type: 'dateTime' }
    case 'geopoint':
      return { ...base, type: 'geopoint' }
    case 'acknowledge':
      return { ...base, type: 'acknowledge' }
    case 'note':
      return { ...base, type: 'note' }
    case 'select_one':
      return { ...base, type: 'select_one', listName: descriptor.listName }
    case 'select_multiple':
      return { ...base, type: 'select_multiple', listName: descriptor.listName }
    case 'select_one_from_file':
      return { ...base, type: 'select_one_from_file', sourceFile: descriptor.sourceFile }
    case 'select_multiple_from_file':
      return { ...base, type: 'select_multiple_from_file', sourceFile: descriptor.sourceFile }
    case 'component':
      return {
        ...base,
        type: 'component',
        componentName: descriptor.componentName,
        props: parseParameters(row.parameters),
      }
  }
}
