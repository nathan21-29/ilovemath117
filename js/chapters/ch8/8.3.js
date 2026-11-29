// Section 8.3: Eigenspaces.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '8.3-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 8.3 or earlier.
// "Find a basis" questions accept any basis of the eigenspace.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, mc } from '../../util.js';
import { named, chainTex, nullBasis, varList, setTex, basisAnswer, withEigs, block3, factoredTex, linTex, shiftTex } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`;
const shift = (A, l) => A.map((row, i) => row.map((a, j) => (i === j ? a - l : a)));

/** A 3×3 matrix with a repeated eigenvalue l (algebraic multiplicity 2), sometimes deficient. */
function repeated(r) {
  const l = r.int(-3, 3);
  let m; do m = r.int(-3, 4); while (m === l);
  if (r.chance()) { const { A } = withEigs(r, [l, l, m], { bound: 8 }); return { A, eigs: [l, l, m], l }; }
  const { A } = block3(r, { g: l, pair: [l, m] });
  return { A, eigs: [l, l, m], l };
}

def({
  id: '8.3-basis', section: '8.3', title: 'Basis for an eigenspace', ref: 'Eigenspace',
  generate(r) {
    const { A, eigs, l: rep } = repeated(r), l = r.chance(0.7) ? rep : eigs[2];
    const M = shift(A, l), { dirs, free, S } = nullBasis(M);
    return {
      prompt: T`$\lambda = ${l}$ is an eigenvalue of $${named('A', A)}$. Find a basis for the eigenspace $E_{${l}}(A)$.`,
      answer: basisAnswer({ n: 3, span: dirs, example: dirs }),
      solution: T`$E_{${l}}(A) = \operatorname{Null}(${shiftTex(l)})$. Row reduce:
        ${chainTex(M, S.steps)}
        The free variable${free.length > 1 ? 's are' : ' is'} ${varList(free)}, so $$${setTex(dirs)}$$ is a basis for $E_{${l}}(A)$, which has dimension $${dirs.length}$. (Any other basis is also correct.)`,
    };
  },
});

def({
  id: '8.3-mult', section: '8.3', title: 'Algebraic and geometric multiplicity', ref: 'Algebraic and geometric multiplicity',
  generate(r) {
    // Usually the repeated eigenvalue, sometimes the simple one (a = g = 1).
    const { A, eigs, l: rep } = repeated(r), l = r.chance(0.7) ? rep : eigs[2], a = l === rep ? 2 : 1;
    const M = shift(A, l), { dirs, S } = nullBasis(M);
    return {
      prompt: T`The matrix $${named('A', A)}$ has characteristic polynomial $C_A(\lambda) = ${factoredTex(eigs)}$. For $\lambda = ${l}$, find the algebraic multiplicity $a_{${l}}$ and the geometric multiplicity $g_{${l}}$.`,
      answer: { type: 'numbers', labels: [T`a_{${l}}`, T`g_{${l}}`], expected: [a, dirs.length] },
      solution: T`The factor $${l === 0 ? '\\lambda' : `(${linTex(l)})`}$ appears in $C_A(\lambda)$ with exponent $${a}$, so $a_{${l}} = ${a}$. For $g_{${l}} = \dim(E_{${l}}(A))$, row reduce $${shiftTex(l)}$:
        ${chainTex(M, S.steps)}
        Its rank is $${S.rank}$, so $\dim\operatorname{Null}(${shiftTex(l)}) = 3 - ${S.rank} = ${dirs.length}$, and $g_{${l}} = ${dirs.length}$.`,
    };
  },
});

def({
  id: '8.3-possible-g', section: '8.3', title: 'Possible geometric multiplicities', ref: 'Algebraic and geometric multiplicity', kind: 'concept',
  generate(r) {
    const a = r.int(1, 4), g = r.int(1, a);
    const wrongs = [0, a + 1, a + 2, a + 3].map(String);
    return {
      prompt: T`An eigenvalue $\lambda$ of $A \in M_{5\times 5}(\mathbb{R})$ has algebraic multiplicity $a_\lambda = ${a}$. Which of the following could be its geometric multiplicity $g_\lambda$?`,
      answer: mc(r, `$${g}$`, r.sample(wrongs, 3).map(w => `$${w}$`)),
      solution: a === 1
        ? T`For every eigenvalue, $1 \le g_\lambda \le a_\lambda$, so here $g_\lambda = 1$.`
        : T`For every eigenvalue, $1 \le g_\lambda \le a_\lambda$, so $g_\lambda$ is one of $${Array.from({ length: a }, (_, i) => i + 1).join(', ')}$. Of the options, only $${g}$ is possible.`,
    };
  },
});

// ---------- True or false ----------

const AN = T`A \in M_{n\times n}(\mathbb{R})`;
const LR = T`$\lambda \in \mathbb{R}$`;
const trueFalse = [
  [T`For an eigenvalue ${LR} of $${AN}$, $E_\lambda(A) = \operatorname{Null}(A - \lambda I)$.`, true, T`That is the definition of the eigenspace.`, 'definition'],
  [T`For an eigenvalue ${LR} of $${AN}$, $E_\lambda(A) = \operatorname{Col}(A - \lambda I)$.`, false, T`$E_\lambda(A)$ is the nullspace $\operatorname{Null}(A - \lambda I)$: the solutions of $(A - \lambda I)\vec{x} = \vec{0}$.`, 'definition'],
  [T`For an eigenvalue ${LR} of $${AN}$, $E_\lambda(A)$ consists of the eigenvectors of $A$ for $\lambda$ together with $\vec{0}$.`, true, T`$\operatorname{Null}(A - \lambda I)$ is exactly those vectors.`, 'definition'],
  [T`For an eigenvalue ${LR} of $${AN}$, $E_\lambda(A)$ is the set of eigenvectors of $A$ for $\lambda$.`, false, T`$E_\lambda(A)$ also contains $\vec{0}$, which is never an eigenvector.`, 'definition'],
  [T`For an eigenvalue ${LR} of $${AN}$, the geometric multiplicity of $\lambda$ is $\dim(E_\lambda(A))$.`, true, T`That is the definition.`, 'definition'],
  [T`For an eigenvalue ${LR} of $${AN}$, the geometric multiplicity of $\lambda$ is the rank of $A - \lambda I$.`, false, T`It is $\dim(E_\lambda(A)) = \dim\operatorname{Null}(A - \lambda I)$, which is $n$ minus the rank of $A - \lambda I$.`, 'definition'],
  [T`For an eigenvalue ${LR} of $${AN}$, the algebraic multiplicity of $\lambda$ is the number of times $\lambda$ appears as a root of $C_A(\lambda)$.`, true, T`That is the definition.`, 'definition'],
  [T`For an eigenvalue ${LR} of $${AN}$, the algebraic multiplicity of $\lambda$ is $\dim(E_\lambda(A))$.`, false, T`That is the geometric multiplicity $g_\lambda$. The algebraic multiplicity $a_\lambda$ is the number of times $\lambda$ appears as a root of $C_A(\lambda)$.`, 'definition'],
  [T`For an eigenvalue ${LR} of $${AN}$, $E_\lambda(A)$ is a subspace of $\mathbb{R}^n$.`, true, T`It is the nullspace of $A - \lambda I$.`, 'theorem'],
  [T`For every eigenvalue ${LR} of $${AN}$, $1 \le g_\lambda \le a_\lambda \le n$.`, true, T`The geometric multiplicity is at least $1$ and never exceeds the algebraic multiplicity.`, 'theorem'],
  [T`For every eigenvalue ${LR} of $${AN}$, $g_\lambda = a_\lambda$.`, false, T`$\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ has $a_1 = 2$ but $g_1 = 1$.`, 'theorem'],
  [T`An eigenvalue ${LR} of $${AN}$ can have geometric multiplicity $0$.`, false, T`An eigenvalue has at least one eigenvector, so $g_\lambda \ge 1$.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`the eigenspace of $A$ for the eigenvalue $\lambda$`, def: T`$E_\lambda(A) = \operatorname{Null}(A - \lambda I)$`,
    quote: T`$\operatorname{Null}(A - \lambda I)$, for an eigenvalue $\lambda \in \mathbb{R}$ of $A$`,
    wrong: [T`$E_\lambda(A) = \operatorname{Col}(A - \lambda I)$`, T`the set of all eigenvectors of $A$`, T`$E_\lambda(A) = \operatorname{Null}(A)$`] },
  { term: T`the algebraic multiplicity of an eigenvalue $\lambda$`, def: T`the number of times $\lambda$ appears as a root of $C_A(\lambda)$`,
    wrong: [T`the dimension of $E_\lambda(A)$`, T`the number of entries of $A$ equal to $\lambda$`, T`the number of distinct eigenvalues of $A$`] },
  { term: T`the geometric multiplicity of an eigenvalue $\lambda$`, def: T`the dimension of the eigenspace $E_\lambda(A)$`,
    wrong: [T`the number of times $\lambda$ appears as a root of $C_A(\lambda)$`, T`the rank of $A - \lambda I$`, T`the number of eigenvectors for $\lambda$`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the inequality between the multiplicities', ctx: T`an eigenvalue $\lambda$ of $${AN}$`, group: 'algebraic and geometric multiplicity',
    stmt: T`$1 \le g_\lambda \le a_\lambda \le n$.`,
    wrong: [T`$1 \le a_\lambda \le g_\lambda \le n$.`, T`$g_\lambda = a_\lambda$.`, T`$0 \le g_\lambda \le n \le a_\lambda$.`] },
];

export default { section: '8.3', questions, trueFalse, definitions, theorems };
