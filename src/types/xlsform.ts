// Raw row types parsed from the Excel worksheets before normalization

export interface RawSurveyRow {
  rowNumber: number
  type: string
  name: string
  label: string
  hint: string | null
  required: string | null
  constraint: string | null
  constraintMessage: string | null
  relevant: string | null
  parameters: string | null
}

export interface RawChoiceRow {
  listName: string
  name: string
  label: string
}
