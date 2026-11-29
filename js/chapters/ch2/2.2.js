// Section 2.2: Solving Systems of Linear Equations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '2.2-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 2.2 or earlier.
// After editing, run `npm test` from the project root.

import { T, col, num, yesno, mc } from '../../util.js';
import {
  AUG, PARAMS, sysTex, matTex, chainTex, rowReduce, niceMatrix, randomRref, randomRef, randMatrix, randPivots,
  generalSolution, solTex, solsetCheck, applyOp, opTex, toNum, fvecNum, varList, varsTex, andJoin, notRef,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const flat = M => M.flat().map(a => Number(a.valueOf()));
const augOf = (A, b) => A.map((row, i) => [...row, b[i]]);
const split = M => [M.map(row => row.slice(0, -1)), M.map(row => row[row.length - 1])];

def({
  id: '2.2-augmented', section: '2.2', title: 'Write the augmented matrix', ref: 'Augmented matrix',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 4);
    const A = randMatrix(r, m, n, -7, 7, 0.25), b = Array.from({ length: m }, () => r.int(-9, 9));
    return {
      prompt: T`Write down the augmented matrix $${AUG}$ of the system $$${sysTex(A, b)}$$`,
      answer: { type: 'matrix', rows: m, cols: n + 1, aug: true, expected: flat(augOf(A, b)) },
      solution: T`Row $i$ holds the coefficients of ${varsTex(n)} in equation $i$ (a missing variable has coefficient $0$), followed by its constant term:
        $$${AUG} = ${matTex(augOf(A, b), { aug: true })}.$$`,
    };
  },
});

def({
  id: '2.2-system-from-aug', section: '2.2', title: 'Read a system from its augmented matrix', ref: 'Augmented matrix', kind: 'concept',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3);
    let A, b;
    do { A = randMatrix(r, m, n, -6, 6, 0.2); b = Array.from({ length: m }, () => r.int(-9, 9)); } while (b.every(v => v === 0));
    const M = augOf(A, b);
    const cands = [
      sysTex(A, b.map(v => -v)),                                   // constants moved across without changing sign
      sysTex(M.map(row => row.slice(1)), M.map(row => row[0])),     // constants read from the first column
      m === n ? sysTex(A[0].map((_, j) => A.map(row => row[j])), b) // rows and columns mixed up
        : sysTex(A.map(row => [row[1], row[0], ...row.slice(2)]), b),
      sysTex(A.map(row => [...row.slice(0, -1), row[n - 1] + 1]), b),
    ];
    const right = sysTex(A, b);
    const wrongs = [...new Set(cands)].filter(c => c !== right).slice(0, 3);
    return {
      prompt: T`Which system of linear equations has augmented matrix $$${matTex(M, { aug: true })}$$`,
      answer: mc(r, `$${right}$`, wrongs.map(w => `$${w}$`)),
      solution: T`Each row is one equation: the entries left of the bar are the coefficients of ${varsTex(n)} and the entry right of the bar is the constant term. $$${right}$$`,
    };
  },
});

function randomOp(r, m, { allowSwap = true } = {}) {
  const kind = r.pick(allowSwap ? ['swap', 'scale', 'add', 'add'] : ['scale', 'add', 'add']);
  const [i, j] = r.sample([...Array(m).keys()], 2);
  if (kind === 'swap') return { type: 'swap', i: Math.min(i, j), j: Math.max(i, j) };
  if (kind === 'scale') return { type: 'scale', i, k: r.pick([-1, 2, -2, 3, -3]) };
  return { type: 'add', i, j, k: r.pick([-3, -2, -1, 1, 2, 3]) };
}
const times = k => (Math.abs(k) === 1 ? '' : `$${Math.abs(k)}$ times `);
const opWords = op => (op.type === 'swap' ? `swap rows ${op.i + 1} and ${op.j + 1}`
  : op.type === 'scale' ? T`multiply row ${op.i + 1} by $${op.k}$`
    : op.k > 0 ? `add ${times(op.k)}row ${op.j + 1} to row ${op.i + 1}` : `subtract ${times(op.k)}row ${op.j + 1} from row ${op.i + 1}`);

def({
  id: '2.2-apply-ero', section: '2.2', title: 'Perform an elementary row operation', ref: 'Elementary row operations',
  generate(r) {
    const m = 3, c = r.int(3, 4), aug = c === 4 && r.chance();
    const A = randMatrix(r, m, c, -5, 5, 0.15), op = randomOp(r, m);
    const B = applyOp(A, op);
    let how = '';
    if (op.type === 'add') {
      const rowTex = row => T`\begin{bmatrix} ${row.map(a => num(a)).join(' & ')} \end{bmatrix}`;
      how = T` Only row ${op.i + 1} changes: $$${rowTex(A[op.i])} ${op.k < 0 ? '-' : '+'} ${Math.abs(op.k) === 1 ? '' : Math.abs(op.k)}${rowTex(A[op.j])} = ${rowTex(B[op.i])}.$$`;
    }
    if (op.type === 'scale') how = ` Only row ${op.i + 1} changes: each of its entries is multiplied by $${op.k}$.`;
    return {
      prompt: T`Perform the elementary row operation $${opTex(op)}$ on $$${matTex(A, { aug })}$$ and enter the resulting matrix.`,
      answer: { type: 'matrix', rows: m, cols: c, aug, expected: flat(B) },
      solution: T`$${opTex(op)}$ means: ${opWords(op)}.${how} $$${matTex(A, { aug })} \xrightarrow{${opTex(op)}} ${matTex(B, { aug })}$$`,
    };
  },
});

def({
  id: '2.2-name-ero', section: '2.2', title: 'Which row operation was used?', ref: 'Elementary row operations', kind: 'concept',
  generate(r) {
    const m = 3, c = 3, A = randMatrix(r, m, c, -5, 5, 0.1);
    const same = (X, Y) => X.every((row, i) => row.every((a, j) => Number(a.valueOf()) === Number(Y[i][j].valueOf())));
    const op = randomOp(r, m), B = applyOp(A, op);
    const variants = [];
    if (op.type === 'add') variants.push({ ...op, k: -op.k }, { ...op, i: op.j, j: op.i }, { ...op, k: 2 * op.k });
    // (Negating a scaling by -1 would give the do-nothing "1R_i", so use -2 there.)
    if (op.type === 'scale') variants.push({ ...op, k: op.k === -1 ? -2 : -op.k }, { ...op, i: (op.i + 1) % m }, { type: 'add', i: op.i, j: (op.i + 1) % m, k: op.k });
    if (op.type === 'swap') {
      const o = [0, 1, 2].find(k => k !== op.i && k !== op.j);
      variants.push({ type: 'swap', i: Math.min(op.i, o), j: Math.max(op.i, o) }, { type: 'swap', i: Math.min(op.j, o), j: Math.max(op.j, o) }, { type: 'add', i: op.i, j: op.j, k: -1 });
    }
    for (let t = 0; variants.length < 6 && t < 20; t++) variants.push(randomOp(r, m));
    const wrongs = [];
    for (const v of variants) {
      const tex = `$${opTex(v)}$`;
      if (!same(applyOp(A, v), B) && tex !== `$${opTex(op)}$` && !wrongs.includes(tex)) wrongs.push(tex);
    }
    return {
      prompt: T`Which single elementary row operation carries $$A = ${matTex(A)} \quad\text{to}\quad B = ${matTex(B)}?$$`,
      answer: mc(r, `$${opTex(op)}$`, wrongs.slice(0, 3)),
      solution: T`Compare the rows: $${opTex(op)}$ (${opWords(op)}) turns $A$ into $B$. $$${matTex(A)} \xrightarrow{${opTex(op)}} ${matTex(B)}$$`,
    };
  },
});

const CLASSES = ['In RREF (and so also in REF)', 'In REF but not in RREF', 'Not in REF'];

def({
  id: '2.2-ref-rref', section: '2.2', title: 'REF, RREF or neither?', ref: 'REF and RREF', kind: 'concept',
  generate(r) {
    const m = r.int(2, 4), c = r.int(3, 4), rank = r.int(1, Math.min(m, c));
    const piv = r.sample([...Array(c).keys()], rank).sort((a, b) => a - b);
    const M = randomRref(r, m, c, piv, -4, 4);
    const cls = r.int(0, 2);
    let why;
    if (cls === 0) why = 'Zero rows are at the bottom, each leading entry is to the right of the one above it, each leading entry is $1$, and each leading $1$ is the only nonzero entry in its column.';
    if (cls === 1) {
      const above = piv.map((p, i) => i).filter(i => i > 0);
      if (above.length && r.chance()) {
        const i = r.pick(above), k = r.int(0, i - 1);
        M[k][piv[i]] = r.nz(-4, 4);
        why = T`It is in REF, but the leading $1$ in row ${i + 1} is not the only nonzero entry in its column (row ${k + 1} has a $${M[k][piv[i]]}$ above it).`;
      } else {
        const i = r.int(0, rank - 1), d = r.pick([2, 3, -1, -2, 5]);
        M[i] = M[i].map(a => d * a);
        why = T`It is in REF, but the leading entry of row ${i + 1} is $${d}$, not $1$.`;
      }
    }
    if (cls === 2) {
      const ways = ['below'];
      if (rank < m) ways.push('zero');
      if (rank >= 2) ways.push('order');
      const way = r.pick(ways);
      if (way === 'zero') {
        const k = r.int(0, rank - 1);
        const zero = M.splice(m - 1, 1)[0];
        M.splice(k, 0, zero);
        why = T`Row ${k + 1} is a zero row, but it sits above a nonzero row. Zero rows must be at the bottom.`;
      } else if (way === 'order') {
        const i = r.int(0, rank - 2);
        [M[i], M[i + 1]] = [M[i + 1], M[i]];
        why = T`The leading entry of row ${i + 2} is to the left of the leading entry of row ${i + 1}, above it.`;
      } else {
        const i = r.int(0, Math.min(rank, m - 1) - 1);
        M[i + 1][piv[i]] = r.nz(-4, 4);
        why = T`The leading entries of rows ${i + 1} and ${i + 2} are both in column ${piv[i] + 1}; each leading entry must be strictly to the right of the ones above it.`;
      }
    }
    return {
      prompt: T`Is the matrix $$${matTex(M)}$$ in reduced row echelon form, in row echelon form only, or neither?`,
      answer: { type: 'mc', options: CLASSES, correct: cls },
      solution: T`<b>${CLASSES[cls]}.</b> ${why}`,
    };
  },
});

def({
  id: '2.2-free-vars', section: '2.2', title: 'Identify the free variables', ref: 'Leading and free variables', kind: 'concept',
  generate(r) {
    const n = r.int(3, 5), m = r.int(2, 3), rank = r.int(1, Math.min(m, n - 1));
    const piv = randPivots(r, n, rank, { anyFirst: true }), M = randomRref(r, m, n + 1, piv, -5, 5);
    const free = [...Array(n).keys()].filter(j => !piv.includes(j));
    const subsets = [];
    for (let t = 0; t < 30 && subsets.length < 6; t++) {
      const s = r.sample([...Array(n).keys()], r.chance(0.6) ? free.length : r.int(1, n - 1)).sort((a, b) => a - b);
      if (s.join() !== free.join() && !subsets.some(x => x.join() === s.join())) subsets.push(s);
    }
    const wrongs = [varList(piv), ...subsets.filter(s => s.join() !== piv.join()).map(varList)];
    return {
      prompt: T`The augmented matrix of a consistent system is in RREF: $$${matTex(M, { aug: true })}$$ Which option lists exactly the free variables?`,
      answer: mc(r, varList(free), [...new Set(wrongs)].slice(0, 3)),
      solution: T`The leading ${piv.length > 1 ? 'entries are in columns' : 'entry is in column'} ${andJoin(piv.map(p => p + 1))}, so ${varList(piv)} ${piv.length > 1 ? 'are leading variables' : 'is the leading variable'}.
        The columns without a leading entry give the free variable${free.length > 1 ? 's' : ''}: <b>${varList(free)}</b>.`,
    };
  },
});

/** The general solution read from an RREF: free variables become parameters. */
function readOffTex(Rm, piv, n) {
  const { p, dirs, free } = generalSolution(Rm, piv, n);
  const names = PARAMS[dirs.length];
  const eqs = [...Array(n).keys()].map(j => {
    const fi = free.indexOf(j);
    if (fi >= 0) return `x_${j + 1} &= ${names[fi]}`;
    const terms = [num(p[j])];
    dirs.forEach((d, k) => { const c = Number(d[j].valueOf()); if (c) terms.push(`${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : num(d[j].abs())}${names[k]}`); });
    let t = terms.join(' ');
    if (t.startsWith('0 ') && terms.length > 1) t = t.slice(2).replace(/^\+ /, '').replace(/^- /, '-');
    return `x_${j + 1} &= ${t}`;
  });
  return { p, dirs, free, tex: T`$$\begin{aligned} ${eqs.join(' \\\\ ')} \end{aligned}$$ so $$${solTex(p, dirs)}.$$` };
}

def({
  id: '2.2-read-solution', section: '2.2', title: 'Read the solution from an RREF', ref: 'Solving systems by row reduction',
  generate(r) {
    const n = r.int(3, 4), m = r.int(2, 3), rank = r.int(1, Math.min(m, n - 1));
    const piv = randPivots(r, n, rank, { anyFirst: true });
    let M;
    do { M = randomRref(r, m, n + 1, piv, -5, 5); } while (M.every(row => row[n] === 0));
    const [A, b] = split(M), sol = readOffTex(M, piv, n), k = sol.dirs.length;
    return {
      prompt: T`The augmented matrix of a system is in RREF: $$${matTex(M, { aug: true })}$$ Find the general solution.`,
      answer: { type: 'solset', n, params: PARAMS[k], A, b, check: solsetCheck(A, b, k), example: [...fvecNum(sol.p), ...sol.dirs.flatMap(fvecNum)] },
      solution: T`The free variable${k > 1 ? 's are' : ' is'} ${varList(sol.free)}; give ${k > 1 ? 'each its own parameter' : 'it a parameter'} and solve each equation for its leading variable:
        ${sol.tex}`,
    };
  },
});

def({
  id: '2.2-solve-unique', section: '2.2', title: 'Solve a system (unique solution)', ref: 'Solving systems by row reduction',
  generate(r) {
    const n = r.int(2, 3);
    const { A: M, S } = niceMatrix(r, n, n + 1, [...Array(n).keys()], { nonzeroCols: n, bound: 9, extra: notRef });
    const [A, b] = split(M), x = S.R.map(row => row[n]);
    return {
      prompt: T`Solve the system by row reducing its augmented matrix. $$${sysTex(A, b)}$$`,
      answer: { type: 'numbers', labels: [...Array(n).keys()].map(j => `x_${j + 1}`), expected: x.map(a => Number(a.valueOf())) },
      solution: T`Carry the augmented matrix to RREF:
        ${chainTex(M, S.steps, { aug: true })}
        Every variable is a leading variable, so the solution is unique: $$${col(x)}.$$`,
      hint: 'Get a leading 1 in the top-left corner, then use it to clear the rest of its column. Repeat in the next row and column.',
    };
  },
});

def({
  id: '2.2-solve-general', section: '2.2', title: 'Solve a system (infinitely many solutions)', ref: 'Solving systems by row reduction',
  generate(r) {
    const n = r.int(3, 4), m = r.int(2, 3), rank = r.int(Math.min(2, m), Math.min(m, n - 1));
    const piv = randPivots(r, n, rank);
    const { A: M, S } = niceMatrix(r, m, n + 1, piv, { nonzeroCols: n, extra: X => X.some(row => row[n] !== 0) && notRef(X) });
    const [A, b] = split(M), sol = readOffTex(S.R, piv, n), k = sol.dirs.length;
    return {
      prompt: T`Solve the system by row reducing its augmented matrix. Give the general solution in vector form. $$${sysTex(A, b)}$$`,
      answer: { type: 'solset', n, params: PARAMS[k], A, b, check: solsetCheck(A, b, k), example: [...fvecNum(sol.p), ...sol.dirs.flatMap(fvecNum)] },
      solution: T`Carry the augmented matrix to RREF:
        ${chainTex(M, S.steps, { aug: true })}
        The free variable${k > 1 ? 's are' : ' is'} ${varList(sol.free)}. Solving for the leading variables:
        ${sol.tex}`,
      hint: 'Row reduce to RREF, give each free variable its own parameter, then solve for the leading variables.',
    };
  },
});

def({
  id: '2.2-how-many', section: '2.2', title: 'How many solutions?', ref: 'Consistent and inconsistent systems', kind: 'concept',
  generate(r) {
    const kind = r.pick(['none', 'one', 'many']);
    // A unique solution also comes with 3 equations in 2 variables, so "more equations than variables" is no shortcut.
    const n = r.int(2, 3), m = kind === 'one' ? (n === 2 && r.chance(0.4) ? 3 : n) : r.int(2, 3);
    let piv;
    if (kind === 'one') piv = [...Array(n).keys()];
    if (kind === 'many') piv = randPivots(r, n, r.int(1, Math.min(m, n - 1)));
    if (kind === 'none') piv = [...randPivots(r, n, r.int(1, Math.min(m - 1, n))), n];
    const { A: M, S } = niceMatrix(r, m, n + 1, piv, { nonzeroCols: n, extra: notRef });
    const [A, b] = split(M);
    const opts = ['No solutions', 'Exactly one solution', 'Infinitely many solutions'];
    const correct = { none: 0, one: 1, many: 2 }[kind];
    // An inconsistent system: stop at the first row [0 ... 0 | c] with c nonzero, as the notes do.
    let steps = S.steps, bad = '';
    if (kind === 'none') {
      const badRow = X => X.findIndex(row => row.slice(0, n).every(a => Number(a.valueOf()) === 0) && Number(row[n].valueOf()) !== 0);
      const k = steps.findIndex(s => badRow(s.M) >= 0);
      steps = steps.slice(0, k + 1);
      const X = steps[k].M, i = badRow(X);
      bad = T`Row ${i + 1} is $[\,0 \ \cdots\ 0 \mid ${num(X[i][n])}\,]$, which says $0 = ${num(X[i][n])}$: the system is inconsistent, and there is no need to row reduce any further.`;
    }
    const why = {
      none: bad,
      one: 'The system is consistent and every variable is a leading variable, so there is exactly one solution.',
      many: T`The system is consistent (no row $[\,0\ \cdots\ 0 \mid c\,]$ with $c \neq 0$) and ${varList([...Array(n).keys()].filter(j => !piv.includes(j)))} ${n - piv.length > 1 ? 'are free variables' : 'is a free variable'}, so there are infinitely many solutions.`,
    }[kind];
    return {
      prompt: T`How many solutions does this system have? $$${sysTex(A, b)}$$`,
      answer: { type: 'mc', options: opts, correct },
      solution: T`Row reduce the augmented matrix:
        ${chainTex(M, steps, { aug: true })}
        <b>${opts[correct]}.</b> ${why}`,
    };
  },
});

def({
  id: '2.2-consistent', section: '2.2', title: 'Consistent or not? (from an REF)', ref: 'Consistent and inconsistent systems', kind: 'concept',
  generate(r) {
    const n = r.int(2, 4), m = 3, yes = r.chance();
    const rank = r.int(1, Math.min(yes ? m : m - 1, n));
    const piv = yes ? randPivots(r, n, rank) : [...randPivots(r, n, rank), n];
    let M;
    do { M = randomRef(r, randomRref(r, m, n + 1, piv, -4, 4)); } while (M.some(row => row.some(a => Math.abs(a) > 12)));
    const last = M.findIndex(row => row.slice(0, n).every(a => a === 0) && row[n] !== 0);
    return {
      prompt: T`An REF of the augmented matrix of a system is $$${matTex(M, { aug: true })}$$ Is the system consistent?`,
      answer: yesno(yes),
      solution: yes
        ? T`<b>Yes.</b> No row has the form $[\,0\ \cdots\ 0 \mid c\,]$ with $c \neq 0$ (no leading entry is in the last column), so the system is consistent.`
        : T`<b>No.</b> Row ${last + 1} is $[\,0\ \cdots\ 0 \mid ${M[last][n]}\,]$, i.e. $0 = ${M[last][n]}$. A leading entry in the last column means the system is inconsistent.`,
    };
  },
});

def({
  id: '2.2-rref', section: '2.2', title: 'Carry a matrix to RREF', ref: 'REF and RREF',
  generate(r) {
    const m = r.int(2, 3), c = r.int(3, 4), rank = r.int(1, Math.min(m, c));
    const piv = randPivots(r, c, rank);
    const { A, S } = niceMatrix(r, m, c, piv, { extra: X => !X.every((row, i) => row.every((a, j) => a === S0(X)[i][j])) });
    return {
      prompt: T`Carry the matrix to reduced row echelon form. $$${matTex(A)}$$`,
      answer: { type: 'matrix', rows: m, cols: c, aug: false, expected: flat(S.R) },
      solution: T`${chainTex(A, S.steps)} The last matrix is in RREF.`,
      hint: 'Work column by column: create a leading 1, then clear every other entry in its column.',
    };
  },
});
const S0 = X => toNum(rowReduce(X).R);

// ---------- True or false ----------

const trueFalse = [
  [T`Multiplying a row by $0$ is an elementary row operation.`, false, T`Only multiplication by a <i>nonzero</i> scalar is allowed; multiplying by $0$ can destroy information.`, 'definition'],
  [T`Swapping two rows is an elementary row operation.`, true, T`It is one of the three elementary row operations.`, 'definition'],
  [T`Adding $1$ to every entry of a row is an elementary row operation.`, false, T`The EROs are: swap two rows, add a multiple of one row to another, multiply a row by a nonzero scalar.`, 'definition'],
  [T`A matrix in RREF is also in REF.`, true, T`RREF is defined as REF plus two extra conditions.`, 'definition'],
  [T`A matrix in REF is also in RREF.`, false, T`$${matTex([[1, 2], [0, 3]])}$ is in REF but its second leading entry is not $1$.`, 'definition'],
  [T`In a matrix in RREF, every column contains a leading one.`, false, T`$${matTex([[1, 2], [0, 0]])}$ is in RREF, but its second column has no leading one.`, 'definition'],
  [T`The augmented matrix of a system of $m$ linear equations in $n$ variables has $m$ rows and $n + 1$ columns.`, true, T`There is one row per equation, and one column per variable plus a last column of constant terms.`, 'definition'],
  [T`In a matrix in REF, every entry directly below a leading entry is $0$.`, true, T`Zero rows are at the bottom and each leading entry is to the right of the leading entries above it, so a nonzero entry below a leading entry is impossible.`, 'definition'],
  [T`Performing elementary row operations on an augmented matrix does not change the solution set of the system.`, true, T`Each ERO produces an equivalent system.`, 'theorem'],
  [T`A matrix with at least one nonzero entry has exactly one REF.`, false, T`It has infinitely many REFs (e.g. multiply a row by any nonzero scalar), but exactly one RREF.`, 'theorem'],
  [T`Every matrix has exactly one RREF.`, true, T`The RREF of a matrix is unique.`, 'theorem'],
  [T`If row reducing an augmented matrix gives a row $[\,0\ \cdots\ 0 \mid c\,]$ with $c \neq 0$, the system is inconsistent.`, true, T`That row is the equation $0 = c$, which no vector satisfies.`, 'theorem'],
  [T`A consistent system with a free variable has infinitely many solutions.`, true, T`The free variable can be assigned any real number as a parameter.`, 'theorem'],
  [T`If row reducing an augmented matrix produces a zero row $[\,0\ \cdots\ 0 \mid 0\,]$, the system is inconsistent.`, false, T`That row is the equation $0 = 0$, which every vector satisfies, so it says nothing against consistency.`, 'theorem'],
  [T`Multiplying a row of an augmented matrix by $-1$ can change the solution set of the system.`, false, T`Multiplying a row by a nonzero scalar is an elementary row operation, so the solution set does not change.`, 'theorem'],
  [T`If every variable of a consistent system is a leading variable, the system has infinitely many solutions.`, false, T`With no free variables there are no parameters: the system has exactly one solution.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'the coefficient matrix of a system', def: T`the matrix $A$ whose entry in row $i$, column $j$ is the coefficient $a_{ij}$ of $x_j$ in equation $i$`,
    quote: T`the matrix $A$ whose entry in row $i$, column $j$ is the number $a_{ij}$ multiplying $x_j$ in equation $i$`,
    wrong: [T`the matrix $A$ whose entry in row $i$, column $j$ is the constant term of equation $i$`, T`the matrix $A$ whose entry in row $i$, column $j$ is the coefficient $a_{ji}$ of $x_i$ in equation $j$`,
      T`the matrix $A$ whose entry in row $i$, column $j$ is the coefficient $a_{ij}$ of $x_j$ in equation $i$, with the constant terms added as a last column`] },
  { term: 'the augmented matrix of a system', def: T`the coefficient matrix with the constant vector added as a last column`,
    wrong: [T`the coefficient matrix with a zero row added at the bottom`, T`the coefficient matrix with the constant vector added as a first column`, T`the coefficient matrix with the constant vector added as a last row`] },
  { term: 'the elementary row operations', def: T`swapping two rows, adding a scalar multiple of one row to another, and multiplying a row by a nonzero scalar`,
    wrong: [T`swapping two rows, adding a scalar multiple of one row to another, and multiplying a row by any scalar`, T`swapping two columns, adding a scalar multiple of one column to another, and multiplying a column by a nonzero scalar`,
      T`swapping two rows, adding a scalar to every entry of a row, and multiplying a row by a nonzero scalar`] },
  { term: 'equivalent systems', def: T`systems of linear equations that have the same solution set`,
    wrong: [T`systems of linear equations that have the same coefficient matrix`, T`systems of linear equations that have the same number of equations and the same number of variables`, T`systems of linear equations that both have at least one solution`] },
  { term: 'a leading entry (pivot) of a matrix', def: T`the first nonzero entry in a row`,
    wrong: [T`the largest entry in a row`, T`the first entry in a row, whether or not it is zero`, T`the last nonzero entry in a row`] },
  { term: 'row echelon form (REF)', def: T`all zero rows are below the nonzero rows, and each leading entry is to the right of the leading entries above it`,
    wrong: [T`each leading entry is a $1$ and is the only nonzero entry in its column`, T`all zero rows are above the nonzero rows, and each leading entry is to the left of the leading entries above it`,
      T`all zero rows are below the nonzero rows, and each leading entry is a $1$`] },
  { term: 'reduced row echelon form (RREF)', def: T`row echelon form in which each leading entry is a $1$ that is the only nonzero entry in its column`,
    wrong: [T`row echelon form in which each leading entry is a $1$`, T`row echelon form in which every entry is $0$ or $1$`, T`row echelon form in which each leading entry is the only nonzero entry in its column`] },
  { term: 'a leading variable', def: T`for a consistent system, a variable $x_j$ such that column $j$ of an REF of the augmented matrix contains a leading entry`,
    wrong: [T`for a consistent system, the first variable that appears with a nonzero coefficient in the first equation`, T`for a consistent system, a variable that is assigned a parameter in the general solution`,
      T`for a consistent system, a variable $x_j$ whose coefficient is nonzero in at least one equation`] },
  { term: 'a free variable', def: T`for a consistent system, a variable $x_j$ such that column $j$ of an REF of the augmented matrix contains no leading entry`,
    wrong: [T`for a consistent system, a variable whose coefficient is $0$ in every equation`, T`for a consistent system, a variable $x_j$ such that column $j$ of an REF of the augmented matrix contains a leading entry`,
      T`for a consistent system, a variable $x_j$ such that column $j$ of an REF of the augmented matrix contains a zero`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the key property of elementary row operations', ctx: T`a system with augmented matrix $${AUG}$`,
    stmt: T`Performing elementary row operations on $${AUG}$ gives the augmented matrix of an equivalent system: the solution set does not change.`,
    wrong: [T`Performing elementary row operations on $${AUG}$ never changes its coefficient matrix.`, T`Performing elementary row operations on $${AUG}$ may change the solution set, so solutions must be checked in the original system.`, T`Performing elementary row operations on $${AUG}$ gives an equivalent system only if no rows are swapped.`] },
  { text: true, name: 'the fact about how many REFs and RREFs a matrix has', ctx: 'a matrix with at least one nonzero entry',
    stmt: 'It has infinitely many REFs, but exactly one RREF.',
    wrong: ['It has exactly one REF and exactly one RREF.', 'It has exactly one REF, but infinitely many RREFs.', 'It has infinitely many REFs and infinitely many RREFs.'] },
  { text: true, name: 'the test for an inconsistent system', ctx: T`a system with augmented matrix $${AUG}$`,
    stmt: T`If row reducing $${AUG}$ produces a row $[\,0\ \cdots\ 0 \mid c\,]$ with $c \neq 0$, the system is inconsistent.`,
    wrong: [T`If row reducing $${AUG}$ produces a row of zeros $[\,0\ \cdots\ 0 \mid 0\,]$, the system is inconsistent.`, T`If row reducing $${AUG}$ reveals a free variable, the system is inconsistent.`, T`If row reducing $${AUG}$ produces a leading entry that is not $1$, the system is inconsistent.`] },
  { text: true, name: 'the consequence of having a free variable', ctx: 'a consistent system of linear equations',
    stmt: 'If the system has a free variable, then it has infinitely many solutions.',
    wrong: ['If the system has a free variable, then it has exactly one solution.', 'If every variable is a leading variable, then it has infinitely many solutions.', 'If the system has infinitely many solutions, then it has exactly one free variable.'] },
];

export default { section: '2.2', questions, trueFalse, definitions, theorems };
