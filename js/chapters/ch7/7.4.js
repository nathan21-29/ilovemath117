// Section 7.4: Complex Polynomials.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '7.4-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 7.4 or earlier.
// "Find the roots" answers accept the roots in any order.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, mc, num, sqrtTex, simplifySqrt } from '../../util.js';
import { cx, cTex, cConj, complexSetAnswer, svNum, rc } from './shared.js';

const questions = [];
const def = q => questions.push(q);

/** A real polynomial with coefficients `co` (highest power first) as TeX. */
function poly(co, v = 'z') {
  const n = co.length - 1, parts = [];
  co.forEach((c, k) => {
    if (c === 0) return;
    const p = n - k, a = Math.abs(c), sign = c < 0 ? '-' : '+';
    const body = p === 0 ? `${a}` : `${a === 1 ? '' : a}${p === 1 ? v : `${v}^{${p}}`}`;
    parts.push(parts.length ? ` ${sign} ${body}` : `${c < 0 ? '-' : ''}${body}`);
  });
  return parts.join('') || '0';
}

def({
  id: '7.4-quadratic', section: '7.4', title: 'Complex roots of a quadratic', ref: 'Quadratic formula',
  generate(r) {
    // Roots p ± qi with p, q rational; scale to integer coefficients.
    let a, b, c, D;
    do { a = r.pick([1, 1, 1, 2, 3]); b = r.int(-8, 8); c = r.int(1, 15); D = b * b - 4 * a * c; } while (D >= 0);
    const p = F(-b, 2 * a), [s, t] = simplifySqrt(-D); // sqrt(-D) = s√t
    const qNum = Math.sqrt(-D) / (2 * a);
    const re = Number(p.valueOf());
    const qRaw = t === 1 ? num(F(s, 2 * a)) : (() => { const f = F(s, 2 * a); return Number(f.n) === 1 && Number(f.d) === 1 ? `\\sqrt{${t}}` : Number(f.d) === 1 ? `${f.n}\\sqrt{${t}}` : `\\frac{${Number(f.n) === 1 ? '' : f.n}\\sqrt{${t}}}{${f.d}}`; })();
    const qTex = qRaw === '1' ? '' : qRaw; // i, not 1i
    const reTex = re === 0 ? '' : `${num(p)} `;
    const roots = [`${reTex}+ ${qTex}i`, `${reTex}- ${qTex}i`].map(x => (re === 0 ? x.replace(/^\+ /, '').replace(/^- /, '-') : x));
    return {
      prompt: T`Find both complex roots of $p(z) = ${poly([a, b, c])}$.`,
      answer: { type: 'complexset', k: 2, expected: [re, qNum, re, -qNum] },
      solution: T`By the quadratic formula, $$z = \frac{-(${b}) \pm \sqrt{(${b})^2 - 4(${a})(${c})}}{2(${a})} = \frac{${-b} \pm \sqrt{${D}}}{${2 * a}} = \frac{${-b} \pm ${sqrtTex(-D)}i}{${2 * a}}.$$
        So the roots are $${roots[0]}$ and $${roots[1]}$ (a conjugate pair, since $p$ has real coefficients).`,
      hint: T`Type surds like sqrt(7)/2.`,
    };
  },
});

def({
  id: '7.4-cubic', section: '7.4', title: 'Remaining roots of a real cubic', ref: 'Conjugate Root Theorem',
  generate(r) {
    const w = rc(r, -3, 3), [a, b] = [svNum(w.re), svNum(w.im)], c = r.nz(-4, 4), k = r.pick([1, 1, 2, -1]);
    // k (z^2 - 2a z + a^2 + b^2)(z - c)
    const q = [1, -2 * a, a * a + b * b], co = [q[0], q[1] - c * q[0], q[2] - c * q[1], -c * q[2]].map(x => k * x);
    return {
      prompt: T`The real polynomial $p(z) = ${poly(co)}$ has $${cTex(w)}$ as a root. Find the other two roots.`,
      answer: complexSetAnswer([cConj(w), cx(c)]),
      solution: T`Since $p$ has real coefficients, the Conjugate Root Theorem gives that $${cTex(cConj(w))}$ is also a root. So $p(z)$ has the factor
        $$\big(z - (${cTex(w)})\big)\big(z - (${cTex(cConj(w))})\big) = ${poly(q)}.$$
        Dividing, $p(z) = ${k === 1 ? '' : k === -1 ? '-' : k}(${poly(q)})(${poly([1, -c])})$, so the third root is $${c}$. The other roots are $${cTex(cConj(w))}$ and $${c}$.`,
    };
  },
});

def({
  id: '7.4-conj-root', section: '7.4', title: 'Which must also be a root?', ref: 'Conjugate Root Theorem', kind: 'concept',
  generate(r) {
    const w = rc(r, -6, 6, { imag: true }), real = r.chance(0.7);
    const [a, b] = [svNum(w.re), svNum(w.im)];
    const cands = [...new Set([cConj(w), cx(-a, b), cx(-a, -b), cx(b, a), cx(-b, a), cx(a + 1, b), cx(a, b + 1)].map(cTex))].filter(c => c !== cTex(w));
    const right = real ? cands[0] : 'None of these must be a root';
    return {
      prompt: real
        ? T`A polynomial $p(z)$ with real coefficients has $${cTex(w)}$ as a root. Which of the following must also be a root?`
        : T`A polynomial $p(z)$ with complex (not all real) coefficients has $${cTex(w)}$ as a root. Which of the following must also be a root?`,
      // "None of these" is offered in both cases, so its presence does not give the answer away.
      answer: mc(r, real ? `$${right}$` : right, real ? [...cands.slice(1, 3).map(c => `$${c}$`), 'None of these must be a root'] : cands.slice(0, 3).map(c => `$${c}$`)),
      solution: real
        ? T`By the Conjugate Root Theorem, the conjugate $${cands[0]}$ of a root of a real polynomial is also a root.`
        : T`The Conjugate Root Theorem needs real coefficients. For example $z - (${cTex(w)})$ has only the root $${cTex(w)}$, so none of the others must be a root.`,
    };
  },
});

def({
  id: '7.4-multiplicity', section: '7.4', title: 'Counting roots with multiplicity', ref: 'Roots and multiplicity',
  generate(r) {
    let u, v;
    do { u = rc(r, -4, 4); v = rc(r, -4, 4, { real: true }); } while (cTex(u) === cTex(v));
    const m = r.int(2, 7), n = r.int(1, 5), c = r.nz(-9, 9);
    // z - (a + bi) in general, but z + 3i and z - 2 for a single-term root.
    const fac = z => {
      const [x, y] = [svNum(z.re), svNum(z.im)];
      if (x === 0) return `z ${y < 0 ? '+' : '-'} ${cTex(cx(0, Math.abs(y)))}`;
      if (y === 0) return `z ${x < 0 ? '+' : '-'} ${Math.abs(x)}`;
      return `z - (${cTex(z)})`;
    };
    const pw = k => (k === 1 ? '' : `^{${k}}`);
    return {
      prompt: T`Let $p(z) = ${c === 1 ? '' : c === -1 ? '-' : c}\big(${fac(u)}\big)${pw(m)}\big(${fac(v)}\big)${pw(n)}$. Find the degree of $p$ and the multiplicity of the root $${cTex(u)}$.`,
      answer: { type: 'numbers', labels: ['\\text{degree}', '\\text{multiplicity}'], expected: [m + n, m] },
      solution: T`$p$ has degree $${m} + ${n} = ${m + n}$, so it has $${m + n}$ roots counted with multiplicity: $${cTex(u)}$ with multiplicity $${m}$ and $${cTex(v)}$ with multiplicity $${n}$.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`Every complex polynomial of degree at least $1$ has at least one complex root.`, true, T`This is the Fundamental Theorem of Algebra.`, 'theorem'],
  [T`A complex polynomial of degree $n \ge 1$ has exactly $n$ roots, counted with multiplicity.`, true, T`Factor out one root at a time using the Fundamental Theorem of Algebra.`, 'theorem'],
  [T`A complex polynomial of degree $n \ge 1$ has exactly $n$ distinct roots.`, false, T`Roots can repeat: $(z - i)^2$ has degree $2$ but only the root $i$.`, 'theorem'],
  [T`If $p(x)$ has real coefficients and $w \in \mathbb{C}$ is a root, then $\overline{w}$ is a root.`, true, T`This is the Conjugate Root Theorem.`, 'theorem'],
  [T`If $p(z)$ is any complex polynomial and $w$ is a root, then $\overline{w}$ is a root.`, false, T`The coefficients must be real: $z - i$ has root $i$ but not $-i$.`, 'theorem'],
  [T`Every real polynomial has a real root.`, false, T`$x^2 + 1$ has no real roots; its roots are $\pm i$.`, 'theorem'],
  [T`A real polynomial of odd degree has at least one real root.`, true, T`For each non-real root $w$, $\overline{w}$ is also a root, and dividing by the real quadratic $(x - w)(x - \overline{w})$ leaves a real polynomial of degree $2$ less. The degree stays odd, so this ends at a real polynomial of odd degree with no non-real roots; by the Fundamental Theorem of Algebra it has a root, which must be real.`, 'theorem'],
  [T`A number $c$ is a root of $p(z)$ if $p(c) = 0$.`, true, T`That is the definition of a root.`, 'definition'],
  [T`$\sqrt{-9} = 3i$.`, true, T`$\sqrt{-9} = \sqrt{9}\sqrt{-1} = 3i$.`, 'definition'],
  [T`Every real polynomial is a complex polynomial.`, true, T`Real coefficients are complex numbers, since $\mathbb{R} \subseteq \mathbb{C}$.`, 'definition'],
  [T`A number $c$ is a root of $p(z)$ if $p(0) = c$.`, false, T`$c$ is a root when $p(c) = 0$; $p(0)$ is just the constant term.`, 'definition'],
  [T`A real polynomial is a polynomial whose roots are all real.`, false, T`It is a polynomial whose <i>coefficients</i> are real; $x^2 + 1$ is real but has roots $\pm i$.`, 'definition'],
  [T`$\sqrt{-4}\,\sqrt{-9} = \sqrt{(-4)(-9)} = 6$.`, false, T`$\sqrt{xy} = \sqrt{x}\sqrt{y}$ fails when both $x, y < 0$: $\sqrt{-4}\,\sqrt{-9} = (2i)(3i) = -6$.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'a root of a polynomial $p(z)$', def: T`a number $c$ with $p(c) = 0$`,
    wrong: [T`a number $c$ with $p(0) = c$`, T`a number $c$ with $p(c) = c$`, T`a real number $c$ with $p(c) = 0$`] },
  { term: 'a complex polynomial of degree $n$', def: T`an expression $a_nz^n + \cdots + a_1z + a_0$ with $a_0, \ldots, a_n \in \mathbb{C}$ and $a_n \neq 0$`,
    wrong: [T`an expression $a_nz^n + \cdots + a_1z + a_0$ with $a_0, \ldots, a_n \in \mathbb{C}$ and $a_0 \neq 0$`, T`an expression $a_nz^n + \cdots + a_1z + a_0$ with $a_0, \ldots, a_n \in \mathbb{R}$ and $a_n \neq 0$`, T`an expression $a_nz^n + \cdots + a_1z + a_0$ with $a_0, \ldots, a_n \in \mathbb{C}$ and exactly $n$ of them nonzero`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the Fundamental Theorem of Algebra', ctx: T`a complex polynomial $p(z)$ of degree at least $1$`, group: 'the Fundamental Theorem of Algebra',
    stmt: T`$p(z)$ has at least one complex root.`,
    wrong: [T`$p(z)$ has at least one real root.`, T`$p(z)$ has exactly one complex root.`, T`$p(z)$ has a root of multiplicity at least $2$.`] },
  { text: true, name: 'the Conjugate Root Theorem', ctx: T`a polynomial $p(x)$ with real coefficients and a root $w \in \mathbb{C}$`, group: 'the Conjugate Root Theorem',
    stmt: T`$\overline{w}$ is also a root of $p(x)$.`,
    wrong: [T`$-w$ is also a root of $p(x)$.`, T`$\frac{1}{w}$ is also a root of $p(x)$.`, T`$w$ is real.`] },
];

export default { section: '7.4', questions, trueFalse, definitions, theorems };
