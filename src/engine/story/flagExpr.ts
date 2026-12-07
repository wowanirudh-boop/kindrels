/**
 * Flag expressions (story draft §4; world-regions draft §3.8). A `FlagExpr` is a string in
 * the script language, e.g. `tidewater-hall-1 && !front-met` or `story-count >= 2`.
 *
 * Grammar (whitespace is free):
 *   expr  := or
 *   or    := and ('||' and)*
 *   and   := unary ('&&' unary)*
 *   unary := '!' unary | cmp
 *   cmp   := atom (('==' | '!=' | '>=' | '<=' | '>' | '<') int)?
 *   atom  := '(' expr ')' | 'true' | 'false' | flag
 *   flag  := a content id (lower-case kebab case)
 * The empty string means `true`.
 *
 * A missing flag reads as false (0). A boolean reads as 0 or 1 in a comparison; a number is
 * true when it is not 0. world-regions owns the script interpreter; this evaluator is the
 * story engine's until that one is merged, and accepts the same expressions.
 */

import type { FlagId } from '../../contracts/ids';
import type { FlagExpr } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';

export type CmpOp = '==' | '!=' | '>=' | '<=' | '>' | '<';

export type ExprNode =
  | { readonly k: 'const'; readonly value: boolean }
  | { readonly k: 'flag'; readonly flag: FlagId }
  | { readonly k: 'not'; readonly arg: ExprNode }
  | { readonly k: 'and' | 'or'; readonly args: readonly ExprNode[] }
  | { readonly k: 'cmp'; readonly op: CmpOp; readonly flag: FlagId; readonly value: number };

/** Read-only flag values; extra computed variables (`story-count`) can be layered on top. */
export type FlagView = Readonly<Partial<Record<string, boolean | number>>>;

const TOKEN = /\s*(\|\||&&|==|!=|>=|<=|[!()<>]|-?\d+|[a-z][a-z0-9]*(?:-[a-z0-9]+)*)/y;

function tokenize(src: string): string[] {
  const out: string[] = [];
  TOKEN.lastIndex = 0;
  let pos = 0;
  while (pos < src.length) {
    if (/^\s*$/.test(src.slice(pos))) break;
    TOKEN.lastIndex = pos;
    const m = TOKEN.exec(src);
    if (!m || m[1] === undefined) throw new SyntaxError(`flag expression "${src}": bad token at ${pos}`);
    out.push(m[1]);
    pos = TOKEN.lastIndex;
  }
  return out;
}

const CMP_OPS: readonly string[] = ['==', '!=', '>=', '<=', '>', '<'];

class Parser {
  private i = 0;
  constructor(
    private readonly src: string,
    private readonly toks: readonly string[],
  ) {}

  parse(): ExprNode {
    if (this.toks.length === 0) return { k: 'const', value: true };
    const node = this.or();
    if (this.i < this.toks.length) this.fail(`unexpected "${this.toks[this.i]}"`);
    return node;
  }

  private fail(why: string): never {
    throw new SyntaxError(`flag expression "${this.src}": ${why}`);
  }

  private peek(): string | undefined {
    return this.toks[this.i];
  }

  private next(): string {
    const t = this.toks[this.i++];
    if (t === undefined) this.fail('unexpected end');
    return t;
  }

  private or(): ExprNode {
    const args = [this.and()];
    while (this.peek() === '||') {
      this.i++;
      args.push(this.and());
    }
    return args.length === 1 ? (args[0] as ExprNode) : { k: 'or', args };
  }

  private and(): ExprNode {
    const args = [this.unary()];
    while (this.peek() === '&&') {
      this.i++;
      args.push(this.unary());
    }
    return args.length === 1 ? (args[0] as ExprNode) : { k: 'and', args };
  }

  private unary(): ExprNode {
    if (this.peek() === '!') {
      this.i++;
      return { k: 'not', arg: this.unary() };
    }
    return this.cmp();
  }

  private cmp(): ExprNode {
    const atom = this.atom();
    const op = this.peek();
    if (op === undefined || !CMP_OPS.includes(op)) return atom;
    this.i++;
    if (atom.k !== 'flag') this.fail(`"${op}" needs a flag on its left`);
    const num = this.next();
    if (!/^-?\d+$/.test(num)) this.fail(`"${op}" needs an integer on its right, got "${num}"`);
    return { k: 'cmp', op: op as CmpOp, flag: atom.flag, value: Number(num) };
  }

  private atom(): ExprNode {
    const t = this.next();
    if (t === '(') {
      const inner = this.or();
      if (this.next() !== ')') this.fail('missing ")"');
      return inner;
    }
    if (t === 'true' || t === 'false') return { k: 'const', value: t === 'true' };
    if (/^[a-z]/.test(t)) return { k: 'flag', flag: t as FlagId };
    return this.fail(`unexpected "${t}"`);
  }
}

const cache = new Map<string, ExprNode>();

/** Parses an expression (cached). Throws a SyntaxError naming the expression on bad input. */
export function parseFlagExpr(src: FlagExpr): ExprNode {
  let node = cache.get(src);
  if (!node) {
    node = new Parser(src, tokenize(src)).parse();
    cache.set(src, node);
  }
  return node;
}

function numeric(v: boolean | number | undefined): number {
  if (v === undefined || v === false) return 0;
  if (v === true) return 1;
  return v;
}

function evalNode(n: ExprNode, flags: FlagView): boolean {
  switch (n.k) {
    case 'const':
      return n.value;
    case 'flag':
      return numeric(flags[n.flag]) !== 0;
    case 'not':
      return !evalNode(n.arg, flags);
    case 'and':
      return n.args.every((a) => evalNode(a, flags));
    case 'or':
      return n.args.some((a) => evalNode(a, flags));
    case 'cmp': {
      const v = numeric(flags[n.flag]);
      switch (n.op) {
        case '==':
          return v === n.value;
        case '!=':
          return v !== n.value;
        case '>=':
          return v >= n.value;
        case '<=':
          return v <= n.value;
        case '>':
          return v > n.value;
        case '<':
          return v < n.value;
      }
    }
  }
}

/** Evaluates an expression against flag values. */
export function evalFlagExpr(src: FlagExpr, flags: FlagView | FlagState): boolean {
  return evalNode(parseFlagExpr(src), flags as FlagView);
}

/** The flags an expression reads, in first-use order. */
export function flagsReadBy(src: FlagExpr): FlagId[] {
  const out: FlagId[] = [];
  const walk = (n: ExprNode): void => {
    if (n.k === 'flag' || n.k === 'cmp') {
      if (!out.includes(n.flag)) out.push(n.flag);
    } else if (n.k === 'not') walk(n.arg);
    else if (n.k === 'and' || n.k === 'or') for (const a of n.args) walk(a);
  };
  walk(parseFlagExpr(src));
  return out;
}
