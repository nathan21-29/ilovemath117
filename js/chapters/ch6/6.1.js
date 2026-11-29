// Section 6.1: Determinants and Invertibility.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '6.1-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 6.1 or earlier: determinants
// by cofactor expansion (no row-operation shortcuts yet).
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, mc, yesno, num } from '../../util.js';
import {
  named, rmat, matTex, detTex, minor, det, cofactor, dn, bestLine, expansionLines, lineName, randDetMatrix,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const aligned = (first, lines) => T`$$\begin{aligned} ${first} ${lines.join(' \\\\ ')} \end{aligned}$$`;
const paren = x => (x < 0 ? `(${x})` : `${x}`);

def({
  id: '6.1-det2', section: '6.1', title: 'Determinant of a 2 × 2 matrix', ref: 'Determinant of a 2 × 2 matrix',
  generate(r) {
    const A = rmat(r, 2, 2, -7, 7), [[a, b], [c, d]] = A, D = a * d - b * c;
    return {
      prompt: T`Compute $\det(A)$ for $$${named('A', A)}.$$`,
      answer: { type: 'number', expected: D },
      solution: T`Using $\det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc$:
        $$\det(A) = (${a})(${d}) - (${b})(${c}) = ${D}.$$`,
    };
  },
});

def({
  id: '6.1-cofactor', section: '6.1', title: 'Compute a cofactor', ref: 'Cofactors',
  generate(r) {
    const n = 3, A = rmat(r, n, n, -5, 5), i = r.int(0, n - 1), j = r.int(0, n - 1);
    const Mij = minor(A, i, j), m = det(Mij), C = cofactor(A, i, j);
    const [[p, q], [s, t]] = Mij;
    return {
      prompt: T`Let $${named('A', A)}$. Compute the cofactor $C_{${i + 1}${j + 1}}(A)$.`,
      answer: { type: 'number', expected: dn(C) },
      solution: T`Delete row ${i + 1} and column ${j + 1} of $A$:
        $$C_{${i + 1}${j + 1}}(A) = (-1)^{${i + 1}+${j + 1}}\det(A(${i + 1}, ${j + 1})) = (-1)^{${i + j + 2}}${detTex(Mij)} = ${(i + j) % 2 ? '-' : ''}\big(${paren(p)}(${t}) - ${paren(q)}(${s})\big) = ${num(C)}.$$`,
    };
  },
});

def({
  id: '6.1-det3', section: '6.1', title: 'Determinant by cofactor expansion (3 × 3)', ref: 'Cofactor expansion',
  generate(r) {
    const A = randDetMatrix(r, 3, { zeros: r.int(1, 3) }), line = bestLine(A);
    return {
      prompt: T`Compute $\det(A)$ by a cofactor expansion, where $$${named('A', A)}.$$`,
      answer: { type: 'number', expected: dn(det(A)) },
      solution: T`Expand along ${lineName(line)}, which has the most zeros:
        ${aligned(T`\det(A)`, expansionLines(A, line))}`,
      hint: T`Expand along a row or column with many zeros; you may use any row or column.`,
    };
  },
});

def({
  id: '6.1-det4', section: '6.1', title: 'Determinant of a 4 × 4 matrix with many zeros', ref: 'Cofactor expansion',
  generate(r) {
    let A;
    do A = randDetMatrix(r, 4, { zeros: 6 }); while (bestLine(A).zeros < 2);
    const line = bestLine(A);
    const cells = [0, 1, 2, 3].map(t => (line.axis === 'row' ? [line.k, t] : [t, line.k])).filter(([i, j]) => A[i][j] !== 0);
    return {
      prompt: T`Compute $\det(A)$, where $$${named('A', A)}.$$`,
      answer: { type: 'number', expected: dn(det(A)) },
      solution: T`Expand along ${lineName(line)} (it has ${line.zeros} zeros):
        ${aligned(T`\det(A)`, expansionLines(A, line))}
        ${cells.length === 1 ? 'The' : 'Each'} $3 \times 3$ minor was itself found by a cofactor expansion along its row or column with the most zeros:
        ${cells.map(([i, j]) => { const M = minor(A, i, j); return aligned(T`${detTex(M)}`, expansionLines(M, bestLine(M), T`A(${i + 1},${j + 1})`)); }).join('')}`,
    };
  },
});

def({
  id: '6.1-invertible', section: '6.1', title: 'Is the matrix invertible? (determinant test)', ref: 'Invertibility and the determinant', kind: 'concept',
  generate(r) {
    // Both kinds get the same number of zeros, so the zeros don't give the answer away.
    const yes = r.chance(), t = r.pick([2, 3, 3, 4]), zeros = M => M.flat().filter(x => x === 0).length;
    let A;
    if (yes) do A = randDetMatrix(r, 3, { zeros: t }); while (zeros(A) !== t);
    else {
      // Make one row a combination of the other two.
      do {
        const u = r.vec(3, -3, 3), w = r.vec(3, -3, 3), a = r.int(-2, 2), b = r.nz(-2, 2);
        A = r.shuffle([u, w, u.map((x, k) => a * x + b * w[k])]);
      } while (zeros(A) !== t || A.flat().some(x => Math.abs(x) > 9));
    }
    const D = det(A), line = bestLine(A);
    return {
      prompt: T`Use the determinant to decide whether $$${named('A', A)}$$ is invertible.`,
      answer: yesno(!D.equals(0)),
      solution: T`Expand along ${lineName(line)}: ${aligned(T`\det(A)`, expansionLines(A, line))}
        ${D.equals(0) ? T`$\det(A) = 0$, so <b>no</b>, $A$ is not invertible.` : T`$\det(A) = ${num(D)} \neq 0$, so <b>yes</b>, $A$ is invertible.`}`,
    };
  },
});

def({
  id: '6.1-param', section: '6.1', title: 'For which k is the matrix not invertible?', ref: 'Invertibility and the determinant',
  generate(r) {
    // det is linear in k when k appears in one entry: det = alpha*k + beta.
    let A, i, j, alpha, beta;
    do {
      A = rmat(r, 3, 3, -4, 4); i = r.int(0, 2); j = r.int(0, 2);
      alpha = cofactor(A, i, j);
      const A0 = A.map(row => row.slice()); A0[i][j] = 0; beta = det(A0);
    } while (alpha.equals(0) || Math.abs(dn(beta.div(alpha).neg())) > 12);
    const k = beta.div(alpha).neg();
    const cells = A.map((row, a) => row.map((x, b) => (a === i && b === j ? 'k' : num(x))));
    const Atex = T`\left[\begin{array}{rrr} ${cells.map(row => row.join(' & ')).join(' \\\\ ')} \end{array}\right]`;
    return {
      prompt: T`Find the value of $k$ for which $$A = ${Atex}$$ is not invertible.`,
      answer: { type: 'number', expected: dn(k) },
      solution: T`$A$ is not invertible exactly when $\det(A) = 0$. Expand along row ${i + 1}; only the $k$ term depends on $k$, with cofactor $C_{${i + 1}${j + 1}}(A) = ${num(alpha)}$. The rest of the expansion is $${num(beta)}$ (the determinant with $k$ replaced by $0$). So
        $$\det(A) = ${alpha.equals(1) ? '' : alpha.equals(-1) ? '-' : num(alpha)}k${beta.equals(0) ? '' : ` ${beta.s < 0 ? '-' : '+'} ${num(beta.abs())}`} = 0 \iff k = ${num(k)}.$$`,
    };
  },
});

// ---------- True or false ----------

const AN = T`A \in M_{n\times n}(\mathbb{R})`;
const trueFalse = [
  [T`For $${AN}$, $A$ is invertible if and only if $\det(A) \neq 0$.`, true, T`This is the main result connecting determinants and invertibility.`, 'theorem'],
  [T`A cofactor expansion along any row or any column of $A$ gives the same value, $\det(A)$.`, true, T`The determinant does not depend on which row or column is chosen.`, 'theorem'],
  [T`If $${AN}$ has a row of zeros, then $\det(A) = 0$.`, true, T`Expand along that row: every term has a factor $0$.`, 'theorem'],
  [T`If $${AN}$ and $\det(A) = 0$, then $A\vec{x} = \vec{0}$ has only the trivial solution.`, false, T`$\det(A) = 0$ means $A$ is not invertible, so $A\vec{x} = \vec{0}$ has nontrivial solutions.`, 'theorem'],
  [T`If every entry of $${AN}$ is nonzero, then $\det(A) \neq 0$.`, false, T`For example, $\det\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} = 1 - 1 = 0$.`, 'theorem'],
  [T`For $${AN}$ with $n \ge 2$, $\det(A)$ is the product of the entries on the main diagonal.`, false, T`For example, $\det\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} = 4 - 6 = -2$, but $(1)(4) = 4$.`, 'theorem'],
  [T`$\det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc$.`, true, T`That is the definition of the $2 \times 2$ determinant.`, 'definition'],
  [T`$\det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ab - cd$.`, false, T`It is $ad - bc$: the product of the main diagonal minus the product of the other diagonal.`, 'definition'],
  [T`The $(i, j)$-cofactor of $A$ is $C_{ij}(A) = (-1)^{i+j}\det(A(i, j))$, where $A(i, j)$ is $A$ with row $i$ and column $j$ deleted.`, true, T`That is the definition of a cofactor.`, 'definition'],
  [T`The $(i, j)$-cofactor of $A$ is $\det(A(i, j))$, where $A(i, j)$ is $A$ with row $i$ and column $j$ deleted.`, false, T`The cofactor includes the sign $(-1)^{i+j}$.`, 'definition'],
  [T`A cofactor expansion along row $i$ is $\det(A) = a_{i1}C_{i1}(A) + a_{i2}C_{i2}(A) + \cdots + a_{in}C_{in}(A)$.`, true, T`That is the definition.`, 'definition'],
  [T`The sign $(-1)^{i+j}$ in $C_{23}(A)$ is $+1$.`, false, T`$(-1)^{2+3} = -1$.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`the $(i, j)$-cofactor of $A$`, def: T`$C_{ij}(A) = (-1)^{i+j}\det(A(i, j))$, where $A(i, j)$ is $A$ with row $i$ and column $j$ deleted`,
    wrong: [T`$C_{ij}(A) = \det(A(i, j))$, where $A(i, j)$ is $A$ with row $i$ and column $j$ deleted`,
      T`$C_{ij}(A) = (-1)^{i+j}a_{ij}\det(A(i, j))$, where $A(i, j)$ is $A$ with row $i$ and column $j$ deleted`,
      T`$C_{ij}(A) = (-1)^{i+j}\det(A(i, j))$, where $A(i, j)$ is $A$ with the entry $a_{ij}$ replaced by $0$`] },
  { term: T`the cofactor expansion of $\det(A)$ along row $i$`, def: T`$\det(A) = a_{i1}C_{i1}(A) + a_{i2}C_{i2}(A) + \cdots + a_{in}C_{in}(A)$`,
    wrong: [T`$\det(A) = C_{i1}(A) + C_{i2}(A) + \cdots + C_{in}(A)$`, T`$\det(A) = a_{i1}C_{1i}(A) + a_{i2}C_{2i}(A) + \cdots + a_{in}C_{ni}(A)$`,
      T`$\det(A) = a_{i1}C_{i1}(A) - a_{i2}C_{i2}(A) + \cdots + (-1)^{n+1}a_{in}C_{in}(A)$`] },
  { term: T`the determinant of $\begin{bmatrix} a & b \\ c & d \end{bmatrix}$`, def: T`the number $ad - bc$`,
    wrong: [T`the number $ab - cd$`, T`the number $ad + bc$`, T`the number $ac - bd$`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the determinant test for invertibility', ctx: T`$${AN}$`, group: 'invertibility and the determinant',
    stmt: T`$A$ is invertible if and only if $\det(A) \neq 0$.`,
    wrong: [T`$A$ is invertible if and only if $\det(A) = 0$.`, T`$A$ is invertible if and only if $\det(A) = 1$.`, T`$A$ is invertible if and only if $\det(A) > 0$.`] },
];

export default { section: '6.1', questions, trueFalse, definitions, theorems };
