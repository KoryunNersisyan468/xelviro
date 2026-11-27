// Safe recursive-descent mathematical expression evaluator (never uses eval or Function)

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'paren'; value: '(' | ')' }
  | { type: 'comma' };

function tokenizeMath(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.replace(/\s+/g, '');

  while (i < s.length) {
    const ch = s[i]!;
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < s.length && /[0-9.eE]/.test(s[i]!)) {
        numStr += s[i]!;
        i += 1;
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) throw new Error(`Invalid number: ${numStr}`);
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i]!)) {
        id += s[i]!;
        i += 1;
      }
      tokens.push({ type: 'id', value: id.toLowerCase() });
      continue;
    }
    if ('+-*/^%!'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i += 1;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i += 1;
      continue;
    }
    throw new Error(`Unsupported character: ${ch}`);
  }
  return tokens;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error('Factorial requires a non-negative integer <= 170.');
  }
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function evaluateScientificExpression(
  expr: string,
  angleMode: 'DEG' | 'RAD' = 'DEG'
): { ok: boolean; value?: number; formatted?: string; error?: string } {
  if (!expr.trim()) return { ok: false, error: 'Expression is empty.' };
  try {
    const tokens = tokenizeMath(expr);
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const toRad = (v: number) => (angleMode === 'DEG' ? (v * Math.PI) / 180 : v);
    const fromRad = (v: number) => (angleMode === 'DEG' ? (v * 180) / Math.PI : v);

    function parseExpr(): number {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[+-]$/)) {
        const op = (consume() as { type: 'op'; value: string }).value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parsePower();
      while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value.match(/^[*\/%]$/)) {
        const op = (consume() as { type: 'op'; value: string }).value;
        const right = parsePower();
        if (op === '*') left *= right;
        else if (op === '/') {
          if (right === 0) throw new Error('Division by zero.');
          left /= right;
        } else left %= right;
      }
      return left;
    }

    function parsePower(): number {
      const base = parseUnary();
      if (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '^') {
        consume();
        const exp = parsePower();
        return Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary(): number {
      if (peek()?.type === 'op') {
        const val = (peek() as { type: 'op'; value: string }).value;
        if (val === '-') {
          consume();
          return -parseUnary();
        }
        if (val === '+') {
          consume();
          return parseUnary();
        }
      }
      return parsePostfix();
    }

    function parsePostfix(): number {
      let val = parsePrimary();
      while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '!') {
        consume();
        val = factorial(val);
      }
      return val;
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end of expression.');
      if (tok.type === 'num') {
        consume();
        return tok.value;
      }
      if (tok.type === 'paren' && tok.value === '(') {
        consume();
        const val = parseExpr();
        const close = consume();
        if (!close || close.type !== 'paren' || close.value !== ')') {
          throw new Error('Mismatched parentheses.');
        }
        return val;
      }
      if (tok.type === 'id') {
        consume();
        if (tok.value === 'pi') return Math.PI;
        if (tok.value === 'e') return Math.E;

        const open = consume();
        if (!open || open.type !== 'paren' || open.value !== '(') {
          throw new Error(`Unknown constant or missing '(' after ${tok.value}`);
        }
        const args: number[] = [parseExpr()];
        while (peek()?.type === 'comma') {
          consume();
          args.push(parseExpr());
        }
        const close = consume();
        if (!close || close.type !== 'paren' || close.value !== ')') {
          throw new Error('Expected closing parenthesis.');
        }

        const x = args[0]!;
        switch (tok.value) {
          case 'sin':
            return Math.sin(toRad(x));
          case 'cos':
            return Math.cos(toRad(x));
          case 'tan':
            return Math.tan(toRad(x));
          case 'asin':
            return fromRad(Math.asin(x));
          case 'acos':
            return fromRad(Math.acos(x));
          case 'atan':
            return fromRad(Math.atan(x));
          case 'sqrt':
            if (x < 0) throw new Error('Square root of negative number.');
            return Math.sqrt(x);
          case 'cbrt':
            return Math.cbrt(x);
          case 'abs':
            return Math.abs(x);
          case 'ln':
            if (x <= 0) throw new Error('Logarithm requires positive input.');
            return Math.log(x);
          case 'log':
          case 'log10':
            if (x <= 0) throw new Error('Logarithm requires positive input.');
            return Math.log10(x);
          case 'exp':
            return Math.exp(x);
          case 'pow':
            return Math.pow(x, args[1] ?? 1);
          default:
            throw new Error(`Unknown function: ${tok.value}`);
        }
      }
      throw new Error('Invalid syntax.');
    }

    const result = parseExpr();
    if (pos < tokens.length) throw new Error('Unexpected trailing tokens.');
    if (!Number.isFinite(result)) throw new Error('Result is undefined or infinite.');

    const rounded = Math.abs(result) < 1e-12 ? 0 : Number(result.toPrecision(12));
    return { ok: true, value: rounded, formatted: String(rounded) };
  } catch (err: unknown) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Calculation error.',
    };
  }
}

export type UnitDomain = 'length' | 'mass' | 'temperature' | 'data' | 'speed' | 'energy' | 'pressure';

export const UNIT_FACTORS: Record<Exclude<UnitDomain, 'temperature'>, Record<string, number>> = {
  length: {
    m: 1,
    km: 1000,
    cm: 0.01,
    mm: 0.001,
    mi: 1609.344,
    yd: 0.9144,
    ft: 0.3048,
    in: 0.0254,
  },
  mass: {
    kg: 1,
    g: 0.001,
    mg: 0.000001,
    lb: 0.45359237,
    oz: 0.028349523125,
    t: 1000,
  },
  data: {
    B: 1,
    KB: 1024,
    MB: 1024 ** 2,
    GB: 1024 ** 3,
    TB: 1024 ** 4,
    bit: 0.125,
  },
  speed: {
    'm/s': 1,
    'km/h': 1 / 3.6,
    mph: 0.44704,
    knot: 0.514444,
  },
  energy: {
    J: 1,
    kJ: 1000,
    cal: 4.184,
    kcal: 4184,
    Wh: 3600,
    kWh: 3600000,
  },
  pressure: {
    Pa: 1,
    kPa: 1000,
    bar: 100000,
    atm: 101325,
    psi: 6894.757,
  },
};

export function convertUnits(domain: UnitDomain, value: number, from: string, to: string): number {
  if (domain === 'temperature') {
    let celsius = value;
    if (from === 'F') celsius = (value - 32) * (5 / 9);
    else if (from === 'K') celsius = value - 273.15;

    if (to === 'C') return celsius;
    if (to === 'F') return celsius * (9 / 5) + 32;
    if (to === 'K') return celsius + 273.15;
    return celsius;
  }

  const factors = UNIT_FACTORS[domain];
  const fromFactor = factors[from] ?? 1;
  const toFactor = factors[to] ?? 1;
  return (value * fromFactor) / toFactor;
}
