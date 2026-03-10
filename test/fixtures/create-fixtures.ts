/**
 * Run this script once to generate the .xlsx test fixtures:
 *   npx tsx test/fixtures/create-fixtures.ts
 */
import ExcelJS from 'exceljs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function createSimpleForm() {
  const wb = new ExcelJS.Workbook()

  // survey sheet
  const survey = wb.addWorksheet('survey')
  survey.addRow(['type', 'name', 'label', 'hint', 'required', 'constraint', 'constraint_message', 'relevant'])
  survey.addRow(['text', 'full_name', 'Full name', 'Your legal name', 'yes', null, null, null])
  survey.addRow(['integer', 'patient_age', 'Patient age', 'In full years', 'yes', '. >= 0 and . <= 150', 'Age must be 0-150', null])
  survey.addRow(['decimal', 'weight_kg', 'Weight (kg)', null, 'no', null, null, null])
  survey.addRow(['date', 'visit_date', 'Visit date', null, 'yes', null, null, null])
  survey.addRow(['select_one gender', 'gender', 'Gender', null, 'yes', null, null, null])
  survey.addRow(['select_multiple symptoms', 'symptoms', 'Symptoms', null, 'no', null, null, null])
  survey.addRow(['select_one_from_file facilities.csv', 'facility', 'Health facility', null, 'no', null, null, null])
  survey.addRow(['text', 'notes', 'Additional notes', null, 'no', null, null, "${gender} = 'male'"])
  survey.addRow(['text', 'extra', 'Extra', null, 'no', null, null, "${patient_age} >= 18 and ${gender} = 'male'"])

  // choices sheet
  const choices = wb.addWorksheet('choices')
  choices.addRow(['list_name', 'name', 'label'])
  choices.addRow(['gender', 'male', 'Male'])
  choices.addRow(['gender', 'female', 'Female'])
  choices.addRow(['symptoms', 'fever', 'Fever'])
  choices.addRow(['symptoms', 'cough', 'Cough'])
  choices.addRow(['symptoms', 'fatigue', 'Fatigue'])

  await wb.xlsx.writeFile(path.join(__dirname, 'simple-form.xlsx'))
  console.log('Created simple-form.xlsx')
}

async function createComponentForm() {
  const wb = new ExcelJS.Workbook()

  const survey = wb.addWorksheet('survey')
  survey.addRow(['type', 'name', 'label', 'hint', 'required', 'constraint', 'constraint_message', 'relevant', 'parameters'])
  survey.addRow(['component ConsentBanner', 'consent_banner', 'Informed Consent', null, 'no', null, null, null, 'variant=warning'])
  survey.addRow(['text', 'consent_name', 'Your name', null, 'yes', null, null, null, null])
  survey.addRow(['acknowledge', 'confirmed', 'I agree to the terms', null, 'yes', null, null, null, null])

  // No choices sheet needed
  await wb.xlsx.writeFile(path.join(__dirname, 'component-form.xlsx'))
  console.log('Created component-form.xlsx')
}

await createSimpleForm()
await createComponentForm()
