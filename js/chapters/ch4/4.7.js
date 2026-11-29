// Section 4.7: Summary (the Matrix Invertibility Criteria Revisited).
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '4.7-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: none new in this section,
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may use all of Chapter 4.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, mc } from '../../util.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, bv = T`\vec{b}`;
const Null = T`\operatorname{Null}(A)`, Col = T`\operatorname{Col}(A)`;

// Equivalent conditions for A ∈ M_{n×n}(ℝ) to be invertible, and look-alikes that are not.
const CRITERIA = [
  T`$A$ is invertible`,
  T`$\operatorname{rank}(A) = n$`,
  T`the reduced row echelon form of $A$ is $I$`,
  T`$A${xv} = ${bv}$ has a unique solution for every $${bv} \in \mathbb{R}^n$`,
  T`$A^T$ is invertible`,
  T`$${Null} = \{\vec{0}\}$`,
  T`the columns of $A$ are linearly independent`,
  T`the columns of $A$ span $\mathbb{R}^n$`,
  T`the columns of $A$ form a basis for $\mathbb{R}^n$`,
  T`$${Col} = \mathbb{R}^n$`,
];
// Negations of the criteria: each holds exactly when A is not invertible.
const SINGULAR = [
  T`$A$ is not invertible`,
  T`$\operatorname{rank}(A) < n$`,
  T`the reduced row echelon form of $A$ is not $I$`,
  T`$A${xv} = \vec{0}$ has infinitely many solutions`,
  T`$A^T$ is not invertible`,
  T`$${Null} \neq \{\vec{0}\}$`,
  T`the columns of $A$ are linearly dependent`,
  T`the columns of $A$ do not span $\mathbb{R}^n$`,
  T`$\dim(${Col}) < n$`,
  T`some column of $A$ is a linear combination of the others`,
];
// Distractors as [statement, true for no matrix of the hypothesis's kind]; the others hold for some but not all.
const NOT_INV = [
  [T`$A$ has no zero entries`, false], [T`$A = I$`, false], [T`$A$ is symmetric`, false],
  [T`$${Null} = \mathbb{R}^n$`, true], [T`$\operatorname{nullity}(A) = n$`, true], [SINGULAR[3], true], [SINGULAR[8], true], [SINGULAR[9], true],
];
const NOT_SING = [
  [T`$A$ has a zero column`, false], [T`$A$ is the zero matrix`, false], [T`$A$ is symmetric`, false],
  ...CRITERIA.filter((_, i) => i !== 0).map(c => [c, true]),
];
const cap = s => (s[0] === '$' ? s : s[0].toUpperCase() + s.slice(1));

def({
  id: '4.7-criteria', section: '4.7', title: 'Use the Matrix Invertibility Criteria', ref: 'Matrix Invertibility Criteria', kind: 'concept',
  generate(r) {
    // Half the time the hypothesis says A is not invertible, so the answer depends on reading it.
    const inv = r.chance(), EQ = inv ? CRITERIA : SINGULAR, kind = inv ? 'invertible' : 'non-invertible';
    const [g, w] = r.sample([...EQ.keys()], 2);
    // Never offer the hypothesis's own negation, which is ruled out on sight.
    const opposite = (inv ? SINGULAR : CRITERIA)[g];
    const wrongs = r.sample((inv ? NOT_INV : NOT_SING).filter(([s]) => s !== opposite), 3);
    const why = never => (never ? `is false for every ${kind} matrix` : `holds for some ${kind} matrices but not all`);
    return {
      prompt: T`Let $A \in M_{n \times n}(\mathbb{R})$, and suppose ${EQ[g]}. Which of the following must also be true?`,
      answer: mc(r, cap(EQ[w]), wrongs.map(([s]) => cap(s))),
      solution: T`By the Matrix Invertibility Criteria, "${EQ[g]}" and "${EQ[w]}" are equivalent: each holds exactly when $A$ is ${inv ? '' : '<i>not</i> '}invertible.
        <ul>${wrongs.map(([s, never]) => `<li>"${s}" ${why(never)}.</li>`).join('')}</ul>`,
    };
  },
});

// ---------- True or false ----------

const A = T`A \in M_{n\times n}(\mathbb{R})`;
const trueFalse = [
  [T`If $${A}$ and $${Null} = \{\vec{0}\}$, then $A$ is invertible.`, true, T`This is one of the Matrix Invertibility Criteria.`, 'theorem'],
  [T`If $${A}$ and the columns of $A$ span $\mathbb{R}^n$, then the columns of $A$ are linearly independent.`, true, T`Both are equivalent to $A$ being invertible.`, 'theorem'],
  [T`If $${A}$ is invertible, then $${Col} = \mathbb{R}^n$.`, true, T`This is one of the Matrix Invertibility Criteria.`, 'theorem'],
  [T`If $${A}$ and $A${xv} = \vec{0}$ has a nontrivial solution, then $A$ is invertible.`, false, T`A nontrivial solution means $${Null} \neq \{\vec{0}\}$, so $A$ is <i>not</i> invertible.`, 'theorem'],
  [T`If $${A}$ is invertible, then $\operatorname{nullity}(A) = 0$.`, true, T`$\operatorname{rank}(A) = n$, so $\operatorname{nullity}(A) = n - n = 0$.`, 'theorem'],
  [T`If $${A}$ has linearly dependent columns, then $\dim(${Col}) = n$.`, false, T`Dependent columns mean $\operatorname{rank}(A) < n$, so $\dim(${Col}) = \operatorname{rank}(A) < n$.`, 'theorem'],
  [T`If $${A}$ and $A^T$ is invertible, then the columns of $A$ form a basis for $\mathbb{R}^n$.`, true, T`Both are equivalent to $A$ being invertible.`, 'theorem'],
  [T`If $${A}$ and $A${xv} = ${bv}$ is consistent for some $${bv} \in \mathbb{R}^n$, then $A$ is invertible.`, false, T`$A${xv} = \vec{0}$ is consistent for every $A$. The criterion needs a unique solution for <i>every</i> $${bv}$.`, 'theorem'],
  [T`If $${A}$ has no zero column, then $A$ is invertible.`, false, T`$\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$ has no zero column, but its columns are linearly dependent.`, 'theorem'],
  [T`If $${A}$ and $\operatorname{rank}(A) = n - 1$, then $${Null} = \{\vec{0}\}$.`, false, T`$\operatorname{nullity}(A) = n - (n - 1) = 1$, so $${Null}$ is a line through the origin and $A$ is not invertible.`, 'theorem'],
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'part of the Matrix Invertibility Criteria', ctx: T`$${A}$`, group: 'the Matrix Invertibility Criteria',
    stmt: T`$A$ is invertible if and only if $${Null} = \{\vec{0}\}$, if and only if the columns of $A$ form a basis for $\mathbb{R}^n$.`,
    wrong: [T`$A$ is invertible if and only if $${Null} = \mathbb{R}^n$, if and only if the columns of $A$ form a basis for $\mathbb{R}^n$.`,
      T`$A$ is invertible if and only if $${Col} = \{\vec{0}\}$.`, T`$A$ is invertible if and only if the rows of $A$ have no zero entries.`] },
];

export default { section: '4.7', questions, trueFalse, definitions: [], theorems };
