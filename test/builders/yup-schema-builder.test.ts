import { describe, it, expect, vi } from 'vitest'
import { buildYupSchema } from '../../src/builders/yup-schema-builder.js'
import type { XLSFormJSON } from '../../src/types/output.js'

const makeForm = (fields: XLSFormJSON['fields']): XLSFormJSON => ({
  version: '1',
  fields,
  choices: {},
})

describe('buildYupSchema', () => {
  it('creates a yup object schema with field names as keys', () => {
    const form = makeForm([
      {
        type: 'text',
        name: 'full_name',
        label: 'Full name',
        hint: null,
        visibleWhen: null,
        validation: { required: true, constraint: null, constraintMessage: null },
      },
    ])
    const schema = buildYupSchema(form)
    expect(schema.fields).toHaveProperty('full_name')
  })

  it('validates required fields', async () => {
    const form = makeForm([
      {
        type: 'text',
        name: 'full_name',
        label: 'Full name',
        hint: null,
        visibleWhen: null,
        validation: { required: true, constraint: null, constraintMessage: null },
      },
    ])
    const schema = buildYupSchema(form)
    await expect(schema.validate({ full_name: '' })).rejects.toThrow()
    await expect(schema.validate({ full_name: 'Alice' })).resolves.toBeDefined()
  })

  it('validates integer fields', async () => {
    const form = makeForm([
      {
        type: 'integer',
        name: 'age',
        label: 'Age',
        hint: null,
        visibleWhen: null,
        validation: { required: false, constraint: null, constraintMessage: null },
      },
    ])
    const schema = buildYupSchema(form)
    await expect(schema.validate({ age: 25 })).resolves.toBeDefined()
    await expect(schema.validate({ age: 25.5 })).rejects.toThrow()
  })

  it('validates decimal fields', async () => {
    const form = makeForm([
      {
        type: 'decimal',
        name: 'weight',
        label: 'Weight',
        hint: null,
        visibleWhen: null,
        validation: { required: false, constraint: null, constraintMessage: null },
      },
    ])
    const schema = buildYupSchema(form)
    await expect(schema.validate({ weight: 72.5 })).resolves.toBeDefined()
  })

  it('validates select_multiple as array', async () => {
    const form = makeForm([
      {
        type: 'select_multiple',
        name: 'symptoms',
        label: 'Symptoms',
        hint: null,
        listName: 'symptoms',
        visibleWhen: null,
        validation: { required: false, constraint: null, constraintMessage: null },
      },
    ])
    const schema = buildYupSchema(form)
    await expect(schema.validate({ symptoms: ['fever', 'cough'] })).resolves.toBeDefined()
  })

  it('validates acknowledge as string oneOf OK', async () => {
    const form = makeForm([
      {
        type: 'acknowledge',
        name: 'confirmed',
        label: 'Confirmed',
        hint: null,
        visibleWhen: null,
        validation: { required: true, constraint: null, constraintMessage: null },
      },
    ])
    const schema = buildYupSchema(form)
    await expect(schema.validate({ confirmed: 'OK' })).resolves.toBeDefined()
    await expect(schema.validate({ confirmed: 'yes' })).rejects.toThrow()
  })

  it('emits console.warn for fields with constraint', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const form = makeForm([
      {
        type: 'integer',
        name: 'age',
        label: 'Age',
        hint: null,
        visibleWhen: null,
        validation: { required: false, constraint: '. >= 0', constraintMessage: null },
      },
    ])
    buildYupSchema(form)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('. >= 0'))
    warn.mockRestore()
  })
})
