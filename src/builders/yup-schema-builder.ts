import * as yup from 'yup'
import type { XLSFormJSON, FieldDefinition } from '../types/output.js'

function buildFieldSchema(field: FieldDefinition): yup.Schema {
  let schema: yup.Schema

  switch (field.type) {
    case 'integer':
      schema = yup.number().integer()
      break
    case 'decimal':
      schema = yup.number()
      break
    case 'text':
    case 'date':
    case 'time':
    case 'dateTime':
    case 'geopoint':
    case 'note':
      schema = yup.string()
      break
    case 'acknowledge':
      schema = yup.string().oneOf(['OK'])
      break
    case 'select_one':
    case 'select_one_from_file':
      schema = yup.string()
      break
    case 'select_multiple':
    case 'select_multiple_from_file':
      schema = yup.array().of(yup.string() as yup.Schema)
      break
    case 'component':
      schema = yup.mixed()
      break
  }

  if (field.validation.required) {
    schema = schema.required()
  }

  if (field.validation.constraint !== null) {
    console.warn(
      `[xlsform2json] Field "${field.name}" has a constraint expression that cannot be converted to Yup in v1: "${field.validation.constraint}"`
    )
  }

  return schema
}

export function buildYupSchema(form: XLSFormJSON): yup.ObjectSchema<Record<string, unknown>> {
  const shape: Record<string, yup.Schema> = {}

  for (const field of form.fields) {
    shape[field.name] = buildFieldSchema(field)
  }

  return yup.object(shape)
}
