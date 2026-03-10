'use strict';

var ExcelJS = require('exceljs');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var ExcelJS__default = /*#__PURE__*/_interopDefault(ExcelJS);

// src/parsers/workbook.ts
async function loadWorkbook(source) {
  const wb = new ExcelJS__default.default.Workbook();
  if (typeof source === "string") {
    await wb.xlsx.readFile(source);
  } else {
    await wb.xlsx.load(source);
  }
  return wb;
}

// src/errors.ts
var XLSFormParseError = class _XLSFormParseError extends Error {
  constructor(message, options) {
    super(message);
    this.name = "XLSFormParseError";
    this.rowNumber = options?.rowNumber ?? null;
    this.column = options?.column ?? null;
    Object.setPrototypeOf(this, _XLSFormParseError.prototype);
  }
};

// src/parsers/survey.ts
function cellText(cell) {
  const text = cell.text;
  return text === void 0 || text === null || text === "" ? null : text.trim() || null;
}
var REQUIRED_COLUMNS = ["type", "name", "label"];
function parseSurveySheet(wb) {
  const sheet = wb.getWorksheet("survey");
  if (!sheet) {
    throw new XLSFormParseError('Missing required worksheet: "survey"');
  }
  const headerRow = sheet.getRow(1);
  const colMap = {};
  headerRow.eachCell((cell, colNumber) => {
    const text = cellText(cell);
    if (text) colMap[text.toLowerCase()] = colNumber;
  });
  for (const col of REQUIRED_COLUMNS) {
    if (!(col in colMap)) {
      throw new XLSFormParseError(`Missing required column "${col}" in survey worksheet`);
    }
  }
  const rows = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const type = cellText(row.getCell(colMap["type"] ?? 0));
    const name = cellText(row.getCell(colMap["name"] ?? 0));
    const label = cellText(row.getCell(colMap["label"] ?? 0));
    if (!type || !name || !label) return;
    const typeLower = type.toLowerCase();
    if (typeLower === "begin_group" || typeLower === "end_group" || typeLower === "begin_repeat" || typeLower === "end_repeat" || typeLower === "start" || typeLower === "end" || typeLower === "deviceid" || typeLower === "simserial" || typeLower === "subscriberid" || typeLower === "phonenumber" || typeLower === "today" || typeLower === "audit") return;
    rows.push({
      rowNumber,
      type,
      name,
      label,
      hint: colMap["hint"] ? cellText(row.getCell(colMap["hint"])) : null,
      required: colMap["required"] ? cellText(row.getCell(colMap["required"])) : null,
      constraint: colMap["constraint"] ? cellText(row.getCell(colMap["constraint"])) : null,
      constraintMessage: colMap["constraint_message"] ? cellText(row.getCell(colMap["constraint_message"])) : null,
      relevant: colMap["relevant"] ? cellText(row.getCell(colMap["relevant"])) : null,
      parameters: colMap["parameters"] ? cellText(row.getCell(colMap["parameters"])) : null
    });
  });
  return rows;
}

// src/parsers/choices.ts
function cellText2(cell) {
  const text = cell.text;
  return text === void 0 || text === null || text === "" ? null : text.trim() || null;
}
function parseChoicesSheet(wb) {
  const sheet = wb.getWorksheet("choices");
  if (!sheet) {
    return {};
  }
  const headerRow = sheet.getRow(1);
  const colMap = {};
  headerRow.eachCell((cell, colNumber) => {
    const text = cellText2(cell);
    if (text) colMap[text.toLowerCase()] = colNumber;
  });
  const required = ["list_name", "name", "label"];
  for (const col of required) {
    if (!(col in colMap)) {
      throw new XLSFormParseError(`Missing required column "${col}" in choices worksheet`);
    }
  }
  const rawRows = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const listName = cellText2(row.getCell(colMap["list_name"] ?? 0));
    const name = cellText2(row.getCell(colMap["name"] ?? 0));
    const label = cellText2(row.getCell(colMap["label"] ?? 0));
    if (!listName || !name || !label) return;
    rawRows.push({ listName, name, label });
  });
  const map = {};
  for (const row of rawRows) {
    if (!map[row.listName]) map[row.listName] = [];
    map[row.listName].push({ value: row.name, label: row.label });
  }
  return map;
}

// src/parsers/field-type.ts
var SIMPLE_TYPES = /* @__PURE__ */ new Set([
  "text",
  "integer",
  "decimal",
  "date",
  "time",
  "dateTime",
  "geopoint",
  "acknowledge",
  "note"
]);
function parseFieldType(typeStr, rowNumber) {
  const trimmed = typeStr.trim();
  if (SIMPLE_TYPES.has(trimmed)) {
    return { kind: trimmed };
  }
  const selectOneMatch = trimmed.match(/^select_one\s+(\S+)$/);
  if (selectOneMatch) {
    return { kind: "select_one", listName: selectOneMatch[1] };
  }
  const selectMultipleMatch = trimmed.match(/^select_multiple\s+(\S+)$/);
  if (selectMultipleMatch) {
    return { kind: "select_multiple", listName: selectMultipleMatch[1] };
  }
  const selectOneFromFileMatch = trimmed.match(/^select_one_from_file\s+(\S+)$/);
  if (selectOneFromFileMatch) {
    return { kind: "select_one_from_file", sourceFile: selectOneFromFileMatch[1] };
  }
  const selectMultipleFromFileMatch = trimmed.match(/^select_multiple_from_file\s+(\S+)$/);
  if (selectMultipleFromFileMatch) {
    return { kind: "select_multiple_from_file", sourceFile: selectMultipleFromFileMatch[1] };
  }
  const componentMatch = trimmed.match(/^component\s+(\S+)$/);
  if (componentMatch) {
    return { kind: "component", componentName: componentMatch[1] };
  }
  throw new XLSFormParseError(
    `Unsupported field type "${trimmed}" at row ${rowNumber}`,
    { rowNumber }
  );
}

// src/parsers/relevant.ts
var CONDITION_REGEX = /^\$\{(\w+)\}\s*(=|!=|>=|<=|>|<)\s*(?:'([^']*)'|"([^"]*)"|(\S*))$/;
function parseCondition(clause) {
  const trimmed = clause.trim();
  const match = trimmed.match(CONDITION_REGEX);
  if (!match) return null;
  const field = match[1];
  const operator = match[2];
  const value = match[3] ?? match[4] ?? match[5] ?? "";
  return { field, operator, value };
}
function parseRelevant(raw) {
  if (!raw || raw.trim() === "") return null;
  const trimmed = raw.trim();
  const andParts = trimmed.split(/ and /i);
  const orParts = trimmed.split(/ or /i);
  let logic = null;
  let parts;
  if (andParts.length > 1 && orParts.length === 1) {
    logic = "and";
    parts = andParts;
  } else if (orParts.length > 1 && andParts.length === 1) {
    logic = "or";
    parts = orParts;
  } else if (andParts.length > 1 && orParts.length > 1) {
    return { raw: trimmed, conditions: null, logic: null };
  } else {
    logic = null;
    parts = [trimmed];
  }
  const conditions = [];
  for (const part of parts) {
    const condition = parseCondition(part);
    if (!condition) {
      return { raw: trimmed, conditions: null, logic: null };
    }
    conditions.push(condition);
  }
  return {
    raw: trimmed,
    conditions,
    logic: conditions.length === 1 ? null : logic
  };
}

// src/builders/field-builder.ts
function buildValidation(row) {
  return {
    required: row.required?.toLowerCase() === "yes",
    constraint: row.constraint,
    constraintMessage: row.constraintMessage
  };
}
function parseParameters(raw) {
  if (!raw) return {};
  const result = {};
  const pairs = raw.trim().split(/\s+/);
  for (const pair of pairs) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx);
    const value = pair.slice(eqIdx + 1);
    if (key) result[key] = value;
  }
  return result;
}
function buildField(row) {
  const descriptor = parseFieldType(row.type, row.rowNumber);
  const visibleWhen = parseRelevant(row.relevant);
  const validation = buildValidation(row);
  const base = {
    name: row.name,
    label: row.label,
    hint: row.hint,
    visibleWhen,
    validation
  };
  switch (descriptor.kind) {
    case "text":
      return { ...base, type: "text" };
    case "integer":
      return { ...base, type: "integer" };
    case "decimal":
      return { ...base, type: "decimal" };
    case "date":
      return { ...base, type: "date" };
    case "time":
      return { ...base, type: "time" };
    case "dateTime":
      return { ...base, type: "dateTime" };
    case "geopoint":
      return { ...base, type: "geopoint" };
    case "acknowledge":
      return { ...base, type: "acknowledge" };
    case "note":
      return { ...base, type: "note" };
    case "select_one":
      return { ...base, type: "select_one", listName: descriptor.listName };
    case "select_multiple":
      return { ...base, type: "select_multiple", listName: descriptor.listName };
    case "select_one_from_file":
      return { ...base, type: "select_one_from_file", sourceFile: descriptor.sourceFile };
    case "select_multiple_from_file":
      return { ...base, type: "select_multiple_from_file", sourceFile: descriptor.sourceFile };
    case "component":
      return {
        ...base,
        type: "component",
        componentName: descriptor.componentName,
        props: parseParameters(row.parameters)
      };
  }
}

// src/converter.ts
async function convertXLSForm(source) {
  const wb = await loadWorkbook(source);
  const rawRows = parseSurveySheet(wb);
  const choices = parseChoicesSheet(wb);
  const fields = rawRows.map(buildField);
  return {
    version: "1",
    fields,
    choices
  };
}

exports.XLSFormParseError = XLSFormParseError;
exports.convertXLSForm = convertXLSForm;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map