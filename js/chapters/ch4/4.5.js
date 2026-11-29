// Section 4.5: Bases and Dimension.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '4.5-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 4.5 or earlier.
// "Find a basis" questions accept any basis of the subspace (see basisAnswer in shared.js).
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, lc, mc, yesno, cross, isZero } from '../../util.js';
import {
  R, chainTex, sysTex, varList, niceMatrix, randPivots, transpose, identity, rowReduce, rankOf,
  vi, names, setTex, spanTex, randSet, nullBasis, basisAnswer, andList,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const setB = k => T`B = \{${names(k).join(', ')}\}`;
const Amat = k => T`A = [\,${names(k).join(' \\ ')}\,]`;
const X = n => col(Array.from({ length: n }, (_, i) => `x_${i + 1}`));
const eqSet = (A, n) => {
  const eqs = A.map(row => lc(row, Array.from({ length: n }, (_, j) => `x_${j + 1}`)));
  const cond = eqs.length === 1 ? T`${eqs[0]} = 0` : T`\begin{aligned} ${eqs.map(q => `${q} &= 0`).join(' \\\\ ')} \end{aligned}`;
  return T`\left\{ ${X(n)} \in ${R(n)} \;\middle|\; ${cond} \right\}`;
};
const PARAMS = ['a', 'b', 'c', 'd'];

/** Solve Ax = 0 in words and TeX: returns the basis vectors (Fractions) and the explanation. */
function nullWork(A) {
  const n = A[0].length, { dirs, free, S } = nullBasis(A);
  const params = free.map((_, i) => ['s', 't', 'r', 'q'][i]);
  const chain = S.steps.length ? T`Row reduce the coefficient matrix:
    ${chainTex(A, S.steps)}` : T`The coefficient matrix is already in RREF.`;
  const sol = T`$$${X(n)} = ${dirs.map((d, i) => `${params[i]}${col(d)}`).join(' + ')}, \quad ${params.join(', ')} \in \mathbb{R}.$$`;
  return { dirs, free, S, chain, sol, params };
}

def({
  id: '4.5-basis-Rn', section: '4.5', title: 'Is the set a basis for ℝⁿ?', ref: 'Bases of ℝⁿ', kind: 'concept',
  generate(r) {
    const n = r.int(2, 4), k = r.chance(0.25) ? r.pick([n - 1, n + 1]) : n;
    if (k !== n) {
      const vs = randSet(r, n, k, Math.min(k, n)).vs;
      return {
        prompt: T`Is $${setB(k)} = ${setTex(vs)}$ a basis for $${R(n)}$?`,
        answer: yesno(false),
        solution: T`<b>No.</b> Every basis for $${R(n)}$ has exactly $${n}$ vectors, and $B$ has $${k}$. ${k < n ? T`(Fewer than $${n}$ vectors cannot span $${R(n)}$.)` : T`(More than $${n}$ vectors in $${R(n)}$ are linearly dependent.)`}`,
      };
    }
    // The wrong number of vectors is always "No", so lean towards "Yes" here to balance the answers.
    const yes = r.chance(2 / 3);
    const { vs, A, S } = randSet(r, n, n, yes ? n : n - 1);
    return {
      prompt: T`Is $${setB(n)} = ${setTex(vs)}$ a basis for $${R(n)}$?`,
      answer: yesno(yes),
      solution: T`$B$ has $${n}$ vectors in $${R(n)}$, so it is a basis exactly when $${Amat(n)}$ has rank $${n}$. Row reduce:
        ${chainTex(A, S.steps)}
        $\operatorname{rank}(A) = ${S.rank}$, so <b>${yes ? 'yes' : 'no'}</b>, $B$ ${yes ? 'is' : 'is not'} a basis for $${R(n)}$.`,
    };
  },
});

def({
  id: '4.5-basis-span', section: '4.5', title: 'Find a basis for a span', ref: 'Finding a basis for a subspace',
  generate(r) {
    const n = r.int(3, 4), k = r.int(3, 5), rk = r.chance(0.15) ? 1 : r.int(2, Math.min(3, k - 1));
    const { vs, A, S } = randSet(r, n, k, rk);
    const basis = S.pivots.map(p => vs[p]);
    return {
      prompt: T`Find a basis for $$U = ${spanTex(vs)}.$$`,
      answer: basisAnswer({ n, span: vs, example: basis }),
      solution: T`By the Extraction Theorem, row reduce the matrix whose columns are the spanning vectors:
        ${chainTex(A, S.steps)}
        The leading entries are in column${rk > 1 ? 's' : ''} ${andList(S.pivots.map(p => p + 1))}, so $$${setTex(basis)}$$ is linearly independent and spans $U$: a basis, and $\dim(U) = ${rk}$. (Any other basis of $U$ is also correct.)`,
    };
  },
});

def({
  id: '4.5-basis-eqs', section: '4.5', title: 'Find a basis for a subspace given by equations', ref: 'Finding a basis for a subspace',
  generate(r) {
    const n = r.int(3, 4), m = r.int(1, Math.min(2, n - 1));
    const { A } = niceMatrix(r, m, n, randPivots(r, n, m), { bound: 6 });
    const w = nullWork(A);
    return {
      prompt: T`Find a basis for the subspace $$U = ${eqSet(A, n)}.$$`,
      answer: basisAnswer({ n, span: w.dirs, example: w.dirs }),
      solution: T`$U$ is the solution set of a homogeneous system. ${w.chain}
        The free variable${w.free.length > 1 ? 's are' : ' is'} ${varList(w.free)}, and every $\vec{x} \in U$ has the form ${w.sol}
        So $U = ${spanTex(w.dirs)}$. ${w.dirs.length > 1 ? 'Each of these vectors has a $1$ in the position of its own free variable where the others have $0$, so the set is linearly independent' : 'A single nonzero vector is linearly independent'}; it is a basis and $\dim(U) = ${w.dirs.length}$. (Any other basis of $U$ is also correct.)`,
    };
  },
});

def({
  id: '4.5-basis-param', section: '4.5', title: 'Find a basis for a parametrized subspace', ref: 'Finding a basis for a subspace',
  generate(r) {
    const n = r.int(3, 4), k = 3, rk = r.int(2, 3) === 3 && n === 4 ? 3 : 2;
    const { vs, A, S } = randSet(r, n, k, rk, { bound: 5 });
    const params = PARAMS.slice(0, k);
    const entries = A.map(row => lc(row, params));
    const basis = S.pivots.map(p => vs[p]);
    return {
      prompt: T`Find a basis for the subspace $$U = \left\{ ${col(entries)} \;\middle|\; ${params.join(', ')} \in \mathbb{R} \right\}.$$`,
      answer: basisAnswer({ n, span: vs, example: basis }),
      solution: T`Split a general element by parameter:
        $$${col(entries)} = ${params.map((p, i) => `${p}${col(vs[i])}`).join(' + ')},$$
        so $U = ${spanTex(vs)}$. Remove dependencies with the Extraction Theorem:
        ${chainTex(A, S.steps)}
        ${rk < k ? T`Leading entries are in columns ${andList(S.pivots.map(p => p + 1))} only, so` : T`Every column has a leading entry, so`} $$${setTex(basis)}$$ is a basis for $U$, and $\dim(U) = ${rk}$. (Any other basis of $U$ is also correct.)`,
    };
  },
});

def({
  id: '4.5-dim', section: '4.5', title: 'Dimension of a subspace', ref: 'Dimension',
  generate(r) {
    if (r.chance()) {
      const n = r.int(3, 4), k = r.int(2, 4), rk = r.int(1, Math.min(n, k));
      const { vs, A, S } = randSet(r, n, k, rk);
      return {
        prompt: T`Find $\dim(U)$, where $$U = ${spanTex(vs)}.$$`,
        answer: { type: 'number', expected: rk },
        solution: T`Row reduce the matrix with these columns:
          ${chainTex(A, S.steps)}
          By the Extraction Theorem the ${rk} column${rk > 1 ? 's' : ''} with leading entries give${rk > 1 ? '' : 's'} a basis for $U$, so $\dim(U) = ${rk}$.`,
      };
    }
    const n = r.int(3, 4), m = r.int(1, 2);
    const rk = r.int(1, m);
    const { A } = niceMatrix(r, m, n, randPivots(r, n, rk), { bound: 6 });
    const w = nullWork(A);
    return {
      prompt: T`Find $\dim(U)$, where $$U = ${eqSet(A, n)}.$$`,
      answer: { type: 'number', expected: n - rk },
      solution: T`${w.chain} There ${n - rk === 1 ? 'is one free variable' : `are ${n - rk} free variables`}, and every $\vec{x} \in U$ has the form ${w.sol}
        These ${n - rk === 1 ? 'vector forms' : 'vectors form'} a basis for $U$, so $\dim(U) = ${n - rk}$.`,
    };
  },
});

def({
  id: '4.5-extend', section: '4.5', title: 'Extend a set to a basis for ℝⁿ', ref: 'Extending a basis',
  generate(r) {
    const n = r.int(3, 4), k = r.int(1, 2);
    const { vs: B } = randSet(r, n, k, k, { bound: 4 });
    const M = transpose([...B, ...identity(n)]);
    const S = rowReduce(M);
    const added = S.pivots.filter(p => p >= k).map(p => p - k);
    const extra = added.map(j => identity(n)[j]);
    const e = j => T`\vec{e}_{${j + 1}}`;
    return {
      prompt: T`The set $${setB(k)} = ${setTex(B)}$ is linearly independent. Find ${n - k} vector${n - k === 1 ? '' : 's'} that extend${n - k === 1 ? 's' : ''} $B$ to a basis for $${R(n)}$.`,
      answer: basisAnswer({ n, span: identity(n), fixed: B, example: extra }),
      solution: T`Place the vectors of $B$ first, followed by the standard basis vectors, and row reduce:
        ${chainTex(M, S.steps)}
        Leading entries are in columns ${andList(S.pivots.map(p => p + 1))}. By the Extraction Theorem, $$${setTex([...B, ...extra])}$$ is a basis for $${R(n)}$: we added ${andList(added.map(j => `$${e(j)}$`))}. (Any vectors that make a basis are also correct.)`,
    };
  },
});

def({
  id: '4.5-dim-facts', section: '4.5', title: 'What does the dimension tell you?', ref: 'Dimension', kind: 'concept',
  generate(r) {
    const n = r.int(3, 6), k = r.int(1, n - 1), m = r.int(Math.max(1, k - 2), k + 2);
    const dep = T`$C$ is linearly dependent`, nospan = T`$C$ does not span $U$`, iff = T`$C$ spans $U$ if and only if $C$ is linearly independent`, basis = T`$C$ is a basis for $U$`;
    const right = m > k ? dep : m < k ? nospan : iff;
    return {
      prompt: T`Let $U$ be a subspace of $${R(n)}$ with $\dim(U) = ${k}$, and let $C$ be a set of $${m}$ vector${m === 1 ? '' : 's'} in $U$. Which of the following must be true?`,
      answer: mc(r, right, [dep, nospan, iff, basis].filter(o => o !== right).slice(0, 3)),
      solution: m > k ? T`More than $\dim(U) = ${k}$ vectors in $U$ are always linearly dependent.`
        : m < k ? T`Fewer than $\dim(U) = ${k}$ vectors can never span $U$.`
          : T`A set of exactly $\dim(U) = ${k}$ vectors in $U$ spans $U$ if and only if it is linearly independent. It need not be a basis (e.g. it could contain $\vec{0}$).`,
    };
  },
});

def({
  id: '4.5-known-dim', section: '4.5', title: 'Basis of a subspace of known dimension', ref: 'Dimension', kind: 'concept',
  generate(r) {
    const yes = r.chance();
    let u, w;
    do { u = r.vec(3, -4, 4); const c = r.pick([-2, -1, 2, 3]); w = yes ? r.vec(3, -4, 4) : u.map(x => x * c); } while (yes && isZero(cross(u, w)));
    return {
      prompt: T`Let $U$ be a subspace of $${R(3)}$ with $\dim(U) = 2$, and suppose $${vi(1)} = ${col(u)}$ and $${vi(2)} = ${col(w)}$ lie in $U$. Is $\{${vi(1)}, ${vi(2)}\}$ a basis for $U$?`,
      answer: yesno(yes),
      solution: yes
        ? T`<b>Yes.</b> Neither vector is a scalar multiple of the other, so $\{${vi(1)}, ${vi(2)}\}$ is a linearly independent set of $2 = \dim(U)$ vectors in $U$. Such a set spans $U$, so it is a basis.`
        : T`<b>No.</b> $${vi(2)}$ is a scalar multiple of $${vi(1)}$, so the set is linearly dependent and cannot be a basis.`,
    };
  },
});

// ---------- True or false ----------

const B = T`B = \{${vi(1)}, \ldots, ${vi('k')}\}`;
const trueFalse = [
  [T`Every basis for $\mathbb{R}^n$ contains exactly $n$ vectors.`, true, T`A basis is linearly independent (so $k \le n$) and spans $\mathbb{R}^n$ (so $k \ge n$).`, 'theorem'],
  [T`Any set of $n$ vectors in $\mathbb{R}^n$ is a basis for $\mathbb{R}^n$.`, false, T`$\{\vec{0}, \vec{e}_1, \ldots, \vec{e}_{n-1}\}$ has $n$ vectors but is linearly dependent.`, 'theorem'],
  [T`A set of $n$ vectors in $\mathbb{R}^n$ spans $\mathbb{R}^n$ if and only if it is linearly independent.`, true, T`Both conditions say the $n \times n$ matrix with these columns has rank $n$.`, 'theorem'],
  [T`$\{${vi(1)}, \ldots, ${vi('n')}\}$ is a basis for $\mathbb{R}^n$ if and only if the matrix $[\,${vi(1)} \ \cdots \ ${vi('n')}\,]$ is invertible.`, true, T`Both say the matrix has rank $n$.`, 'theorem'],
  [T`If $${B}$ is a basis for a subspace $U$, then every $\vec{x} \in U$ can be written as a linear combination of $${vi(1)}, \ldots, ${vi('k')}$ in exactly one way.`, true, T`Two different expressions would give a nontrivial combination equal to $\vec{0}$, contradicting linear independence.`, 'theorem'],
  [T`Any two bases for a subspace $U$ of $\mathbb{R}^n$ contain the same number of vectors.`, true, T`This is what makes $\dim(U)$ well defined.`, 'theorem'],
  [T`A nontrivial subspace of $\mathbb{R}^n$ has exactly one basis.`, false, T`It has infinitely many: scaling a basis vector by any nonzero number gives another basis.`, 'theorem'],
  [T`If $\dim(U) = k$ and $C$ is a linearly independent set of $k$ vectors in $U$, then $C$ is a basis for $U$.`, true, T`A set of exactly $\dim(U)$ vectors in $U$ spans $U$ if and only if it is linearly independent.`, 'theorem'],
  [T`If $U$ is a subspace with $\dim(U) = k > 0$, then any $k$ vectors in $U$ form a basis for $U$.`, false, T`They must also be linearly independent: a set of $k$ vectors in $U$ that contains $\vec{0}$ is not a basis.`, 'theorem'],
  [T`If $\dim(U) = k > 0$, then a set of more than $k$ vectors in $U$ is linearly dependent.`, true, T`Any linearly independent subset of $U$ has at most $\dim(U)$ vectors.`, 'theorem'],
  [T`A plane through the origin in $\mathbb{R}^3$ has dimension $2$.`, true, T`Two non-parallel direction vectors of the plane form a basis.`, 'theorem'],
  [T`If $B$ is a basis for a subspace $U$ of $\mathbb{R}^n$, then $B$ contains exactly $n$ vectors.`, false, T`$B$ contains $\dim(U)$ vectors: $\{\vec{e}_1\}$ is a basis for $\operatorname{Span}\{\vec{e}_1\} \subseteq \mathbb{R}^3$.`, 'theorem'],
  [T`Every linearly independent set of vectors in $\mathbb{R}^n$ is a basis for $\mathbb{R}^n$.`, false, T`It must also span $\mathbb{R}^n$: $\{\vec{e}_1\}$ is linearly independent but is not a basis for $\mathbb{R}^2$.`, 'theorem'],
  [T`If $\{${vi(1)}, \ldots, ${vi('k')}\}$ spans a subspace $U$, then $\dim(U) = k$.`, false, T`A spanning set may be linearly dependent: $\{\vec{e}_1, 2\vec{e}_1\}$ spans a line, which has dimension $1$.`, 'theorem'],
  [T`A subspace of $\mathbb{R}^3$ with dimension $2$ is a line through the origin.`, false, T`It has a basis of two vectors, so it is a plane through the origin; lines through the origin have dimension $1$.`, 'theorem'],
  [T`If $B$ is a basis for a subspace $U$ and $\vec{v} \in U$ is not in $B$, then $B \cup \{\vec{v}\}$ is also a basis for $U$.`, false, T`$\vec{v}$ is a linear combination of the vectors in $B$, so $B \cup \{\vec{v}\}$ is linearly dependent.`, 'theorem'],
  [T`$\dim(\mathbb{R}^n) = n$.`, true, T`The standard basis $\{\vec{e}_1, \ldots, \vec{e}_n\}$ has $n$ vectors.`, 'definition'],
  [T`$\dim(\{\vec{0}\}) = 1$.`, false, T`$\varnothing$ is a basis for $\{\vec{0}\}$, so $\dim(\{\vec{0}\}) = 0$.`, 'definition'],
  [T`The dimension of a subspace $U$ is the number of vectors in any spanning set for $U$.`, false, T`Spanning sets can be larger than a basis: $\{\vec{e}_1, \vec{e}_2, \vec{e}_1 + \vec{e}_2\}$ spans $\mathbb{R}^2$, but $\dim(\mathbb{R}^2) = 2$.`, 'definition'],
  [T`A basis for a subspace $U$ is a linearly independent subset $B$ of $U$ with $\operatorname{Span} B = U$.`, true, T`That is the definition.`, 'definition'],
  [T`A basis for a subspace $U$ is any subset $B$ of $U$ with $\operatorname{Span} B = U$.`, false, T`A basis must also be linearly independent.`, 'definition'],
  [T`The standard basis for $\mathbb{R}^n$ is the set of columns of the $n \times n$ identity matrix.`, true, T`That is $\{\vec{e}_1, \ldots, \vec{e}_n\}$.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`a basis for a subspace $U$ of $\mathbb{R}^n$`, def: T`a finite linearly independent subset $B$ of $U$ with $\operatorname{Span} B = U$`,
    wrong: [T`a finite subset $B$ of $U$ with $\operatorname{Span} B = U$`, T`a finite linearly independent subset $B$ of $U$`,
      T`a finite linearly independent subset $B$ of $\mathbb{R}^n$ with $U \subseteq \operatorname{Span} B$`] },
  { term: T`the dimension of a subspace $U$ of $\mathbb{R}^n$`, def: T`the number of vectors in any basis for $U$`,
    wrong: [T`the number of vectors in any spanning set for $U$`, T`the number of vectors in $U$`, T`the number $n$ of entries in each vector of $U$`] },
  { term: T`the standard basis for $\mathbb{R}^n$`, def: T`the set $\{\vec{e}_1, \ldots, \vec{e}_n\}$ of columns of the $n \times n$ identity matrix`,
    quote: T`the set of columns of the $n \times n$ identity matrix`,
    wrong: [T`the set of columns of any invertible $n \times n$ matrix`, T`the set $\{\vec{e}_1 + \cdots + \vec{e}_n\}$ containing the sum of the columns of the $n \times n$ identity matrix`,
      T`the set of all vectors in $\mathbb{R}^n$ whose entries are each $0$ or $1$`] },
];

// ---------- Recall a theorem ----------

const dimCtx = T`a subspace $U$ of $\mathbb{R}^n$ with $\dim(U) = k > 0$`;
const theorems = [
  { text: true, name: T`the basis test for $\mathbb{R}^n$`, ctx: T`$B = \{${vi(1)}, \ldots, ${vi('n')}\} \subseteq \mathbb{R}^n$ and $A = [\,${vi(1)} \ \cdots \ ${vi('n')}\,]$`,
    stmt: T`$B$ is a basis for $\mathbb{R}^n$ if and only if $\operatorname{rank}(A) = n$, that is, if and only if $A$ is invertible.`,
    wrong: [T`$B$ is a basis for $\mathbb{R}^n$ if and only if no vector of $B$ is a scalar multiple of another.`, T`$B$ is a basis for $\mathbb{R}^n$ if and only if $A$ has no zero entries.`, T`$B$ is a basis for $\mathbb{R}^n$ if and only if $\operatorname{rank}(A) \ge 1$.`] },
  { text: true, name: 'the unique representation property of a basis', ctx: T`a basis $${B}$ for a subspace $U$ of $\mathbb{R}^n$`,
    stmt: T`Every $\vec{x} \in U$ can be written as a linear combination of $${vi(1)}, \ldots, ${vi('k')}$ in a unique way.`,
    wrong: [T`Every $\vec{x} \in \mathbb{R}^n$ can be written as a linear combination of $${vi(1)}, \ldots, ${vi('k')}$.`, T`Every $\vec{x} \in U$ is one of $${vi(1)}, \ldots, ${vi('k')}$.`, T`Every $\vec{x} \in U$ can be written as a linear combination of $${vi(1)}, \ldots, ${vi('k')}$ in infinitely many ways.`] },
  { text: true, name: 'the size bound for independent sets', ctx: dimCtx,
    stmt: T`A set of more than $k$ vectors in $U$ is linearly dependent.`,
    wrong: [T`A set of more than $k$ vectors in $U$ spans $U$.`, T`A set of fewer than $k$ vectors in $U$ is linearly dependent.`, T`A set of more than $k$ vectors in $U$ is linearly independent.`] },
  { text: true, name: 'the size bound for spanning sets', ctx: dimCtx,
    stmt: T`A set of fewer than $k$ vectors in $U$ cannot span $U$.`,
    wrong: [T`A set of more than $k$ vectors in $U$ cannot span $U$.`, T`A set of fewer than $k$ vectors in $U$ spans $U$.`, T`A set of fewer than $k$ vectors in $U$ is linearly dependent.`] },
  { text: true, name: T`the test for a set of exactly $\dim(U)$ vectors`, ctx: dimCtx,
    stmt: T`A set of exactly $k$ vectors in $U$ spans $U$ if and only if it is linearly independent.`,
    wrong: [T`Every set of exactly $k$ vectors in $U$ is a basis for $U$.`, T`A set of exactly $k$ vectors in $U$ spans $U$ if and only if it contains $\vec{0}$.`, T`A set of exactly $k$ vectors in $U$ spans $U$ if and only if it is linearly dependent.`] },
];

export default { section: '4.5', questions, trueFalse, definitions, theorems };
