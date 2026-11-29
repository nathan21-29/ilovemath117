// Section 1.8: Area and Volume (optional section).
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '1.8-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 1.8 or earlier sections.
// After editing, run `npm test` from the project root.

import {
  T, F, sub, dot, norm2, cross, isZero, paren, prod, col, pt, simplifySqrt, surd, sqrtTex,
} from '../../util.js';
import {
  x, y, z, e, R, PQ, N3, notParallel,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

def({
  id: '1.8-area', section: '1.8', title: 'Area of a parallelogram', ref: 'Area of a parallelogram',
  generate(r) {
    const a = r.vec(3, -4, 4), b = notParallel(r, a, -4, 4), c = cross(a, b), s = norm2(c);
    return {
      prompt: T`Find the area of the parallelogram determined by $${x} = ${col(a)}$ and $${y} = ${col(b)}$.`,
      answer: { type: 'number', expected: Math.sqrt(s) },
      solution: T`The area is $\|${x}\times${y}\|$. Here $${x}\times${y} = ${col(c)}$, so
        $$\text{area} = \sqrt{${c.map(t => `${paren(t)}^2`).join(' + ')}} = ${sqrtTex(s)}.$$`,
    };
  },
});

def({
  id: '1.8-triangle', section: '1.8', title: 'Area of a triangle', ref: 'Area of a parallelogram',
  generate(r) {
    let P, Q, Rr, c;
    do { P = r.vec(3, -4, 4); Q = r.vec(3, -4, 4); Rr = r.vec(3, -4, 4); c = cross(sub(Q, P), sub(Rr, P)); } while (isZero(c));
    const s = norm2(c), [ra, rb] = simplifySqrt(s);
    return {
      prompt: T`Find the area of the triangle with vertices $${pt('P', P)}$, $${pt('Q', Q)}$ and $${pt('R', Rr)}$.`,
      answer: { type: 'number', expected: Math.sqrt(s) / 2 },
      solution: T`The triangle is half of the parallelogram determined by $${PQ('P', 'Q')} = ${col(sub(Q, P))}$ and $${PQ('P', 'R')} = ${col(sub(Rr, P))}$.
        Since $${PQ('P', 'Q')}\times${PQ('P', 'R')} = ${col(c)}$,
        $$\text{area} = \tfrac12\left\|${PQ('P', 'Q')}\times${PQ('P', 'R')}\right\| = \tfrac12\sqrt{${s}} = ${surd(F(ra, 2), rb)}.$$`,
    };
  },
});

def({
  id: '1.8-volume', section: '1.8', title: 'Volume of a parallelepiped', ref: 'Volume of a parallelepiped',
  generate(r) {
    const a = r.vec(3, -3, 3), b = r.vec(3, -3, 3), c = r.vec(3, -3, 3), xy = cross(a, b);
    return {
      prompt: T`Find the volume of the parallelepiped determined by $${x} = ${col(a)}$, $${y} = ${col(b)}$ and $${z} = ${col(c)}$.`,
      answer: { type: 'number', expected: Math.abs(dot(c, xy)) },
      solution: T`The volume is $|${z}\cdot(${x}\times${y})|$. Here $${x}\times${y} = ${col(xy)}$ and
        $$|${z}\cdot(${x}\times${y})| = |${c.map((ci, i) => prod(ci, xy[i])).join(' + ')}| = |${dot(c, xy)}| = ${Math.abs(dot(c, xy))}.$$`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`$\|${x}\times${y}\| \le \|${x}\|\,\|${y}\|$ for all $${x}, ${y} \in ${R(3)}$.`, true, T`By the Lagrange Identity, $\|${x}\times${y}\|^2 = \|${x}\|^2\|${y}\|^2 - (${x}\cdot${y})^2 \le \|${x}\|^2\|${y}\|^2$.`, 'theorem'],
  [T`The area of the parallelogram determined by $${x}, ${y} \in ${R(3)}$ is $|${x}\cdot${y}|$.`, false, T`The area is $\|${x}\times${y}\|$. For example, $${e(1)}$ and $${e(2)}$ determine a unit square, but $${e(1)}\cdot${e(2)} = 0$.`, 'theorem'],
  [T`If $${x}, ${y} \in ${R(3)}$ are parallel, then the parallelogram they determine has area $0$.`, true, T`It is a degenerate parallelogram (a line segment), and indeed $${x}\times${y} = \vec{0}$ for parallel vectors.`, 'theorem'],
  [T`For all $${x}, ${y} \in ${R(3)}$, $\|${x}\times${y}\|^2 = \|${x}\|^2\|${y}\|^2 + (${x}\cdot${y})^2$.`, false, T`The Lagrange Identity has a minus sign: $\|${x}\times${y}\|^2 = \|${x}\|^2\|${y}\|^2 - (${x}\cdot${y})^2$.`, 'theorem'],
  [T`If $${z}$ is a linear combination of $${x}, ${y} \in ${R(3)}$, then $${z}\cdot(${x}\times${y}) = 0$.`, true, T`$${x}\times${y}$ is orthogonal to $${x}$ and $${y}$, hence to every linear combination of them; the parallelepiped is flat, with volume $0$.`, 'theorem'],
  [T`The volume of the parallelepiped determined by $${x}, ${y}, ${z} \in ${R(3)}$ is $\|${z}\|\,\|${x}\times${y}\|$.`, false, T`The volume is $|${z}\cdot(${x}\times${y})|$. For example, if $${z} = ${x}$ the volume is $0$, while $\|${z}\|\,\|${x}\times${y}\| > 0$ whenever $${x}, ${y}$ are nonparallel.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [];

// ---------- Recall a theorem ----------

// The area and volume formulas have no `group`: their contexts already name the result.
const theorems = [
  { name: 'the Lagrange Identity', ctx: N3, group: 'the Lagrange Identity',
    stmt: T`\|${x}\times${y}\|^2 = \|${x}\|^2\|${y}\|^2 - (${x}\cdot${y})^2`,
    wrong: [T`\|${x}\times${y}\|^2 = \|${x}\|^2\|${y}\|^2 + (${x}\cdot${y})^2`, T`\|${x}\times${y}\| = \|${x}\|\,\|${y}\| - ${x}\cdot${y}`, T`\|${x}\times${y}\|^2 = (${x}\cdot${y})^2 - \|${x}\|^2\|${y}\|^2`] },
  { name: 'the relationship between the cross product and the angle', ctx: T`\text{nonzero } ${N3} \text{ determining an angle } \theta`,
    stmt: T`\|${x}\times${y}\| = \|${x}\|\,\|${y}\|\sin\theta`,
    wrong: [T`\|${x}\times${y}\| = \|${x}\|\,\|${y}\|\cos\theta`, T`\|${x}\times${y}\| = (${x}\cdot${y})\sin\theta`, T`\|${x}\times${y}\| = \|${x}\|\,\|${y}\|\tan\theta`] },
  { name: 'the formula for the area of a parallelogram', ctx: T`\text{the parallelogram } P \text{ determined by } ${N3}`,
    stmt: T`\operatorname{area}(P) = \|${x}\times${y}\|`,
    wrong: [T`\operatorname{area}(P) = |${x}\cdot${y}|`, T`\operatorname{area}(P) = \|${x}\|\,\|${y}\|`, T`\operatorname{area}(P) = \tfrac12\|${x}\times${y}\|`] },
  { name: 'the formula for the volume of a parallelepiped', ctx: T`\text{the parallelepiped } Q \text{ determined by } ${x}, ${y}, ${z} \in ${R(3)}`,
    stmt: T`\operatorname{vol}(Q) = |${z}\cdot(${x}\times${y})|`,
    wrong: [T`\operatorname{vol}(Q) = \|${z}\times(${x}\times${y})\|`, T`\operatorname{vol}(Q) = \|${z}\|\,\|${x}\times${y}\|`, T`\operatorname{vol}(Q) = |${z}\cdot${x} + ${z}\cdot${y}|`] },
];

export default { section: '1.8', questions, trueFalse, definitions, theorems };
