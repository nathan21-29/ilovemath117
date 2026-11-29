// Section 4.3: Linear Dependence and Linear Independence.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '4.3-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 4.3 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, col, lc, mc, yesno, isZero, num, cross } from '../../util.js';
import { R, chainTex, rowReduce, matVec, rankOf, niceMatrix, randPivots, vi, names, setTex, randSet, nullBasis, toN, andList, scalars } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const coef = c => { const t = num(c); return t === '1' ? '' : t === '-1' ? '-' : t; };
const setS = k => T`S = \{${names(k).join(', ')}\}`;
const Amat = k => T`A = [\,${names(k).join(' \\ ')}\,]`;
const subTex = idx => T`\{${idx.map(i => vi(i + 1)).join(', ')}\}`;
/** Smallest integer multiple of a Fraction vector. */
function integral(v) {
  const l = v.reduce((m, a) => { const d = Number(a.d); let x = m, y = d; while (y) [x, y] = [y, x % y]; return m / x * d; }, 1);
  return v.map(a => toN(a) * l);
}

def({
  id: '4.3-independent', section: '4.3', title: 'Is the set linearly independent?', ref: 'Linear independence and rank', kind: 'concept',
  generate(r) {
    const n = r.int(2, 4), k = r.chance(0.15) ? n + 1 : r.int(2, n);
    if (k > n) {
      const vs = randSet(r, n, k, n).vs;
      return {
        prompt: T`Is $${setS(k)} = ${setTex(vs)}$ linearly independent?`,
        answer: yesno(false),
        solution: T`<b>No.</b> $S$ has $${k}$ vectors in $${R(n)}$, and any set of more than $${n}$ vectors in $${R(n)}$ is linearly dependent ($${Amat(k)}$ has rank at most $${n} < ${k}$).`,
      };
    }
    // More than n vectors is always "No", so lean towards "Yes" here to balance the answers.
    const yes = r.chance(0.59);
    const { vs, A, S } = randSet(r, n, k, yes ? k : k - 1);
    return {
      prompt: T`Is $${setS(k)} = ${setTex(vs)}$ linearly independent?`,
      answer: yesno(yes),
      solution: T`$S$ is linearly independent exactly when $${Amat(k)}$ has rank $${k}$ (the number of vectors). Row reduce:
        ${chainTex(A, S.steps)}
        $\operatorname{rank}(A) = ${S.rank}$, so <b>${yes ? 'yes' : 'no'}</b>, $S$ is linearly ${yes ? 'independent' : 'dependent'}.${yes ? '' : ` (There is a free variable, so $${names(k).map((x, i) => `c_${i + 1}${x}`).join(' + ')} = \\vec{0}$ has nontrivial solutions.)`}`,
    };
  },
});

def({
  id: '4.3-two', section: '4.3', title: 'Two vectors: dependent or independent?', ref: 'Linear dependence', kind: 'concept',
  generate(r) {
    const n = r.int(2, 4), kind = r.pick(['multiple', 'multiple', 'zero', 'indep', 'indep', 'indep']);
    const u = r.vec(n, -5, 5);
    let w;
    if (kind === 'multiple') { const c = r.pick([-3, -2, -1, 2, 3]); w = u.map(x => x * c); }
    else if (kind === 'zero') w = Array(n).fill(0);
    else do w = r.vec(n, -5, 5); while (rankOf([u, w]) < 2 || w.every((x, i) => x === -u[i] || x === u[i]));
    const [a, b] = r.chance() ? [u, w] : [w, u];
    const dep = kind !== 'indep';
    const ratio = kind === 'multiple' ? F(toN(b.find(x => x !== 0)), toN(a.find(x => x !== 0))) : null;
    return {
      prompt: T`Is $\left\{ ${col(a)}, ${col(b)} \right\}$ linearly dependent or linearly independent?`,
      answer: mc(r, dep ? 'Linearly dependent' : 'Linearly independent', [dep ? 'Linearly independent' : 'Linearly dependent']),
      solution: kind === 'zero'
        ? T`The set contains $\vec{0}$, so it is <b>linearly dependent</b>: $(1)\vec{0} + (0)${col(u)} = \vec{0}$ is a nontrivial combination equal to $\vec{0}$.`
        : dep
          ? T`$${col(b)} = ${coef(ratio)}${col(a)}$, so one vector is a scalar multiple of the other and the set is <b>linearly dependent</b>.`
          : T`Neither vector is a scalar multiple of the other (compare the ratios of corresponding entries), so this set of two vectors is <b>linearly independent</b>.`,
    };
  },
});

def({
  id: '4.3-count', section: '4.3', title: 'Must this many vectors be dependent?', ref: 'Linear independence and rank', kind: 'concept',
  generate(r) {
    const n = r.int(2, 5), k = r.int(Math.max(1, n - 2), n + 2);
    const dep = T`$S$ must be linearly dependent`, ind = T`$S$ must be linearly independent`, may = T`$S$ may be either, depending on the vectors`;
    const right = k > n ? dep : may;
    return {
      prompt: T`Let $S$ be a set of $${k}$ vector${k === 1 ? '' : 's'} in $${R(n)}$. Which of the following is true?`,
      answer: mc(r, right, [dep, ind, may].filter(o => o !== right)),
      solution: k > n
        ? T`$A$ (the vectors as columns) is $${n} \times ${k}$, so $\operatorname{rank}(A) \le ${n} < ${k}$. Independence needs rank equal to the number of vectors, so $S$ must be linearly dependent.`
        : T`With $${k} \le ${n}$ vectors, $A$ (the vectors as columns) can have rank $${k}$ (e.g. $\{${k <= 3 ? Array.from({ length: k }, (_, i) => T`\vec{e}_${i + 1}`).join(', ') : T`\vec{e}_1, \ldots, \vec{e}_${k}`}\}$), but need not (e.g. any set containing $\vec{0}$). So it depends on the vectors.`,
    };
  },
});

def({
  id: '4.3-dependency', section: '4.3', title: 'Find a dependency among the vectors', ref: 'Linear dependence',
  generate(r) {
    const k = r.int(3, 4), n = r.int(k - 1, 4);
    const { vs, A, S } = randSet(r, n, k, k - 1);
    const { dirs } = nullBasis(A), c = integral(dirs[0]);
    return {
      prompt: T`The set $${setS(k)} = ${setTex(vs)}$ is linearly dependent. Find scalars ${scalars(k)}, not all zero, with $${names(k).map((x, i) => `c_${i + 1}${x}`).join(' + ')} = \vec{0}$.`,
      answer: {
        type: 'numbers', labels: c.map((_, i) => `c_${i + 1}`), example: c,
        check: vals => {
          if (isZero(vals)) return { ok: false, msg: 'The scalars must not all be zero.' };
          return { ok: isZero(matVec(A, vals).map(x => (Math.abs(x) < 1e-9 ? 0 : x))), msg: 'That combination is not the zero vector.' };
        },
      },
      solution: T`Solve the homogeneous system $A\vec{c} = \vec{0}$ with $${Amat(k)}$:
        ${chainTex(A, S.steps)}
        One free variable; setting it to make the entries integers gives $\vec{c} = ${col(c)}$ (any nonzero multiple also works):
        $$${lc(c, names(k))} = \vec{0}.$$`,
    };
  },
});

def({
  id: '4.3-extract', section: '4.3', title: 'Extract a linearly independent spanning subset', ref: 'Extraction Theorem', kind: 'concept',
  generate(r) {
    const n = r.int(3, 4), k = r.int(4, 5), rk = r.int(2, 3);
    const { vs, A, S } = randSet(r, n, k, rk);
    const good = idx => idx.length === rk && rankOf(idx.map(i => vs[i])) === rk;
    const subsets = [];
    for (let m = 1; m < 1 << k; m++) subsets.push([...Array(k).keys()].filter(i => m >> i & 1));
    const bad = r.shuffle(subsets.filter(s => !good(s) && s.length >= rk - 1 && s.length <= rk + 1));
    // The answer always contains v1 (a nonzero first column is a pivot), so prefer distractors that do too.
    const has1 = s => s.includes(0), sameSize = s => s.length === rk;
    const wrongs = [...bad.filter(s => has1(s) && sameSize(s)), ...bad.filter(s => has1(s) && !sameSize(s)),
      ...bad.filter(s => !has1(s) && sameSize(s)), ...bad.filter(s => !has1(s) && !sameSize(s))].slice(0, 3);
    const whyNot = s => {
      const sub = s.map(i => vs[i]);
      if (rankOf(sub) < s.length) return T`$${subTex(s)}$ is linearly dependent.`;
      const j = [...Array(k).keys()].find(i => rankOf([...sub, vs[i]]) > sub.length);
      return T`$${subTex(s)}$ is linearly independent, but $${vi(j + 1)}$ is not a linear combination of its vectors, so its span is smaller than $\operatorname{Span} S$.`;
    };
    return {
      prompt: T`Let $${setS(k)} = ${setTex(vs)}$. Which subset of $S$ is linearly independent and has the same span as $S$?`,
      answer: mc(r, T`$${subTex(S.pivots)}$`, wrongs.map(s => T`$${subTex(s)}$`)),
      solution: T`Use the Extraction Theorem. Row reduce $${Amat(k)}$:
        ${chainTex(A, S.steps)}
        The leading entries are in columns ${andList(S.pivots.map(p => p + 1))}, so $${subTex(S.pivots)}$ is linearly independent with the same span as $S$. The other options fail:
        <ul>${wrongs.map(s => `<li>${whyNot(s)}</li>`).join('')}</ul>`,
    };
  },
});

def({
  id: '4.3-combos', section: '4.3', title: 'Independence of combinations of independent vectors', ref: 'Linear independence', kind: 'concept',
  generate(r) {
    // Columns of C hold the coefficients of each new vector in terms of v1, v2, v3.
    const yes = r.chance();
    let C;
    do C = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => (r.chance(0.4) ? 0 : r.pick([1, 1, -1, 2]))));
    while (rankOf(C) !== (yes ? 3 : 2) || C[0].some((_, j) => C.every(row => row[j] === 0)) || C.some(row => row.every(x => x === 0))
      || new Set(C[0].map((_, j) => C.map(row => row[j]).join())).size < 3); // three different vectors, so the set really has 3 elements
    const ws = [0, 1, 2].map(j => lc(C.map(row => row[j]), names(3)));
    const t = ['t_1', 't_2', 't_3'];
    // Parenthesize only sums ("(t_1 + 2t_2)v_1"); single terms are written as they are.
    const grp = e => (/ [+-] /.test(e) ? `(${e})` : e);
    const collected = C.map((row, i) => `${grp(lc(row, t))}${vi(i + 1)}`).join(' + ').replace(/\+ -/g, '- ');
    const S = rowReduce(C);
    return {
      prompt: T`Let $\{${names(3).join(', ')}\}$ be a linearly independent set in $\mathbb{R}^n$. Is $$\{${ws.join(',\\ ')}\}$$ linearly independent?`,
      answer: yesno(yes),
      solution: T`Suppose $${ws.map((w, j) => `t_${j + 1}${/ [+-] /.test(w) || /^[-\d]/.test(w) ? `(${w})` : w}`).join(' + ')} = \vec{0}$. Collecting terms,
        $$${collected} = \vec{0}.$$
        Since $\{${names(3).join(', ')}\}$ is linearly independent, every coefficient is $0$: a homogeneous system with coefficient matrix
        ${chainTex(C, S.steps)}
        ${yes ? T`The rank is $3$, so only $t_1 = t_2 = t_3 = 0$ works: <b>yes</b>, the set is linearly independent.`
          : T`The rank is $2 < 3$, so there is a free variable and a nontrivial solution: <b>no</b>, the set is linearly dependent.`}`,
    };
  },
});

// ---------- True or false ----------

const S = T`S = \{${vi(1)}, \ldots, ${vi('k')}\} \subseteq \mathbb{R}^n`, A = T`A = [\,${vi(1)} \ \cdots \ ${vi('k')}\,]`;
const trueFalse = [
  [T`Any set of vectors in $\mathbb{R}^n$ that contains $\vec{0}$ is linearly dependent.`, true, T`$1\cdot\vec{0}$ plus zero times the other vectors is a nontrivial combination equal to $\vec{0}$.`, 'theorem'],
  [T`If $${S}$ with $k > n$, then $S$ is linearly dependent.`, true, T`$A$ is $n \times k$, so $\operatorname{rank}(A) \le n < k$.`, 'theorem'],
  [T`If $${S}$ with $k \le n$, then $S$ is linearly independent.`, false, T`For example $\{\vec{e}_1, 2\vec{e}_1\} \subseteq \mathbb{R}^3$ is linearly dependent.`, 'theorem'],
  [T`For $${S}$ and $${A}$, $S$ is linearly independent if and only if $\operatorname{rank}(A) = k$.`, true, T`Rank $k$ means no free variables, so $A\vec{c} = \vec{0}$ has only the trivial solution.`, 'theorem'],
  [T`For $${S}$ and $${A}$, $S$ is linearly independent if and only if $\operatorname{rank}(A) = n$.`, false, T`The condition is $\operatorname{rank}(A) = k$, the number of vectors; rank $n$ is the condition for spanning $\mathbb{R}^n$.`, 'theorem'],
  [T`A set $\{${vi(1)}, \ldots, ${vi('k')}\}$ is linearly dependent if and only if some $${vi('i')}$ is a linear combination of the others.`, true, T`This is the Dependency Theorem.`, 'theorem'],
  [T`A set $\{${vi(1)}, \ldots, ${vi('k')}\}$ is linearly dependent if and only if some $${vi('i')}$ is a scalar multiple of another vector in the set.`, false, T`That only works for two vectors: $\{\vec{e}_1, \vec{e}_2, \vec{e}_1 + \vec{e}_2\}$ is dependent, yet no vector is a multiple of another.`, 'theorem'],
  [T`A set of two vectors is linearly dependent if and only if one of them is a scalar multiple of the other.`, true, T`For two vectors, being a combination of "the others" means being a multiple of the other one.`, 'theorem'],
  [T`If $S$ is linearly dependent, then every vector in $S$ is a linear combination of the other vectors in $S$.`, false, T`Only some vector need be: in $\{\vec{e}_1, 2\vec{e}_1, \vec{e}_2\}$, $\vec{e}_2$ is not a combination of the others.`, 'theorem'],
  [T`If $\{${vi(1)}, \ldots, ${vi('k')}\}$ is linearly independent and $k \ge 2$, then $\{${vi(1)}, \ldots, ${vi('k-1')}\}$ is linearly independent.`, true, T`A dependency among $${vi(1)}, \ldots, ${vi('k-1')}$ would also be one for the larger set (with $c_k = 0$).`, 'theorem'],
  [T`If $${A}$ has leading entries in columns $i_1, \ldots, i_r$ of a row echelon form, then $\{${vi('i_1')}, \ldots, ${vi('i_r')}\}$ is linearly independent and spans $\operatorname{Span}\{${vi(1)}, \ldots, ${vi('k')}\}$.`, true, T`This is the Extraction Theorem.`, 'theorem'],
  [T`If $\{${vi(1)}, \ldots, ${vi('k')}\}$ is linearly dependent, then $${vi('k')}$ is a linear combination of $${vi(1)}, \ldots, ${vi('k-1')}$.`, false, T`Only <i>some</i> vector need be a combination of the others: $\{\vec{e}_1, 2\vec{e}_1, \vec{e}_2\}$ is dependent, but $\vec{e}_2$ is not a combination of $\vec{e}_1$ and $2\vec{e}_1$.`, 'theorem'],
  [T`If $\{${vi(1)}, ${vi(2)}\}$ and $\{${vi(2)}, ${vi(3)}\}$ are linearly independent, then $\{${vi(1)}, ${vi(2)}, ${vi(3)}\}$ is linearly independent.`, false, T`Take $${vi(1)} = \vec{e}_1$, $${vi(2)} = \vec{e}_2$ and $${vi(3)} = \vec{e}_1 + \vec{e}_2$: both pairs are independent, but $${vi(3)} = ${vi(1)} + ${vi(2)}$.`, 'theorem'],
  [T`If $S \subseteq \mathbb{R}^n$ is linearly independent, then $S \cup \{\vec{v}\}$ is linearly independent for every $\vec{v} \in \mathbb{R}^n$.`, false, T`Adding a vector of $\operatorname{Span} S$ that is not already in $S$, such as $\vec{0}$, makes the set linearly dependent.`, 'theorem'],
  [T`For $${S}$, $S$ is linearly dependent if $c_1${vi(1)} + \cdots + c_k${vi('k')} = \vec{0}$ has a solution.`, false, T`It always has the trivial solution $c_1 = \cdots = c_k = 0$; dependence needs a solution with some $c_i \neq 0$.`, 'definition'],
  [T`For $${S}$, $S$ is linearly independent if the only solution of $c_1${vi(1)} + \cdots + c_k${vi('k')} = \vec{0}$ is $c_1 = \cdots = c_k = 0$.`, true, T`That is the definition.`, 'definition'],
  [T`For $${S}$, $S$ is linearly independent if $c_1${vi(1)} + \cdots + c_k${vi('k')} = \vec{0}$ has the solution $c_1 = \cdots = c_k = 0$.`, false, T`Every set has this trivial solution; independence means it is the <i>only</i> solution.`, 'definition'],
  [T`For $${S}$, $S$ is linearly dependent if there are $c_1, \ldots, c_k$, not all zero, with $c_1${vi(1)} + \cdots + c_k${vi('k')} = \vec{0}$.`, true, T`That is the definition.`, 'definition'],
  [T`For $${S}$, $S$ is linearly dependent if there are $c_1, \ldots, c_k$, all nonzero, with $c_1${vi(1)} + \cdots + c_k${vi('k')} = \vec{0}$.`, false, T`Only <i>at least one</i> $c_i$ needs to be nonzero.`, 'definition'],
  [T`The trivial solution of $c_1${vi(1)} + \cdots + c_k${vi('k')} = \vec{0}$ is $c_1 = \cdots = c_k = 0$.`, true, T`That is what "trivial solution" means.`, 'definition'],
];

// ---------- Match the definition ----------

const sum = T`c_1${vi(1)} + \cdots + c_k${vi('k')} = \vec{0}`;
const definitions = [
  { term: T`a linearly dependent set $\{\vec{v}_1, \ldots, \vec{v}_k\}$`, def: T`a set for which there are $c_1, \ldots, c_k \in \mathbb{R}$, not all zero, with $${sum}$`, excl: [T`a linearly independent set $\{\vec{v}_1, \ldots, \vec{v}_k\}$`],
    wrong: [T`a set for which there are $c_1, \ldots, c_k \in \mathbb{R}$, all nonzero, with $${sum}$`, T`a set for which $${sum}$ has a solution`, T`a set in which some vector is a scalar multiple of another`] },
  { term: T`a linearly independent set $\{\vec{v}_1, \ldots, \vec{v}_k\}$`, def: T`a set for which the only solution of $${sum}$ is $c_1 = \cdots = c_k = 0$`, excl: [T`a linearly dependent set $\{\vec{v}_1, \ldots, \vec{v}_k\}$`],
    wrong: [T`a set for which $${sum}$ has a solution with every $c_i = 0$`, T`a set in which no vector is a scalar multiple of another`, T`a set of at most $n$ vectors in $\mathbb{R}^n$`] },
];

// ---------- Recall a theorem ----------

const ctx = T`$${S}$ and $${A}$`;
const theorems = [
  { text: true, name: 'the rank test for linear independence', ctx,
    stmt: T`$S$ is linearly independent if and only if $\operatorname{rank}(A) = k$.`,
    wrong: [T`$S$ is linearly independent if and only if $\operatorname{rank}(A) = n$.`, T`$S$ is linearly independent if and only if $k \le n$.`, T`$S$ is linearly independent if and only if $A$ has no zero column.`] },
  { text: true, name: T`the result on how many vectors a linearly independent set in $\mathbb{R}^n$ can have`, ctx: T`$${S}$`,
    stmt: T`If $k > n$, then $S$ is linearly dependent.`,
    wrong: [T`If $k \ge n$, then $S$ is linearly dependent.`, T`If $k \le n$, then $S$ is linearly independent.`, T`If $k < n$, then $S$ is linearly dependent.`] },
  { text: true, name: 'the Dependency Theorem', ctx: T`$${S}$`, group: 'the Dependency Theorem',
    stmt: T`$S$ is linearly dependent if and only if $${vi('i')} \in \operatorname{Span}\{${vi(1)}, \ldots, ${vi('i-1')}, ${vi('i+1')}, \ldots, ${vi('k')}\}$ for some $i$.`,
    wrong: [T`$S$ is linearly dependent if and only if $${vi('i')} \in \operatorname{Span}\{${vi(1)}, \ldots, ${vi('i-1')}, ${vi('i+1')}, \ldots, ${vi('k')}\}$ for every $i$.`,
      T`$S$ is linearly dependent if and only if some $${vi('i')}$ is a scalar multiple of another $${vi('j')}$.`,
      T`$S$ is linearly dependent if and only if $\vec{0} \in \operatorname{Span} S$.`] },
  { text: true, name: 'the Extraction Theorem', ctx: T`$${S}$, $${A}$ and a row echelon form $R$ of $A$`, group: 'the Extraction Theorem',
    stmt: T`The vectors $${vi('i')}$ for which column $i$ of $R$ has a leading entry form a linearly independent set with the same span as $S$.`,
    wrong: [T`The vectors $${vi('i')}$ for which column $i$ of $R$ has no leading entry form a linearly independent set with the same span as $S$.`,
      T`The nonzero columns of $R$ form a linearly independent set with the same span as $S$.`,
      T`The vectors $${vi('i')}$ for which row $i$ of $R$ is nonzero form a linearly independent set with the same span as $S$.`] },
];

export default { section: '4.3', questions, trueFalse, definitions, theorems };
