import type ExcelJS from 'exceljs'
import { XLSFormParseError } from '../errors.js'
import type { ChoicesMap } from '../types/output.js'
import type { RawChoiceRow } from '../types/xlsform.js'

function cellText(cell: ExcelJS.Cell): string | null {
  const text = cell.text
  return text === undefined || text === null || text === '' ? null : text.trim() || null
}

export function parseChoicesSheet(wb: ExcelJS.Workbook): ChoicesMap {
  const sheet = wb.getWorksheet('choices')
  if (!sheet) {
    // choices sheet is optional — return empty map
    return {}
  }

  const headerRow = sheet.getRow(1)
  const colMap: Record<string, number> = {}
  headerRow.eachCell((cell, colNumber) => {
    const text = cellText(cell)
    if (text) colMap[text.toLowerCase()] = colNumber
  })

  const required = ['list_name', 'name', 'label']
  for (const col of required) {
    if (!(col in colMap)) {
      throw new XLSFormParseError(`Missing required column "${col}" in choices worksheet`)
    }
  }

  const rawRows: RawChoiceRow[] = []

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return

    const listName = cellText(row.getCell(colMap['list_name'] ?? 0))
    const name = cellText(row.getCell(colMap['name'] ?? 0))
    const label = cellText(row.getCell(colMap['label'] ?? 0))

    if (!listName || !name || !label) return

    rawRows.push({ listName, name, label })
  })

  const map: ChoicesMap = {}
  for (const row of rawRows) {
    if (!map[row.listName]) map[row.listName] = []
    map[row.listName].push({ value: row.name, label: row.label })
  }

  return map
}
