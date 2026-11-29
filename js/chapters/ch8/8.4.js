// Section 8.4: Diagonalization.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '8.4-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 8.4 or earlier.
// "Find P" accepts any invertible P with AP = PD for the given D.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, mc, yesno } from '../../util.js';
import {
  named, matTex, matMul, flat, chainTex, nullBasis, setTex, withEigs, randEigs, block3, factoredTex, diagTex, rankOf, toN, shiftTex, clearDenoms,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const shift = (A, l) => A.map((row, i) => row.map((a, j) => (i === j ? a - l : a)));

def({
  id: '8.4-diagonalizable', section: '8.4', title: 'Is the matrix diagonalizable?', ref: 'Diagonalization Theorem', kind: 'concept',
  generate(r) {
    const l = r.int(-3, 3);
    let m; do m = r.int(-3, 4); while (m === l);
    const want = r.chance();
    let A;
    for (let t = 0; ; t++) {
      A = want ? withEigs(r, [l, l, m], { bound: 8 }).A : block3(r, { g: l, pair: [l, m] }).A;
      const g = 3 - rankOf(shift(A, l));
      if ((g === 2) === want) break;
    }
    const M = shift(A, l), { dirs, S } = nullBasis(M), g = dirs.length;
    return {
      prompt: T`The matrix $${named('A', A)}$ has characteristic polynomial $C_A(\lambda) = ${factoredTex([l, l, m])}$. Is $A$ diagonalizable?`,
      answer: yesno(g === 2),
      solution: T`The eigenvalue $${m}$ has $a_{${m}} = 1$, so $g_{${m}} = 1$ too, since $1 \le g_{${m}} \le a_{${m}}$. For $\lambda = ${l}$, $a_{${l}} = 2$; row reduce $${shiftTex(l)}$:
        ${chainTex(M, S.steps)}
        so $g_{${l}} = 3 - ${S.rank} = ${g}$. ${g === 2 ? T`Every eigenvalue has $g_\lambda = a_\lambda$, so <b>yes</b>, $A$ is diagonalizable.` : T`$g_{${l}} = 1 < 2 = a_{${l}}$, so <b>no</b>, $A$ is not diagonalizable.`}`,
    };
  },
});

def({
  id: '8.4-find-P', section: '8.4', title: 'Diagonalize: find P', ref: 'Diagonalization algorithm',
  generate(r) {
    const n = r.int(2, 3);
    let eigs;
    do eigs = Array.from({ length: n }, () => r.int(-3, 4)); while (new Set(eigs).size < n);
    const { A } = withEigs(r, eigs), D = eigs.map((e, i) => eigs.map((_, j) => (i === j ? e : 0)));
    const parts = eigs.map(l => { const M = shift(A, l), { dirs, S } = nullBasis(M); return { l, M, dirs, S, v: clearDenoms(dirs[0]) }; });
    const Q = parts.map(p => p.v).reduce((M, v) => M.map((row, i) => [...row, v[i]]), Array.from({ length: n }, () => []));
    const check = vals => {
      const Q = Array.from({ length: n }, (_, i) => vals.slice(i * n, i * n + n));
      if (rankOf(Q) < n) return { ok: false, msg: 'Your P is not invertible.' };
      const AQ = matMul(A, Q), QD = matMul(Q, D);
      return { ok: AQ.every((row, i) => row.every((a, j) => Math.abs(a - QD[i][j]) < 1e-9)), msg: 'Column j of P must be an eigenvector for the jth diagonal entry of D.' };
    };
    return {
      prompt: T`Find an invertible matrix $P$ with $P^{-1}AP = D$, where $$${named('A', A)} \quad\text{and}\quad D = ${diagTex(eigs)}.$$`,
      answer: { type: 'matrix', rows: n, cols: n, check, example: flat(Q) },
      solution: T`Column $j$ of $P$ must be an eigenvector of $A$ for the eigenvalue in position $j$ of $D$. For each eigenvalue, solve $(A - \lambda I)\vec{x} = \vec{0}$:
        ${parts.map(p => {
          const scaled = p.v.some((a, i) => a !== toN(p.dirs[0][i]));
          return T`<p>$\lambda = ${p.l}$: ${chainTex(p.M, p.S.steps)} gives the eigenvector $${col(p.dirs[0])}$${scaled ? T`, or $${col(p.v)}$ after clearing fractions` : ''}.</p>`;
        }).join('')}
        Putting these in order, $$P = ${matTex(Q)}.$$
        (Any nonzero multiples of these columns also work.)`,
    };
  },
});

def({
  id: '8.4-from-PD', section: '8.4', title: 'Recover A from P and D', ref: 'Diagonalizable matrix',
  generate(r) {
    const n = 2, eigs = randEigs(r, 2), { A, P, Pinv } = withEigs(r, eigs), D = eigs.map((e, i) => eigs.map((_, j) => (i === j ? e : 0)));
    return {
      prompt: T`Suppose $P^{-1}AP = D$ with $$P = ${matTex(P)}, \quad P^{-1} = ${matTex(Pinv)}, \quad D = ${matTex(D)}.$$ Find $A$.`,
      answer: { type: 'matrix', rows: n, cols: n, expected: flat(A) },
      solution: T`Multiply $P^{-1}AP = D$ by $P$ on the left and $P^{-1}$ on the right: $$A = PDP^{-1} = ${matTex(P)}${matTex(D)}${matTex(Pinv)} = ${matTex(matMul(P, D))}${matTex(Pinv)} = ${matTex(A)}.$$`,
    };
  },
});

def({
  id: '8.4-distinct', section: '8.4', title: 'Distinct eigenvalues and diagonalizability', ref: 'Diagonalization Theorem', kind: 'concept',
  generate(r) {
    // 'distinct': n distinct eigenvalues; 'depends': a repeated one, nothing else known;
    // 'cannot' / 'full': also the dimension of one repeated eigenvalue's eigenspace (below / equal to a).
    const n = r.int(2, 4), kind = r.pick(['distinct', 'depends', 'cannot', 'full']);
    const mult = (e, l) => e.filter(x => x === l).length;
    const repeats = e => [...new Set(e)].filter(l => mult(e, l) > 1);
    let eigs;
    do eigs = Array.from({ length: n }, () => r.int(-3, 5)).sort((a, b) => a - b);
    while (kind === 'distinct' ? repeats(eigs).length : kind === 'full' ? repeats(eigs).length !== 1 : !repeats(eigs).length);
    const l = kind === 'distinct' ? null : r.pick(repeats(eigs)), a = l === null ? 1 : mult(eigs, l);
    const g = kind === 'cannot' ? r.int(1, a - 1) : a;
    const opts = ['$A$ must be diagonalizable', '$A$ cannot be diagonalizable', 'It depends on $A$'];
    const right = opts[{ distinct: 0, full: 0, cannot: 1, depends: 2 }[kind]];
    const info = kind === 'cannot' || kind === 'full' ? T`, and $\dim(E_{${l}}(A)) = ${g}$` : '';
    // For 'depends': a matrix with these eigenvalues that is not diagonalizable (a 1 just above the diagonal in the λ block).
    const i0 = eigs.indexOf(l), J = eigs.map((e, i) => eigs.map((_, j) => (i === j ? e : i === i0 && j === i0 + 1 ? 1 : 0)));
    const others = [...new Set(eigs)].filter(e => e !== l);
    const solution = {
      distinct: T`$A$ has $${n}$ distinct real eigenvalues, so it is diagonalizable (each has $g_\lambda = a_\lambda = 1$).`,
      cannot: T`$a_{${l}} = ${a}$, but $g_{${l}} = \dim(E_{${l}}(A)) = ${g} < ${a}$. A diagonalizable matrix has $g_\lambda = a_\lambda$ for every eigenvalue, so $A$ is not diagonalizable.`,
      full: T`$g_{${l}} = \dim(E_{${l}}(A)) = ${a} = a_{${l}}$${others.length ? T`, and every other eigenvalue has $a_\lambda = 1$, so $g_\lambda = 1 = a_\lambda$ as well` : ''}. So $g_\lambda = a_\lambda$ for every eigenvalue, and $A$ is diagonalizable.`,
      depends: T`$\lambda = ${l}$ is repeated ($a_{${l}} = ${a}$), and $A$ is diagonalizable exactly when $g_\lambda = a_\lambda$ for every eigenvalue. Both can happen with these eigenvalues: $${diagTex(eigs)}$ is diagonal, so diagonalizable, while the upper triangular matrix $${matTex(J)}$ has the same eigenvalues but $g_{${l}} = ${a - 1} < ${a}$, so it is not. Without more information, it depends on $A$.`,
    }[kind];
    return {
      prompt: T`$A \in M_{${n}\times ${n}}(\mathbb{R})$ has eigenvalues $${eigs.join(', ')}$ (listed with multiplicity)${info}. Which is true?`,
      answer: mc(r, right, opts.filter(o => o !== right)),
      solution,
    };
  },
});

// ---------- True or false ----------

const AN = T`A \in M_{n\times n}(\mathbb{R})`;
const trueFalse = [
  [T`$${AN}$ is diagonalizable if there are an invertible $P \in M_{n\times n}(\mathbb{R})$ and a diagonal $D \in M_{n\times n}(\mathbb{R})$ with $P^{-1}AP = D$.`, true, T`That is the definition.`, 'definition'],
  [T`$${AN}$ is diagonalizable if there are a matrix $P \in M_{n\times n}(\mathbb{R})$ and a diagonal $D \in M_{n\times n}(\mathbb{R})$ with $AP = PD$.`, false, T`$P$ must be invertible: $P = 0$ gives $AP = PD$ for every $A$ and $D$.`, 'definition'],
  [T`If $P^{-1}AP = D$ with $D$ diagonal, then $A = D$.`, false, T`$P$ and $P^{-1}$ cannot be cancelled: $A = PDP^{-1}$.`, 'definition'],
  [T`A diagonal matrix $D = [d_{ij}]$ has $d_{ij} = 0$ whenever $i \neq j$.`, true, T`That is the definition; the diagonal entries may be anything, even $0$.`, 'definition'],
  [T`A diagonal matrix must have nonzero entries on its main diagonal.`, false, T`The definition only requires the entries off the main diagonal to be $0$; for example, the zero matrix is diagonal.`, 'definition'],
  [T`$\operatorname{diag}(2, 0, -1)$ is the $3 \times 3$ matrix with diagonal entries $2, 0, -1$ and every other entry $0$.`, true, T`That is what the notation $\operatorname{diag}(d_{11}, \ldots, d_{nn})$ means.`, 'definition'],
  [T`If all eigenvalues of $${AN}$ are real, $A$ is diagonalizable if and only if $\mathbb{R}^n$ has a basis of eigenvectors of $A$.`, true, T`This is the Diagonalization Theorem.`, 'theorem'],
  [T`If all eigenvalues of $${AN}$ are real, $A$ is diagonalizable if and only if $g_\lambda = a_\lambda$ for every eigenvalue $\lambda$.`, true, T`That is when the eigenspace bases together give $n$ independent eigenvectors.`, 'theorem'],
  [T`If $${AN}$ has $n$ distinct real eigenvalues, then $A$ is diagonalizable.`, true, T`Each eigenvalue has $g_\lambda = a_\lambda = 1$.`, 'theorem'],
  [T`If $${AN}$ is diagonalizable, then $A$ has $n$ distinct eigenvalues.`, false, T`$I_n$ is diagonal (so diagonalizable) but has only the eigenvalue $1$.`, 'theorem'],
  [T`Diagonal matrices of the same size commute: $DF = FD$.`, true, T`$DF = FD = \operatorname{diag}(d_{11}f_{11}, \ldots, d_{nn}f_{nn})$.`, 'theorem'],
  [T`If $P^{-1}AP = D$ with $D$ diagonal, then the columns of $P$ are eigenvectors of $A$ and the diagonal entries of $D$ are the corresponding eigenvalues.`, true, T`$AP = PD$ says $A\vec{p}_j = d_{jj}\vec{p}_j$ for each column.`, 'theorem'],
  [T`If $P^{-1}AP = D$ with $D$ diagonal, then the diagonal entries of $D$ are the diagonal entries of $A$.`, false, T`They are the eigenvalues of $A$. For example, $A = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$ has diagonal entries $0, 0$, but $P = \begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$ gives $P^{-1}AP = \operatorname{diag}(1, -1)$.`, 'theorem'],
  [T`If $${AN}$ is diagonalizable, then $A$ is invertible.`, false, T`$\operatorname{diag}(1, 0)$ is diagonal (so diagonalizable) but not invertible: $0$ can be an eigenvalue of a diagonalizable matrix.`, 'theorem'],
  [T`If $${AN}$ is invertible, then $A$ is diagonalizable.`, false, T`$\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ is invertible, but $g_1 = 1 < 2 = a_1$, so it is not diagonalizable.`, 'theorem'],
  [T`If $${AN}$ is diagonalizable, there is only one invertible $P$ with $P^{-1}AP$ diagonal.`, false, T`Multiplying a column of $P$ by a nonzero scalar, or reordering the columns, gives another such $P$.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`a diagonalizable matrix $A$`, def: T`a square matrix for which there are an invertible $P$ and a diagonal $D$ with $P^{-1}AP = D$`,
    wrong: [T`a square matrix with no zero entries on its diagonal`, T`a square matrix for which there is a diagonal $D$ with $A = D$`, T`a square matrix for which there is an invertible $P$ with $P^{-1}AP = I$`] },
  { term: 'a diagonal matrix', def: T`a square matrix $D = [d_{ij}]$ with $d_{ij} = 0$ for all $i \neq j$`,
    wrong: [T`a square matrix whose diagonal entries are all nonzero`, T`a square matrix with $d_{ij} = 0$ for all $i = j$`, T`a square matrix equal to its transpose`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the Diagonalization Theorem', ctx: T`$${AN}$ with all eigenvalues real`, group: 'the Diagonalization Theorem',
    stmt: T`$A$ is diagonalizable if and only if there is a basis for $\mathbb{R}^n$ consisting of eigenvectors of $A$.`,
    wrong: [T`$A$ is diagonalizable if and only if $A$ is invertible.`, T`$A$ is diagonalizable if and only if $A$ has $n$ distinct eigenvalues.`, T`$A$ is diagonalizable if and only if every eigenspace of $A$ has dimension $1$.`] },
  { text: true, name: 'the multiplicity test for diagonalizability', ctx: T`$${AN}$ with all eigenvalues real`, group: 'the Diagonalization Theorem',
    stmt: T`$A$ is diagonalizable if and only if $a_\lambda = g_\lambda$ for every eigenvalue $\lambda$ of $A$.`,
    wrong: [T`$A$ is diagonalizable if and only if $a_\lambda = 1$ for every eigenvalue $\lambda$.`, T`$A$ is diagonalizable if and only if $g_\lambda \ge a_\lambda$ for some eigenvalue $\lambda$.`, T`$A$ is diagonalizable if and only if $\det(A) \neq 0$.`] },
];

export default { section: '8.4', questions, trueFalse, definitions, theorems };
