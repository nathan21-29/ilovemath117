// Section 2.3: Rank.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '2.3-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 2.3 or earlier.
// After editing, run `npm test` from the project root.

import { T, num, lc, yesno, parallel, isZero } from '../../util.js';
import {
  AUG, R, sysTex, matTex, chainTex, rowReduce, niceMatrix, randomRref, randomRef, randMatrix, randPivots, plusConst,
  andJoin, notRef,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const rk = T`\operatorname{rank}`;
const inColumns = piv => (piv.length > 1 ? `entries are in columns ${andJoin(piv.map(p => p + 1))}` : `entry is in column ${piv[0] + 1}`);

def({
  id: '2.3-rank', section: '2.3', title: 'Find the rank of a matrix', ref: 'Definition of rank',
  generate(r) {
    const m = r.int(2, 4), c = r.int(2, 4), rank = r.int(1, Math.min(m, c));
    const { A, S } = niceMatrix(r, m, c, randPivots(r, c, rank), { reduceOpts: { reduced: false } });
    return {
      prompt: T`Find the rank of $$A = ${matTex(A)}.$$`,
      answer: { type: 'number', expected: rank },
      solution: T`${S.steps.length ? T`Carry $A$ to an REF and count the leading entries: ${chainTex(A, S.steps)}` : '$A$ is already in REF, so count its leading entries.'}
        The leading ${inColumns(S.pivots)}, so $${rk}(A) = ${rank}$.${rank < m ? ' Counting the leading entries of $A$ itself would be wrong: it is not in REF.' : ''}`,
    };
  },
});

def({
  id: '2.3-max-rank', section: '2.3', title: 'Bounds from the size of a matrix', ref: 'Rank and the size of a matrix',
  generate(r) {
    if (r.chance()) {
      const m = r.int(1, 6), n = r.int(1, 6);
      return {
        prompt: T`A matrix $A$ has $${m}$ row${m > 1 ? 's' : ''} and $${n}$ column${n > 1 ? 's' : ''}. What is the largest possible value of $${rk}(A)$?`,
        answer: { type: 'number', expected: Math.min(m, n) },
        solution: T`Each row and each column of an REF holds at most one leading entry, so $${rk}(A) \le \min\{${m}, ${n}\} = ${Math.min(m, n)}$, and a matrix with leading ones in the first $${Math.min(m, n)}$ rows reaches it.`,
      };
    }
    const m = r.int(1, 4), n = m + r.int(1, 3);
    return {
      prompt: T`A consistent system has $${m}$ equation${m > 1 ? 's' : ''} in $${n}$ variables. What is the smallest possible number of parameters in its general solution?`,
      answer: { type: 'number', expected: n - m },
      solution: T`By the System–Rank Theorem the number of parameters is $n - ${rk}(A) = ${n} - ${rk}(A)$. Since $${rk}(A) \le \min\{${m}, ${n}\} = ${m}$, there are at least $${n} - ${m} = ${n - m}$ parameter${n - m === 1 ? '' : 's'} (so infinitely many solutions: a consistent underdetermined system always has infinitely many).`,
    };
  },
});

const OUTCOMES = ['The system is inconsistent', 'The system has exactly one solution', 'Infinitely many solutions, with 1 parameter', 'Infinitely many solutions, with 2 parameters', 'Infinitely many solutions, with 3 parameters'];

def({
  id: '2.3-srt', section: '2.3', title: 'Apply the System–Rank Theorem', ref: 'The System–Rank Theorem', kind: 'concept',
  generate(r) {
    let m, n, a, c;
    do {
      m = r.int(2, 5); n = r.int(2, 5); a = r.int(1, Math.min(m, n));
      c = a < m && r.chance(0.3) ? a + 1 : a;
    } while (c === a && n - a > 3);
    const k = c > a ? 0 : n - a + 1;
    // Outcome i >= 2 means i - 1 parameters, which needs i - 1 <= n.
    const others = r.sample([0, 1, 2, 3, 4].filter(i => i !== k && i <= n + 1), 3);
    const opts = [k, ...others].sort((x, y) => x - y).map(i => OUTCOMES[i]);
    const why = c > a
      ? T`Since $${rk}(A) = ${a} < ${c} = ${rk}(${AUG})$, the System–Rank Theorem says the system is inconsistent.`
      : T`Since $${rk}(A) = ${rk}(${AUG}) = ${a}$, the System–Rank Theorem says the system is consistent, with $n - ${rk}(A) = ${n} - ${a} = ${n - a}$ parameter${n - a === 1 ? '' : 's'}.`;
    return {
      prompt: T`A system of $${m}$ linear equations in $${n}$ variables has augmented matrix $${AUG}$ with $${rk}(A) = ${a}$ and $${rk}(${AUG}) = ${c}$. What can you conclude?`,
      answer: { type: 'mc', options: opts, correct: opts.indexOf(OUTCOMES[k]) },
      solution: T`<b>${OUTCOMES[k]}.</b> ${why}`,
    };
  },
});

def({
  id: '2.3-params', section: '2.3', title: 'Count parameters from an REF', ref: 'The System–Rank Theorem',
  generate(r) {
    const n = r.int(3, 5), m = r.int(2, 4), rank = r.int(1, Math.min(m, n));
    let M;
    do { M = randomRef(r, randomRref(r, m, n + 1, randPivots(r, n, rank), -4, 4)); } while (M.some(row => row.some(a => Math.abs(a) > 12)));
    return {
      prompt: T`An REF of the augmented matrix of a system is $$${matTex(M, { aug: true })}$$ The system is consistent. How many parameters does its general solution have?`,
      answer: { type: 'number', expected: n - rank },
      solution: T`In the coefficient part, the leading ${inColumns(leadingCols(M, n))}, so $${rk}(A) = ${rank}$. With $n = ${n}$ variables, the System–Rank Theorem gives $n - ${rk}(A) = ${n} - ${rank} = ${n - rank}$ parameter${n - rank === 1 ? '' : 's'}.`,
    };
  },
});
const leadingCols = (M, n) => M.map(row => row.findIndex(a => a !== 0)).filter(j => j >= 0 && j < n);

def({
  id: '2.3-every-b', section: '2.3', title: 'Consistent for every right-hand side?', ref: 'The System–Rank Theorem', kind: 'concept',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 4), yes = n >= m && r.chance(0.55);
    const rank = yes ? m : r.int(1, Math.min(m - 1, n));
    // A matrix already in REF would give the answer away (a "no" matrix never is), so require one step.
    const { A, S } = niceMatrix(r, m, n, randPivots(r, n, rank), { reduceOpts: { reduced: false }, extra: notRef });
    return {
      prompt: T`Let $$A = ${matTex(A)}.$$ Is the system with augmented matrix $${AUG}$ consistent for every $\vec{b} \in ${R(m)}$?`,
      answer: yesno(yes),
      solution: T`Row reduce $A$ to an REF: ${chainTex(A, S.steps)}
        So $${rk}(A) = ${rank}$${yes ? T`, which equals the number of rows $m = ${m}$. By the System–Rank Theorem, <b>yes</b>: the system is consistent for every $\vec{b}$.`
          : T`, which is less than the number of rows $m = ${m}$. By the System–Rank Theorem, <b>no</b>: some $\vec{b}$ make the system inconsistent.`}`,
    };
  },
});

const DET = ['Underdetermined', 'Overdetermined', 'Neither'];

def({
  id: '2.3-under-over', section: '2.3', title: 'Underdetermined or overdetermined?', ref: 'Underdetermined and overdetermined systems', kind: 'concept',
  generate(r) {
    const m = r.int(2, 4), n = r.int(2, 4);
    const A = randMatrix(r, m, n, -5, 5, 0.25), b = Array.from({ length: m }, () => r.int(-9, 9));
    const k = n > m ? 0 : n < m ? 1 : 2;
    const why = [T`It has more variables ($n = ${n}$) than equations ($m = ${m}$).`, T`It has more equations ($m = ${m}$) than variables ($n = ${n}$).`, T`It has as many equations as variables ($m = n = ${m}$).`][k];
    return {
      prompt: T`Is this system underdetermined, overdetermined, or neither? $$${sysTex(A, b)}$$`,
      answer: { type: 'mc', options: DET, correct: k },
      solution: T`<b>${DET[k]}.</b> ${why}`,
    };
  },
});

def({
  id: '2.3-param-k', section: '2.3', title: 'A system with parameters', ref: 'Systems with parameters',
  generate(r) {
    const a = r.nz(-3, 3), b = r.nz(-4, 4), c = r.int(-6, 6), mult = r.pick([-3, -2, 2, 3]);
    const k0 = r.int(-6, 6), l0 = r.int(-6, 6);
    const q = mult * b - k0, s = mult * c - l0;
    const row1 = T`${lc([a, b], ['x_1', 'x_2'])} &= ${c}`;
    const row2 = T`${lc([mult * a], ['x_1'])} + ${q ? `(${plusConst('k', q)})` : 'k'}x_2 &= ${plusConst(T`\ell`, s)}`;
    const aug1 = `${a} & ${b} & ${c}`;
    return {
      prompt: T`Let $k, \ell \in \mathbb{R}$ and consider the system $$\begin{aligned} ${row1} \\ ${row2} \end{aligned}$$ Find the value of $k$ for which the system does not have a unique solution, and the value of $\ell$ for which it then has infinitely many solutions.`,
      answer: { type: 'numbers', labels: ['k', T`\ell`], expected: [k0, l0] },
      solution: T`Row reduce the augmented matrix:
        $$\left[\begin{array}{rr|r} ${aug1} \\ ${mult * a} & ${plusConst('k', q)} & ${plusConst(T`\ell`, s)} \end{array}\right]
        \xrightarrow{${mult < 0 ? `R_2 + ${-mult}R_1` : `R_2 - ${mult}R_1`}}
        \left[\begin{array}{rr|r} ${aug1} \\ 0 & ${plusConst('k', -k0)} & ${plusConst(T`\ell`, -l0)} \end{array}\right]$$
        If $${plusConst('k', -k0)} \neq 0$, then $${rk}(A) = 2 = ${rk}(${AUG})$: a unique solution.
        If $k = ${k0}$, the second row is $[\,0 \ \ 0 \mid ${plusConst(T`\ell`, -l0)}\,]$: inconsistent when $\ell \neq ${l0}$, and when $\ell = ${l0}$ both ranks are $1$, giving $2 - 1 = 1$ parameter (infinitely many solutions).
        So $k = ${k0}$ and $\ell = ${l0}$.`,
    };
  },
});

def({
  id: '2.3-condition-b', section: '2.3', title: 'When is the system consistent?', ref: 'When a system is consistent',
  generate(r) {
    const { A } = niceMatrix(r, 3, 3, [0, r.int(1, 2)], { nonzeroCols: 3 });
    const AI = A.map((row, i) => [...row, ...[0, 1, 2].map(j => +(i === j))]);
    const red = rowReduce(AI, { cols: 3, reduced: false });
    const y = red.R[2].slice(3).map(a => Number(a.valueOf()));
    return {
      prompt: T`The system $$${sysTex(A, BS)}$$ is consistent exactly when $c_1b_1 + c_2b_2 + c_3b_3 = 0$, for suitable constants $c_1, c_2, c_3$ (not all zero). Find such constants.`,
      answer: { type: 'numbers', labels: ['c_1', 'c_2', 'c_3'], example: y, check: v => (isZero(v) ? { ok: false, msg: 'The constants cannot all be zero.' } : { ok: parallel(v, y) }) },
      solution: T`Carry the augmented matrix to an REF, keeping track of the right-hand sides:
        ${bChain(AI, red.steps)}
        Here $${rk}(A) = 2$, so for consistency we need $${rk}(${AUG}) = 2$ too: the last entry must be $0$:
        $$${lc(y, BS)} = 0.$$
        So $(c_1, c_2, c_3) = (${y.join(', ')})$, or any nonzero multiple.`,
    };
  },
});

const BS = ['b_1', 'b_2', 'b_3'];
/**
 * The row reduction of [A | b] with b = (b_1, b_2, b_3) left symbolic, drawn from the steps for
 * [A | I]: the last three entries of each row are the coefficients of b_1, b_2, b_3.
 */
function bChain(M0, steps) {
  const ph = '\\vphantom{R_1}';
  const mat = M => `\\left[\\begin{array}{rrr|r} ${M.map(row => `${row.slice(0, 3).map(a => num(a)).join(' & ')} & ${lc(row.slice(3), BS)}${ph}`).join(' \\\\ ')} \\end{array}\\right]`;
  const opsCol = ops => T`\begin{array}{l} ${M0.map((_, i) => ph + ops.filter(o => o.i === i).map(o => o.tex).join(',\\ \\ ')).join(' \\\\ ')} \end{array}`;
  const mats = [M0, ...steps.map(s => s.M)];
  const parts = mats.map((M, k) => (k < steps.length ? `${mat(M)} \\;\\; ${opsCol(steps[k].ops)}` : mat(M)));
  return `<div class="chain">${parts.map((p, k) => `<span class="step">$` + `{\\displaystyle ${k ? '\\longrightarrow\\; ' : ''}${p}}` + '$</span>').join('')}</div>`;
}

// ---------- True or false ----------

const trueFalse = [
  [T`The rank of a matrix is the number of nonzero rows of the matrix.`, false, T`It is the number of leading entries in an REF. $${matTex([[1, 2, 3], [2, 4, 6]])}$ has two nonzero rows but rank $1$.`, 'definition'],
  [T`An underdetermined system has more equations than variables.`, false, T`Underdetermined means more <i>variables</i> than equations ($n > m$).`, 'definition'],
  [T`An overdetermined system has more equations than variables.`, true, T`That is the definition: $n < m$.`, 'definition'],
  [T`The rank of a matrix that is already in REF is the number of its nonzero rows.`, true, T`In an REF each nonzero row has exactly one leading entry, so counting leading entries counts the nonzero rows.`, 'definition'],
  [T`If $A$ has $m$ rows and $n$ columns, then $${rk}(A) \le \min\{m, n\}$.`, true, T`An REF has at most one leading entry in each row and in each column.`, 'theorem'],
  [T`A system of $3$ equations in $5$ variables must have infinitely many solutions.`, false, T`It may be inconsistent, e.g. if two equations have the same left side but different constants. Only a <i>consistent</i> underdetermined system must have infinitely many.`, 'theorem'],
  [T`A consistent system of $3$ equations in $5$ variables has infinitely many solutions.`, true, T`$${rk}(A) \le 3$, so there are at least $5 - 3 = 2$ parameters, so infinitely many solutions.`, 'theorem'],
  [T`An overdetermined system is always inconsistent.`, false, T`$x_1 = 1$, $2x_1 = 2$, $3x_1 = 3$ is overdetermined and has the solution $x_1 = 1$.`, 'theorem'],
  [T`If $${rk}(A) = ${rk}(${AUG})$, then the system is consistent.`, true, T`This is part of the System–Rank Theorem.`, 'theorem'],
  [T`If $A$ has $m$ rows and $${rk}(A) = m$, then the system with augmented matrix $${AUG}$ is consistent for every $\vec{b} \in \mathbb{R}^m$.`, true, T`This is part of the System–Rank Theorem.`, 'theorem'],
  [T`A consistent system in $n$ variables with $${rk}(A) = n$ has exactly one solution.`, true, T`The number of parameters is $n - ${rk}(A) = 0$.`, 'theorem'],
  [T`A system of $5$ equations in $3$ variables cannot have infinitely many solutions.`, false, T`Five copies of $x_1 + x_2 + x_3 = 0$ form such a system, and it has infinitely many solutions ($${rk}(A) = 1$, so $2$ parameters).`, 'theorem'],
  [T`If $A$ has $m$ rows and $${rk}(A) < m$, then the system with augmented matrix $${AUG}$ is inconsistent for every $\vec{b} \in \mathbb{R}^m$.`, false, T`It is inconsistent for <i>some</i> $\vec{b}$, but $\vec{b} = \vec{0}$ always gives a consistent system (with the solution $\vec{0}$).`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'the rank of a matrix $A$', def: T`the number of leading entries in any REF of $A$`,
    wrong: [T`the number of nonzero rows of $A$`, T`the number of nonzero entries in any REF of $A$`, T`the number of nonzero columns in any REF of $A$`] },
  { term: 'an underdetermined system', def: T`a system of $m$ linear equations in $n$ variables with $n > m$`,
    wrong: [T`a system of $m$ linear equations in $n$ variables with infinitely many solutions`, T`a system of $m$ linear equations in $n$ variables with $n < m$`, T`a system of $m$ linear equations in $n$ variables with $n \ge m$`] },
  { term: 'an overdetermined system', def: T`a system of $m$ linear equations in $n$ variables with $n < m$`,
    wrong: [T`a system of $m$ linear equations in $n$ variables with no solutions`, T`a system of $m$ linear equations in $n$ variables with $n > m$`, T`a system of $m$ linear equations in $n$ variables with $n \le m$`] },
];

// ---------- Recall a theorem ----------

const SRT = T`the augmented matrix $${AUG}$ of a system of $m$ linear equations in $n$ variables`;
const theorems = [
  { text: true, name: 'the System–Rank Theorem’s test for consistency', ctx: SRT, group: 'the System–Rank Theorem',
    stmt: T`The system is consistent if and only if $${rk}(A) = ${rk}(${AUG})$.`,
    wrong: [T`The system is consistent if and only if $${rk}(A) = m$.`, T`The system is consistent if and only if $${rk}(A) = n$.`, T`The system is consistent if and only if $${rk}(A) < ${rk}(${AUG})$.`] },
  { text: true, name: 'the System–Rank Theorem’s count of parameters', ctx: SRT, group: 'the System–Rank Theorem',
    stmt: T`If the system is consistent, its general solution has $n - ${rk}(A)$ parameters.`,
    wrong: [T`If the system is consistent, its general solution has $m - ${rk}(A)$ parameters.`, T`If the system is consistent, its general solution has $${rk}(A)$ parameters.`, T`If the system is consistent, its general solution has $n - m$ parameters.`] },
  { text: true, name: 'the System–Rank Theorem’s condition for consistency with every right-hand side', ctx: SRT, group: 'the System–Rank Theorem',
    stmt: T`The system is consistent for every $\vec{b} \in \mathbb{R}^m$ if and only if $${rk}(A) = m$.`,
    wrong: [T`The system is consistent for every $\vec{b} \in \mathbb{R}^m$ if and only if $${rk}(A) = n$.`, T`The system is consistent for every $\vec{b} \in \mathbb{R}^m$ if and only if $m = n$.`, T`The system is consistent for every $\vec{b} \in \mathbb{R}^m$ if and only if $${rk}(A) < m$.`] },
  { text: true, name: 'the result on underdetermined systems', ctx: 'an underdetermined system of linear equations', group: 'the result on underdetermined systems',
    stmt: 'If the system is consistent, then it has infinitely many solutions.',
    wrong: ['The system always has infinitely many solutions.', 'If the system is consistent, then it has exactly one solution.', 'The system is always inconsistent.'] },
  { text: true, name: 'the bound on the rank of a matrix', ctx: 'a matrix $A$ with $m$ rows and $n$ columns',
    stmt: T`$${rk}(A) \le \min\{m, n\}$.`,
    wrong: [T`$${rk}(A) \ge \max\{m, n\}$.`, T`$${rk}(A) = \min\{m, n\}$.`, T`$${rk}(A) \ge \min\{m, n\}$.`] },
];

export default { section: '2.3', questions, trueFalse, definitions, theorems };
