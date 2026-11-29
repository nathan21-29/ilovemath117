// Section 3.4: Matrix Multiplication.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '3.4-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 3.4 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, mc, yesno } from '../../util.js';
import { matTex, named, rmat, transpose, matMul, flat, size, same } from './shared.js';

const questions = [];
const def = q => questions.push(q);

/** The (i, j)-entry of AB as a written-out dot product. */
const dotTex = (A, B, i, j) => A[i].map((a, k) => `(${a})(${B[k][j]})`).join(' + ');

def({
  id: '3.4-product', section: '3.4', title: 'Multiply two matrices', ref: 'Matrix product',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3), k = r.int(2, 3);
    const A = rmat(r, m, n, -4, 4), B = rmat(r, n, k, -4, 4), AB = matMul(A, B);
    return {
      prompt: T`Let $${named('A', A)}$ and $${named('B', B)}$. Compute $AB$.`,
      answer: { type: 'matrix', rows: m, cols: k, expected: flat(AB) },
      solution: T`$A$ is $${size(m, n)}$ and $B$ is $${size(n, k)}$, so $AB$ is $${size(m, k)}$. Its $(i, j)$-entry is the dot product of row $i$ of $A$ with column $j$ of $B$; for example the $(1, 1)$-entry is $${dotTex(A, B, 0, 0)} = ${AB[0][0]}$.
        $$AB = ${matTex(AB)}$$`,
    };
  },
});

def({
  id: '3.4-size', section: '3.4', title: 'Size of a product', ref: 'Matrix product', kind: 'concept',
  generate(r) {
    const m = r.int(1, 4), n = r.int(1, 4), k = r.int(1, 4), p = r.chance(0.7) ? n : r.pick([1, 2, 3, 4].filter(v => v !== n));
    const which = r.pick(['AB', 'BA']);
    // A is m×n, B is p×k; ask about `which`.
    const [rows1, cols1, rows2, cols2] = which === 'AB' ? [m, n, p, k] : [p, k, m, n];
    const ok = cols1 === rows2;
    const correct = ok ? T`$${size(rows1, cols2)}$` : 'Not defined';
    const pool = ['Not defined', ...[[rows1, cols2], [cols2, rows1], [rows1, rows2], [cols1, cols2], [m, k], [p, n]].map(([x, y]) => T`$${size(x, y)}$`)];
    const wrongs = r.sample([...new Set(pool)].filter(o => o !== correct), 3);
    // Small or equal sizes leave few distinct sizes in the pool; pad with other sizes.
    while (wrongs.length < 3) {
      const o = T`$${size(r.int(1, 4), r.int(1, 4))}$`;
      if (o !== correct && !wrongs.includes(o)) wrongs.push(o);
    }
    return {
      prompt: T`$A$ is a $${size(m, n)}$ matrix and $B$ is a $${size(p, k)}$ matrix. What is the size of $${which}$?`,
      answer: mc(r, correct, wrongs),
      solution: ok
        ? T`The inner sizes agree: $(${size(rows1, cols1)})(${size(rows2, cols2)})$, so $${which}$ is defined and is $${size(rows1, cols2)}$ (outer sizes).`
        : T`The first factor has $${cols1}$ column${cols1 > 1 ? 's' : ''} but the second has $${rows2}$ row${rows2 > 1 ? 's' : ''}; these must agree, so $${which}$ is <b>not defined</b>.`,
    };
  },
});

def({
  id: '3.4-entry', section: '3.4', title: 'One entry of a product', ref: 'Matrix product via dot products',
  generate(r) {
    const m = r.int(2, 4), n = r.int(3, 4), k = r.int(2, 4);
    const A = rmat(r, m, n, -5, 5), B = rmat(r, n, k, -5, 5), AB = matMul(A, B);
    const i = r.int(1, m), j = r.int(1, k);
    return {
      prompt: T`Let $${named('A', A)}$ and $${named('B', B)}$. Find only the $(${i}, ${j})$-entry of $AB$.`,
      answer: { type: 'number', expected: AB[i - 1][j - 1] },
      solution: T`The $(${i}, ${j})$-entry of $AB$ is row $${i}$ of $A$ dotted with column $${j}$ of $B$: $$${dotTex(A, B, i - 1, j - 1)} = ${AB[i - 1][j - 1]}.$$`,
    };
  },
});

def({
  id: '3.4-commute', section: '3.4', title: 'Do the matrices commute?', ref: 'Matrix product', kind: 'concept',
  generate(r) {
    const A = rmat(r, 2, 2, -3, 3);
    let B;
    if (r.chance(0.45)) {
      // Something that always commutes with A: a combination of A and I.
      const p = r.int(-2, 2), q = r.nz(-3, 3);
      B = A.map((row, i) => row.map((a, j) => p * a + q * +(i === j)));
    } else B = rmat(r, 2, 2, -3, 3);
    const AB = matMul(A, B), BA = matMul(B, A), yes = same(AB, BA);
    return {
      prompt: T`Let $${named('A', A)}$ and $${named('B', B)}$. Is $AB = BA$?`,
      answer: yesno(yes),
      solution: T`$$AB = ${matTex(AB)}, \qquad BA = ${matTex(BA)}.$$ ${yes ? '<b>Yes</b>, these matrices commute.' : '<b>No</b>: matrix multiplication is not commutative in general.'}`,
    };
  },
});

def({
  id: '3.4-power', section: '3.4', title: 'Power of a matrix', ref: 'Powers of a matrix',
  generate(r) {
    const A = rmat(r, 2, 2, -3, 3), k = r.pick([2, 2, 3]);
    const A2 = matMul(A, A), Ak = k === 2 ? A2 : matMul(A, A2);
    return {
      prompt: T`Let $${named('A', A)}$. Compute $A^${k}$.`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(Ak) },
      solution: T`$$A^2 = AA = ${matTex(A2)}${k === 3 ? T`, \qquad A^3 = AA^2 = ${matTex(Ak)}` : ''}.$$`,
    };
  },
});

def({
  id: '3.4-transpose', section: '3.4', title: 'Transpose of a product', ref: 'Properties of matrix multiplication',
  generate(r) {
    const A = rmat(r, 2, r.int(2, 3), -4, 4), B = rmat(r, A[0].length, 2, -4, 4);
    const BtAt = matMul(transpose(B), transpose(A));
    return {
      prompt: T`Let $${named('A', A)}$ and $${named('B', B)}$. Compute $B^TA^T$.`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(BtAt) },
      solution: T`Since $(AB)^T = B^TA^T$, compute $AB$ and transpose it (or multiply $B^T$ by $A^T$ directly):
        $$AB = ${matTex(matMul(A, B))}, \qquad B^TA^T = (AB)^T = ${matTex(BtAt)}.$$`,
    };
  },
});

/** Coefficients of AB, AC, BA, BC, ... from expanding a(X)(Y) terms; keeps the order of factors. */
function termTex(c, name, first) {
  if (c === 0) return '';
  const sign = c < 0 ? (first ? '-' : ' - ') : first ? '' : ' + ';
  return `${sign}${Math.abs(c) === 1 ? '' : Math.abs(c)}${name}`;
}
const combo = (terms) => {
  let out = '';
  for (const [c, name] of terms) out += termTex(c, name, out === '');
  return out || '0_{n \\times n}';
};
// The same sum in any term order (e.g. -3AB - 3BA and -3BA - 3AB), for spotting duplicate options.
const sumKey = terms => {
  const m = {};
  for (const [c, name] of terms) m[name] = (m[name] || 0) + c;
  return Object.keys(m).filter(k => m[k]).sort().map(k => `${m[k]}${k}`).join(' ');
};
const factor = (p, X, q, Y) => combo([[p, X], [q, Y]]);
const join = (x, y) => (y.startsWith('-') ? `${x} - ${y.slice(1)}` : `${x} + ${y}`);

def({
  id: '3.4-simplify', section: '3.4', cat: 'theorem', title: 'Simplify a matrix expression', ref: 'Properties of matrix multiplication', kind: 'concept',
  generate(r) {
    // A(pB + qC) + (A + sB)C + tB(C + uA)  =  pAB + (q + 1)AC + (s + t)BC + tuBA
    const p = r.nz(-3, 3), q = r.nz(-3, 3), s = r.nz(-3, 3), t = r.nz(-3, 3), u = r.nz(-3, 3);
    const expr = `A(${factor(p, 'B', q, 'C')}) + (${factor(1, 'A', s, 'B')})C ${t < 0 ? '-' : '+'} ${Math.abs(t) === 1 ? '' : Math.abs(t)}B(${factor(1, 'C', u, 'A')})`;
    const rightTerms = [[p, 'AB'], [q + 1, 'AC'], [s + t, 'BC'], [t * u, 'BA']], right = combo(rightTerms);
    const cands = [
      [[p + t * u, 'AB'], [q + 1, 'AC'], [s + t, 'BC']],          // treats BA as AB
      [[p, 'BA'], [q + 1, 'CA'], [s + t, 'CB'], [t * u, 'AB']],    // multiplies on the wrong side
      [[p, 'AB'], [q, 'AC'], [s + t, 'BC'], [t * u, 'BA']],        // drops the AC from (A + sB)C
      [[p, 'AB'], [q + 1, 'AC'], [s, 'BC'], [t * u, 'BA']],        // drops tBC
      [[p, 'AB'], [q + 1, 'AC'], [s + t, 'BC'], [u, 'BA']],        // distributes t over BC only
      [[p + t * u, 'AB'], [q, 'AC'], [s + t, 'BC']],              // two of the errors above
      [[p, 'AB'], [q, 'AC'], [s, 'BC'], [t * u, 'BA']],
    ];
    // Compare as sums, not as text: the wrong-side option can be the right answer with its terms reordered.
    const seen = new Set([sumKey(rightTerms)]), wrongs = [];
    for (const c of cands) if (!seen.has(sumKey(c))) { seen.add(sumKey(c)); wrongs.push(`$${combo(c)}$`); }
    return {
      prompt: T`Let $A, B, C \in M_{n \times n}(\mathbb{R})$. Simplify $$${expr}.$$`,
      answer: mc(r, `$${right}$`, r.sample(wrongs, 3)),
      solution: T`Distribute, keeping every product in its original order (matrix multiplication is not commutative, so $AB$ and $BA$ cannot be combined):
        $$${expr} = ${[combo([[1, 'AC'], [s, 'BC']]), combo([[t, 'BC'], [t * u, 'BA']])].reduce(join, combo([[p, 'AB'], [q, 'AC']]))} = ${right}.$$`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`For all $A, B \in M_{n \times n}(\mathbb{R})$ with $n \ge 2$, $AB = BA$.`, false, T`For example $${matTex([[1, 1], [0, 1]])}${matTex([[1, 0], [1, 1]])} = ${matTex([[2, 1], [1, 1]])}$ but the product in the other order is $${matTex([[1, 1], [1, 2]])}$.`, 'theorem'],
  [T`If $AB$ is defined, then $BA$ is defined.`, false, T`If $A$ is $2 \times 2$ and $B$ is $2 \times 3$, then $AB$ is defined but $BA$ is not.`, 'definition'],
  [T`$(AB)^T = A^TB^T$ for all matrices $A, B$ with $AB$ defined.`, false, T`The order reverses: $(AB)^T = B^TA^T$.`, 'theorem'],
  [T`$(AB)^T = B^TA^T$ whenever $AB$ is defined.`, true, T`This is a property of matrix multiplication.`, 'theorem'],
  [T`$A(BC) = (AB)C$ whenever the products are defined.`, true, T`Matrix multiplication is associative.`, 'theorem'],
  [T`If $A \in M_{n \times n}(\mathbb{R})$ with $n \ge 2$ and $A^2 = 0_{n \times n}$, then $A = 0_{n \times n}$.`, false, T`$A = ${matTex([[0, 1], [0, 0]])}$ is nonzero but $A^2 = 0_{2 \times 2}$.`, 'theorem'],
  [T`$A^2$ is defined for every matrix $A$.`, false, T`$AA$ is only defined when $A$ is square.`, 'definition'],
  [T`$(A + B)^2 = A^2 + 2AB + B^2$ for all $A, B \in M_{n \times n}(\mathbb{R})$ with $n \ge 2$.`, false, T`$(A + B)^2 = A^2 + AB + BA + B^2$, and $AB + BA \neq 2AB$ in general.`, 'theorem'],
  [T`If $A \in M_{m \times n}(\mathbb{R})$, then $I_mA = A = AI_n$.`, true, T`The identity matrix of the right size is a multiplicative identity.`, 'theorem'],
  [T`If $A$ is $m \times n$ and $B$ is $n \times k$, then $AB$ is $m \times k$.`, true, T`The inner sizes must agree, and the result has the outer sizes.`, 'definition'],
  [T`If $A \in M_{m \times n}(\mathbb{R})$ and $B = [\,\vec{b}_1 \cdots \vec{b}_k\,] \in M_{n \times k}(\mathbb{R})$, then column $j$ of $AB$ is $A\vec{b}_j$.`, true, T`This is the definition of the matrix product: $AB = [\,A\vec{b}_1 \cdots A\vec{b}_k\,]$.`, 'definition'],
];

// ---------- Match the definition ----------

const AnB = T`for $A \in M_{m \times n}(\mathbb{R})$ and $B = [\,\vec{b}_1 \cdots \vec{b}_k\,] \in M_{n \times k}(\mathbb{R})$`;
const SQ = T`for $A \in M_{n \times n}(\mathbb{R})$`, SAME = 'square matrices $A$ and $B$ of the same size with';
const definitions = [
  { term: T`the matrix product $AB$`, def: T`${AnB}, the matrix $[\,A\vec{b}_1 \cdots A\vec{b}_k\,]$`,
    wrong: [T`for $A, B \in M_{m \times n}(\mathbb{R})$, the matrix whose $(i, j)$-entry is $a_{ij}b_{ij}$`, T`for $A, B \in M_{m \times n}(\mathbb{R})$, the matrix whose rows are the rows of $A$ followed by the rows of $B$`,
      T`${AnB}, the vector $A\vec{b}_1 + \cdots + A\vec{b}_k$`] },
  { term: T`the power $A^k$ of a square matrix $A$`, def: T`${SQ}, $A^2 = AA$ and $A^k = AA^{k-1}$ for $k \ge 2$`,
    quote: T`${SQ} and an integer $k \ge 2$, the product $AA \cdots A$ of $k$ copies of $A$`,
    wrong: [T`${SQ}, the matrix obtained by raising each entry of $A$ to the power $k$`, T`${SQ}, the matrix $kA$`,
      T`${SQ}, $A^2 = A^TA$ and $A^k = A^TA^{k-1}$ for $k \ge 2$`] },
  { term: 'matrices that commute', def: T`${SAME} $AB = BA$`,
    wrong: [T`${SAME} $A + B = B + A$`, T`${SAME} $AB = 0$`, T`${SAME} $AB = I$`] },
];

// ---------- Recall a theorem ----------

const ctx = T`A, B, C \in M_{n \times n}(\mathbb{R}),\ c \in \mathbb{R}`;
const theorems = [
  { name: 'a property of matrix multiplication', ctx, group: 'the Properties of Matrix Multiplication',
    stmt: T`A(BC) = (AB)C`, wrong: [T`A(BC) = (AC)B`, T`A(BC) = (BA)C`, T`A(BC) = C(AB)`] },
  { name: 'a property of matrix multiplication', ctx, group: 'the Properties of Matrix Multiplication',
    stmt: T`A(B + C) = AB + AC`, wrong: [T`A(B + C) = AB + CA`, T`A(B + C) = BA + CA`, T`A(B + C) = AB + C`] },
  { name: 'a property of matrix multiplication', ctx, group: 'the Properties of Matrix Multiplication',
    stmt: T`(B + C)A = BA + CA`, wrong: [T`(B + C)A = AB + AC`, T`(B + C)A = BA + AC`, T`(B + C)A = B + CA`] },
  { name: 'a property of matrix multiplication', ctx, group: 'the Properties of Matrix Multiplication', excl: ['the Properties of the Transpose'],
    stmt: T`(AB)^T = B^TA^T`, wrong: [T`(AB)^T = A^TB^T`, T`(AB)^T = BA`, T`(AB)^T = AB^T`] },
  { name: 'a property of matrix multiplication', ctx, group: 'the Properties of Matrix Multiplication',
    stmt: T`(cA)B = c(AB) = A(cB)`, wrong: [T`(cA)B = AB`, T`(cA)B = c(BA)`, T`(cA)B = (cA)(cB)`] },
];

export default { section: '3.4', questions, trueFalse, definitions, theorems };
