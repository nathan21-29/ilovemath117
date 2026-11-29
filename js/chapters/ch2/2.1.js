// Section 2.1: Introduction and Terminology.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '2.1-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 2.1, Chapter 1 or earlier sections.
// After editing, run `npm test` from the project root.

import { T, F, col, num, yesno } from '../../util.js';
import { R, sv, sysTex, matVec, randMatrix, subsTex, varsTex } from './shared.js';

const questions = [];
const def = q => questions.push(q);

// Terms that keep an equation linear (unusual but constant coefficients) or make it nonlinear.
const ODD_COEFFS = [T`\sqrt{2}`, T`\pi`, T`e^{2}`, T`\tfrac{1}{3}`, T`\sin(\pi/6)`, T`\ln 5`];
const NONLINEAR = [
  [j => T`x_${j}x_${j === 3 ? 1 : j + 1}`, j => T`the product $x_${j}x_${j === 3 ? 1 : j + 1}$ of two variables`],
  [j => T`x_${j}^2`, j => T`the term $x_${j}^2$, a power of a variable`],
  [j => T`\sqrt{x_${j}}`, j => T`the term $\sqrt{x_${j}}$, a function applied to a variable`],
  [j => T`\frac{1}{x_${j}}`, j => T`the term $\frac{1}{x_${j}}$, which divides by a variable`],
  [j => T`\sin(x_${j})`, j => T`the term $\sin(x_${j})$, a function applied to a variable`],
  [j => T`e^{x_${j}}`, j => T`the term $e^{x_${j}}$, a function applied to a variable`],
];

def({
  id: '2.1-is-linear', section: '2.1', title: 'Is the equation linear?', ref: 'Linear equations', kind: 'concept',
  generate(r) {
    const cs = [r.nz(-6, 6), r.nz(-6, 6), r.nz(-6, 6)];
    const terms = cs.map((c, i) => [c < 0, `${Math.abs(c) === 1 ? '' : Math.abs(c)}x_${i + 1}`]);
    let rhs = String(r.int(-9, 9));
    const kind = r.pick(['plain', 'odd', 'non', 'non']);
    let why;
    if (kind === 'odd') {
      const j = r.int(0, 3);
      if (j === 3) { rhs = r.pick([T`e^{3}`, T`\sqrt{7}`, T`\pi^2`]); why = T`The constant term $${rhs}$ is just a real number`; }
      else { const c = r.pick(ODD_COEFFS); terms[j] = [false, `${c}\\,x_${j + 1}`]; why = T`The coefficient $${c}$ is just a real number`; }
      why += ', and every variable appears only multiplied by a constant.';
    }
    if (kind === 'non') {
      const j = r.int(1, 3), [term, reason] = r.pick(NONLINEAR);
      terms[j - 1] = [r.chance(0.3), term(j)];
      why = T`It contains ${reason(j)}. In a linear equation each variable may only be multiplied by a constant.`;
    }
    if (kind === 'plain') why = 'Each variable appears only multiplied by a constant, so it has the form $a_1x_1 + a_2x_2 + a_3x_3 = b$.';
    const lhs = terms.map(([neg, t], i) => (i ? (neg ? ' - ' : ' + ') : neg ? '-' : '') + t).join('');
    const linear = kind !== 'non';
    return {
      prompt: T`Is the following equation linear in the variables $x_1, x_2, x_3$? $$${lhs} = ${rhs}$$`,
      answer: yesno(linear),
      solution: T`<b>${linear ? 'Yes' : 'No'}.</b> ${why}`,
    };
  },
});

def({
  id: '2.1-size', section: '2.1', title: 'Count equations and variables', ref: 'Systems of linear equations',
  generate(r) {
    const m = r.int(2, 4), n = r.int(2, 5);
    const A = randMatrix(r, m, n, -6, 6, 0.3), b = Array.from({ length: m }, () => r.int(-9, 9));
    return {
      prompt: T`The following is a system of $m$ linear equations in $n$ variables. Find $m$ and $n$. $$${sysTex(A, b)}$$`,
      answer: { type: 'numbers', labels: ['m', 'n'], expected: [m, n] },
      solution: T`There ${m === 1 ? 'is' : 'are'} $${m}$ equations (one per line) and the variables are ${varsTex(n)}, so $m = ${m}$ and $n = ${n}$.
        A variable counts even if its coefficient is $0$ in some of the equations.`,
    };
  },
});

def({
  id: '2.1-is-solution', section: '2.1', title: 'Is the vector a solution?', ref: 'Solutions of a system', kind: 'concept',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 4);
    const A = randMatrix(r, m, n, -4, 4, 0.25), s = Array.from({ length: n }, () => r.int(-3, 3));
    const b = matVec(A, s), yes = r.chance();
    let bad = -1;
    if (!yes) { bad = r.int(0, m - 1); b[bad] += r.pick([-2, -1, 1, 2]); }
    const lhs = matVec(A, s);
    const lines = A.map((row, i) => `${subsTex(row, s)} &= ${lhs[i]}${lhs[i] === b[i] ? T` \quad \checkmark` : T` \neq ${b[i]}`}`);
    return {
      prompt: T`Is $${sv} = ${col(s)}$ a solution to the system $$${sysTex(A, b)}$$`,
      answer: yesno(yes),
      solution: T`Substitute $x_j = s_j$ into each equation:
        $$\begin{aligned} ${lines.join(' \\\\ ')} \end{aligned}$$
        ${yes ? T`<b>Yes.</b> Every equation is satisfied, so $${sv}$ is a solution.` : T`<b>No.</b> Equation ${bad + 1} is not satisfied, and a solution must satisfy <i>all</i> of the equations.`}`,
    };
  },
});

def({
  id: '2.1-find-entry', section: '2.1', title: 'Find a missing entry of a solution', ref: 'Solutions of a system',
  generate(r) {
    const m = r.int(2, 3), n = 3;
    const A = randMatrix(r, m, n, -4, 4, 0.2), s = Array.from({ length: n }, () => r.int(-5, 5));
    const b = matVec(A, s), j = r.int(0, n - 1);
    const shown = s.map((v, i) => (i === j ? 'a' : v));
    const i = A.findIndex(row => row[j] !== 0);
    const rest = A[i].reduce((acc, a, k) => acc + (k === j ? 0 : a * s[k]), 0);
    const aj = A[i][j], aTex = `${aj === 1 ? '' : aj === -1 ? '-' : aj}a`;
    const rt = subsTex(A[i].map((a, k) => (k === j ? 0 : a)), s);
    // Skip steps that would only repeat the line before (no other terms, or coefficient 1).
    const eqs = [`${aTex}${rt ? (rt.startsWith('-') ? ` - ${rt.slice(1)}` : ` + ${rt}`) : ''} = ${b[i]}`];
    if (rt) eqs.push(`${aTex} = ${b[i] - rest}`);
    if (aj !== 1) eqs.push(`a = ${s[j]}`);
    return {
      prompt: T`Let $a \in \mathbb{R}$. You are told that $${sv} = ${col(shown)}$ is a solution to the system $$${sysTex(A, b)}$$ Determine $a$.`,
      answer: { type: 'number', expected: s[j] },
      solution: T`Since $${sv}$ satisfies every equation, substitute it into equation ${i + 1}, which contains $x_${j + 1}$:
        $$${eqs.join(T` \quad\Longrightarrow\quad `)}.$$
        You can check that the other equation${m > 2 ? 's are' : ' is'} satisfied too.`,
    };
  },
});

def({
  id: '2.1-two-lines', section: '2.1', title: 'How many solutions? (two lines)', ref: 'Number of solutions of a system', kind: 'concept',
  generate(r) {
    const kind = r.pick(['one', 'none', 'many']);
    let A, b, ratio;
    if (kind === 'one') {
      do { A = randMatrix(r, 2, 2, -5, 5, 0.15); } while (A[0][0] * A[1][1] - A[0][1] * A[1][0] === 0);
      b = [r.int(-9, 9), r.int(-9, 9)];
    } else {
      let base;
      do { base = [r.int(-3, 3), r.int(-3, 3)]; } while (base[0] === 0 || base[1] === 0);
      const c1 = r.nz(-3, 3), c2 = r.pick([-3, -2, 2, 3].filter(c => c !== c1)), beta = r.int(-3, 3);
      A = [base.map(a => c1 * a), base.map(a => c2 * a)];
      ratio = num(F(c2, c1));
      b = [c1 * beta, c2 * beta + (kind === 'none' ? r.nz(-3, 3) : 0)];
    }
    const opts = ['No solutions', 'Exactly one solution', 'Infinitely many solutions'];
    const correct = { none: 0, one: 1, many: 2 }[kind];
    const why = {
      one: T`Neither left side is a scalar multiple of the other, so the lines are not parallel and they meet in exactly one point.`,
      none: T`The left side of the second equation is $${ratio}$ times the left side of the first, but the right side is not. The lines are parallel and distinct, so they never meet: the system is inconsistent.`,
      many: T`The second equation is $${ratio}$ times the first, so both equations describe the same line. Every point on it is a solution.`,
    }[kind];
    return {
      prompt: T`Each equation describes a line in $${R(2)}$. How many solutions does the system have? $$${sysTex(A, b)}$$`,
      answer: { type: 'mc', options: opts, correct },
      solution: T`<b>${opts[correct]}.</b> ${why}`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`A single linear equation is a system of linear equations.`, true, T`A system is a collection of finitely many linear equations, and one equation counts.`, 'definition'],
  [T`The equation $x_1x_2 = 3$ is linear.`, false, T`It contains the product $x_1x_2$; in a linear equation each variable may only be multiplied by a constant.`, 'definition'],
  [T`The equation $\sqrt{2}\,x_1 - \pi x_2 = e$ is linear.`, true, T`$\sqrt{2}$, $\pi$ and $e$ are just real numbers, so this has the form $a_1x_1 + a_2x_2 = b$.`, 'definition'],
  [T`A vector $${sv}$ is a solution of a system if it satisfies at least one of the equations.`, false, T`A solution must satisfy <i>all</i> of the equations.`, 'definition'],
  [T`A consistent system has at least one solution.`, true, T`That is the definition of consistent.`, 'definition'],
  [T`An inconsistent system has infinitely many solutions.`, false, T`An inconsistent system has no solutions at all.`, 'definition'],
  [T`A system of linear equations can have exactly two solutions.`, false, T`A linear system has no solutions, exactly one, or infinitely many.`, 'theorem'],
  [T`Every system of two linear equations in two variables has exactly one solution.`, false, T`The system $x_1 + 2x_2 = -1$, $x_1 + 2x_2 = 1$ has none: its lines are parallel and distinct.`, 'theorem'],
  [T`If two lines in $${R(2)}$ are parallel and distinct, the system made of their two equations is inconsistent.`, true, T`Parallel distinct lines never meet, so no point satisfies both equations.`, 'theorem'],
  [T`If two lines in $${R(2)}$ are not parallel, the system made of their two equations has exactly one solution.`, true, T`Two lines that are not parallel meet in exactly one point.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'a linear equation in $n$ variables', def: T`an equation of the form $a_1x_1 + \cdots + a_nx_n = b$ with $a_1, \ldots, a_n, b \in \mathbb{R}$`,
    wrong: [T`an equation of the form $a_1x_1^2 + \cdots + a_nx_n^2 = b$ with $a_1, \ldots, a_n, b \in \mathbb{R}$`, T`an equation of the form $a\,x_1x_2\cdots x_n = b$ with $a, b \in \mathbb{R}$`,
      T`an equation of the form $a_1x_1 + \cdots + a_nx_n = b$ with $b \in \mathbb{R}$ and $a_1, \ldots, a_n$ all nonzero`] },
  { term: 'a system of linear equations', def: T`a collection of finitely many linear equations`,
    wrong: [T`a collection of infinitely many linear equations`, T`a collection of at least two linear equations`, T`a collection of finitely many linear equations that has at least one solution`] },
  { term: 'a solution to a system of $m$ linear equations in $n$ variables', def: T`a vector $${sv} \in \mathbb{R}^n$ such that all $m$ equations hold when $x_j = s_j$ for $j = 1, \ldots, n$`,
    wrong: [T`a vector $${sv} \in \mathbb{R}^n$ such that at least one of the equations holds when $x_j = s_j$ for $j = 1, \ldots, n$`, T`a vector $${sv} \in \mathbb{R}^m$ listing the constant terms of the $m$ equations`,
      T`a number $s \in \mathbb{R}$ such that all $m$ equations hold when $x_j = s$ for $j = 1, \ldots, n$`] },
  { term: 'the solution set of a system', def: T`the set of all solutions to the system`,
    wrong: [T`the set of all coefficients of the system`, T`the set of all vectors that satisfy at least one of the equations of the system`, T`a set containing exactly one solution to the system`] },
  { term: 'a consistent system', def: T`a system of linear equations with at least one solution`,
    wrong: [T`a system of linear equations with exactly one solution`, T`a system of linear equations with infinitely many solutions`, T`a system of linear equations with at most one solution`] },
  { term: 'an inconsistent system', def: T`a system of linear equations with no solutions`,
    wrong: [T`a system of linear equations with more equations than variables`, T`a system of linear equations with infinitely many solutions`, T`a system of linear equations with exactly one solution`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the fact about how many solutions a linear system can have', ctx: 'a system of $m$ linear equations in $n$ variables',
    stmt: 'The system has no solutions, exactly one solution, or infinitely many solutions.',
    wrong: ['The system has at most $n$ solutions.', 'The system has either exactly one solution or infinitely many solutions.', 'The system has exactly one solution whenever $m = n$.'] },
];

export default { section: '2.1', questions, trueFalse, definitions, theorems };
