import { evaluate, lusolve } from 'mathjs'

function formatNumber(value: number): string {
  if (Number.isInteger(value)) {
    return value.toString()
  }
  return parseFloat(value.toPrecision(12)).toString()
}

function formatResult(value: unknown): string {
  if (typeof value === 'number') {
    return formatNumber(value)
  }
  return String(value)
}

function normalize(expr: string): string {
  return expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/＋/g, '+')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√/g, 'sqrt')
    .replace(/π/g, 'pi')
}

function tryEvaluate(expr: string): { result: string; error?: string } {
  const value = evaluate(expr)
  return { result: formatResult(value) }
}

/**
 * Extract single-letter variables from an expression.
 * Skips letters that are part of longer words (e.g. sqrt, sin, cos).
 */
function extractVariables(expressions: string[]): string[] {
  const varSet = new Set<string>()
  for (const expr of expressions) {
    const normalized = normalize(expr.trim())
    const matches = normalized.match(/(?<![a-zA-Z])[a-zA-Z](?![a-zA-Z])/g)
    if (matches) matches.forEach((v) => varSet.add(v))
  }
  return Array.from(varSet).sort()
}

/**
 * Check if multiple expressions form a system of equations
 * (all contain "=" and have letter variables).
 */
export function isSystemOfEquations(expressions: string[]): boolean {
  if (expressions.length < 2) return false
  return expressions.every((expr) => {
    const n = normalize(expr.trim())
    return n.includes('=') && /(?<![a-zA-Z])[a-zA-Z](?![a-zA-Z])/.test(n)
  })
}

/**
 * Solve a system of linear equations using mathjs lusolve.
 * e.g. ["3x-4y=2", "7x-10y=4"] → "x = 2\ny = 1"
 */
export function solveSystem(equations: string[]): { result: string; error?: string } {
  try {
    const normalizedExprs: string[] = []

    for (const eq of equations) {
      const n = normalize(eq.trim())
      const parts = n.split('=')
      if (parts.length !== 2) return { result: '', error: '算式格式錯誤' }
      const left = parts[0].trim()
      const right = parts[1].trim()
      // Rearrange to "left - (right) = 0"
      normalizedExprs.push(`(${left}) - (${right})`)
    }

    const variables = extractVariables(equations)
    if (variables.length === 0) return { result: '', error: '找不到變數' }
    if (variables.length !== equations.length) {
      return {
        result: '',
        error: `方程式數量 (${equations.length}) 與變數數量 (${variables.length}) 不符`
      }
    }

    // Build coefficient matrix A and constant vector b
    // For linear f(vars) = 0: coeff_i = f(v_i=1, rest=0) - f(all=0)
    const A: number[][] = []
    const b: number[] = []

    const zeroScope: Record<string, number> = {}
    variables.forEach((v) => (zeroScope[v] = 0))

    for (const expr of normalizedExprs) {
      const f0 = evaluate(expr, { ...zeroScope }) as number
      const row: number[] = []

      for (const v of variables) {
        const scope = { ...zeroScope, [v]: 1 }
        const f1 = evaluate(expr, scope) as number
        row.push(f1 - f0)
      }

      A.push(row)
      b.push(-f0)
    }

    const solution = lusolve(A, b) as number[][]

    const parts = variables.map((v, i) => {
      const val = solution[i][0] as number
      return `${v} = ${formatNumber(val)}`
    })

    return { result: parts.join('\n') }
  } catch (err) {
    const msg = err instanceof Error ? err.message : '求解失敗'
    return { result: '', error: msg }
  }
}

/**
 * Safely evaluate a single math expression using mathjs.
 */
export function safeEvaluate(expression: string): { result: string; error?: string } {
  try {
    let expr = normalize(expression.trim())

    if (!expr) {
      return { result: '', error: 'Empty expression' }
    }

    // If expression contains "=", split and try both sides
    if (expr.includes('=')) {
      const eqIndex = expr.indexOf('=')
      const left = expr.substring(0, eqIndex).trim()
      const right = expr.substring(eqIndex + 1).trim().replace(/^[?？]\s*$/, '')

      // Try right side first (often the answer, e.g. "A+B = 11/12")
      if (right && right !== '?' && right !== '？') {
        try {
          return tryEvaluate(right)
        } catch {
          // right side failed, try left
        }
      }

      // Try left side (e.g. "3+5 = ?")
      if (left) {
        try {
          return tryEvaluate(left)
        } catch {
          // both sides failed
        }
      }

      return { result: '', error: '無法計算此算式' }
    }

    // No "=" sign, evaluate directly
    return tryEvaluate(expr)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Evaluation error'
    return { result: '', error: msg }
  }
}
