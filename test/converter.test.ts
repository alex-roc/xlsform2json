import { describe, it, expect } from 'vitest'
import path from 'path'
import { fileURLToPath } from 'url'
import { convertXLSForm } from '../src/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const fixture = (name: string) => path.join(__dirname, 'fixtures', name)

describe('convertXLSForm – simple-form.xlsx', () => {
  it('returns version "1"', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    expect(result.version).toBe('1')
  })

  it('parses all survey rows', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    expect(result.fields.length).toBeGreaterThan(0)
  })

  it('parses text field correctly', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    const nameField = result.fields.find(f => f.name === 'full_name')
    expect(nameField).toBeDefined()
    expect(nameField?.type).toBe('text')
    expect(nameField?.label).toBe('Full name')
    expect(nameField?.hint).toBe('Your legal name')
    expect(nameField?.validation.required).toBe(true)
  })

  it('parses integer field with constraint', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    const ageField = result.fields.find(f => f.name === 'patient_age')
    expect(ageField?.type).toBe('integer')
    expect(ageField?.validation.constraint).toBe('. >= 0 and . <= 150')
    expect(ageField?.validation.constraintMessage).toBe('Age must be 0-150')
  })

  it('parses select_one field with listName', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    const genderField = result.fields.find(f => f.name === 'gender')
    expect(genderField?.type).toBe('select_one')
    if (genderField?.type === 'select_one') {
      expect(genderField.listName).toBe('gender')
    }
  })

  it('parses select_multiple field', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    const f = result.fields.find(f => f.name === 'symptoms')
    expect(f?.type).toBe('select_multiple')
  })

  it('parses select_one_from_file field', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    const f = result.fields.find(f => f.name === 'facility')
    expect(f?.type).toBe('select_one_from_file')
    if (f?.type === 'select_one_from_file') {
      expect(f.sourceFile).toBe('facilities.csv')
    }
  })

  it('parses choices map', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    expect(result.choices.gender).toHaveLength(2)
    expect(result.choices.gender[0]).toEqual({ value: 'male', label: 'Male' })
    expect(result.choices.symptoms).toHaveLength(3)
  })

  it('parses simple visibleWhen (single condition)', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    const notes = result.fields.find(f => f.name === 'notes')
    expect(notes?.visibleWhen).toMatchObject({
      conditions: [{ field: 'gender', operator: '=', value: 'male' }],
      logic: null,
    })
  })

  it('parses compound AND visibleWhen', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    const extra = result.fields.find(f => f.name === 'extra')
    expect(extra?.visibleWhen?.logic).toBe('and')
    expect(extra?.visibleWhen?.conditions).toHaveLength(2)
  })

  it('returns null visibleWhen when relevant column is empty', async () => {
    const result = await convertXLSForm(fixture('simple-form.xlsx'))
    const nameField = result.fields.find(f => f.name === 'full_name')
    expect(nameField?.visibleWhen).toBeNull()
  })
})

describe('convertXLSForm – component-form.xlsx', () => {
  it('parses component field with props', async () => {
    const result = await convertXLSForm(fixture('component-form.xlsx'))
    const banner = result.fields.find(f => f.name === 'consent_banner')
    expect(banner?.type).toBe('component')
    if (banner?.type === 'component') {
      expect(banner.componentName).toBe('ConsentBanner')
      expect(banner.props).toEqual({ variant: 'warning' })
    }
  })

  it('parses acknowledge field', async () => {
    const result = await convertXLSForm(fixture('component-form.xlsx'))
    const f = result.fields.find(f => f.name === 'confirmed')
    expect(f?.type).toBe('acknowledge')
    expect(f?.validation.required).toBe(true)
  })

  it('returns empty choices for form without choices sheet', async () => {
    const result = await convertXLSForm(fixture('component-form.xlsx'))
    expect(result.choices).toEqual({})
  })
})
