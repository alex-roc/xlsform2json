export class XLSFormParseError extends Error {
  readonly rowNumber: number | null
  readonly column: string | null

  constructor(message: string, options?: { rowNumber?: number; column?: string }) {
    super(message)
    this.name = 'XLSFormParseError'
    this.rowNumber = options?.rowNumber ?? null
    this.column = options?.column ?? null

    // Maintain proper prototype chain in transpiled code
    Object.setPrototypeOf(this, XLSFormParseError.prototype)
  }
}
