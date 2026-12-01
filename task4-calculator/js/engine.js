/**
 * Calculator engine — pure functions, no DOM, no eval().
 *
 * An expression is an array of tokens: numbers (as strings, so "0." and "-0" survive while typing)
 * and operators ('+', '-', '×', '÷'). Evaluation uses the shunting-yard algorithm
 * so multiplication/division correctly bind tighter than addition/subtraction.
 */
const CalcEngine = (() => {
  const PRECEDENCE = { '+': 1, '-': 1, '×': 2, '÷': 2 }
  const isOperator = (t) => Object.hasOwn(PRECEDENCE, t)

  class CalcError extends Error {}

  function applyOp(op, a, b) {
    switch (op) {
      case '+':
        return a + b
      case '-':
        return a - b
      case '×':
        return a * b
      case '÷':
        if (b === 0) throw new CalcError('Cannot divide by zero')
        return a / b
      default:
        throw new CalcError(`Unknown operator ${op}`)
    }
  }

  /** Evaluate a token list. Trailing operators are ignored (e.g. "5 + " → 5). */
  function evaluate(tokens) {
    const list = [...tokens]
    while (list.length && isOperator(list[list.length - 1])) list.pop()
    if (!list.length) return 0

    const output = []
    const ops = []
    const reduce = () => {
      const op = ops.pop()
      const b = output.pop()
      const a = output.pop()
      output.push(applyOp(op, a, b))
    }

    for (const token of list) {
      if (isOperator(token)) {
        while (ops.length && PRECEDENCE[ops[ops.length - 1]] >= PRECEDENCE[token]) reduce()
        ops.push(token)
      } else {
        const n = Number(token)
        if (!Number.isFinite(n)) throw new CalcError('Invalid number')
        output.push(n)
      }
    }
    while (ops.length) reduce()

    const result = output[0]
    if (!Number.isFinite(result)) throw new CalcError('Result is too large')
    return normalize(result)
  }

  /** Remove floating-point noise: 0.1 + 0.2 → 0.3 */
  function normalize(n) {
    return Number.parseFloat(n.toPrecision(12))
  }

  /** Human-friendly display: thousands separators, exponent for huge/tiny values. */
  function format(value) {
    if (typeof value === 'string') {
      // Value being typed: keep trailing "." or zeros, but group the integer part.
      const negative = value.startsWith('-')
      const [int, dec] = value.replace('-', '').split('.')
      const grouped = Number(int || 0).toLocaleString('en-US')
      return `${negative ? '-' : ''}${grouped}${dec !== undefined ? `.${dec}` : ''}`
    }
    const abs = Math.abs(value)
    if (abs !== 0 && (abs >= 1e15 || abs < 1e-9)) return value.toExponential(6).replace(/\.?0+e/, 'e')
    return value.toLocaleString('en-US', { maximumFractionDigits: 10 })
  }

  return { evaluate, format, isOperator, normalize, CalcError }
})()
