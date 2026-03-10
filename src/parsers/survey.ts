import type ExcelJS from 'exceljs'
import { XLSFormParseError } from '../errors.js'
import type { RawSurveyRow } from '../types/xlsform.js'

function cellText(cell: ExcelJS.Cell): string | null {
  // cell.text is ExcelJS's built-in string representation of any cell value
  const text = cell.text
  return text === undefined || text === null || text === '' ? null : text.trim() || null
}

const REQUIRED_COLUMNS = ['type', 'name', 'label'] as const

export function parseSurveySheet(wb: ExcelJS.Workbook): RawSurveyRow[] {
  const sheet = wb.getWorksheet('survey')
  if (!sheet) {
    throw new XLSFormParseError('Missing required worksheet: "survey"')
  }

  // Build column index map from header row (row 1)
  const headerRow = sheet.getRow(1)
  const colMap: Record<string, number> = {}
  headerRow.eachCell((cell, colNumber) => {
    const text = cellText(cell)
    if (text) colMap[text.toLowerCase()] = colNumber
  })

  for (const col of REQUIRED_COLUMNS) {
    if (!(col in colMap)) {
      throw new XLSFormParseError(`Missing required column "${col}" in survey worksheet`)
    }
  }

  const rows: RawSurveyRow[] = []

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return // skip header

    const type = cellText(row.getCell(colMap['type'] ?? 0))
    const name = cellText(row.getCell(colMap['name'] ?? 0))
    const label = cellText(row.getCell(colMap['label'] ?? 0))

    // Skip empty rows and structural rows (begin_group, end_group, etc.)
    if (!type || !name || !label) return

    // Skip structural / meta rows
    const typeLower = type.toLowerCase()
    if (
      typeLower === 'begin_group' ||
      typeLower === 'end_group' ||
      typeLower === 'begin_repeat' ||
      typeLower === 'end_repeat' ||
      typeLower === 'start' ||
      typeLower === 'end' ||
      typeLower === 'deviceid' ||
      typeLower === 'simserial' ||
      typeLower === 'subscriberid' ||
      typeLower === 'phonenumber' ||
      typeLower === 'today' ||
      typeLower === 'audit'
    ) return

    rows.push({
      rowNumber,
      type,
      name,
      label,
      hint: colMap['hint'] ? cellText(row.getCell(colMap['hint'])) : null,
      required: colMap['required'] ? cellText(row.getCell(colMap['required'])) : null,
      constraint: colMap['constraint'] ? cellText(row.getCell(colMap['constraint'])) : null,
      constraintMessage:
        colMap['constraint_message'] ? cellText(row.getCell(colMap['constraint_message'])) : null,
      relevant: colMap['relevant'] ? cellText(row.getCell(colMap['relevant'])) : null,
      parameters: colMap['parameters'] ? cellText(row.getCell(colMap['parameters'])) : null,
    })
  })

  return rows
}
