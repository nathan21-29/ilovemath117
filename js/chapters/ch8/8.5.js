// Section 8.5: Powers of Matrices.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '8.5-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: none new in this section,
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 8.5 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T } from '../../util.js';
import { matTex, matMul, flat, withEigs, randEigs, diagTex } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const powD = (eigs, k) => eigs.map((e, i) => eigs.map((_, j) => (i === j ? e ** k : 0)));
const dk = (eigs, k) => eigs.map(e => (e < 0 ? `(${e})^{${k}}` : `${e}^{${k}}`));

def({
  id: '8.5-power', section: '8.5', title: 'Compute a power using diagonalization', ref: 'Powers of diagonalizable matrices',
  generate(r) {
    let eigs, k, P, Pinv, Ak;
    do {
      eigs = randEigs(r, 2, -2, 3); k = r.int(3, 8);
      ({ P, Pinv } = withEigs(r, eigs, { bound: 6 }));
      Ak = matMul(matMul(P, powD(eigs, k)), Pinv);
    } while (eigs[0] === eigs[1] || Ak.flat().some(a => Math.abs(a) > 400));
    // A itself is not shown: given A, multiplying it out k times would bypass the method.
    return {
      prompt: T`Suppose $P^{-1}AP = D$ with $$P = ${matTex(P)}, \quad P^{-1} = ${matTex(Pinv)}, \quad D = ${diagTex(eigs)}.$$ Compute $A^{${k}}$.`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(Ak) },
      solution: T`$A = PDP^{-1}$, so $A^{${k}} = PD^{${k}}P^{-1}$ with $D^{${k}} = ${diagTex(dk(eigs, k))} = ${matTex(powD(eigs, k))}$:
        $$A^{${k}} = ${matTex(P)}${matTex(powD(eigs, k))}${matTex(Pinv)} = ${matTex(matMul(P, powD(eigs, k)))}${matTex(Pinv)} = ${matTex(Ak)}.$$`,
    };
  },
});

def({
  id: '8.5-entry', section: '8.5', title: 'One entry of a high power', ref: 'Powers of diagonalizable matrices',
  generate(r) {
    let eigs, k, P, Pinv, Ak;
    do {
      // Usually one eigenvalue is ±2: with eigenvalues from {-1, 0, 1} alone, A^k is just ±A or I.
      const big = r.chance(0.75);
      eigs = big ? r.shuffle([r.pick([2, -2]), r.pick([-1, 0, 1])]) : r.sample([-1, 0, 1], 2);
      k = big ? r.int(5, 8) : r.int(6, 12);
      ({ P, Pinv } = withEigs(r, eigs, { bound: 6 }));
      Ak = matMul(matMul(P, powD(eigs, k)), Pinv);
    } while (Ak.flat().some(a => Math.abs(a) > 600));
    // Ask for a nonzero entry (with a triangular P, an off-diagonal entry of A^k is often 0 for any k).
    const [i, j] = r.pick([[0, 0], [0, 1], [1, 0], [1, 1]].filter(([a, b]) => Ak[a][b] !== 0));
    return {
      prompt: T`Suppose $A = PDP^{-1}$ with $$P = ${matTex(P)}, \quad P^{-1} = ${matTex(Pinv)}, \quad D = ${diagTex(eigs)}.$$ Find the $(${i + 1}, ${j + 1})$-entry of $A^{${k}}$.`,
      answer: { type: 'number', expected: Ak[i][j] },
      solution: T`$A^{${k}} = PD^{${k}}P^{-1}$ with $D^{${k}} = ${diagTex(dk(eigs, k))} = ${matTex(powD(eigs, k))}$:
        $$A^{${k}} = ${matTex(matMul(P, powD(eigs, k)))}${matTex(Pinv)} = ${matTex(Ak)},$$ so the $(${i + 1}, ${j + 1})$-entry is $${Ak[i][j]}$.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`If $A = PDP^{-1}$, then $A^k = PD^kP^{-1}$ for every positive integer $k$.`, true, T`The inner $P^{-1}P$ factors cancel: $A^2 = PDP^{-1}PDP^{-1} = PD^2P^{-1}$, and so on.`, 'theorem'],
  [T`If $A = PDP^{-1}$, then $A^k = P^kD^kP^{-k}$ for every positive integer $k$.`, false, T`$A^k = PD^kP^{-1}$: only $D$ is raised to the power.`, 'theorem'],
  [T`If $D = \operatorname{diag}(d_{11}, \ldots, d_{nn})$, then $D^k = \operatorname{diag}(d_{11}^k, \ldots, d_{nn}^k)$ for every positive integer $k$.`, true, T`Products of diagonal matrices multiply their diagonal entries.`, 'theorem'],
  [T`For every square matrix $A$ and every integer $k \ge 2$, $A^k$ is the matrix of $k$th powers of the entries of $A$.`, false, T`It holds for diagonal matrices, but not in general: $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}^2 = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$.`, 'theorem'],
];

// ---------- Recall a theorem ----------

const theorems = [
  { name: 'the formula for powers of a diagonalizable matrix', ctx: T`A = PDP^{-1},\ D \text{ diagonal},\ k \ge 1`, group: 'powers of diagonalizable matrices',
    stmt: T`A^k = PD^kP^{-1}`, wrong: [T`A^k = P^kD^kP^{-k}`, T`A^k = PD^kP`, T`A^k = D^k`] },
];

export default { section: '8.5', questions, trueFalse, definitions: [], theorems };
