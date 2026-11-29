// Section 4.2: Geometry of Spanning Sets.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '4.2-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (none new in this section),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 4.2 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, col, lc, mc, cross, isZero, parallel, num } from '../../util.js';
import { R, chainTex, niceMatrix, transpose, rowReduce, vi, names, setTex, randSet, toN, spanPlaneCheck, andList } from './shared.js';
import { primitive } from '../ch1/shared.js';

const questions = [];
/** A coefficient in front of a vector: '' for 1, '-' for -1. */
const coef = c => { const t = num(c); return t === '1' ? '' : t === '-1' ? '-' : t; };
const def = q => questions.push(q);

const PLACES = ['the origin only', 'a line through the origin', 'a plane through the origin', T`all of $\mathbb{R}^3$`];
const placeTex = d => (d === 3 ? T`all of $${R(3)}$` : PLACES[d]);

/** Each non-pivot column of A as a combination of the pivot columns, read from the RREF. */
function relations(S, k) {
  return [...Array(k).keys()].filter(j => !S.pivots.includes(j)).map(j => ({
    j, coeffs: S.pivots.map((p, i) => S.R[i][j]), terms: S.pivots.map(p => vi(p + 1)),
  }));
}

def({
  id: '4.2-describe', section: '4.2', title: 'Describe a span geometrically', ref: 'Geometry of spanning sets', kind: 'concept',
  generate(r) {
    const k = r.int(1, 4);
    const d = r.chance(0.08) ? 0 : r.int(1, Math.min(k, 3));
    if (d === 0) {
      return {
        prompt: T`Describe $\operatorname{Span}${setTex([[0, 0, 0]])}$ geometrically.`,
        answer: mc(r, PLACES[0], PLACES.slice(1)),
        solution: T`Every scalar multiple of $\vec{0}$ is $\vec{0}$, so the span is $\{\vec{0}\}$: <b>the origin only</b>.`,
      };
    }
    const { vs, A, S } = randSet(r, 3, k, d);
    const rel = relations(S, k);
    const kept = S.pivots.map(p => vi(p + 1));
    const reduce = rel.length
      ? T`Row reduce $[\,${names(k).join(' \\ ')}\,]$:
        ${chainTex(A, S.steps)}
        Each column without a leading entry, read as the augmented column of the system whose coefficient columns are the leading-entry columns to its left (as when testing membership in a span), gives ${andList(rel.map(x => T`$${vi(x.j + 1)} = ${lc(x.coeffs, x.terms)}$`))}. By the Reduction Theorem we may remove ${rel.length === 1 ? 'that vector' : 'those vectors'}:
        $$\operatorname{Span} S = \operatorname{Span}\{${kept.join(', ')}\}.$$ `
      : '';
    const why = [
      '',
      T`$${kept[0]} \neq \vec{0}$, so this is the line through the origin with direction vector $${kept[0]}$: <b>a line through the origin</b>.`,
      T`Neither of $${kept[0]}$ and $${kept[1]}$ is a scalar multiple of the other, so this is <b>a plane through the origin</b>.`,
      T`The matrix $[\,${kept.join(' \\ ')}\,]$ has rank $3$, so these vectors span $${R(3)}$: the span is <b>all of $${R(3)}$</b>.`,
    ][d];
    const rank3 = d === 3 && !rel.length ? T`Row reduce $[\,${names(k).join(' \\ ')}\,]$:
        ${chainTex(A, S.steps)}` : '';
    return {
      prompt: T`Let $S = \{${names(k).join(', ')}\} = ${setTex(vs)}$. Describe $\operatorname{Span} S$ geometrically.`,
      answer: mc(r, placeTex(d), [0, 1, 2, 3].filter(x => x !== d).map(placeTex)),
      solution: T`${reduce}${rank3}${why}`,
    };
  },
});

def({
  id: '4.2-redundant', section: '4.2', title: 'Find the redundant vector’s coefficients', ref: 'Reduction Theorem',
  generate(r) {
    const n = r.int(3, 4);
    let M, S;
    do ({ A: M, S } = niceMatrix(r, n, 3, [0, 1])); while (S.R[0][2].equals(0) || S.R[1][2].equals(0));
    const vs = transpose(M), ab = [toN(S.R[0][2]), toN(S.R[1][2])];
    return {
      prompt: T`Let $${vi(1)} = ${col(vs[0])}$, $${vi(2)} = ${col(vs[1])}$ and $${vi(3)} = ${col(vs[2])}$. Find $a$ and $b$ with $${vi(3)} = a${vi(1)} + b${vi(2)}$. (Then $\operatorname{Span}\{${vi(1)}, ${vi(2)}, ${vi(3)}\} = \operatorname{Span}\{${vi(1)}, ${vi(2)}\}$.)`,
      answer: { type: 'numbers', labels: ['a', 'b'], expected: ab },
      solution: T`Solve the system with augmented matrix $[\,${vi(1)} \ ${vi(2)} \mid ${vi(3)}\,]$:
        ${chainTex(M, S.steps, { aug: true })}
        So $${vi(3)} = ${lc(ab, [vi(1), vi(2)])}$. As $${vi(3)}$ is a combination of the others, the Reduction Theorem lets us remove it without changing the span.`,
    };
  },
});

def({
  id: '4.2-essential', section: '4.2', title: 'Which vector cannot be removed?', ref: 'Reduction Theorem', kind: 'concept',
  generate(r) {
    let u, e;
    do { u = r.vec(3, -4, 4); e = r.vec(3, -4, 4); } while (isZero(cross(u, e)));
    const c = r.pick([-3, -2, -1, 2, 3]);
    const order = r.shuffle([0, 1, 2]); // positions of u, c u and e
    const vs = []; vs[order[0]] = u; vs[order[1]] = u.map(x => c * x); vs[order[2]] = e;
    const [iu, icu, ie] = order.map(i => vi(i + 1));
    const right = T`$${ie}$`;
    return {
      prompt: T`Let $${vi(1)} = ${col(vs[0])}$, $${vi(2)} = ${col(vs[1])}$ and $${vi(3)} = ${col(vs[2])}$. Which vector can <b>not</b> be removed from $\{${names(3).join(', ')}\}$ without changing its span?`,
      answer: mc(r, right, [T`$${iu}$`, T`$${icu}$`, 'None: any one of them can be removed']),
      solution: T`Since $${icu} = ${coef(c)}${iu}$, each of $${iu}$ and $${icu}$ is a combination of the other vectors, so by the Reduction Theorem removing either one leaves the span unchanged.
        But $\operatorname{Span}\{${iu}, ${icu}\}$ is the line through the origin with direction $${iu}$, and $${ie}$ is not a multiple of $${iu}$. So $${ie}$ is not a combination of the other two, and by the Reduction Theorem removing it changes the span. The answer is $${ie}$.`,
    };
  },
});

def({
  id: '4.2-plane', section: '4.2', title: 'Scalar equation of a spanned plane', ref: 'Geometry of spanning sets',
  generate(r) {
    let u, w, N;
    do { u = r.vec(3, -4, 4); w = r.vec(3, -4, 4); N = cross(u, w); } while (isZero(N) || Math.max(...N.map(Math.abs)) > 30);
    const P = primitive(N);
    return {
      prompt: T`Neither of $${col(u)}$ and $${col(w)}$ is a scalar multiple of the other, so $U = \operatorname{Span}\left\{ ${col(u)}, ${col(w)} \right\}$ is a plane in $${R(3)}$. Find a scalar equation for $U$.`,
      answer: { type: 'plane', check: spanPlaneCheck(u, w), example: [...P, 0] },
      solution: T`$U$ passes through the origin, and a normal vector is orthogonal to both spanning vectors:
        $$\vec{n} = ${col(u)} \times ${col(w)} = ${col(N)}.$$
        So $U$ has scalar equation $${lc(N, ['x_1', 'x_2', 'x_3'])} = 0$${P.join() !== N.join() ? T`, or equivalently $${lc(P, ['x_1', 'x_2', 'x_3'])} = 0$` : ''}.`,
    };
  },
});

def({
  id: '4.2-line', section: '4.2', title: 'Direction of a spanned line', ref: 'Geometry of spanning sets',
  generate(r) {
    const d = r.vec(3, -4, 4), zero = r.chance(0.2);
    const a = r.pick([1, -1, 2, -2, 3]), b = r.pick([-3, -2, -1, 2, 3, 4].filter(x => x !== a));
    const v1 = d.map(x => a * x), v2 = zero ? [0, 0, 0] : d.map(x => b * x);
    const [p, q] = r.chance() ? [v1, v2] : [v2, v1];
    const other = col(a === 1 ? d.map(x => -x) : d);
    return {
      prompt: T`Show that $U = \operatorname{Span}\left\{ ${col(p)}, ${col(q)} \right\}$ is a line through the origin, and give a direction vector for it.`,
      answer: { type: 'vector', n: 3, check: vals => ({ ok: parallel(vals, d) }), example: d },
      solution: zero
        ? T`One spanning vector is $\vec{0}$, which is a combination of the other, so by the Reduction Theorem $U = \operatorname{Span}\left\{ ${col(v1)} \right\}$, the line through the origin with direction vector $${col(v1)}$ (or any nonzero multiple, e.g. $${other}$).`
        : T`The two vectors are scalar multiples of each other: $${col(v2)} = ${coef(F(b, a))}${col(v1)}$ is a combination of the other, so by the Reduction Theorem $U = \operatorname{Span}\left\{ ${col(v1)} \right\}$. This is the line through the origin with direction vector $${col(v1)}$ (or any nonzero multiple, e.g. $${other}$).`,
    };
  },
});

// ---------- True or false ----------

const v3 = T`${vi(1)}, ${vi(2)}, ${vi(3)}`;
const trueFalse = [
  [T`If $${vi(1)}, ${vi(2)} \in \mathbb{R}^3$ and neither is a scalar multiple of the other, then $\operatorname{Span}\{${vi(1)}, ${vi(2)}\}$ is a plane through the origin.`, true, T`Then $${T`\vec{x}`} = c_1${vi(1)} + c_2${vi(2)}$ is a vector equation of a plane through the origin.`, 'theorem'],
  [T`For any $${vi(1)}, ${vi(2)} \in \mathbb{R}^3$, $\operatorname{Span}\{${vi(1)}, ${vi(2)}\}$ is a plane through the origin.`, false, T`If one is a scalar multiple of the other, the span is a line through the origin (or just the origin when both are $\vec{0}$).`, 'theorem'],
  [T`If $${v3} \in \mathbb{R}^3$ and none of them is a scalar multiple of another, then $\operatorname{Span}\{${v3}\} = \mathbb{R}^3$.`, false, T`One of them may still be a linear combination of the other two, e.g. $${vi(3)} = ${vi(1)} + ${vi(2)}$; then the span is only a plane.`, 'theorem'],
  [T`If $${vi(3)}$ is a linear combination of $${vi(1)}$ and $${vi(2)}$, then $\operatorname{Span}\{${v3}\} = \operatorname{Span}\{${vi(1)}, ${vi(2)}\}$.`, true, T`This is the Reduction Theorem.`, 'theorem'],
  [T`If $\operatorname{Span}\{${v3}\} = \operatorname{Span}\{${vi(1)}, ${vi(2)}\}$, then $${vi(3)}$ is a linear combination of $${vi(1)}$ and $${vi(2)}$.`, true, T`This is the other direction of the Reduction Theorem: $${vi(3)}$ lies in the left span, hence in the right one.`, 'theorem'],
  [T`The span of a set of vectors in $\mathbb{R}^3$ can be a plane that does not pass through the origin.`, false, T`Every span contains $\vec{0}$, so a span in $\mathbb{R}^3$ is the origin, a line or plane through the origin, or all of $\mathbb{R}^3$.`, 'theorem'],
  [T`For $${vi(1)}, \ldots, ${vi('k')} \in \mathbb{R}^2$, $\operatorname{Span}\{${vi(1)}, \ldots, ${vi('k')}\}$ is $\{\vec{0}\}$, a line through the origin, or all of $\mathbb{R}^2$.`, true, T`These are the only possibilities in $\mathbb{R}^2$.`, 'theorem'],
  [T`If $${vi(1)} \neq \vec{0}$, then $\operatorname{Span}\{${vi(1)}, \vec{0}\}$ is a line through the origin.`, true, T`$\vec{0}$ is a combination of $${vi(1)}$, so the span is $\operatorname{Span}\{${vi(1)}\}$, the line through the origin with direction $${vi(1)}$.`, 'theorem'],
  [T`If $${vi(2)} = 2${vi(1)}$, then $\operatorname{Span}\{${vi(1)}, ${vi(2)}\} = \operatorname{Span}\{${vi(2)}\}$.`, true, T`$${vi(1)} = \tfrac{1}{2}${vi(2)}$ is a combination of $${vi(2)}$; remove it by the Reduction Theorem.`, 'theorem'],
  [T`If $${vi(3)}$ is neither a scalar multiple of $${vi(1)}$ nor a scalar multiple of $${vi(2)}$, then removing $${vi(3)}$ from $\{${v3}\}$ changes the span.`, false, T`$${vi(3)}$ may still be a combination of both: with $${vi(1)} = \vec{e}_1$, $${vi(2)} = \vec{e}_2$ and $${vi(3)} = \vec{e}_1 + \vec{e}_2$, the Reduction Theorem lets us remove $${vi(3)}$.`, 'theorem'],
  [T`If $${vi(1)}, ${vi(2)} \in \mathbb{R}^3$ and $\operatorname{Span}\{${vi(1)}, ${vi(2)}\} = \operatorname{Span}\{${vi(1)}\}$, then $${vi(2)} = ${vi(1)}$.`, false, T`Any scalar multiple works: $${vi(2)} = 2${vi(1)}$ or $${vi(2)} = \vec{0}$ also leaves the span unchanged.`, 'theorem'],
  [T`For any $${v3} \in \mathbb{R}^3$, $\operatorname{Span}\{${v3}\}$ is a plane through the origin or all of $\mathbb{R}^3$.`, false, T`It can also be a line through the origin (all three multiples of one nonzero vector) or just $\{\vec{0}\}$.`, 'theorem'],
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the Reduction Theorem', ctx: T`$${vi(1)}, \ldots, ${vi('k')} \in \mathbb{R}^n$`, group: 'the Reduction Theorem',
    stmt: T`$${vi('i')}$ is a linear combination of the other vectors $${vi(1)}, \ldots, ${vi('i-1')}, ${vi('i+1')}, \ldots, ${vi('k')}$ if and only if removing $${vi('i')}$ does not change the span: $\operatorname{Span}\{${vi(1)}, \ldots, ${vi('k')}\} = \operatorname{Span}\{${vi(1)}, \ldots, ${vi('i-1')}, ${vi('i+1')}, \ldots, ${vi('k')}\}$.`,
    wrong: [
      T`$${vi('i')}$ is a scalar multiple of another vector in the list if and only if removing $${vi('i')}$ does not change the span.`,
      T`$${vi('i')} = \vec{0}$ if and only if removing $${vi('i')}$ does not change the span.`,
      T`$${vi('i')}$ is a linear combination of the other vectors if and only if removing $${vi('i')}$ changes the span.`,
    ] },
];

export default { section: '4.2', questions, trueFalse, definitions: [], theorems };
