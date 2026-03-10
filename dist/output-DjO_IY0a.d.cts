interface ChoiceOption {
    value: string;
    label: string;
}
type ChoicesMap = Record<string, ChoiceOption[]>;
interface ValidationDescriptor {
    required: boolean;
    constraint: string | null;
    constraintMessage: string | null;
}
interface VisibleWhenCondition {
    field: string;
    operator: '=' | '!=' | '>' | '<' | '>=' | '<=';
    value: string;
}
interface VisibleWhen {
    raw: string;
    conditions: VisibleWhenCondition[] | null;
    logic: 'and' | 'or' | null;
}
interface BaseField {
    name: string;
    label: string;
    hint: string | null;
    visibleWhen: VisibleWhen | null;
    validation: ValidationDescriptor;
}
interface TextField extends BaseField {
    type: 'text';
}
interface IntegerField extends BaseField {
    type: 'integer';
}
interface DecimalField extends BaseField {
    type: 'decimal';
}
interface DateField extends BaseField {
    type: 'date';
}
interface TimeField extends BaseField {
    type: 'time';
}
interface DateTimeField extends BaseField {
    type: 'dateTime';
}
interface GeopointField extends BaseField {
    type: 'geopoint';
}
interface AcknowledgeField extends BaseField {
    type: 'acknowledge';
}
interface NoteField extends BaseField {
    type: 'note';
}
interface SelectOneField extends BaseField {
    type: 'select_one';
    listName: string;
}
interface SelectMultipleField extends BaseField {
    type: 'select_multiple';
    listName: string;
}
interface SelectOneFromFileField extends BaseField {
    type: 'select_one_from_file';
    sourceFile: string;
}
interface SelectMultipleFromFileField extends BaseField {
    type: 'select_multiple_from_file';
    sourceFile: string;
}
interface ComponentField extends BaseField {
    type: 'component';
    componentName: string;
    props: Record<string, string>;
}
type FieldDefinition = TextField | IntegerField | DecimalField | DateField | TimeField | DateTimeField | GeopointField | AcknowledgeField | NoteField | SelectOneField | SelectMultipleField | SelectOneFromFileField | SelectMultipleFromFileField | ComponentField;
interface XLSFormJSON {
    version: '1';
    fields: FieldDefinition[];
    choices: ChoicesMap;
}

export type { AcknowledgeField as A, ChoiceOption as C, DateField as D, FieldDefinition as F, GeopointField as G, IntegerField as I, NoteField as N, SelectMultipleField as S, TextField as T, ValidationDescriptor as V, XLSFormJSON as X, ChoicesMap as a, ComponentField as b, DateTimeField as c, DecimalField as d, SelectMultipleFromFileField as e, SelectOneField as f, SelectOneFromFileField as g, TimeField as h, VisibleWhen as i, VisibleWhenCondition as j };
