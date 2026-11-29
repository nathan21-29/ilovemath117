// Section 8.1: Introduction (eigenvalues and eigenvectors of geometric transformations).
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '8.1-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank (none in this section).
// Questions here may only use material from Section 8.1 or earlier: eigenvectors
// found from the geometry, not from det(A - λI) yet.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, mc, cross, isZero, lc, dot } from '../../util.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`;
const EIG = c => `It is an eigenvector with eigenvalue $${c}$`, NOT = 'It is not an eigenvector';

def({
  id: '8.1-geometric', section: '8.1', title: 'Eigenvectors from the geometry', ref: 'Eigenvalues and eigenvectors', kind: 'concept',
  generate(r) {
    const kind = r.pick(['refl2', 'proj2', 'projPlane', 'reflPlane']);
    let d, x, desc, val, why;
    if (kind === 'refl2' || kind === 'proj2') {
      do d = [r.nz(-3, 3), r.nz(-3, 3)]; while (d[0] === d[1] && r.chance(0.5));
      const nrm = [-d[1], d[0]], which = r.pick(['d', 'n', 'other']), c = r.pick([1, -1, 2, -2, 3]);
      x = which === 'd' ? d.map(a => c * a) : which === 'n' ? nrm.map(a => c * a) : [d[0] + nrm[0], d[1] + nrm[1]];
      desc = T`the ${kind === 'refl2' ? 'reflection through' : 'projection onto'} the line through the origin with direction vector $${col(d)}$`;
      val = which === 'other' ? null : which === 'd' ? 1 : kind === 'refl2' ? -1 : 0;
      const Tx = kind === 'refl2' ? T`${col(d)} - ${col(nrm)} = ${col(d.map((a, i) => a - nrm[i]))}` : col(d);
      why = which === 'd' ? T`$${xv}$ lies on the line, so $T(${xv}) = ${xv}$: eigenvalue $1$.`
        : which === 'n' ? T`$${xv}$ is orthogonal to the line, so $T(${xv}) = ${kind === 'refl2' ? `-${xv}` : '\\vec{0}'} = ${kind === 'refl2' ? '(-1)' : '0'}${xv}$: eigenvalue $${val}$.`
          : T`Write $${xv} = ${col(d)} + ${col(nrm)}$, a vector on the line plus one orthogonal to it. Then $T(${xv}) = ${Tx}$, which is not a scalar multiple of $${xv}$.`;
    } else {
      const N = r.pick([[1, 2, 1], [1, -1, 2], [2, 1, -1], [1, 1, 1], [1, 0, -1]]);
      const which = r.pick(['n', 'plane', 'other']), c = r.pick([1, -1, 2]);
      const inPlane = cross(N, [1, 0, 0]).every(a => a === 0) ? cross(N, [0, 1, 0]) : cross(N, [1, 0, 0]);
      x = which === 'n' ? N.map(a => c * a) : which === 'plane' ? inPlane.map(a => c * a) : inPlane.map((a, i) => a + N[i]);
      desc = T`the ${kind === 'reflPlane' ? 'reflection through' : 'projection onto'} the plane $${lc(N, ['x_1', 'x_2', 'x_3'])} = 0$`;
      val = which === 'other' ? null : which === 'plane' ? 1 : kind === 'reflPlane' ? -1 : 0;
      const Tx = kind === 'reflPlane' ? T`${col(inPlane)} - ${col(N)} = ${col(inPlane.map((a, i) => a - N[i]))}` : col(inPlane);
      why = which === 'plane' ? T`$${xv}$ lies in the plane (its dot product with the normal $${col(N)}$ is $0$), so $T(${xv}) = ${xv}$: eigenvalue $1$.`
        : which === 'n' ? T`$${xv}$ is a normal vector of the plane, so $T(${xv}) = ${kind === 'reflPlane' ? `-${xv}` : '\\vec{0}'}$: eigenvalue $${val}$.`
          : T`Write $${xv} = ${col(inPlane)} + ${col(N)}$, a vector in the plane plus a normal vector of it. Then $T(${xv}) = ${Tx}$, which is not a scalar multiple of $${xv}$.`;
    }
    const right = val === null ? NOT : EIG(val);
    return {
      prompt: T`Let $T$ be ${desc}. Is $${xv} = ${col(x)}$ an eigenvector of $T$?`,
      answer: mc(r, right, [EIG(1), EIG(-1), EIG(0), NOT].filter(o => o !== right)),
      solution: why,
    };
  },
});

// Transformations of R^2 or R^3, their real eigenvalues, the line or plane they fix (if any), and
// extra distractors where the answer would otherwise be the only option mentioning a number in the prompt.
const GEO = [
  { name: T`a reflection through a line through the origin in $\mathbb{R}^2$`, eig: [1, -1], fixed: 'on the line' },
  { name: T`a projection onto a line through the origin in $\mathbb{R}^2$`, eig: [1, 0], fixed: 'on the line' },
  { name: T`a projection onto a plane through the origin in $\mathbb{R}^3$`, eig: [1, 0], fixed: 'in the plane' },
  { name: T`a reflection through a plane through the origin in $\mathbb{R}^3$`, eig: [1, -1], fixed: 'in the plane' },
  { name: T`a rotation by $\pi$ about the origin in $\mathbb{R}^2$`, eig: [-1] },
  { name: T`a dilation by a factor of $3$ in $\mathbb{R}^2$`, eig: [3], wrong: [T`$0, 3$ only`, T`$\frac{1}{3}$ only`, T`$-3, 3$ only`] },
  { name: T`a counterclockwise rotation by $\frac{\pi}{2}$ about the origin in $\mathbb{R}^2$`, eig: [] },
  { name: T`the identity transformation on $\mathbb{R}^3$`, eig: [1] },
];
const setTex = e => (e.length ? `$${[...e].sort((a, b) => a - b).join(', ')}$ only` : 'It has no real eigenvalues');

def({
  id: '8.1-geo-eigenvalues', section: '8.1', title: 'Eigenvalues of a geometric transformation', ref: 'Eigenvalues and eigenvectors', kind: 'concept',
  generate(r) {
    const { name, eig, fixed, wrong = [] } = r.pick(GEO), right = setTex(eig);
    const pool = [...new Set(GEO.map(g => setTex(g.eig)).concat(['$0$ only', '$-1, 0, 1$ only']))].filter(o => o !== right);
    const wrongs = wrong.length ? [...r.sample(wrong, 2), r.pick(pool)] : r.sample(pool, 3);
    const lead = T`Let $T$ be this transformation, and look for the nonzero vectors $\vec{x}$ with $T(\vec{x})$ a scalar multiple of $\vec{x}$.`;
    return {
      prompt: T`What are the real eigenvalues of ${name}?`,
      answer: mc(r, right, wrongs),
      solution: eig.length === 2
        ? T`${lead} Nonzero vectors ${fixed} are fixed, $T(\vec{x}) = \vec{x}$ (eigenvalue $1$), and nonzero vectors orthogonal to it are sent to $${eig[1] === 0 ? '\\vec{0}' : '-\\vec{x}'}$ (eigenvalue $${eig[1]}$). No other vector is sent to a multiple of itself.`
        : eig.length === 1
          ? T`${lead} Every nonzero vector is sent to $${eig[0] === 1 ? '' : eig[0] === -1 ? '-' : eig[0]}\vec{x}$, so the only eigenvalue is $${eig[0]}$.`
          : T`${lead} Every nonzero vector is turned through a right angle, so $T(\vec{x})$ is never a scalar multiple of $\vec{x}$: there are no real eigenvalues.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`An eigenvector of $T : \mathbb{R}^n \to \mathbb{R}^n$ must be a nonzero vector.`, true, T`$\vec{0}$ is excluded, since $T(\vec{0}) = \lambda\vec{0}$ for every $\lambda$.`, 'definition'],
  [T`$0$ can be an eigenvalue of a linear transformation.`, true, T`For a projection, any nonzero vector orthogonal to the line or plane is sent to $\vec{0} = 0\vec{x}$.`, 'definition'],
  [T`$\lambda$ is an eigenvalue of $T$ if $T(\vec{x}) = \lambda\vec{x}$ for some nonzero $\vec{x}$.`, true, T`That is the definition.`, 'definition'],
  [T`$\lambda$ is an eigenvalue of $T$ if $T(\vec{x}) = \lambda\vec{x}$ for some vector $\vec{x}$.`, false, T`$\vec{x}$ must be nonzero; $\vec{x} = \vec{0}$ works for every $\lambda$.`, 'definition'],
  [T`$\lambda$ is an eigenvalue of $T : \mathbb{R}^n \to \mathbb{R}^n$ only if $T(\vec{x}) = \lambda\vec{x}$ for every $\vec{x} \in \mathbb{R}^n$.`, false, T`One nonzero $\vec{x}$ is enough: a reflection through a line has the eigenvalue $1$, although it fixes only the vectors on the line.`, 'definition'],
  [T`Eigenvalues and eigenvectors are defined for every linear transformation $T : \mathbb{R}^n \to \mathbb{R}^m$.`, false, T`$T(\vec{x}) = \lambda\vec{x}$ compares a vector of the codomain with one of the domain, so the domain and codomain must be the same $\mathbb{R}^n$.`, 'definition'],
  [T`If $\vec{x}$ is an eigenvector of $T$ for $\lambda$, then so is $c\vec{x}$ for every $c \neq 0$.`, true, T`$T(c\vec{x}) = cT(\vec{x}) = \lambda(c\vec{x})$.`, 'theorem'],
  [T`A counterclockwise rotation by $\frac{\pi}{2}$ in $\mathbb{R}^2$ has real eigenvalues.`, false, T`No nonzero vector is sent to a scalar multiple of itself.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`an eigenvector of a linear transformation $T : \mathbb{R}^n \to \mathbb{R}^n$`, def: T`a nonzero vector $\vec{x}$ with $T(\vec{x}) = \lambda\vec{x}$ for some scalar $\lambda$`,
    wrong: [T`any vector $\vec{x}$ with $T(\vec{x}) = \lambda\vec{x}$ for some scalar $\lambda$`, T`a nonzero vector $\vec{x}$ with $T(\vec{x}) = \vec{0}$`, T`a vector $\vec{x}$ with $T(\vec{x}) = \vec{x}$`] },
];

export default { section: '8.1', questions, trueFalse, definitions, theorems: [] };
