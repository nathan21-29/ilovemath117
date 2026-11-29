// Section 8.2: Computing Eigenvalues and Eigenvectors.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '8.2-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 8.2 or earlier. Matrices are
// built with integer eigenvalues so the characteristic polynomial factors nicely.
// Eigenvalue lists accept any order.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, mc, yesno, isZero, parallel } from '../../util.js';
import {
  named, matTex, matVec, chainTex, nullBasis, varList, lam, AmL, lamDetTex, lamEntry, shiftTex, linTex, factoredTex, charCoeffs, polyTex, withEigs, nonTriangular2,
  randEigs, block3, detTex, minor, toN, clearDenoms,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`;
const lams = k => Array.from({ length: k }, (_, i) => T`\lambda_${i + 1}`);
const shift = (A, l) => A.map((row, i) => row.map((a, j) => (i === j ? a - l : a)));
/** The 2×2 determinant |A - λI| multiplied out: "(a - λ)(d - λ) - (b)(c)". */
const det2Tex = ([[a, b], [c, d]]) => T`(${lamEntry(a)})(${lamEntry(d)}) - (${b})(${c})`;

/** Worked computation of C_A(λ) and its roots (2×2 directly, 3×3 by a column that is zero off the diagonal). */
function charWork(A, eigs, k) {
  if (A.length === 2) return T`$$C_A(\lambda) = ${lamDetTex(A)} = ${det2Tex(A)} = ${polyTex(charCoeffs(eigs))} = ${factoredTex(eigs)}.$$`;
  const g = lamEntry(A[k][k]), B = minor(A, k, k);
  return T`Expand along column ${k + 1}, whose entries off the diagonal are all $0$:
    $$\begin{aligned} C_A(\lambda) &= ${lamDetTex(A)} = (${g})${lamDetTex(B)} \\ &= (${g})\Big[${det2Tex(B)}\Big] = (${g})(${polyTex(charCoeffs(eigs.slice(1)))}) = ${factoredTex(eigs)}. \end{aligned}$$`;
}

def({
  id: '8.2-is-eigvec', section: '8.2', title: 'Is the vector an eigenvector?', ref: 'Eigenvalues and eigenvectors of a matrix', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), eigs = randEigs(r, n), { A, P } = withEigs(r, eigs);
    const yes = r.chance();
    const cols = P[0].map((_, j) => P.map(row => row[j]));
    let x;
    if (yes) { const c = r.pick([1, -1, 2]); x = cols[r.int(0, n - 1)].map(a => a * c); }
    else do x = r.vec(n, -3, 3); while (isZero(matVec(A, x)) || parallel(matVec(A, x), x));
    const Ax = matVec(A, x), i = x.findIndex(a => a !== 0), l = Ax[i] / x[i];
    return {
      prompt: T`Let $${named('A', A)}$. Is $${xv} = ${col(x)}$ an eigenvector of $A$?`,
      answer: yesno(yes),
      solution: T`$A${xv} = ${col(Ax)}$. ${yes ? T`This is $${l === 1 ? '' : l === -1 ? '-' : l}${xv}$, so <b>yes</b>: $${xv}$ is an eigenvector with eigenvalue $${l}$.` : T`This is not a scalar multiple of $${xv}$, so <b>no</b>.`}`,
    };
  },
});

def({
  id: '8.2-eigval-of', section: '8.2', title: 'Eigenvalue for a given eigenvector', ref: 'Eigenvalues and eigenvectors of a matrix',
  generate(r) {
    const n = r.int(2, 3), eigs = randEigs(r, n, -4, 5), { A, P } = withEigs(r, eigs);
    const j = r.int(0, n - 1), x = P.map(row => row[j]), Ax = matVec(A, x);
    return {
      prompt: T`Let $${named('A', A)}$. The vector $${xv} = ${col(x)}$ is an eigenvector of $A$. Find the corresponding eigenvalue.`,
      answer: { type: 'number', expected: eigs[j] },
      solution: T`$A${xv} = ${col(Ax)} = ${eigs[j]}${col(x)}$, so the eigenvalue is $${eigs[j]}$.`,
    };
  },
});

def({
  id: '8.2-charpoly', section: '8.2', title: 'Characteristic polynomial of a 2 × 2 matrix', ref: 'Characteristic polynomial',
  generate(r) {
    const eigs = randEigs(r, 2, -4, 5), A = nonTriangular2(r, eigs), co = charCoeffs(eigs);
    return {
      prompt: T`Let $${named('A', A)}$. Write $C_A(\lambda) = \det(${AmL}) = \lambda^2 + b\lambda + c$. Find $b$ and $c$.`,
      answer: { type: 'numbers', labels: ['b', 'c'], expected: [toN(co[1]), toN(co[2])] },
      solution: T`$$C_A(\lambda) = ${lamDetTex(A)} = ${det2Tex(A)} = ${polyTex(co)}.$$`,
    };
  },
});

def({
  id: '8.2-eigenvalues', section: '8.2', title: 'Find the eigenvalues', ref: 'Characteristic polynomial',
  generate(r) {
    const n = r.pick([2, 2, 3]);
    let A, eigs, k;
    // Never triangular: reading eigenvalues off the diagonal is 8.2-triangular.
    if (n === 2) { eigs = randEigs(r, 2, -4, 5); A = nonTriangular2(r, eigs); }
    else { const b = block3(r, { nonTriangular: true }); A = b.A; k = b.k; eigs = [b.g, ...b.pair]; }
    return {
      prompt: T`Find all eigenvalues of $$${named('A', A)},$$ listing repeated eigenvalues as many times as they occur as roots of $C_A(\lambda)$.`,
      answer: { type: 'numbers', labels: lams(n), expected: eigs, unordered: true },
      solution: T`${charWork(A, eigs, k)} The eigenvalues are the roots: $${[...eigs].sort((a, b) => a - b).join(', ')}$.`,
    };
  },
});

def({
  id: '8.2-triangular', section: '8.2', title: 'Eigenvalues of a triangular matrix', ref: 'Eigenvalues of a triangular matrix',
  generate(r) {
    const n = r.int(3, 4), upper = r.chance(), d = Array.from({ length: n }, () => r.int(-4, 5));
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? d[i] : (upper ? j > i : j < i) && r.chance(0.7) ? r.int(-6, 6) : 0)));
    return {
      prompt: T`Find all eigenvalues of $$${named('A', A)},$$ listing repeated eigenvalues as many times as they occur.`,
      answer: { type: 'numbers', labels: lams(n), expected: d, unordered: true },
      solution: T`$A$ is ${upper ? 'upper' : 'lower'} triangular, so $A - \lambda I$ is too, and $C_A(\lambda)$ is the product of its diagonal entries: $$C_A(\lambda) = ${d.map(x => `(${lamEntry(x)})`).join('')}.$$ The eigenvalues are the diagonal entries $${d.join(', ')}$.`,
    };
  },
});

def({
  id: '8.2-eigvec', section: '8.2', title: 'Find an eigenvector', ref: 'Eigenvalues and eigenvectors of a matrix',
  generate(r) {
    const n = r.int(2, 3);
    let eigs;
    do eigs = Array.from({ length: n }, () => r.int(-3, 4)); while (new Set(eigs).size < n);
    const { A } = withEigs(r, eigs), l = r.pick(eigs), M = A.map((row, i) => row.map((a, j) => (i === j ? a - l : a)));
    const { dirs, free, S } = nullBasis(M);
    const v = clearDenoms(dirs[0]);
    return {
      prompt: T`$\lambda = ${l}$ is an eigenvalue of $${named('A', A)}$. Find a corresponding eigenvector.`,
      answer: { type: 'vector', n, example: v, check: vals => ({ ok: !isZero(vals) && isZero(matVec(M, vals).map(a => (Math.abs(a) < 1e-9 ? 0 : a))) }) },
      solution: T`Solve $${l === 0 ? 'A' : `(${shiftTex(l)})`}${xv} = \vec{0}$:
        ${chainTex(M, S.steps)}
        The free variable is ${varList(free)}, and $${xv} = t${col(dirs[0])}$, $t \in \mathbb{R}$. Any nonzero choice of $t$ gives an eigenvector, for example $${col(v)}$.`,
    };
  },
});

// ---------- True or false ----------

const AN = T`A \in M_{n\times n}(\mathbb{R})`;
const trueFalse = [
  [T`For $${AN}$, $\lambda$ is an eigenvalue of $A$ if and only if $\det(A - \lambda I) = 0$.`, true, T`$A\vec{x} = \lambda\vec{x}$ has a nonzero solution exactly when $A - \lambda I$ is not invertible.`, 'theorem'],
  [T`For $${AN}$, the eigenvectors for $\lambda$ are the nontrivial solutions of $(A - \lambda I)\vec{x} = \vec{0}$.`, true, T`$A\vec{x} = \lambda\vec{x} \iff (A - \lambda I)\vec{x} = \vec{0}$.`, 'theorem'],
  [T`If $\lambda$ is an eigenvalue of $${AN}$, then every solution of $(A - \lambda I)\vec{x} = \vec{0}$ is an eigenvector of $A$.`, false, T`$\vec{x} = \vec{0}$ is always a solution, but it is never an eigenvector: the eigenvectors are the nontrivial solutions.`, 'theorem'],
  [T`The eigenvalues of an upper triangular matrix are its diagonal entries.`, true, T`$\det(A - \lambda I)$ is the product of the diagonal entries of $A - \lambda I$.`, 'theorem'],
  [T`The eigenvalues of every $${AN}$ are its diagonal entries.`, false, T`That holds for triangular matrices only: $\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$ has diagonal entries $0, 0$ but $C_A(\lambda) = \lambda^2 - 1$, so its eigenvalues are $1$ and $-1$.`, 'theorem'],
  [T`For $${AN}$, $0$ is an eigenvalue of $A$ if and only if $A$ is not invertible.`, true, T`$\det(A - 0I) = \det(A) = 0$ exactly when $A$ is not invertible.`, 'theorem'],
  [T`A matrix $${AN}$ and its reduced row echelon form have the same eigenvalues.`, false, T`Row operations change eigenvalues: $\begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix}$ has the eigenvalues $2$ and $1$, but its reduced row echelon form $I$ has only the eigenvalue $1$.`, 'theorem'],
  [T`For $${AN}$, $\det(A - \lambda I)$ is a polynomial in $\lambda$ of degree $n$.`, true, T`Expanding the determinant, the only term with $\lambda^n$ comes from the product $(a_{11} - \lambda)\cdots(a_{nn} - \lambda)$ of the diagonal entries, and it is $(-1)^n\lambda^n$.`, 'theorem'],
  [T`Every eigenvalue of a matrix $${AN}$ is a real number.`, false, T`$\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ has $C_A(\lambda) = \lambda^2 + 1$, whose roots $i$ and $-i$ are not real.`, 'theorem'],
  [T`For a linear transformation $T : \mathbb{R}^n \to \mathbb{R}^n$, the eigenvalues of $T$ are the eigenvalues of its standard matrix $[\,T\,]$.`, true, T`$T(\vec{x}) = \lambda\vec{x} \iff [\,T\,]\vec{x} = \lambda\vec{x}$.`, 'theorem'],
  [T`If $A$ is a $2 \times 2$ matrix, then $A$ has two distinct real eigenvalues.`, false, T`$I$ has the single eigenvalue $1$, and a rotation by $\frac{\pi}{2}$ has none.`, 'theorem'],
  [T`For $${AN}$, an eigenvector of $A$ for $\lambda$ is a nonzero vector $\vec{x}$ with $A\vec{x} = \lambda\vec{x}$.`, true, T`That is the definition.`, 'definition'],
  [T`For $${AN}$, a scalar $\lambda$ is an eigenvalue of $A$ if $A\vec{x} = \lambda\vec{x}$ for some vector $\vec{x}$.`, false, T`$\vec{x}$ must be nonzero: $A\vec{0} = \lambda\vec{0}$ for every scalar $\lambda$.`, 'definition'],
  [T`The characteristic polynomial of $${AN}$ is $C_A(\lambda) = \det(A - \lambda I)$.`, true, T`That is the definition.`, 'definition'],
  [T`The characteristic polynomial of $${AN}$ is $C_A(\lambda) = \det(A) - \lambda$.`, false, T`$C_A(\lambda) = \det(A - \lambda I)$, which is not $\det(A) - \lambda$ in general: for $A = I_2$ it is $(1 - \lambda)^2$, not $1 - \lambda$.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`an eigenvalue of $A \in M_{n\times n}(\mathbb{R})$`, def: T`a scalar $\lambda$ with $A\vec{x} = \lambda\vec{x}$ for some nonzero $\vec{x}$`,
    wrong: [T`a scalar $\lambda$ with $A\vec{x} = \lambda\vec{x}$ for some $\vec{x}$`, T`a diagonal entry of $A$`, T`a scalar $\lambda$ with $\det(A) = \lambda$`] },
  { term: T`the characteristic polynomial of $A \in M_{n\times n}(\mathbb{R})$`, def: T`$C_A(\lambda) = \det(A - \lambda I)$`,
    wrong: [T`$C_A(\lambda) = \det(A) - \lambda$`, T`$C_A(\lambda) = \det(A)\lambda^n$`, T`$C_A(\lambda) = (a_{11} - \lambda)(a_{22} - \lambda)\cdots(a_{nn} - \lambda)$`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the test for eigenvalues', ctx: T`$${AN}$`, group: 'eigenvalues and the characteristic polynomial',
    stmt: T`$\lambda$ is an eigenvalue of $A$ if and only if $\det(A - \lambda I) = 0$; its eigenvectors are the nontrivial solutions of $(A - \lambda I)\vec{x} = \vec{0}$.`,
    wrong: [
      T`$\lambda$ is an eigenvalue of $A$ if and only if $\det(A - \lambda I) \neq 0$; its eigenvectors are the nontrivial solutions of $(A - \lambda I)\vec{x} = \vec{0}$.`,
      T`$\lambda$ is an eigenvalue of $A$ if and only if $\det(A - \lambda I) = 0$; its eigenvectors are all the solutions of $(A - \lambda I)\vec{x} = \vec{0}$, including $\vec{0}$.`,
      T`$\lambda$ is an eigenvalue of $A$ if and only if $\det(A) = \lambda$; its eigenvectors are the nontrivial solutions of $A\vec{x} = \vec{0}$.`,
    ] },
  { text: true, name: 'the theorem on eigenvalues of triangular matrices', ctx: T`an upper or lower triangular $${AN}$`, group: 'eigenvalues of a triangular matrix',
    stmt: T`The eigenvalues of $A$ are the entries on its main diagonal.`,
    wrong: [T`The eigenvalues of $A$ are the entries above its main diagonal.`, T`The eigenvalues of $A$ are the nonzero entries on its main diagonal.`, T`The eigenvalues of $A$ are the reciprocals of the entries on its main diagonal.`] },
];

export default { section: '8.2', questions, trueFalse, definitions, theorems };
