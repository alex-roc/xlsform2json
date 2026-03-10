'use strict';

var yup = require('yup');

function _interopNamespace(e) {
  if (e && e.__esModule) return e;
  var n = Object.create(null);
  if (e) {
    Object.keys(e).forEach(function (k) {
      if (k !== 'default') {
        var d = Object.getOwnPropertyDescriptor(e, k);
        Object.defineProperty(n, k, d.get ? d : {
          enumerable: true,
          get: function () { return e[k]; }
        });
      }
    });
  }
  n.default = e;
  return Object.freeze(n);
}

var yup__namespace = /*#__PURE__*/_interopNamespace(yup);

// src/builders/yup-schema-builder.ts
function buildFieldSchema(field) {
  let schema;
  switch (field.type) {
    case "integer":
      schema = yup__namespace.number().integer();
      break;
    case "decimal":
      schema = yup__namespace.number();
      break;
    case "text":
    case "date":
    case "time":
    case "dateTime":
    case "geopoint":
    case "note":
      schema = yup__namespace.string();
      break;
    case "acknowledge":
      schema = yup__namespace.string().oneOf(["OK"]);
      break;
    case "select_one":
    case "select_one_from_file":
      schema = yup__namespace.string();
      break;
    case "select_multiple":
    case "select_multiple_from_file":
      schema = yup__namespace.array().of(yup__namespace.string());
      break;
    case "component":
      schema = yup__namespace.mixed();
      break;
  }
  if (field.validation.required) {
    schema = schema.required();
  }
  if (field.validation.constraint !== null) {
    console.warn(
      `[xlsform2json] Field "${field.name}" has a constraint expression that cannot be converted to Yup in v1: "${field.validation.constraint}"`
    );
  }
  return schema;
}
function buildYupSchema(form) {
  const shape = {};
  for (const field of form.fields) {
    shape[field.name] = buildFieldSchema(field);
  }
  return yup__namespace.object(shape);
}

exports.buildYupSchema = buildYupSchema;
//# sourceMappingURL=yup.cjs.map
//# sourceMappingURL=yup.cjs.map