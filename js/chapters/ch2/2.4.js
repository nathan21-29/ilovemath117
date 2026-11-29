// Section 2.4: Homogeneous Systems of Linear Equations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '2.4-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 2.4 or earlier.
// After editing, run `npm test` from the project root.

import { T, col, add, sub, scale, isZero, mc, lc } from '../../util.js';
import {
  AUG, PARAMS, xv, sysTex, chainTex, niceMatrix, randPivots, generalSolution, solTex, solsetCheck, spanCheck,
  matVec, rankOf, fvecNum, varList, notRef,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const y = T`\vec{y}`, z = T`\vec{z}`, x0 = T`\vec{x}_0`;

/** k random integer vectors in R^n that are independent (no one a combination of the others). */
function independent(r, n, k, lo = -4, hi = 4) {
  let D;
  do { D = Array.from({ length: k }, () => r.vec(n, lo, hi)); } while (rankOf(D) < k);
  return D;
}

def({
  id: '2.4-homog-solve', section: '2.4', title: 'Solve a homogeneous system', ref: 'Homogeneous systems',
  generate(r) {
    const n = r.int(3, 4), m = r.int(2, 3), rank = r.int(1, Math.min(m, n - 1));
    const piv = randPivots(r, n, rank);
    const { A, S } = niceMatrix(r, m, n, piv, { extra: notRef });
    const RA = S.R.map(row => [...row, 0]);
    const { dirs, free } = generalSolution(RA, piv, n), k = dirs.length;
    return {
      prompt: T`Solve the homogeneous system. $$${sysTex(A, Array(m).fill(0))}$$`,
      answer: { type: 'solset', n, homogeneous: true, params: PARAMS[k], A, b: null, check: solsetCheck(A, null, k), example: dirs.flatMap(fvecNum) },
      solution: T`The constants stay $0$ under every row operation, so row reduce the coefficient matrix only:
        ${chainTex(A, S.steps)}
        The free variable${k > 1 ? 's are' : ' is'} ${varList(free)}. Assigning parameters and solving for the leading variables:
        $$${solTex(null, dirs)}.$$`,
      hint: 'A homogeneous system is always consistent. Row reduce the coefficient matrix and assign a parameter to each free variable.',
    };
  },
});

def({
  id: '2.4-assoc', section: '2.4', title: 'Solution of the associated homogeneous system', ref: 'Particular and homogeneous solutions',
  generate(r) {
    const n = r.int(3, 4), k = r.int(1, 2);
    const p = r.vec(n, -5, 5), D = independent(r, n, k);
    return {
      prompt: T`The general solution of a system with augmented matrix $${AUG}$ is $$${solTex(p, D)}.$$ Find the general solution of the associated homogeneous system $[\,A \mid \vec{0}\,]$.`,
      answer: { type: 'solset', n, homogeneous: true, params: PARAMS[k], check: spanCheck(null, D, k), example: D.flat() },
      solution: T`Every solution of $${AUG}$ is a particular solution plus a solution of the associated homogeneous system. Here $${col(p)}$ is a particular solution, so the homogeneous system has general solution
        $$${solTex(null, D)}.$$`,
    };
  },
});

def({
  id: '2.4-particular', section: '2.4', title: 'Particular plus homogeneous solution', ref: 'Particular and homogeneous solutions',
  generate(r) {
    const n = r.int(3, 4), k = r.int(1, 2);
    const p = r.vec(n, -5, 5), D = independent(r, n, k);
    return {
      prompt: T`The vector $${x0} = ${col(p)}$ is a solution of a system with augmented matrix $${AUG}$, and the associated homogeneous system has general solution $$${solTex(null, D)}.$$ Find the general solution of $${AUG}$.`,
      answer: { type: 'solset', n, params: PARAMS[k], check: spanCheck(p, D, k), example: [...p, ...D.flat()] },
      solution: T`Every solution is a particular solution plus a solution of the associated homogeneous system: $${x0} + ${T`\vec{s}`}$ is a solution exactly when $${T`\vec{s}`}$ solves the homogeneous system, so
        $$${solTex(p, D)}.$$`,
    };
  },
});

def({
  id: '2.4-diff', section: '2.4', title: 'A solution of the homogeneous system', ref: 'Particular and homogeneous solutions',
  generate(r) {
    const m = r.int(2, 3), n = 3;
    const { A, S } = niceMatrix(r, m, n, randPivots(r, n, 2));
    const d = fvecNum(generalSolution(S.R.map(row => [...row, 0]), S.pivots, n).dirs[0]);
    // The system itself stays hidden: the point is that y - z solves [A | 0], whatever A is.
    // (Its null space is a line, so checking against A accepts exactly the multiples of y - z.)
    let p;
    do { p = r.vec(n, -4, 4); } while (isZero(matVec(A, p)));
    const t = r.pick([-2, -1, 1, 2]), q = add(p, scale(t, d));
    return {
      prompt: T`Both $${y} = ${col(p)}$ and $${z} = ${col(q)}$ are solutions of a system of linear equations with augmented matrix $${AUG}$, where $\vec{b} \neq \vec{0}$. Find a nonzero solution of the associated homogeneous system $[\,A \mid \vec{0}\,]$.`,
      answer: { type: 'vector', n, example: sub(p, q), check: v => (isZero(v) ? { ok: false, msg: 'The question asks for a nonzero solution.' } : { ok: isZero(matVec(A, v).map(a => (Math.abs(a) < 1e-9 ? 0 : a))) }) },
      solution: T`In each equation, the left side $a_{i1}x_1 + \cdots + a_{in}x_n$ takes the value $b_i$ at both $${y}$ and $${z}$. At $${y} - ${z}$ it takes the value $b_i - b_i = 0$, so the difference solves the associated homogeneous system:
        $$${y} - ${z} = ${col(sub(p, q))}$$
        works (as does any nonzero multiple of it).`,
    };
  },
});

def({
  id: '2.4-combo', section: '2.4', title: 'Combining solutions of a homogeneous system', ref: 'Homogeneous systems', kind: 'concept',
  generate(r) {
    const n = r.int(3, 4), [Y, Z] = independent(r, n, 2, -3, 3);
    const c1 = r.nz(-3, 3), c2 = r.nz(-3, 3), right = add(scale(c1, Y), scale(c2, Z));
    // Distractors: sometimes the entrywise product (a common slip), otherwise a y + b z + w with other
    // coefficients and a small nudge w, so no option is a simple shift of the answer.
    const tries = r.chance() ? [Y.map((a, i) => a * Z[i])] : [];
    for (let t = 0; t < 60; t++) {
      const a = r.nz(-3, 3), b = r.nz(-3, 3);
      if (a !== c1 || b !== c2) tries.push(add(add(scale(a, Y), scale(b, Z)), r.vec(n, -1, 1)));
    }
    const wrongs = [];
    for (const w of tries) if (wrongs.length < 3 && rankOf([Y, Z, w]) === 3 && !wrongs.some(o => o.join() === w.join())) wrongs.push(w);
    return {
      prompt: T`$${y} = ${col(Y)}$ and $${z} = ${col(Z)}$ are solutions of a homogeneous system of linear equations. Which of these vectors <i>must</i> also be a solution of that system?`,
      answer: mc(r, `$${col(right)}$`, wrongs.slice(0, 3).map(w => `$${col(w)}$`)),
      solution: T`Any linear combination of solutions of a homogeneous system is again a solution. The right answer is
        $$${lc([c1, c2], [y, z])} = ${col(right)}.$$
        The other vectors are not linear combinations of $${y}$ and $${z}$, so they need not be solutions.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`A homogeneous linear equation is a linear equation whose constant term is $0$.`, true, T`That is the definition of a homogeneous linear equation.`, 'definition'],
  [T`The trivial solution of a homogeneous system in $n$ variables is the zero vector $\vec{0} \in \mathbb{R}^n$.`, true, T`Setting every variable to $0$ satisfies every homogeneous equation.`, 'definition'],
  [T`The associated homogeneous system of $${AUG}$ has augmented matrix $[\,\vec{0} \mid ${T`\vec{b}`}\,]$.`, false, T`It is $[\,A \mid \vec{0}\,]$: keep the coefficients, replace the constants by $0$.`, 'definition'],
  [T`A homogeneous system is a system of linear equations in which every coefficient is $0$.`, false, T`It is the constant terms that are all $0$; the coefficients can be anything.`, 'definition'],
  [T`Every homogeneous system is consistent.`, true, T`$\vec{0}$ is always a solution (the trivial solution).`, 'theorem'],
  [T`A homogeneous system always has infinitely many solutions.`, false, T`$x_1 = 0$, $x_2 = 0$ is homogeneous and has only the trivial solution.`, 'theorem'],
  [T`A homogeneous system with more variables than equations has infinitely many solutions.`, true, T`It is consistent (homogeneous) and underdetermined, and a consistent underdetermined system has infinitely many solutions.`, 'theorem'],
  [T`If $${y}$ and $${z}$ are solutions of a homogeneous system, then so is $${y} + ${z}$.`, true, T`Linear combinations of solutions of a homogeneous system are solutions.`, 'theorem'],
  [T`If $${y}$ and $${z}$ are solutions of $${AUG}$ with $${T`\vec{b}`} \neq \vec{0}$, then so is $${y} + ${z}$.`, false, T`Each equation's left side at $${y} + ${z}$ equals $b_i + b_i = 2b_i \neq b_i$ when $b_i \neq 0$.`, 'theorem'],
  [T`If $${y}$ and $${z}$ are solutions of $${AUG}$, then $${y} - ${z}$ is a solution of the associated homogeneous system.`, true, T`Each left side gives $b_i - b_i = 0$.`, 'theorem'],
  [T`If a system of linear equations has $\vec{0}$ as a solution, then it is homogeneous.`, true, T`Substituting $\vec{0}$ makes every left side $0$, so every constant term must be $0$.`, 'theorem'],
  [T`If a system of linear equations has a nonzero solution, then it cannot be homogeneous.`, false, T`$x_1 - x_2 = 0$ is homogeneous and has the nonzero solution $x_1 = x_2 = 1$.`, 'theorem'],
  [T`If a homogeneous system has a nonzero solution $${y}$, then $${y}$ is its only nonzero solution.`, false, T`Every multiple $c${y}$ is also a solution, so there are infinitely many nonzero solutions.`, 'theorem'],
];

// ---------- Match the definition ----------

// Every homogeneous system has augmented matrix [A | 0], so these two never appear as each other's distractors.
const definitions = [
  { term: 'a homogeneous system of linear equations', def: T`a system of linear equations in which every constant term is $0$`,
    wrong: [T`a system of linear equations in which every coefficient is $0$`, T`a system of linear equations that has exactly one solution`, T`a system of linear equations in which at least one constant term is $0$`] },
  { term: 'the trivial solution of a homogeneous system', def: T`the solution $${xv} = \vec{0}$`,
    wrong: [T`the solution $${xv}$ whose entries are all equal to $1$`, T`any solution $${xv}$ with at least one entry equal to $0$`, T`the solution $${xv}$ obtained by setting every parameter equal to $1$`] },
  { term: T`the associated homogeneous system of $${AUG}$`, excl: ['a homogeneous system of linear equations'],
    def: T`for a system $${AUG}$ with $${T`\vec{b}`} \neq \vec{0}$, the system with augmented matrix $[\,A \mid \vec{0}\,]$`,
    quote: T`for a system with a nonzero constant vector, the system with the same coefficient matrix and every constant term replaced by $0$`,
    wrong: [T`for a system $${AUG}$ with $${T`\vec{b}`} \neq \vec{0}$, the system with augmented matrix $[\,\vec{0} \mid ${T`\vec{b}`}\,]$`,
      T`for a system $${AUG}$ with $${T`\vec{b}`} \neq \vec{0}$, the system with augmented matrix $[\,A \mid -${T`\vec{b}`}\,]$`,
      // Not [-A | b]: that is [A | -b] with every equation multiplied by -1, the same system.
      T`for a system $${AUG}$ with $${T`\vec{b}`} \neq \vec{0}$, the system with augmented matrix $[\,A^T \mid \vec{0}\,]$`] },
];

// ---------- Recall a theorem ----------

// No `group`s here: the notes leave these results unnamed, and invented names would give the
// "part of which result?" answer away by keyword.
const theorems = [
  { text: true, name: 'the result relating a system to its associated homogeneous system', ctx: T`a particular solution $${x0}$ of a system of linear equations`,
    stmt: T`$${x0} + \vec{s}$ is a solution of the system if and only if $\vec{s}$ is a solution of the associated homogeneous system.`,
    wrong: [T`$${x0} + \vec{s}$ is a solution of the system if and only if $\vec{s}$ is a solution of the system.`, T`$${x0} + \vec{s}$ is a solution of the system for every $\vec{s} \in \mathbb{R}^n$.`, T`$${x0}$ is the only solution of the system.`] },
  { text: true, name: 'a basic property of homogeneous systems', ctx: 'a homogeneous system of linear equations',
    stmt: T`The system is consistent, since $\vec{0}$ is a solution.`,
    wrong: [T`The system has exactly one solution, $\vec{0}$.`, 'The system is consistent only if it has more variables than equations.', 'The system is consistent only if some constant term is nonzero.'] },
  { text: true, name: 'the result on combining solutions of a homogeneous system', ctx: 'a homogeneous system of linear equations',
    stmt: T`If $${y}$ and $${z}$ are solutions, then so is $c_1${y} + c_2${z}$ for all $c_1, c_2 \in \mathbb{R}$.`,
    wrong: [T`If $${y}$ and $${z}$ are solutions, then so is $c_1${y} + c_2${z}$, but only when $c_1 + c_2 = 1$.`, T`If $${y}$ and $${z}$ are solutions, then $${y} = c${z}$ for some $c \in \mathbb{R}$.`, T`If $${y}$ and $${z}$ are solutions, then $${y} - ${z} = \vec{0}$.`] },
];

export default { section: '2.4', questions, trueFalse, definitions, theorems };
