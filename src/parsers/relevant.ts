import type { VisibleWhen, VisibleWhenCondition } from '../types/output.js'

type Operator = '=' | '!=' | '>=' | '<=' | '>' | '<'

// Matches: ${field_name} op 'value'  OR  ${field_name} op value
const CONDITION_REGEX = /^\$\{(\w+)\}\s*(=|!=|>=|<=|>|<)\s*(?:'([^']*)'|"([^"]*)"|(\S*))$/

function parseCondition(clause: string): VisibleWhenCondition | null {
  const trimmed = clause.trim()
  const match = trimmed.match(CONDITION_REGEX)
  if (!match) return null

  const field = match[1]
  const operator = match[2] as Operator
  // value can be in single quotes (match[3]), double quotes (match[4]), or bare (match[5])
  const value = match[3] ?? match[4] ?? match[5] ?? ''

  return { field, operator, value }
}

export function parseRelevant(raw: string | null): VisibleWhen | null {
  if (!raw || raw.trim() === '') return null

  const trimmed = raw.trim()

  // Determine logic by splitting on " and " / " or "
  const andParts = trimmed.split(/ and /i)
  const orParts = trimmed.split(/ or /i)

  let logic: 'and' | 'or' | null = null
  let parts: string[]

  if (andParts.length > 1 && orParts.length === 1) {
    logic = 'and'
    parts = andParts
  } else if (orParts.length > 1 && andParts.length === 1) {
    logic = 'or'
    parts = orParts
  } else if (andParts.length > 1 && orParts.length > 1) {
    // Mixed — treat as unparseable
    return { raw: trimmed, conditions: null, logic: null }
  } else {
    // Single clause
    logic = null
    parts = [trimmed]
  }

  const conditions: VisibleWhenCondition[] = []
  for (const part of parts) {
    const condition = parseCondition(part)
    if (!condition) {
      return { raw: trimmed, conditions: null, logic: null }
    }
    conditions.push(condition)
  }

  return {
    raw: trimmed,
    conditions,
    logic: conditions.length === 1 ? null : logic,
  }
}
