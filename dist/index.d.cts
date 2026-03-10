import { X as XLSFormJSON } from './output-DjO_IY0a.cjs';
export { A as AcknowledgeField, C as ChoiceOption, a as ChoicesMap, b as ComponentField, D as DateField, c as DateTimeField, d as DecimalField, F as FieldDefinition, G as GeopointField, I as IntegerField, N as NoteField, S as SelectMultipleField, e as SelectMultipleFromFileField, f as SelectOneField, g as SelectOneFromFileField, T as TextField, h as TimeField, V as ValidationDescriptor, i as VisibleWhen, j as VisibleWhenCondition } from './output-DjO_IY0a.cjs';

declare function convertXLSForm(source: string | Buffer | ArrayBuffer): Promise<XLSFormJSON>;

declare class XLSFormParseError extends Error {
    readonly rowNumber: number | null;
    readonly column: string | null;
    constructor(message: string, options?: {
        rowNumber?: number;
        column?: string;
    });
}

export { XLSFormJSON, XLSFormParseError, convertXLSForm };
