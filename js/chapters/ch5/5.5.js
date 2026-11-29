// Section 5.5: The Kernel and the Range.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '5.5-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 5.5 or earlier.
// "Find a basis" questions accept any basis of the subspace (see basisAnswer).
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, mc, yesno } from '../../util.js';
import {
  R, matTex, matVec, transpose, std, map, formulaTex, niceMatrix, randPivots, chainTex, generalSolution, varList,
  setTex, nullBasis, basisAnswer, andList, Mmn,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, yv = T`\vec{y}`;
const Ker = T`\operatorname{Ker}(T)`, Rng = T`\operatorname{Range}(T)`;
const PARAMS = ['s', 't', 'r', 'q'];
const randT = (r, m, n, rk) => niceMatrix(r, m, n, randPivots(r, n, rk), { bound: 6 });

def({
  id: '5.5-in-ker', section: '5.5', title: 'Is the vector in the kernel?', ref: 'Kernel', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), m = r.int(2, 3), yes = r.chance();
    let A, x;
    // Kernel vectors are kept to entries in [-3, 3], like the others, so their size gives nothing away.
    const small = v => v.some(a => a !== 0) && v.every(a => Math.abs(a) <= 3);
    for (;;) {
      ({ A } = randT(r, m, n, Math.min(m, n - 1)));
      if (!yes) { do x = r.vec(n, -3, 3); while (matVec(A, x).every(a => a === 0)); break; }
      const { dirs } = nullBasis(A);
      for (let k = 0; k < 30 && !(x && small(x)); k++) {
        const c = dirs.map(() => r.int(-2, 2));
        x = dirs.reduce((s, d, j) => s.map((a, i) => a + c[j] * Number(d[i].valueOf())), Array(n).fill(0));
      }
      if (small(x)) break;
      x = null;
    }
    const Tx = matVec(A, x);
    return {
      prompt: T`Let $${map('T', n, m)}$ be the linear transformation $$${formulaTex('T', A)}.$$ Is $${col(x)} \in ${Ker}$?`,
      answer: yesno(yes),
      solution: T`$${xv} \in ${Ker}$ exactly when $T(${xv}) = \vec{0}$. Here $T\left(${col(x)}\right) = ${col(Tx)}$, so <b>${yes ? 'yes' : 'no'}</b>.`,
    };
  },
});

def({
  id: '5.5-in-range', section: '5.5', title: 'Is the vector in the range?', ref: 'Range', kind: 'concept',
  generate(r) {
    const n = 2, m = 3, yes = r.chance();
    // y needs two or more nonzero entries in both cases: a multiple of some e_i was almost always "no".
    const { A: M, S } = niceMatrix(r, m, n + 1, yes ? [0, 1] : [0, 1, 2], { nonzeroCols: n + 1, extra: B => B.filter(row => row[n] !== 0).length >= 2 });
    const A = M.map(row => row.slice(0, n)), y = M.map(row => row[n]);
    const tail = yes
      ? (() => { const { p } = generalSolution(S.R, S.pivots, n); return T`The system is consistent: $T\left(${col(p)}\right) = ${col(y)}$, so <b>yes</b>.`; })()
      : T`The last row says $0 = 1$, so no $${xv}$ has $T(${xv}) = ${yv}$: <b>no</b>.`;
    return {
      prompt: T`Let $${map('T', n, m)}$ be the linear transformation $$${formulaTex('T', A)}.$$ Is $${yv} = ${col(y)} \in ${Rng}$?`,
      answer: yesno(yes),
      solution: T`$${yv} \in ${Rng}$ exactly when $${std()}${xv} = ${yv}$ is consistent. Row reduce $[\,${std()} \mid ${yv}\,]$:
        ${chainTex(M, S.steps, { aug: true })}
        ${tail}`,
    };
  },
});

def({
  id: '5.5-ker-basis', section: '5.5', title: 'Find a basis for the kernel', ref: 'Kernel and nullspace',
  generate(r) {
    const n = r.int(3, 4), m = r.int(2, 3), rk = r.int(Math.min(2, m), Math.min(m, n - 1));
    const { A } = randT(r, m, n, rk);
    const { dirs, free, S } = nullBasis(A), params = PARAMS.slice(0, free.length);
    return {
      prompt: T`Find a basis for $${Ker}$, where $${map('T', n, m)}$ is $$${formulaTex('T', A)}.$$`,
      answer: basisAnswer({ n, span: dirs, example: dirs }),
      solution: T`$${Ker} = \operatorname{Null}(${std()})$ with $${std()} = ${matTex(A)}$. Row reduce:
        ${chainTex(A, S.steps)}
        The free variable${free.length > 1 ? 's are' : ' is'} ${varList(free)}, so the solutions of $${std()}${xv} = \vec{0}$ are
        $$${xv} = ${dirs.map((d, i) => `${params[i]}${col(d)}`).join(' + ')}, \quad ${params.join(', ')} \in \mathbb{R},$$
        and $$${setTex(dirs)}$$ is a basis for $${Ker}$. (Any other basis is also correct.)`,
    };
  },
});

def({
  id: '5.5-range-basis', section: '5.5', title: 'Find a basis for the range', ref: 'Range and column space',
  generate(r) {
    const n = r.int(3, 4), m = 3, rk = r.chance(0.2) ? 1 : 2;
    const { A, S } = randT(r, m, n, rk);
    const cols = transpose(A), basis = S.pivots.map(p => cols[p]);
    return {
      prompt: T`Find a basis for $${Rng}$, where $${map('T', n, m)}$ is $$${formulaTex('T', A)}.$$`,
      answer: basisAnswer({ n: m, span: cols, example: basis }),
      solution: T`$${Rng} = \operatorname{Col}(${std()})$ with $${std()} = ${matTex(A)}$. Row reduce:
        ${chainTex(A, S.steps)}
        ${S.pivots.length > 1
    ? T`Leading entries are in columns ${andList(S.pivots.map(p => p + 1))}, so the corresponding columns of $${std()}$ form a basis:`
    : T`The only leading entry is in column ${S.pivots[0] + 1}, so column ${S.pivots[0] + 1} of $${std()}$ forms a basis:`}
        $$${setTex(basis)}.$$ (Any other basis is also correct.)`,
    };
  },
});

def({
  id: '5.5-dims', section: '5.5', title: 'Dimensions of the kernel and range', ref: 'Kernel, range and dimension',
  generate(r) {
    const n = r.int(2, 4), m = r.int(2, 4), rk = r.chance(0.2) ? 1 : r.int(2, Math.min(m, n));
    const { A, S } = randT(r, m, n, rk);
    return {
      prompt: T`Let $${map('T', n, m)}$ be $$${formulaTex('T', A)}.$$ Find $\dim(${Ker})$ and $\dim(${Rng})$.`,
      answer: { type: 'numbers', labels: [T`\dim(${Ker})`, T`\dim(${Rng})`], expected: [n - rk, rk] },
      solution: T`Row reduce $${std()}$:
        ${chainTex(A, S.steps)}
        $\operatorname{rank}(${std()}) = ${rk}$, so $\dim(${Rng}) = \dim(\operatorname{Col}(${std()})) = ${rk}$ and $\dim(${Ker}) = \dim(\operatorname{Null}(${std()})) = ${n} - ${rk} = ${n - rk}$.`,
    };
  },
});

def({
  id: '5.5-rank-nullity', section: '5.5', title: 'Dimension count for a linear transformation', ref: 'Kernel, range and dimension',
  generate(r) {
    const n = r.int(2, 9), m = r.int(2, 9), rk = r.int(0, Math.min(m, n)), askRange = r.chance();
    return {
      prompt: askRange
        ? T`Let $${map('T', n, m)}$ be linear with $\dim(${Ker}) = ${n - rk}$. Find $\dim(${Rng})$.`
        : T`Let $${map('T', n, m)}$ be linear with $\dim(${Rng}) = ${rk}$. Find $\dim(${Ker})$.`,
      answer: { type: 'number', expected: askRange ? rk : n - rk },
      solution: T`$\dim(${Rng}) + \dim(${Ker}) = n = ${n}$, the dimension of the domain. So ${askRange ? T`$\dim(${Rng}) = ${n} - ${n - rk} = ${rk}$` : T`$\dim(${Ker}) = ${n} - ${rk} = ${n - rk}$`}.`,
    };
  },
});

def({
  id: '5.5-where', section: '5.5', title: 'Where do the kernel and range live?', ref: 'Kernel and range', kind: 'concept',
  generate(r) {
    let m, n;
    do { m = r.int(2, 6); n = r.int(2, 6); } while (m === n);
    const st = (a, b) => T`$${Ker}$ is a subspace of $${R(a)}$ and $${Rng}$ is a subspace of $${R(b)}$`;
    return {
      prompt: T`Let $${map('T', n, m)}$ be linear. Which statement is correct?`,
      answer: mc(r, st(n, m), [st(m, n), st(n, n), st(m, m)]),
      solution: T`$${Ker}$ consists of the vectors $${xv}$ in the domain $${R(n)}$ with $T(${xv}) = \vec{0}$, so it is a subspace of $${R(n)}$.
        $${Rng}$ consists of the outputs $T(${xv})$, which lie in the codomain $${R(m)}$, so it is a subspace of $${R(m)}$.`,
    };
  },
});

// ---------- True or false ----------

const TT = T`T : \mathbb{R}^n \to \mathbb{R}^m`;
const trueFalse = [
  [T`For linear $${TT}$, $${Ker}$ is a subspace of $\mathbb{R}^n$.`, true, T`$${Ker} = \operatorname{Null}(${std()})$.`, 'theorem'],
  [T`For linear $${TT}$ with $m \neq n$, $${Rng}$ is a subspace of $\mathbb{R}^n$.`, false, T`$${Rng} = \operatorname{Col}(${std()})$ is a subspace of the codomain $\mathbb{R}^m$.`, 'theorem'],
  [T`For linear $${TT}$, $${Ker} = \operatorname{Null}(${std()})$ and $${Rng} = \operatorname{Col}(${std()})$.`, true, T`$T(${xv}) = ${std()}${xv}$.`, 'theorem'],
  [T`For linear $${TT}$, $\dim(${Rng}) + \dim(${Ker}) = n$.`, true, T`This is the Rank–Nullity Theorem applied to $${std()}$.`, 'theorem'],
  [T`For linear $${TT}$ with $m \neq n$, $\dim(${Rng}) + \dim(${Ker}) = m$.`, false, T`The sum is $n$, the dimension of the domain.`, 'theorem'],
  [T`If $${TT}$ is linear and $${Rng} = \mathbb{R}^m$, then $m \le n$.`, true, T`$\dim(${Rng}) = m$ and $\dim(${Rng}) \le n$.`, 'theorem'],
  [T`For linear $${TT}$, $\vec{0} \in ${Ker}$.`, true, T`$T(\vec{0}) = \vec{0}$.`, 'theorem'],
  [T`For linear $${TT}$ with $n < m$, if $${Ker} = \{\vec{0}\}$ then $${Rng} = \mathbb{R}^m$.`, false, T`$\dim(${Rng}) = n - \dim(${Ker}) = n < m$, so $${Rng} \neq \mathbb{R}^m$. For example, $T\left(\begin{bmatrix} x_1 \\ x_2 \end{bmatrix}\right) = \begin{bmatrix} x_1 \\ x_2 \\ 0 \end{bmatrix}$ has $${Ker} = \{\vec{0}\}$ but misses $\vec{e}_3$.`, 'theorem'],
  [T`There is a linear transformation $T : \mathbb{R}^3 \to \mathbb{R}^2$ with $${Ker} = \{\vec{0}\}$.`, false, T`$\dim(${Ker}) = 3 - \dim(${Rng}) \geq 3 - 2 = 1$, since $${Rng}$ is a subspace of $\mathbb{R}^2$.`, 'theorem'],
  [T`For linear $${TT}$, $${Ker} = \{${xv} \in \mathbb{R}^n \mid T(${xv}) = \vec{0}\}$.`, true, T`That is the definition of the kernel.`, 'definition'],
  [T`For linear $${TT}$, $${Rng} = \{T(${xv}) \mid ${xv} \in \mathbb{R}^n\}$.`, true, T`That is the definition of the range.`, 'definition'],
  [T`The range of $${TT}$ is the same thing as its codomain $\mathbb{R}^m$.`, false, T`The range is the set of outputs, which may be smaller than the codomain.`, 'definition'],
  [T`For linear $${TT}$, $${Rng} = \{${xv} \in \mathbb{R}^n \mid T(${xv}) \neq \vec{0}\}$.`, false, T`$${Rng}$ is the set of outputs $T(${xv})$, a subset of $\mathbb{R}^m$, and it always contains $\vec{0} = T(\vec{0})$.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`the kernel of a linear transformation $${TT}$`, def: T`the set $\{${xv} \in \mathbb{R}^n \mid T(${xv}) = \vec{0}\}$`,
    wrong: [T`the set $\{T(${xv}) \mid ${xv} \in \mathbb{R}^n\}$`, T`the set $\{${xv} \in \mathbb{R}^m \mid T(${xv}) = \vec{0}\}$`, T`the set $\{${xv} \in \mathbb{R}^n \mid T(${xv}) \neq \vec{0}\}$`] },
  { term: T`the range of a linear transformation $${TT}$`, def: T`the set $\{T(${xv}) \mid ${xv} \in \mathbb{R}^n\}$`,
    wrong: [T`the set $\{${xv} \in \mathbb{R}^n \mid T(${xv}) = \vec{0}\}$`, T`the set $\{T(${xv}) \mid ${xv} \in \mathbb{R}^m\}$`, T`the set $\{${yv} \mid ${yv} \in \mathbb{R}^m\}$`] },
];

// ---------- Recall a theorem ----------

// No `group`s: the notes do not name these results, so "part of which result?" would only test keywords.
const ctx = T`a linear transformation $${TT}$`;
const theorems = [
  { text: true, name: 'the link between kernel, range and the standard matrix', ctx,
    stmt: T`$${Ker} = \operatorname{Null}(${std()})$ and $${Rng} = \operatorname{Col}(${std()})$.`,
    wrong: [T`$${Ker} = \operatorname{Col}(${std()})$ and $${Rng} = \operatorname{Null}(${std()})$.`, T`$${Ker} = \{\vec{0}\}$ and $${Rng} = \mathbb{R}^m$.`, T`$${Ker} = \operatorname{Null}(${std()}^T)$ and $${Rng} = \operatorname{Col}(${std()}^T)$.`] },
  { text: true, name: 'the dimension count for linear transformations', ctx,
    stmt: T`$\dim(${Rng}) + \dim(${Ker}) = n$.`,
    wrong: [T`$\dim(${Rng}) + \dim(${Ker}) = m$.`, T`$\dim(${Rng}) = \dim(${Ker})$.`, T`$\dim(${Rng}) + \dim(${Ker}) = m + n$.`] },
];

export default { section: '5.5', questions, trueFalse, definitions, theorems };
