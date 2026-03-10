import { loadWorkbook } from './parsers/workbook.js'
import { parseSurveySheet } from './parsers/survey.js'
import { parseChoicesSheet } from './parsers/choices.js'
import { buildField } from './builders/field-builder.js'
import type { XLSFormJSON } from './types/output.js'

export async function convertXLSForm(
  source: string | Buffer | ArrayBuffer
): Promise<XLSFormJSON> {
  const wb = await loadWorkbook(source)
  const rawRows = parseSurveySheet(wb)
  const choices = parseChoicesSheet(wb)
  const fields = rawRows.map(buildField)

  return {
    version: '1',
    fields,
    choices,
  }
}
