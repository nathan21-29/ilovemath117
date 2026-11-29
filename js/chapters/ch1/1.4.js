// Section 1.4: Vector Equations of Lines and Planes.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '1.4-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 1.4 or earlier sections.
// After editing, run `npm test` from the project root.

import {
  T, F, add, sub, scale, dot, cross, isZero, near, parallel, ftex, col, pt, lc, mc, yesno,
} from '../../util.js';
import {
  x, u, v, d, R, OP, PQ, notParallel,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

/** Check a candidate line (p, dd) against the line through P with direction D. */
function sameLine(P, D) {
  return (p, dd) => {
    if (isZero(dd)) return { ok: false, msg: 'A direction vector must be nonzero.' };
    if (!parallel(dd, D)) return { ok: false, msg: 'Your direction vector is not parallel to the line.' };
    const diff = sub(p, P);
    if (!isZero(diff) && !parallel(diff, D)) return { ok: false, msg: 'Your point does not lie on the line.' };
    return { ok: true };
  };
}

def({
  id: '1.4-line-two-points', section: '1.4', title: 'Line through two points', ref: 'Vector equations of lines',
  generate(r) {
    const k = r.int(2, 3);
    let A, B;
    do { A = r.vec(k, -5, 5); B = r.vec(k, -5, 5); } while (isZero(sub(A, B)));
    const D = sub(B, A);
    return {
      prompt: T`Find a vector equation of the line through $${pt('A', A)}$ and $${pt('B', B)}$.`,
      answer: { type: 'line', n: k, check: sameLine(A, D), example: [...A, ...D] },
      solution: T`Take the direction vector $${d} = ${PQ('A', 'B')} = ${OP('B')} - ${OP('A')} = ${col(D)}$ and the point $A$:
        $$${x} = ${col(A)} + t${col(D)}, \quad t \in \mathbb{R}.$$
        Vector equations are not unique: any point on the line and any nonzero multiple of $${d}$ also work, and that is how your answer is checked.`,
    };
  },
});

def({
  id: '1.4-parametric', section: '1.4', title: 'Write parametric equations', ref: 'Section 1.4',
  generate(r) {
    const P = r.vec(3, -6, 6), D = r.vec(3, -5, 5);
    return {
      prompt: T`Give parametric equations for the line through $${pt('P', P)}$ with direction vector $${d} = ${col(D)}$.`,
      answer: { type: 'parametric', n: 3, check: sameLine(P, D), example: [...P, ...D] },
      solution: T`The vector equation is $${x} = ${col(P)} + t${col(D)}$, $t\in\mathbb{R}$. Reading off each component:
        $$\begin{aligned} ${[0, 1, 2].map(i => `x_${i + 1} &= ${P[i]}${D[i] === 0 ? '' : `${D[i] < 0 ? ' - ' : ' + '}${Math.abs(D[i]) === 1 ? '' : Math.abs(D[i])}t`}`).join(' \\\\ ')} \end{aligned}\qquad t \in \mathbb{R}.$$`,
    };
  },
});

def({
  id: '1.4-on-line', section: '1.4', title: 'Is the point on the line?', ref: 'Vector equations of lines', kind: 'concept',
  generate(r) {
    const k = r.int(2, 3), P = r.vec(k, -5, 5), D = r.nzvec(k, -4, 4), t0 = r.nz(-3, 3);
    let Q = add(P, scale(t0, D));
    const yes = r.chance();
    if (!yes) { Q = Q.slice(); Q[r.int(0, k - 1)] += r.pick([-1, 1]); }
    return {
      prompt: T`Does the point $${pt('Q', Q)}$ lie on the line $${x} = ${col(P)} + t${col(D)},\ t \in \mathbb{R}$?`,
      answer: yesno(yes),
      solution: yes
        ? T`<b>Yes.</b> Setting $t = ${t0}$ gives $${lc([1, t0], [col(P), col(D)])} = ${col(Q)}$.`
        : T`<b>No.</b> We need one $t$ with $${col(P)} + t${col(D)} = ${col(Q)}$. Solving each component for $t$ gives
          $${Q.map((q, i) => `t = ${ftex(F(q - P[i], D[i]))}`).join(',\\ ')}$, which do not all agree.`,
    };
  },
});

def({
  id: '1.4-plane-three-points', section: '1.4', title: 'Vector equation of a plane through three points', ref: 'Vector equations of planes',
  generate(r) {
    let P, Q, Rr;
    do { P = r.vec(3, -4, 4); Q = r.vec(3, -4, 4); Rr = r.vec(3, -4, 4); } while (isZero(cross(sub(Q, P), sub(Rr, P))));
    const U = sub(Q, P), W = sub(Rr, P), N = cross(U, W);
    return {
      prompt: T`Find a vector equation for the plane containing $${pt('P', P)}$, $${pt('Q', Q)}$ and $${pt('R', Rr)}$.`,
      answer: {
        type: 'vplane', n: 3, example: [...P, ...U, ...W],
        check(p, a, b) {
          if (isZero(a) || isZero(b)) return { ok: false, msg: 'Both direction vectors must be nonzero.' };
          if (parallel(a, b)) return { ok: false, msg: 'Your two direction vectors are parallel, so they only describe a line.' };
          if (!near(dot(a, N), 0) || !near(dot(b, N), 0)) return { ok: false, msg: 'At least one direction vector does not lie in the plane.' };
          if (!near(dot(sub(p, P), N), 0)) return { ok: false, msg: 'Your point is not on the plane.' };
          return { ok: true };
        },
      },
      solution: T`Use $P$ as the point and two vectors in the plane:
        $$${u} = ${PQ('P', 'Q')} = ${col(U)}, \qquad ${v} = ${PQ('P', 'R')} = ${col(W)}.$$
        These are nonzero and not parallel, so
        $$${x} = ${col(P)} + s${col(U)} + t${col(W)}, \quad s, t \in \mathbb{R}.$$
        Many other answers are correct; yours is checked for any valid point and pair of directions.`,
    };
  },
});

def({
  id: '1.4-plane-point', section: '1.4', title: 'Find a point on a plane', ref: 'Vector equations of planes',
  generate(r) {
    const P = r.vec(3, -5, 5), U = r.vec(3, -4, 4), W = notParallel(r, U, -4, 4);
    const s = r.nz(-3, 3), t = r.nz(-3, 3);
    const res = add(P, add(scale(s, U), scale(t, W)));
    return {
      prompt: T`The plane $T$ has vector equation $${x} = ${col(P)} + s${col(U)} + t${col(W)}$, $s,t\in\mathbb{R}$. Find the point on $T$ given by $s = ${s}$ and $t = ${t}$.`,
      answer: { type: 'vector', n: 3, expected: res, label: 'coords' },
      solution: T`$$${lc([1, s, t], [col(P), col(U), col(W)])} = ${col(res)},$$ so the point is $${pt('', res)}$.`,
    };
  },
});

def({
  id: '1.4-direction-mc', section: '1.4', title: 'Pick a direction vector', ref: 'Vector equations of lines', kind: 'concept',
  generate(r) {
    let A, B;
    do { A = r.nzvec(3, -4, 4); B = r.nzvec(3, -4, 4); } while (isZero(sub(A, B)) || isZero(cross(A, B)) || isZero(cross(sub(B, A), add(A, B))));
    const D = sub(B, A), c = r.pick([-2, -1, 2, 3]);
    const bad = D.slice(); bad[r.int(0, 2)] *= -1;
    const swap = [D[1], D[0], D[2]];
    // Every distractor is scaled by the same c as the key, so size and parity give nothing away.
    const wrongs = [];
    for (const wv of r.shuffle([add(A, B), bad, swap, add(D, [1, 0, 0]), add(D, [0, 1, 0]), add(D, [0, 0, -1])]).map(wv => scale(c, wv)))
      if (!isZero(wv) && !parallel(wv, D) && !wrongs.some(o => o.join() === wv.join())) wrongs.push(wv);
    return {
      prompt: T`Which of the following is a direction vector for the line through $${pt('A', A)}$ and $${pt('B', B)}$?`,
      answer: mc(r, T`$${col(scale(c, D))}$`, wrongs.slice(0, 3).map(wv => T`$${col(wv)}$`)),
      solution: T`$${PQ('A', 'B')} = ${col(D)}$ is a direction vector, and so is any nonzero multiple of it. The correct choice is $${lc([c], [PQ('A', 'B')])} = ${col(scale(c, D))}$.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`The equation $x_2 = x_1$ describes a line in $${R(3)}$.`, false, T`There is no restriction on $x_3$, so it describes a plane in $${R(3)}$.`, 'definition'],
  [T`A line in $\mathbb{R}^n$ has exactly one vector equation.`, false, T`Any point on the line and any nonzero multiple of the direction vector give another vector equation.`, 'definition'],
  [T`In a vector equation $${x} = ${OP()} + s${u} + t${v}$ of a plane, $${u}$ and $${v}$ must be nonparallel.`, true, T`If they were parallel, the equation would only describe a line.`, 'definition'],
  [T`The zero vector can be used as a direction vector for a line.`, false, T`A direction vector must be nonzero; $${OP()} + t\vec{0}$ is just the point $P$.`, 'definition'],
  [T`In the vector equation of a plane, the parameters $s$ and $t$ can be chosen independently.`, true, T`Choosing one does not determine the other.`, 'definition'],
  [T`The equation $a x_1 + b x_2 = c$ (with $a, b$ not both $0$) describes a line in $${R(2)}$.`, true, T`This is the familiar equation of a line in the plane.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'a vector equation of a line', def: T`$${x} = ${OP()} + t${d},\ t \in \mathbb{R}$, where $${d}$ is nonzero`,
    wrong: [T`$${x} = ${OP()} + t${d},\ t \in \mathbb{R}$, where $${d}$ is any vector in $\mathbb{R}^n$`,
      T`$${x} = ${OP()} + t${d},\ t \ge 0$, where $${d}$ is nonzero`, T`$${x} = ${OP()} + t${d},\ 0 \le t \le 1$, where $${d}$ is nonzero`] },
  { term: 'a vector equation of a plane', def: T`$${x} = ${OP()} + s${u} + t${v},\ s, t \in \mathbb{R}$, with $${u}, ${v}$ nonzero and nonparallel`,
    wrong: [T`$${x} = ${OP()} + t(${u} + ${v}),\ t \in \mathbb{R}$, with $${u}, ${v}$ nonzero and nonparallel`,
      T`$${x} = ${OP()} + s${u} + t${v},\ s, t \in \mathbb{R}$, with $${u}, ${v}$ nonzero and parallel`,
      T`$${x} = ${OP()} + s${u} + t${v},\ s, t \ge 0$, with $${u}, ${v}$ nonzero and nonparallel`,
      T`$${x} = ${OP()} + s${u} + t${v},\ s, t \in \mathbb{R}$, with $${u}, ${v}$ any vectors in $\mathbb{R}^n$`] },
];

// ---------- Recall a theorem ----------

const theorems = [];

export default { section: '1.4', questions, trueFalse, definitions, theorems };
