// Section 3.1: Matrix Algebra.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '3.1-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 3.1 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, num, mc, yesno } from '../../util.js';
import { matTex, named, rmat, transpose, madd, mscale, flat, size, sizeOf, Mmn, plusConst } from './shared.js';

const questions = [];
const def = q => questions.push(q);

def({
  id: '3.1-size', section: '3.1', title: 'Size of a matrix', ref: 'Matrices and their size',
  generate(r) {
    let m, n;
    do { m = r.int(1, 4); n = r.int(1, 4); } while (m === 1 && n === 1);
    const A = rmat(r, m, n, -9, 9);
    return {
      prompt: T`The matrix $$${named('A', A)}$$ belongs to $${Mmn('m', 'n')}$. Find $m$ and $n$.`,
      answer: { type: 'numbers', labels: ['m', 'n'], expected: [m, n] },
      solution: T`$A$ has $${m}$ row${m > 1 ? 's' : ''} and $${n}$ column${n > 1 ? 's' : ''}, so $A \in ${Mmn(m, n)}$: $m = ${m}$, $n = ${n}$.${m === n ? ' Since $m = n$, $A$ is a square matrix.' : ''}`,
    };
  },
});

def({
  id: '3.1-entry', section: '3.1', title: 'Read an entry', ref: 'The (i, j)-entry of a matrix',
  generate(r) {
    const m = r.int(2, 4), n = r.int(2, 4), A = rmat(r, m, n, -9, 9);
    const i = r.int(1, m), j = r.int(1, n);
    return {
      prompt: T`Let $$${named('A', A)}.$$ Find the $(${i}, ${j})$-entry $a_{${i}${j}}$.`,
      answer: { type: 'number', expected: A[i - 1][j - 1] },
      solution: T`The $(${i}, ${j})$-entry is in row $${i}$ (counting from the top) and column $${j}$ (counting from the left): $a_{${i}${j}} = ${A[i - 1][j - 1]}$.`,
    };
  },
});

def({
  id: '3.1-add', section: '3.1', title: 'Add or subtract matrices', ref: 'Matrix addition',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3), A = rmat(r, m, n, -9, 9), B = rmat(r, m, n, -9, 9);
    const plus = r.chance(), C = madd(A, plus ? B : mscale(-1, B));
    return {
      prompt: T`Let $${named('A', A)}$ and $${named('B', B)}$. Compute $A ${plus ? '+' : '-'} B$.`,
      answer: { type: 'matrix', rows: m, cols: n, expected: flat(C) },
      solution: T`${plus ? 'Add' : 'Subtract'} corresponding entries: $$A ${plus ? '+' : '-'} B = ${matTex(C)}.$$`,
    };
  },
});

def({
  id: '3.1-lincomb', section: '3.1', title: 'Linear combination of matrices', ref: 'Matrix addition and scalar multiplication',
  generate(r) {
    const m = 2, n = r.int(2, 3), A = rmat(r, m, n, -5, 5), B = rmat(r, m, n, -5, 5);
    const c = r.pick([2, 3, -2, 4, 5, -3]), d = r.pick([-3, -2, 2, 3, -1]);
    const C = madd(mscale(c, A), mscale(d, B));
    const lhs = `${c}A ${d < 0 ? '-' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}B`;
    return {
      prompt: T`Let $${named('A', A)}$ and $${named('B', B)}$. Compute $${lhs}$.`,
      answer: { type: 'matrix', rows: m, cols: n, expected: flat(C) },
      solution: T`Scale each matrix, then add entry by entry:
        $$${lhs} = ${matTex(mscale(c, A))} + ${matTex(mscale(d, B))} = ${matTex(C)}.$$`,
    };
  },
});

def({
  id: '3.1-defined', section: '3.1', title: 'Is the sum defined?', ref: 'Matrix addition', kind: 'concept',
  generate(r) {
    const m = r.int(1, 3), n = r.int(2, 3), yes = r.chance();
    let p = m, q = n;
    if (!yes) do { [p, q] = r.chance() ? [n, m] : [r.int(1, 3), r.int(1, 3)]; } while (p === m && q === n);
    const A = rmat(r, m, n, -9, 9), B = rmat(r, p, q, -9, 9);
    return {
      prompt: T`Let $${named('A', A)}$ and $${named('B', B)}$. Is $A + B$ defined?`,
      answer: yesno(yes),
      solution: yes
        ? T`<b>Yes.</b> Both matrices are $${size(m, n)}$, and matrices of the same size can be added.`
        : T`<b>No.</b> $A$ is $${size(m, n)}$ but $B$ is $${size(p, q)}$. Matrix addition is only defined for matrices of the same size.`,
    };
  },
});

def({
  id: '3.1-equality', section: '3.1', title: 'Use equality of matrices', ref: 'Matrix equality',
  generate(r) {
    const a = r.int(-6, 6), b = r.int(-5, 5), c = r.int(-6, 6);
    const p = r.nz(-5, 5), k = r.pick([2, 3, -2, -3]), s = r.nz(-5, 5), e = r.int(-9, 9);
    const cells = [[plusConst('a', p), a + p], [`${k}b`, k * b], [plusConst('c', -s), c - s], [String(e), e]];
    const order = r.shuffle([0, 1, 2, 3]);
    const L = [[0, 1], [2, 3]].map(row => row.map(i => cells[order[i]][0]));
    const Rm = [[0, 1], [2, 3]].map(row => row.map(i => cells[order[i]][1]));
    const tex = M => T`\begin{bmatrix} ${M.map(row => row.join(' & ')).join(' \\\\ ')} \end{bmatrix}`;
    return {
      prompt: T`Find $a, b, c \in \mathbb{R}$ such that $$${tex(L)} = ${tex(Rm)}.$$`,
      answer: { type: 'numbers', labels: ['a', 'b', 'c'], expected: [a, b, c] },
      solution: T`Two matrices of the same size are equal exactly when their corresponding entries are equal:
        $$${plusConst('a', p)} = ${a + p}, \quad ${k}b = ${k * b}, \quad ${plusConst('c', -s)} = ${c - s},$$
        so $a = ${a}$, $b = ${b}$ and $c = ${c}$.`,
    };
  },
});

def({
  id: '3.1-transpose', section: '3.1', title: 'Compute a transpose', ref: 'Transpose of a matrix',
  generate(r) {
    const m = r.int(1, 3), n = r.int(2, 4), A = rmat(r, m, n, -9, 9), At = transpose(A);
    return {
      prompt: T`Let $$${named('A', A)}.$$ Compute $A^T$.`,
      answer: { type: 'matrix', rows: n, cols: m, expected: flat(At) },
      solution: T`The rows of $A^T$ are the columns of $A$, so $A^T$ is $${size(n, m)}$: $$A^T = ${matTex(At)}.$$`,
    };
  },
});

def({
  id: '3.1-solve', section: '3.1', title: 'Solve a matrix equation', ref: 'Matrix algebra and the transpose',
  generate(r) {
    const A = rmat(r, 2, 2, -4, 4), B = rmat(r, 2, 2, -5, 5), c = r.pick([2, 3, -2, -1]);
    const kind = r.pick(['plain', 'transpose', 'outer']);
    const cA = c === -1 ? '-A' : `${c}A`, cAt = c === -1 ? '-A^T' : `${c}A^T`;
    let lhs, C, steps;
    const intro = {
      plain: 'Use the rules of matrix algebra:',
      transpose: T`Use the rules of matrix algebra and $(A^T)^T = A$:`,
      outer: T`Transpose both sides (using $(X^T)^T = X$), then use the rules of matrix algebra:`,
    }[kind];
    if (kind === 'plain') {
      C = madd(mscale(c, A), B); lhs = `${cA} + B`;
      steps = T`${cA} = C - B = ${matTex(madd(C, mscale(-1, B)))}, \quad\text{so}\quad A = ${matTex(A)}`;
    } else if (kind === 'transpose') {
      C = madd(mscale(c, transpose(A)), B); lhs = `${cAt} + B`;
      steps = T`${cAt} = C - B = ${matTex(madd(C, mscale(-1, B)))}, \quad A^T = ${matTex(transpose(A))}, \quad\text{so}\quad A = (A^T)^T = ${matTex(A)}`;
    } else {
      C = transpose(madd(mscale(c, A), B)); lhs = `(${cA} + B)^T`;
      steps = T`${cA} + B = C^T = ${matTex(transpose(C))}, \quad ${cA} = C^T - B = ${matTex(mscale(c, A))}, \quad\text{so}\quad A = ${matTex(A)}`;
    }
    return {
      prompt: T`Let $${named('B', B)}$ and $${named('C', C)}$. Solve for $A \in ${Mmn(2, 2)}$: $$${lhs} = C.$$`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(A) },
      solution: T`${intro}
        $$\begin{gathered} ${steps.split(T`, \quad `).join(T` \\ `)} \end{gathered}$$`,
    };
  },
});

def({
  id: '3.1-symmetric', section: '3.1', title: 'Is the matrix symmetric?', ref: 'Transpose of a matrix', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), A = rmat(r, n, n, -6, 6);
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) A[i][j] = A[j][i];
    const yes = r.chance();
    let bad = null;
    if (!yes) {
      const i = r.int(1, n - 1), j = r.int(0, i - 1);
      A[i][j] += r.pick([-2, -1, 1, 2]);
      bad = [i, j];
    }
    return {
      prompt: T`A square matrix $B$ is called <i>symmetric</i> if $B^T = B$. Is $$${named('A', A)}$$ symmetric?`,
      answer: yesno(yes),
      solution: yes
        ? T`<b>Yes.</b> $A^T = ${matTex(transpose(A))} = A$: each entry $a_{ij}$ equals $a_{ji}$.`
        : T`<b>No.</b> $a_{${bad[0] + 1}${bad[1] + 1}} = ${A[bad[0]][bad[1]]}$ but $a_{${bad[1] + 1}${bad[0] + 1}} = ${A[bad[1]][bad[0]]}$, so $A^T \neq A$.`,
    };
  },
});

const PROPS = [
  { name: 'Addition is commutative', ex: () => 'A + B = B + A' },
  { name: 'Addition is associative', ex: () => '(A + B) + C = A + (B + C)' },
  { name: 'Scalar multiplication is associative', ex: c => `${c}(${c + 1}A) = (${c * (c + 1)})A` },
  { name: 'Distributive law (a matrix times a sum of scalars)', ex: c => `(${c} + ${c + 3})A = ${c}A + ${c + 3}A` },
  { name: 'Distributive law (a scalar times a sum of matrices)', ex: c => `${c}(A + B) = ${c}A + ${c}B` },
];
def({
  id: '3.1-property', cat: 'theorem', section: '3.1', title: 'Name the property of matrix algebra', ref: 'Fundamental Properties of Matrix Algebra', kind: 'concept',
  generate(r) {
    const p = r.pick(PROPS), c = r.int(2, 5);
    const others = PROPS.filter(o => o !== p).map(o => o.name).concat([T`$M_{m \times n}(\mathbb{R})$ is closed under addition`]);
    return {
      prompt: T`Let $A, B, C \in M_{m \times n}(\mathbb{R})$. Which property justifies $$${p.ex(c)}\,?$$`,
      answer: mc(r, p.name, r.sample(others, 3)),
      solution: T`This is one of the Fundamental Properties of Matrix Algebra: ${p.name.toLowerCase()}.`,
    };
  },
});

// ---------- True or false ----------

const Z = (m, n) => T`0_{${m} \times ${n}}`;
const trueFalse = [
  [T`$${matTex([[1, 2]])} = ${matTex([[1], [2]])}$`, false, T`The matrices have different sizes ($1 \times 2$ and $2 \times 1$), so they are not equal.`, 'definition'],
  [T`If $A$ is a $2 \times 3$ matrix, then $A^T$ is a $2 \times 3$ matrix.`, false, T`The rows of $A^T$ are the columns of $A$, so $A^T$ is $3 \times 2$.`, 'definition'],
  [T`A $3 \times 3$ matrix is a square matrix.`, true, T`A matrix is square when it has as many rows as columns.`, 'definition'],
  [T`$${Z(2, 3)} = ${Z(3, 2)}$`, false, T`They have different sizes.`, 'definition'],
  [T`$M_{m \times 1}(\mathbb{R}) = \mathbb{R}^m$: an $m \times 1$ matrix is a column vector.`, true, T`An $m \times 1$ matrix has one column of $m$ entries.`, 'definition'],
  [T`$A + B$ is defined for any two matrices $A$ and $B$.`, false, T`Matrix addition is only defined for matrices of the same size.`, 'definition'],
  [T`If $A \in M_{m \times n}(\mathbb{R})$, then $A^T$ is the $n \times m$ matrix whose $(i, j)$-entry is $a_{ji}$.`, true, T`This is the definition of the transpose: $(A^T)_{ij} = (A)_{ji}$.`, 'definition'],
  [T`If $c \in \mathbb{R}$ and $A \in M_{m \times n}(\mathbb{R})$ satisfy $cA = ${Z('m', 'n')}$, then $c = 0$ or $A = ${Z('m', 'n')}$.`, true, T`If $c \neq 0$, every entry $ca_{ij} = 0$ forces $a_{ij} = 0$.`, 'theorem'],
  [T`$(A^T)^T = A$ for every matrix $A$.`, true, T`Transposing twice swaps rows and columns back. This is a property of the transpose.`, 'theorem'],
  [T`$(A + B)^T = A^T + B^T$ for all $A, B \in M_{m \times n}(\mathbb{R})$.`, true, T`This is a property of the transpose.`, 'theorem'],
  [T`$(cA)^T = c\,A^T$ for all $c \in \mathbb{R}$ and matrices $A$.`, true, T`This is a property of the transpose.`, 'theorem'],
  [T`For all $A, B \in M_{m \times n}(\mathbb{R})$, $A - B = B - A$.`, false, T`$B - A = -(A - B)$, so they are equal only when $A = B$.`, 'theorem'],
  [T`$(A - B)^T = B^T - A^T$ for all $A, B \in M_{m \times n}(\mathbb{R})$.`, false, T`Transposing is done entry by entry, so the order does not change: $(A - B)^T = A^T - B^T$.`, 'theorem'],
  [T`If $c \in \mathbb{R}$ and $A, B \in M_{m \times n}(\mathbb{R})$ satisfy $cA = cB$, then $A = B$.`, false, T`Take $c = 0$: then $cA = cB = ${Z('m', 'n')}$ for every $A$ and $B$. (For $c \neq 0$ it is true.)`, 'theorem'],
];

// ---------- Match the definition ----------

const MN1 = T`for $A \in M_{m \times n}(\mathbb{R})$`;
const definitions = [
  { term: T`the $(i, j)$-entry of a matrix $A$`, def: T`the entry of $A$ in row $i$ and column $j$`,
    wrong: [T`the entry of $A$ in row $j$ and column $i$`, T`the sum of the entries of $A$ in row $i$ and column $j$`,
      T`the entry of $A$ that is $i$ places below and $j$ places to the right of the $(1, 1)$-entry`] },
  { term: 'a square matrix', def: T`a matrix with the same number of rows as columns`,
    wrong: [T`a matrix whose entries are all perfect squares`, T`a matrix with exactly two rows and two columns`, T`a matrix with at least as many rows as columns`] },
  { term: 'the zero matrix', def: T`the $m \times n$ matrix whose entries are all $0$`,
    wrong: [T`an $m \times n$ matrix with at least one entry equal to $0$`, T`an $m \times n$ matrix whose entries add up to $0$`, T`the $m \times n$ matrix whose entries are all $1$`] },
  { term: 'equality of matrices', def: T`$A$ and $B$ have the same size and $a_{ij} = b_{ij}$ for all $i, j$`,
    wrong: [T`$A$ and $B$ have the same entries, in any arrangement`, T`$A$ and $B$ have the same size`, T`$a_{ij} = b_{ij}$ for every $i, j$ at which both $A$ and $B$ have an entry`] },
  { term: T`the scalar multiple $cA$`, def: T`the matrix whose $(i, j)$-entry is $c\,a_{ij}$`,
    wrong: [T`the matrix whose $(i, j)$-entry is $c + a_{ij}$`, T`the matrix obtained by multiplying only the first row of $A$ by $c$`, T`the matrix whose $(i, j)$-entry is $c\,a_{ji}$`] },
  { term: T`the transpose of a matrix $A$`, def: T`${MN1}, the $n \times m$ matrix $A^T$ whose rows are the columns of $A$`,
    quote: T`${MN1}, the $n \times m$ matrix whose rows are the columns of $A$`,
    wrong: [T`${MN1}, the matrix $-A$`, T`${MN1}, the $m \times n$ matrix obtained by reversing the order of the rows of $A$`,
      T`${MN1}, the $m \times n$ matrix obtained by reversing the order of the columns of $A$`] },
];

// ---------- Recall a theorem ----------

const MN = T`A, B \in M_{m \times n}(\mathbb{R}) \text{ and } c \in \mathbb{R}`;
const theorems = [
  { name: 'a property of the transpose', ctx: T`A \in M_{m \times n}(\mathbb{R})`, group: 'the Properties of the Transpose',
    stmt: T`(A^T)^T = A`, wrong: [T`(A^T)^T = A^T`, T`(A^T)^T = -A`, T`(A^T)^T = I`] },
  { name: 'a property of the transpose', ctx: MN, group: 'the Properties of the Transpose',
    stmt: T`(A + B)^T = A^T + B^T`, wrong: [T`(A + B)^T = B + A`, T`(A + B)^T = A^T - B^T`, T`(A + B)^T = A^T + B`] },
  { name: 'a property of the transpose', ctx: MN, group: 'the Properties of the Transpose',
    stmt: T`(cA)^T = c\,A^T`, wrong: [T`(cA)^T = c^2 A^T`, T`(cA)^T = A^T`, T`(cA)^T = \tfrac{1}{c} A^T`] },
  { name: 'one of the Fundamental Properties of Matrix Algebra', ctx: MN, group: 'the Fundamental Properties of Matrix Algebra',
    stmt: T`c(A + B) = cA + cB`, wrong: [T`c(A + B) = cA + B`, T`c(A + B) = A + cB`, T`c(A + B) = cA - cB`] },
  { name: 'one of the Fundamental Properties of Matrix Algebra', ctx: T`A \in M_{m \times n}(\mathbb{R}) \text{ and } c, d \in \mathbb{R}`, group: 'the Fundamental Properties of Matrix Algebra',
    stmt: T`(c + d)A = cA + dA`, wrong: [T`(c + d)A = cdA`, T`(c + d)A = cA + d`, T`(c + d)A = cA - dA`] },
];

export default { section: '3.1', questions, trueFalse, definitions, theorems };
