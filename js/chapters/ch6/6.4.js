// Section 6.4 (optional in the notes): Area, Volume and Determinants.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '6.4-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: none new in this section,
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 6.4 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col } from '../../util.js';
import { named, matTex, det, dn, transpose, randDetMatrix, rmat, std, expansionLines, bestLine, lineName } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, yv = T`\vec{y}`, zv = T`\vec{z}`;

def({
  id: '6.4-area', section: '6.4', title: 'Area of a parallelogram', ref: 'Area and determinants',
  generate(r) {
    let x, y, D;
    do { x = r.vec(2, -6, 6); y = r.vec(2, -6, 6); D = x[0] * y[1] - y[0] * x[1]; } while (D === 0);
    return {
      prompt: T`Find the area of the parallelogram determined by $${xv} = ${col(x)}$ and $${yv} = ${col(y)}$.`,
      answer: { type: 'number', expected: Math.abs(D) },
      solution: T`$$\operatorname{area} = \left|\det[\,${xv} \ ${yv}\,]\right| = \left|\det${matTex([[x[0], y[0]], [x[1], y[1]]])}\right| = |(${x[0]})(${y[1]}) - (${y[0]})(${x[1]})| = |${D}| = ${Math.abs(D)}.$$`,
    };
  },
});

def({
  id: '6.4-volume', section: '6.4', title: 'Volume of a parallelepiped', ref: 'Volume and determinants',
  generate(r) {
    const M = randDetMatrix(r, 3, { zeros: 2, maxEntry: 5 }), [x, y, z] = transpose(M), D = dn(det(M)), line = bestLine(M);
    return {
      prompt: T`Find the volume of the parallelepiped determined by $${xv} = ${col(x)}$, $${yv} = ${col(y)}$ and $${zv} = ${col(z)}$.`,
      answer: { type: 'number', expected: Math.abs(D) },
      solution: T`The volume is $|\det(A)|$, where $A = [\,${xv} \ ${yv} \ ${zv}\,] = ${matTex(M)}$. Expanding along ${lineName(line)}:
        $$\begin{aligned} \det(A) ${expansionLines(M, line).join(' \\\\ ')} \end{aligned}$$
        so the volume is $|${D}| = ${Math.abs(D)}$.`,
    };
  },
});

def({
  id: '6.4-image', section: '6.4', title: 'Area or volume after a linear transformation', ref: 'Area and determinants',
  generate(r) {
    const n = r.int(2, 3);
    let A;
    do A = n === 2 ? rmat(r, 2, 2, -5, 5) : randDetMatrix(r, 3, { zeros: 3, maxEntry: 4 }); while (det(A).equals(0));
    const D = dn(det(A)), a = r.int(2, 9), what = n === 2 ? 'parallelogram' : 'parallelepiped', size = n === 2 ? 'area' : 'volume';
    return {
      prompt: T`Let $P$ be a ${what} in $\mathbb{R}^{${n}}$ with ${size} $${a}$, and let $T : \mathbb{R}^{${n}} \to \mathbb{R}^{${n}}$ be the linear transformation with $${std()} = ${matTex(A)}$. Find the ${size} of $T(P)$.`,
      answer: { type: 'number', expected: Math.abs(D) * a },
      solution: n === 2
        ? T`The area is scaled by $|\det${std()}|$. Here $\det${std()} = (${A[0][0]})(${A[1][1]}) - (${A[0][1]})(${A[1][0]}) = ${D}$, so the area of $T(P)$ is $|${D}|(${a}) = ${Math.abs(D) * a}$.`
        : T`The volume is scaled by $|\det${std()}|$. Write $A = ${std()}$ and expand along ${lineName(bestLine(A))}:
          $$\begin{aligned} \det(A) ${expansionLines(A, bestLine(A)).join(' \\\\ ')} \end{aligned}$$
          so the volume of $T(P)$ is $|${D}|(${a}) = ${Math.abs(D) * a}$.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`The area of the parallelogram determined by $${xv}, ${yv} \in \mathbb{R}^2$ is $\left|\det[\,${xv} \ ${yv}\,]\right|$.`, true, T`This is the area formula.`, 'theorem'],
  [T`The area of the parallelogram determined by $${xv}, ${yv} \in \mathbb{R}^2$ is $\det[\,${xv} \ ${yv}\,]$.`, false, T`The determinant can be negative; the area is its absolute value.`, 'theorem'],
  [T`The volume of the parallelepiped determined by $${xv}, ${yv}, ${zv} \in \mathbb{R}^3$ is $\left|\det[\,${xv} \ ${yv} \ ${zv}\,]\right|$.`, true, T`This is the volume formula.`, 'theorem'],
  [T`If $T : \mathbb{R}^2 \to \mathbb{R}^2$ is linear and $P$ is a parallelogram, then $\operatorname{area}(T(P)) = |\det${std()}|\operatorname{area}(P)$.`, true, T`$[\,T(${xv}) \ T(${yv})\,] = ${std()}[\,${xv} \ ${yv}\,]$ and determinants multiply.`, 'theorem'],
  [T`A rotation of $\mathbb{R}^2$ preserves areas.`, true, T`Its standard matrix has determinant $\cos^2\theta + \sin^2\theta = 1$.`, 'theorem'],
  [T`A shear of $\mathbb{R}^2$ doubles areas.`, false, T`Its standard matrix has determinant $1$, so areas are unchanged.`, 'theorem'],
  [T`A reflection of $\mathbb{R}^2$ in a line through the origin multiplies areas by $-1$.`, false, T`Its standard matrix has determinant $-1$, but areas are scaled by $|\det${std()}| = 1$: they are unchanged.`, 'theorem'],
  [T`If $T : \mathbb{R}^3 \to \mathbb{R}^3$ is linear and $Q$ is a parallelepiped, then $\operatorname{vol}(T(Q)) = |\det${std()}|^3\operatorname{vol}(Q)$.`, false, T`Volumes are scaled by $|\det${std()}|$ itself: $\operatorname{vol}(T(Q)) = |\det${std()}|\operatorname{vol}(Q)$.`, 'theorem'],
];

// ---------- Recall a theorem ----------

const theorems = [
  // One group for both: "area" or "vol" in the statement would otherwise name the answer.
  { text: true, name: 'the area formula for parallelograms', ctx: T`$${xv}, ${yv} \in \mathbb{R}^2$ and the parallelogram $P$ they determine`, group: 'area, volume and determinants',
    stmt: T`$\operatorname{area}(P) = \left|\det[\,${xv} \ ${yv}\,]\right|$.`,
    wrong: [T`$\operatorname{area}(P) = \det[\,${xv} \ ${yv}\,]$.`, T`$\operatorname{area}(P) = |${xv} \cdot ${yv}|$.`, T`$\operatorname{area}(P) = \|${xv}\|\|${yv}\|$.`] },
  { text: true, name: 'the effect of a linear transformation on volume', ctx: T`a parallelepiped $Q$ in $\mathbb{R}^3$ and a linear $T : \mathbb{R}^3 \to \mathbb{R}^3$`, group: 'area, volume and determinants',
    stmt: T`$\operatorname{vol}(T(Q)) = |\det${std()}|\operatorname{vol}(Q)$.`,
    wrong: [T`$\operatorname{vol}(T(Q)) = \det${std()}\operatorname{vol}(Q)$.`, T`$\operatorname{vol}(T(Q)) = |\det${std()}|^3\operatorname{vol}(Q)$.`, T`$\operatorname{vol}(T(Q)) = |\det${std()}| + \operatorname{vol}(Q)$.`] },
];

export default { section: '6.4', questions, trueFalse, definitions: [], theorems };
