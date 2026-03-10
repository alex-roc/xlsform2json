import ExcelJS from 'exceljs'

export async function loadWorkbook(
  source: string | Buffer | ArrayBuffer
): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook()

  if (typeof source === 'string') {
    await wb.xlsx.readFile(source)
  } else {
    // Buffer or ArrayBuffer — both accepted by exceljs load()
    await wb.xlsx.load(source as ArrayBuffer)
  }

  return wb
}
