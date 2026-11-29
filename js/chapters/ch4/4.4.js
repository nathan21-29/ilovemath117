// Section 4.4: Subspaces of ℝⁿ.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '4.4-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 4.4 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, lc, mc, yesno, num } from '../../util.js';
import { R, rankOf, transpose, setTex, spanTex } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const X = n => col(Array.from({ length: n }, (_, i) => `x_${i + 1}`));
const xs = n => Array.from({ length: n }, (_, i) => `x_${i + 1}`);
const setOf = (n, cond) => T`\left\{ ${X(n)} \in ${R(n)} \;\middle|\; ${cond} \right\}`;
const paramSet = (n, entries, params) => T`\left\{ ${col(entries)} \;\middle|\; ${params.join(', ')} \in \mathbb{R} \right\}`;
const e = (n, i) => Array.from({ length: n }, (_, j) => +(i === j));

function linRow(r, n) {
  let a;
  do a = Array.from({ length: n }, () => (r.chance(0.25) ? 0 : r.int(-4, 4))); while (a.filter(x => x !== 0).length < 2);
  return a;
}

/**
 * Candidate sets U ⊆ ℝⁿ: { tex, yes, why } where `why` explains the verdict.
 * Each kind is drawn with random coefficients.
 */
const KINDS = {
  homog(r, n) {
    const a = linRow(r, n), eq = lc(a, xs(n));
    return { yes: true, tex: setOf(n, T`${eq} = 0`),
      why: T`It is a subspace. S1: $\vec{0}$ satisfies $${eq} = 0$. S2: if $\vec{x}, \vec{y} \in U$, then $${lc(a, xs(n).map((_, i) => `(x_${i + 1} + y_${i + 1})`))} = (${lc(a, xs(n))}) + (${lc(a, xs(n).map((_, i) => `y_${i + 1}`))}) = 0 + 0 = 0$. S3: for $c \in \mathbb{R}$, $${lc(a, xs(n).map((_, i) => `(cx_${i + 1})`))} = c(${eq}) = c(0) = 0$.` };
  },
  homog2(r, n) {
    let a, b;
    do { a = linRow(r, n); b = linRow(r, n); } while (rankOf([a, b]) < 2);
    const p = lc(a, xs(n)), q = lc(b, xs(n));
    return { yes: true, tex: setOf(n, T`${p} = 0 \text{ and } ${q} = 0`),
      why: T`It is a subspace. S1: $\vec{0}$ satisfies both equations. S2 and S3: each equation has the form $(\text{linear expression}) = 0$, so if $\vec{x}, \vec{y}$ satisfy it, then so do $\vec{x} + \vec{y}$ (the sum of the expressions is $0 + 0 = 0$) and $c\vec{x}$ (the expression becomes $c(0) = 0$).` };
  },
  param(r, n) {
    const k = r.int(1, 2), params = ['s', 't'].slice(0, k);
    let D;
    do D = Array.from({ length: k }, () => Array.from({ length: n }, () => (r.chance(0.3) ? 0 : r.int(-3, 3)))); while (rankOf(D) < k);
    const entries = transpose(D).map(row => lc(row, params));
    return { yes: true, tex: paramSet(n, entries, params),
      why: T`It is a subspace. Every element is $${lc(Array(k).fill(1), params.map((p, i) => `${p}${col(D[i])}`))}$, so $U = ${spanTex(D)}$, and the span of any set of vectors is a subspace.` };
  },
  nonhomog(r, n) {
    const a = linRow(r, n), d = r.nz(-6, 6), eq = lc(a, xs(n));
    return { yes: false, tex: setOf(n, T`${eq} = ${d}`),
      why: T`It is not a subspace: S1 fails, since $\vec{0}$ gives $0 \neq ${d}$, so $\vec{0} \notin U$.` };
  },
  shifted(r, n) {
    const k = r.int(1, n - 1), params = ['s', 't'].slice(0, k);
    let D, p;
    do {
      D = Array.from({ length: k }, () => Array.from({ length: n }, () => (r.chance(0.3) ? 0 : r.int(-3, 3))));
      p = Array.from({ length: n }, () => (r.chance(0.5) ? 0 : r.int(-4, 4)));
    } while (D.some(d => d.every(x => x === 0)) || rankOf([...D, p]) !== k + 1);
    const entries = transpose(D).map((row, i) => { const t = lc(row, params); return p[i] === 0 ? t : t === '0' ? num(p[i]) : `${t} ${p[i] < 0 ? '-' : '+'} ${Math.abs(p[i])}`; });
    return { yes: false, tex: paramSet(n, entries, params),
      why: T`It is not a subspace: S1 fails. Its elements are $${col(p)} + ${lc(Array(k).fill(1), params.map((q, i) => `${q}${col(D[i])}`))}$, and $\vec{0}$ would need $${lc(Array(k).fill(1), params.map((q, i) => `${q}${col(D[i])}`))} = ${col(p.map(x => -x))}$, which has no solution (that vector is not in $${spanTex(D)}$).` };
  },
  product(r, n) {
    const [i, j] = r.sample([...Array(n).keys()], 2).sort();
    const u = e(n, i), w = e(n, j);
    return { yes: false, tex: setOf(n, T`x_${i + 1}x_${j + 1} = 0`),
      why: T`It is not a subspace: S2 fails. $${col(u)}$ and $${col(w)}$ are in $U$, but their sum $${col(u.map((x, k) => x + w[k]))}$ has $x_${i + 1}x_${j + 1} = 1 \neq 0$.` };
  },
  inequality(r, n) {
    const i = r.int(0, n - 1), ge = r.chance();
    const u = e(n, i).map(x => (ge ? x : -x));
    return { yes: false, tex: setOf(n, T`x_${i + 1} ${ge ? '\\ge' : '\\le'} 0`),
      why: T`It is not a subspace: S3 fails. $${col(u)} \in U$, but $(-1)${col(u)} = ${col(u.map(x => -x))} \notin U$.` };
  },
  square(r, n) {
    const [i, j] = r.sample([...Array(n).keys()], 2);
    const u = Array(n).fill(0); u[i] = 1; u[j] = 1;
    return { yes: false, tex: setOf(n, T`x_${i + 1} = x_${j + 1}^2`),
      why: T`It is not a subspace: S3 fails. $${col(u)} \in U$ since $1 = 1^2$, but $2${col(u)} = ${col(u.map(x => 2 * x))}$ has $x_${i + 1} = 2 \neq 4 = x_${j + 1}^2$.` };
  },
};
/** The explanation without its opening verdict ("It is (not) a subspace"). */
const reason = c => c.why.replace(/^It is (not )?a subspace[.:] /, '');
const YES = ['homog', 'homog2', 'param'], NO = ['nonhomog', 'shifted', 'product', 'inequality', 'square'];

def({
  id: '4.4-is-subspace', section: '4.4', title: 'Is the set a subspace?', ref: 'Subspace (S1, S2, S3)', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), kind = r.chance(0.45) ? r.pick(YES) : r.pick(NO);
    const c = KINDS[kind](r, n);
    return {
      prompt: T`Is $$U = ${c.tex}$$ a subspace of $${R(n)}$?`,
      answer: yesno(c.yes),
      solution: T`<b>${c.yes ? 'Yes' : 'No'}.</b> ${c.why}`,
      hint: T`Check S1 first: is $\vec{0} \in U$? Then test closure under addition (S2) and scalar multiplication (S3).`,
    };
  },
});

def({
  id: '4.4-pick', section: '4.4', title: 'Which set is a subspace?', ref: 'Subspace (S1, S2, S3)', kind: 'concept',
  generate(r) {
    const n = 3, yes = KINDS[r.pick(YES)](r, n);
    const nos = r.sample(NO, 3).map(k => KINDS[k](r, n));
    return {
      prompt: T`Which of the following is a subspace of $${R(n)}$?`,
      answer: mc(r, `$${yes.tex}$`, nos.map(c => `$${c.tex}$`)),
      solution: T`$${yes.tex}$ is the subspace. ${reason(yes)}
        <ul>${nos.map(c => `<li>$${c.tex}$ is not: ${reason(c)}</li>`).join('')}</ul>`,
    };
  },
});

def({
  id: '4.4-span-form', section: '4.4', title: 'Write a subspace as a span', ref: 'Subspaces are spans', kind: 'concept',
  generate(r) {
    const n = 3, k = 2, params = ['a', 'b'];
    let P;
    do P = Array.from({ length: n }, () => Array.from({ length: k }, () => (r.chance(0.3) ? 0 : r.int(-3, 3))));
    while (rankOf(transpose(P)) < k || P.some(row => row.every(x => x === 0)));
    const D = transpose(P), entries = P.map(row => lc(row, params));
    const sameSpan = W => rankOf([...D, ...W]) === rankOf(D) && rankOf(W) === rankOf(D);
    const seen = new Set([JSON.stringify(D)]), wrongs = [];
    for (let t = 0; wrongs.length < 3 && t < 200; t++) {
      const W = D.map(v => v.slice());
      const kind = r.int(0, 2);
      if (kind === 0) { const i = r.int(0, k - 1), j = r.int(0, n - 1); W[i][j] = -W[i][j] || r.nz(-2, 2); }
      else if (kind === 1) { const i = r.int(0, k - 1), j = r.int(0, n - 1); W[i][j] += r.pick([-1, 1]); }
      else { const i = r.int(0, k - 1), [p, q] = r.sample([...Array(n).keys()], 2); [W[i][p], W[i][q]] = [W[i][q], W[i][p]]; }
      const key = JSON.stringify(W);
      // Rank 2 and a different span, so each wrong option contains a vector outside U (as the solution says).
      if (seen.has(key) || rankOf(W) < k || sameSpan(W)) continue;
      seen.add(key); wrongs.push(W);
    }
    return {
      prompt: T`Let $$U = ${paramSet(n, entries, params)}.$$ Which of the following equals $U$?`,
      answer: mc(r, `$${spanTex(D)}$`, wrongs.map(W => `$${spanTex(W)}$`)),
      solution: T`Split a general element by parameter: $$${col(entries)} = a${col(D[0])} + b${col(D[1])},$$ so $U = ${spanTex(D)}$ (which also shows $U$ is a subspace).
        Each other option is a different span: it contains a vector that is not a linear combination of $${col(D[0])}$ and $${col(D[1])}$.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`Every subspace of $\mathbb{R}^n$ contains $\vec{0}$.`, true, T`This is property S1 of a subspace.`, 'definition'],
  [T`If $U \subseteq \mathbb{R}^n$ contains $\vec{0}$, then $U$ is a subspace of $\mathbb{R}^n$.`, false, T`S2 and S3 must also hold: $\{\vec{0}, \vec{e}_1\}$ contains $\vec{0}$ but $2\vec{e}_1 \notin \{\vec{0}, \vec{e}_1\}$.`, 'definition'],
  [T`A subset $U$ of $\mathbb{R}^n$ is a subspace if it contains $\vec{0}$, is closed under vector addition, and is closed under scalar multiplication.`, true, T`These are S1, S2 and S3.`, 'definition'],
  [T`The empty set $\varnothing$ is a subspace of $\mathbb{R}^n$.`, false, T`S1 requires $\vec{0} \in U$, and $\vec{0} \notin \varnothing$.`, 'definition'],
  [T`$\mathbb{R}^n$ is a subspace of $\mathbb{R}^n$.`, true, T`$\vec{0} \in \mathbb{R}^n$, and $\mathbb{R}^n$ is closed under addition and scalar multiplication.`, 'theorem'],
  [T`$\{\vec{0}\}$ is a subspace of $\mathbb{R}^n$.`, true, T`$\vec{0} + \vec{0} = \vec{0}$ and $c\vec{0} = \vec{0}$. It is called the trivial subspace.`, 'theorem'],
  [T`For any $${T`\vec{v}_1, \ldots, \vec{v}_k`} \in \mathbb{R}^n$, $\operatorname{Span}\{\vec{v}_1, \ldots, \vec{v}_k\}$ is a subspace of $\mathbb{R}^n$.`, true, T`It contains $\vec{0}$, and sums and scalar multiples of linear combinations are linear combinations.`, 'theorem'],
  [T`Every subspace $U$ of $\mathbb{R}^n$ equals $\operatorname{Span}\{\vec{v}_1, \ldots, \vec{v}_k\}$ for some vectors $\vec{v}_1, \ldots, \vec{v}_k \in U$.`, true, T`Every subspace has a finite spanning set.`, 'theorem'],
  [T`Every line in $\mathbb{R}^3$ is a subspace of $\mathbb{R}^3$.`, false, T`Only lines through the origin: a line not through the origin does not contain $\vec{0}$.`, 'theorem'],
  [T`Every plane through the origin in $\mathbb{R}^3$ is a subspace of $\mathbb{R}^3$.`, true, T`Such a plane is $\operatorname{Span}\{\vec{u}, \vec{w}\}$ for two of its direction vectors.`, 'theorem'],
  [T`If $U_1$ and $U_2$ are subspaces of $\mathbb{R}^n$, then so is their union $U_1 \cup U_2$.`, false, T`The union of the $x_1$-axis and the $x_2$-axis in $\mathbb{R}^2$ contains $\vec{e}_1$ and $\vec{e}_2$ but not $\vec{e}_1 + \vec{e}_2$.`, 'theorem'],
  [T`If $U_1$ and $U_2$ are subspaces of $\mathbb{R}^n$, then so is their intersection $U_1 \cap U_2$.`, true, T`$\vec{0}$ lies in both, and sums and scalar multiples of vectors in both stay in both.`, 'theorem'],
  [T`The solution set of a homogeneous system $A\vec{x} = \vec{0}$ with $n$ variables is a subspace of $\mathbb{R}^n$.`, true, T`$A\vec{0} = \vec{0}$, $A(\vec{x} + \vec{y}) = A\vec{x} + A\vec{y}$ and $A(c\vec{x}) = cA\vec{x}$.`, 'theorem'],
  [T`The solution set of $A\vec{x} = \vec{b}$ with $\vec{b} \neq \vec{0}$ is a subspace.`, false, T`It does not contain $\vec{0}$, since $A\vec{0} = \vec{0} \neq \vec{b}$.`, 'theorem'],
  [T`If $U$ is a subspace, $\vec{v}_1, \ldots, \vec{v}_k \in U$ and $c_1, \ldots, c_k \in \mathbb{R}$, then $c_1\vec{v}_1 + \cdots + c_k\vec{v}_k \in U$.`, true, T`S2 and S3 together make a subspace closed under linear combinations.`, 'theorem'],
  [T`Every plane in $\mathbb{R}^3$ is a subspace of $\mathbb{R}^3$.`, false, T`Only planes through the origin: the plane $x_3 = 1$ does not contain $\vec{0}$.`, 'theorem'],
  [T`$\left\{ \begin{bmatrix} x_1 \\ x_2 \end{bmatrix} \in \mathbb{R}^2 \;\middle|\; x_1x_2 = 0 \right\}$ is a subspace of $\mathbb{R}^2$.`, false, T`It contains $\vec{0}$, $\vec{e}_1$ and $\vec{e}_2$ but not $\vec{e}_1 + \vec{e}_2$, so S2 fails.`, 'theorem'],
  [T`If $U$ is a subspace of $\mathbb{R}^n$, $\vec{x} \in U$ and $\vec{y} \notin U$, then $\vec{x} + \vec{y} \in U$.`, false, T`If $\vec{x} + \vec{y}$ were in $U$, then so would be $\vec{y} = (\vec{x} + \vec{y}) + (-1)\vec{x}$. So in fact $\vec{x} + \vec{y} \notin U$.`, 'theorem'],
  [T`Some subspace of $\mathbb{R}^n$ contains exactly two vectors.`, false, T`A subspace containing a nonzero vector $\vec{v}$ contains every $c\vec{v}$, so infinitely many vectors; otherwise it is $\{\vec{0}\}$.`, 'theorem'],
  [T`$\{\vec{x} \in \mathbb{R}^n \mid \|\vec{x}\| \le 1\}$ is a subspace of $\mathbb{R}^n$.`, false, T`It contains $\vec{e}_1$ but not $2\vec{e}_1$, so S3 fails.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`a subspace of $\mathbb{R}^n$`, def: T`a subset $U$ of $\mathbb{R}^n$ with $\vec{0} \in U$, $\vec{x} + \vec{y} \in U$ whenever $\vec{x}, \vec{y} \in U$, and $c\vec{x} \in U$ whenever $\vec{x} \in U$ and $c \in \mathbb{R}$`,
    wrong: [T`a subset $U$ of $\mathbb{R}^n$ with $\vec{0} \in U$ and $\vec{x} + \vec{y} \in U$ whenever $\vec{x}, \vec{y} \in U$`,
      T`a subset $U$ of $\mathbb{R}^n$ with $\vec{0} \in U$ and $c\vec{x} \in U$ whenever $\vec{x} \in U$ and $c \in \mathbb{R}$`,
      T`a subset $U$ of $\mathbb{R}^n$ with $\vec{0} \in U$, $\vec{x} + \vec{y} \in U$ whenever $\vec{x}, \vec{y} \in U$, and $c\vec{x} \in U$ whenever $\vec{x} \in U$ and $c > 0$`] },
  { term: T`the trivial subspace of $\mathbb{R}^n$`, def: T`the subspace $\{\vec{0}\}$`, excl: [T`a subspace of $\mathbb{R}^n$`],
    wrong: [T`the empty set $\varnothing$`, T`the subspace $\mathbb{R}^n$`, T`a line through the origin`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the fact that spans are subspaces', ctx: T`$\vec{v}_1, \ldots, \vec{v}_k \in \mathbb{R}^n$`,
    stmt: T`$\operatorname{Span}\{\vec{v}_1, \ldots, \vec{v}_k\}$ is a subspace of $\mathbb{R}^n$.`,
    wrong: [T`$\{\vec{v}_1, \ldots, \vec{v}_k\}$ is a subspace of $\mathbb{R}^n$.`, T`$\operatorname{Span}\{\vec{v}_1, \ldots, \vec{v}_k\}$ is a subspace of $\mathbb{R}^n$ only when $\{\vec{v}_1, \ldots, \vec{v}_k\}$ is linearly independent.`,
      T`$\operatorname{Span}\{\vec{v}_1, \ldots, \vec{v}_k\}$ is a subspace of $\mathbb{R}^n$ only when $k \le n$.`] },
  { text: true, name: 'the fact that subspaces are spans', ctx: T`a subspace $U$ of $\mathbb{R}^n$`,
    stmt: T`There are vectors $\vec{v}_1, \ldots, \vec{v}_k \in U$ with $U = \operatorname{Span}\{\vec{v}_1, \ldots, \vec{v}_k\}$.`,
    wrong: [T`There are vectors $\vec{v}_1, \ldots, \vec{v}_k \in U$ with $U = \{\vec{v}_1, \ldots, \vec{v}_k\}$.`, T`Every spanning set for $U$ contains exactly $n$ vectors.`,
      T`Any vectors $\vec{v}_1, \ldots, \vec{v}_k \in U$ satisfy $U = \operatorname{Span}\{\vec{v}_1, \ldots, \vec{v}_k\}$.`] },
];

export default { section: '4.4', questions, trueFalse, definitions, theorems };
