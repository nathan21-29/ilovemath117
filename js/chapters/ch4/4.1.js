// Section 4.1: Spanning Sets.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '4.1-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 4.1 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, lc, mc, yesno, num } from '../../util.js';
import {
  R, subsTex, chainTex, niceMatrix, randPivots, generalSolution, transpose, niceInvertible, matVec,
  vi, names, setTex, randSet, toN, andList, scalars,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const vv = T`\vec{v}`, xv = T`\vec{x}`;
const Av = k => T`[\,${names(k).join(' \\ ')} \mid ${vv}\,]`;
const setS = k => T`S = \{${names(k).join(', ')}\}`;

def({
  id: '4.1-in-span', section: '4.1', title: 'Is the vector in the span?', ref: 'Span and consistency', kind: 'concept',
  generate(r) {
    const k = r.int(2, 3), n = 3, yes = r.chance();
    const pivots = yes ? randPivots(r, k, r.int(Math.min(2, k), k)) : [...randPivots(r, k, 2), k];
    const { A: M, S } = niceMatrix(r, n, k + 1, pivots);
    const vs = transpose(M.map(row => row.slice(0, k))), v = M.map(row => row[k]);
    let tail;
    if (yes) {
      const { p } = generalSolution(S.R, S.pivots, k);
      const free = S.pivots.length < k;
      tail = T`The system is consistent, so <b>yes</b>, $${vv} \in \operatorname{Span} S$. ${free ? 'Setting the free variable to $0$ gives' : 'Reading off the solution,'} $$${vv} = ${lc(p, names(k))}.$$`;
    } else tail = T`The last row says $0 = 1$, so the system is inconsistent and <b>no</b>, $${vv} \notin \operatorname{Span} S$.`;
    return {
      prompt: T`Let $${setS(k)} = ${setTex(vs)}$ and $${vv} = ${col(v)}$. Is $${vv} \in \operatorname{Span} S$?`,
      answer: yesno(yes),
      solution: T`$${vv} \in \operatorname{Span} S$ exactly when $${names(k).map((x, i) => `c_${i + 1}${x}`).join(' + ')} = ${vv}$ has a solution, i.e. when the system with augmented matrix $${Av(k)}$ is consistent. Row reduce:
        ${chainTex(M, S.steps, { aug: true })}
        ${tail}`,
      hint: T`Put the vectors of $S$ as the columns of a matrix, augment with $${vv}$ and row reduce.`,
    };
  },
});

def({
  id: '4.1-combo', section: '4.1', title: 'Write a vector as a combination of a spanning set', ref: 'Span and consistency',
  generate(r) {
    const k = r.int(2, 3), n = r.chance(0.5) ? k : k + 1;
    const { A: M, S } = niceMatrix(r, n, k + 1, [...Array(k).keys()]);
    const vs = transpose(M.map(row => row.slice(0, k))), v = M.map(row => row[k]);
    const c = S.R.slice(0, k).map(row => toN(row[k]));
    return {
      prompt: T`Let $${setS(k)} = ${setTex(vs)}$. Then $${vv} = ${col(v)} \in \operatorname{Span} S$. Find ${scalars(k)} with $${vv} = ${names(k).map((x, i) => `c_${i + 1}${x}`).join(' + ')}$.`,
      answer: { type: 'numbers', labels: c.map((_, i) => `c_${i + 1}`), expected: c },
      solution: T`Solve the system with augmented matrix $${Av(k)}$:
        ${chainTex(M, S.steps, { aug: true })}
        So $${vv} = ${lc(c, names(k))}$.`,
    };
  },
});

def({
  id: '4.1-spans', section: '4.1', title: 'Does the set span ℝⁿ?', ref: 'Spanning ℝⁿ and rank', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), k = r.int(n - 1, n + 1);
    if (k < n) {
      const vs = randSet(r, n, k, k).vs;
      return {
        prompt: T`Does $${setS(k)} = ${setTex(vs)}$ span $${R(n)}$?`,
        answer: yesno(false),
        solution: T`<b>No.</b> With $A = [\,${names(k).join(' \\ ')}\,] \in M_{${n}\times ${k}}(\mathbb{R})$ we have $\operatorname{rank}(A) \le ${k} < ${n}$. A set of fewer than $${n}$ vectors can never span $${R(n)}$.`,
      };
    }
    // Fewer than n vectors is always "No", so lean towards "Yes" here to balance the answers.
    const yes = r.chance(0.75);
    const { vs, A, S } = randSet(r, n, k, yes ? n : n - 1);
    return {
      prompt: T`Does $${setS(k)} = ${setTex(vs)}$ span $${R(n)}$?`,
      answer: yesno(yes),
      solution: T`$S$ spans $${R(n)}$ exactly when $A = [\,${names(k).join(' \\ ')}\,]$ has rank $${n}$. Row reduce:
        ${chainTex(A, S.steps)}
        $\operatorname{rank}(A) = ${S.rank}$, so <b>${yes ? 'yes' : 'no'}</b>, $S$ ${yes ? 'spans' : 'does not span'} $${R(n)}$.`,
    };
  },
});

def({
  id: '4.1-count', section: '4.1', title: 'Can this many vectors span ℝⁿ?', ref: 'Spanning ℝⁿ and rank', kind: 'concept',
  generate(r) {
    const n = r.int(2, 5), k = r.int(Math.max(1, n - 2), n + 2);
    const cannot = T`$S$ cannot span $${R(n)}$`, must = T`$S$ must span $${R(n)}$`, may = T`$S$ may or may not span $${R(n)}$, depending on the vectors`;
    const right = k < n ? cannot : may;
    return {
      prompt: T`Let $S$ be a set of $${k}$ vector${k === 1 ? '' : 's'} in $${R(n)}$. Which of the following is true?`,
      answer: mc(r, right, [cannot, must, may].filter(o => o !== right)),
      solution: k < n
        ? T`The matrix $A$ with the vectors of $S$ as columns is $${n} \times ${k}$, so $\operatorname{rank}(A) \le ${k} < ${n}$. Spanning $${R(n)}$ needs rank $${n}$, so $S$ cannot span $${R(n)}$.`
        : T`With $${k} \ge ${n}$ vectors, $A$ (the vectors as columns) is $${n} \times ${k}$ and can have rank $${n}$, but need not: e.g. ${k === 1 ? T`$\{\vec{0}\}$` : 'a set whose vectors are all multiples of one vector'} does not span. So it depends on the vectors.`,
    };
  },
});

def({
  id: '4.1-param', section: '4.1', title: 'Choose an entry so the vector is in the span', ref: 'Span and consistency',
  generate(r) {
    const top = niceInvertible(r, 2, 5).A;
    let z;
    do z = [r.int(-4, 4), r.int(-4, 4)]; while (z.every(x => x === 0));
    const v1 = [top[0][0], top[1][0], z[0]], v2 = [top[0][1], top[1][1], z[1]];
    let c;
    do c = [r.nz(-3, 3), r.int(-3, 3)]; while (c.every(x => x === 0));
    const v = matVec(transpose([v1, v2]), c);
    return {
      prompt: T`Let $${vi(1)} = ${col(v1)}$ and $${vi(2)} = ${col(v2)}$. Find the value of $k$ for which $${col([v[0], v[1], 'k'])} \in \operatorname{Span}\{${vi(1)}, ${vi(2)}\}$.`,
      answer: { type: 'number', expected: v[2] },
      solution: T`We need $c_1, c_2$ with $c_1${vi(1)} + c_2${vi(2)} = ${col([v[0], v[1], 'k'])}$. The first two entries give the system
        $$\begin{aligned} ${lc([v1[0], v2[0]], ['c_1', 'c_2'])} &= ${v[0]} \\ ${lc([v1[1], v2[1]], ['c_1', 'c_2'])} &= ${v[1]} \end{aligned}$$
        whose only solution is $c_1 = ${c[0]}$, $c_2 = ${c[1]}$. The third entry must then match:
        $$k = ${subsTex([v1[2], v2[2]], c)} = ${v[2]}.$$`,
    };
  },
});

// ---------- True or false ----------

const S = T`S = \{${vi(1)}, \ldots, ${vi('k')}\} \subseteq \mathbb{R}^n`;
const trueFalse = [
  [T`For any $${S}$, $\vec{0} \in \operatorname{Span} S$.`, true, T`$\vec{0} = 0${vi(1)} + \cdots + 0${vi('k')}$.`, 'theorem'],
  [T`For any $${S}$, every vector of $S$ belongs to $\operatorname{Span} S$.`, true, T`For example $${vi(1)} = 1${vi(1)} + 0${vi(2)} + \cdots + 0${vi('k')}$.`, 'theorem'],
  [T`If $${S}$ with $k < n$, then $S$ cannot span $\mathbb{R}^n$.`, true, T`The $n \times k$ matrix with these columns has rank at most $k < n$.`, 'theorem'],
  [T`If $${S}$ with $k \ge n$, then $S$ spans $\mathbb{R}^n$.`, false, T`Having enough vectors is not enough: $\{\vec{e}_1, 2\vec{e}_1, 3\vec{e}_1\}$ does not span $\mathbb{R}^3$.`, 'theorem'],
  [T`For $${S}$ and $A = [\,${vi(1)} \ \cdots \ ${vi('k')}\,]$, $S$ spans $\mathbb{R}^n$ if and only if $\operatorname{rank}(A) = n$.`, true, T`$S$ spans $\mathbb{R}^n$ exactly when $A${xv} = ${vv}$ is consistent for every $${vv}$, i.e. when $\operatorname{rank}(A) = n$.`, 'theorem'],
  [T`For $${S}$ and $A = [\,${vi(1)} \ \cdots \ ${vi('k')}\,]$, $S$ spans $\mathbb{R}^n$ if and only if $\operatorname{rank}(A) = k$.`, false, T`The condition is $\operatorname{rank}(A) = n$, the number of rows.`, 'theorem'],
  [T`$${vv} \in \operatorname{Span}\{${vi(1)}, \ldots, ${vi('k')}\}$ if and only if the system $[\,${vi(1)} \ \cdots \ ${vi('k')}\,]${xv} = ${vv}$ is consistent.`, true, T`A solution $${xv}$ gives exactly the coefficients of a linear combination equal to $${vv}$.`, 'theorem'],
  [T`If $${S}$ spans $\mathbb{R}^n$, then $k = n$.`, false, T`Spanning needs $k \ge n$, but more vectors are allowed: $\{\vec{e}_1, \vec{e}_2, \vec{e}_1 + \vec{e}_2\}$ spans $\mathbb{R}^2$.`, 'theorem'],
  [T`If $${vv} \in \operatorname{Span}\{${vi(1)}, ${vi(2)}\}$, then $${vv}$ is a scalar multiple of $${vi(1)}$ or of $${vi(2)}$.`, false, T`$\vec{e}_1 + \vec{e}_2 \in \operatorname{Span}\{\vec{e}_1, \vec{e}_2\}$ is a multiple of neither $\vec{e}_1$ nor $\vec{e}_2$.`, 'theorem'],
  [T`If $${S}$ spans $\mathbb{R}^n$, then none of $${vi(1)}, \ldots, ${vi('k')}$ is $\vec{0}$.`, false, T`$\{\vec{0}, \vec{e}_1, \vec{e}_2\}$ spans $\mathbb{R}^2$ even though it contains $\vec{0}$.`, 'theorem'],
  [T`$\operatorname{Span}\varnothing = \varnothing$.`, false, T`By convention, $\operatorname{Span}\varnothing = \{\vec{0}\}$.`, 'definition'],
  [T`$\operatorname{Span} S$ is the set of all linear combinations of the vectors in $S$.`, true, T`That is the definition of the span.`, 'definition'],
  [T`If $S$ contains a nonzero vector, then $\operatorname{Span} S$ contains infinitely many vectors.`, true, T`If $${vv} \neq \vec{0}$ is in $S$, then all the distinct vectors $c${vv}$, $c \in \mathbb{R}$, are in $\operatorname{Span} S$.`, 'definition'],
  [T`If $S$ spans $U$, then $S$ is called a spanning set for $U$.`, true, T`This is the terminology of the notes: $U = \operatorname{Span} S$ is spanned by $S$.`, 'definition'],
  [T`$\operatorname{Span}\{${vi(1)}, ${vi(2)}\}$ is the set $\{${vi(1)}, ${vi(2)}, ${vi(1)} + ${vi(2)}\}$.`, false, T`The span holds every combination $c_1${vi(1)} + c_2${vi(2)}$ with $c_1, c_2 \in \mathbb{R}$.`, 'definition'],
  [T`A set $S$ spans a subset $U$ of $\mathbb{R}^n$ if every vector of $S$ lies in $U$.`, false, T`That only says $S \subseteq U$; spanning means $\operatorname{Span} S = U$. For example $\{\vec{e}_1\} \subseteq \mathbb{R}^2$ does not span $\mathbb{R}^2$.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`the span of a set $S = \{\vec{v}_1, \ldots, \vec{v}_k\}$`, def: T`the set $\{c_1${vi(1)} + \cdots + c_k${vi('k')} \mid c_1, \ldots, c_k \in \mathbb{R}\}$ of all linear combinations of the vectors in $S$`,
    wrong: [T`the set $\{c${vi(1)} + c${vi(2)} + \cdots + c${vi('k')} \mid c \in \mathbb{R}\}$ of all scalar multiples of the sum of the vectors in $S$`,
      T`the set $\{${vi(1)} + \cdots + ${vi('k')}\}$ containing only the sum of the vectors in $S$`,
      T`the set $\{c_1${vi(1)} + \cdots + c_k${vi('k')} \mid c_1, \ldots, c_k \ge 0\}$ of all linear combinations of the vectors in $S$ with nonnegative coefficients`] },
  { term: T`a spanning set for a subset $U$ of $\mathbb{R}^n$`, def: T`a set $S$ of vectors with $\operatorname{Span} S = U$`,
    wrong: [T`a set $S$ of vectors with $S \subseteq U$`, T`a set $S$ of vectors with $U \subseteq S$`, T`a set $S$ of vectors with $\operatorname{Span} U = S$`] },
];

// ---------- Recall a theorem ----------

const ctxS = T`$S = \{${vi(1)}, \ldots, ${vi('k')}\} \subseteq \mathbb{R}^n$`, ctxA = T`$A = [\,${vi(1)} \ \cdots \ ${vi('k')}\,]$`;
const ctx = T`${ctxS} and ${ctxA}`;
const theorems = [
  { text: true, name: 'the test for membership in a span', ctx: T`${ctxS}, $${vv} \in \mathbb{R}^n$ and ${ctxA}`,
    stmt: T`$${vv} \in \operatorname{Span} S$ if and only if the system $A${xv} = ${vv}$ is consistent.`,
    wrong: [T`$${vv} \in \operatorname{Span} S$ if and only if $A${xv} = ${vv}$ has a unique solution.`, T`$${vv} \in \operatorname{Span} S$ if and only if $A${xv} = \vec{0}$ is consistent.`, T`$${vv} \in \operatorname{Span} S$ if and only if $${vv}$ is a column of $A$.`] },
  { text: true, name: T`the rank test for spanning $\mathbb{R}^n$`, ctx,
    stmt: T`$S$ spans $\mathbb{R}^n$ if and only if $\operatorname{rank}(A) = n$.`,
    wrong: [T`$S$ spans $\mathbb{R}^n$ if and only if $\operatorname{rank}(A) = k$.`, T`$S$ spans $\mathbb{R}^n$ if and only if $k = n$.`, T`$S$ spans $\mathbb{R}^n$ if and only if $\operatorname{rank}(A) \ge 1$.`] },
  { text: true, name: T`the result on how many vectors a spanning set for $\mathbb{R}^n$ needs`, ctx: ctxS,
    stmt: T`If $k < n$, then $S$ cannot span $\mathbb{R}^n$.`,
    wrong: [T`If $k > n$, then $S$ cannot span $\mathbb{R}^n$.`, T`If $k \le n$, then $S$ cannot span $\mathbb{R}^n$.`, T`If $k \ge n$, then $S$ spans $\mathbb{R}^n$.`] },
];

export default { section: '4.1', questions, trueFalse, definitions, theorems };
