// ─── Choices ──────────────────────────────────────────────────────────────────

export interface ChoiceOption {
  value: string
  label: string
}

export type ChoicesMap = Record<string, ChoiceOption[]>

// ─── Validation ───────────────────────────────────────────────────────────────

export interface ValidationDescriptor {
  required: boolean
  constraint: string | null
  constraintMessage: string | null
}

// ─── VisibleWhen ──────────────────────────────────────────────────────────────

export interface VisibleWhenCondition {
  field: string
  operator: '=' | '!=' | '>' | '<' | '>=' | '<='
  value: string
}

export interface VisibleWhen {
  raw: string
  conditions: VisibleWhenCondition[] | null
  logic: 'and' | 'or' | null
}

// ─── Field Definitions (discriminated union) ──────────────────────────────────

interface BaseField {
  name: string
  label: string
  hint: string | null
  visibleWhen: VisibleWhen | null
  validation: ValidationDescriptor
}

export interface TextField extends BaseField {
  type: 'text'
}

export interface IntegerField extends BaseField {
  type: 'integer'
}

export interface DecimalField extends BaseField {
  type: 'decimal'
}

export interface DateField extends BaseField {
  type: 'date'
}

export interface TimeField extends BaseField {
  type: 'time'
}

export interface DateTimeField extends BaseField {
  type: 'dateTime'
}

export interface GeopointField extends BaseField {
  type: 'geopoint'
}

export interface AcknowledgeField extends BaseField {
  type: 'acknowledge'
}

export interface NoteField extends BaseField {
  type: 'note'
}

export interface SelectOneField extends BaseField {
  type: 'select_one'
  listName: string
}

export interface SelectMultipleField extends BaseField {
  type: 'select_multiple'
  listName: string
}

export interface SelectOneFromFileField extends BaseField {
  type: 'select_one_from_file'
  sourceFile: string
}

export interface SelectMultipleFromFileField extends BaseField {
  type: 'select_multiple_from_file'
  sourceFile: string
}

export interface ComponentField extends BaseField {
  type: 'component'
  componentName: string
  props: Record<string, string>
}

export type FieldDefinition =
  | TextField
  | IntegerField
  | DecimalField
  | DateField
  | TimeField
  | DateTimeField
  | GeopointField
  | AcknowledgeField
  | NoteField
  | SelectOneField
  | SelectMultipleField
  | SelectOneFromFileField
  | SelectMultipleFromFileField
  | ComponentField

// ─── Top-level output ─────────────────────────────────────────────────────────

export interface XLSFormJSON {
  version: '1'
  fields: FieldDefinition[]
  choices: ChoicesMap
}
