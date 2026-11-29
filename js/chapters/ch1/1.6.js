// Section 1.6: The Scalar Equation of Planes in ℝ³.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '1.6-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 1.6 or earlier sections.
// After editing, run `npm test` from the project root.

import {
  T, F, sub, scale, dot, cross, isZero, near, parallel, num, prod, col, pt, lc, planeEq, yesno,
} from '../../util.js';
import {
  x, u, v, n, R, OP, PQ, notParallel, primitive,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

/** Check a scalar equation (a,b,c,dd) describes the plane N·x = D. */
function samePlane(N, D) {
  return co => {
    const nn = co.slice(0, 3);
    if (isZero(nn)) return { ok: false, msg: 'The coefficients of x₁, x₂, x₃ cannot all be zero.' };
    if (!parallel(nn, N)) return { ok: false, msg: 'Your normal vector (the coefficients) is not correct.' };
    const k = nn.find(t => Math.abs(t) > 1e-12) / N.find(t => t !== 0);
    if (!near(co[3], k * D)) return { ok: false, msg: 'Your normal is right, but the right-hand side is not: the plane does not pass through the given point(s).' };
    return { ok: true };
  };
}

function scalarPlaneParts(r) {
  const N = primitive(r.vec(3, -5, 5)), P = r.vec(3, -5, 5);
  return { N, P, D: dot(N, P) };
}

def({
  id: '1.6-normal-read', section: '1.6', title: 'Read off a normal vector', ref: 'Scalar equation of a plane',
  generate(r) {
    const { N, D } = scalarPlaneParts(r);
    return {
      prompt: T`Give a normal vector for the plane with scalar equation $${planeEq(N, D)}$.`,
      answer: {
        type: 'vector', n: 3, example: scale(-2, N),
        check: vals => (parallel(vals, N) ? { ok: true } : { ok: false, msg: isZero(vals) ? 'A normal vector must be nonzero.' : 'Not a normal vector for this plane.' }),
      },
      solution: T`The coefficients of $x_1, x_2, x_3$ are the entries of a normal vector: $${n} = ${col(N)}$. Any nonzero multiple also works.`,
    };
  },
});

def({
  id: '1.6-point-normal', section: '1.6', title: 'Scalar equation from a point and a normal', ref: 'Scalar equation of a plane',
  generate(r) {
    const { N, P, D } = scalarPlaneParts(r);
    return {
      prompt: T`Find a scalar equation of the plane through $${pt('P', P)}$ with normal vector $${n} = ${col(N)}$.`,
      answer: { type: 'plane', check: samePlane(N, D), example: [...N, D] },
      solution: T`The plane through $P(a, b, c)$ with normal $${n}$ has scalar equation $n_1x_1 + n_2x_2 + n_3x_3 = n_1a + n_2b + n_3c$:
        $$${lc(N, ['x_1', 'x_2', 'x_3'])} = ${N.map((c, i) => prod(c, P[i])).join(' + ')} = ${D}.$$`,
    };
  },
});

def({
  id: '1.6-three-points', section: '1.6', title: 'Scalar equation through three points', ref: 'Scalar equation of a plane',
  generate(r) {
    let A, B, C, N0;
    do { A = r.vec(3, -4, 4); B = r.vec(3, -4, 4); C = r.vec(3, -4, 4); N0 = cross(sub(B, A), sub(C, A)); } while (isZero(N0));
    const D0 = dot(N0, A);
    return {
      prompt: T`Find a scalar equation of the plane containing $${pt('A', A)}$, $${pt('B', B)}$ and $${pt('C', C)}$.`,
      answer: { type: 'plane', check: samePlane(N0, D0), example: [...scale(3, N0), 3 * D0] },
      solution: T`Two vectors in the plane are $${PQ('A', 'B')} = ${col(sub(B, A))}$ and $${PQ('A', 'C')} = ${col(sub(C, A))}$. A normal vector is
        $$${n} = ${PQ('A', 'B')}\times${PQ('A', 'C')} = ${col(N0)}.$$
        Using the point $A$: $${planeEq(N0, D0)}$${primitive(N0).join() !== N0.join() ? T`, or equivalently $${planeEq(primitive(N0), dot(primitive(N0), A))}$` : ''}.`,
    };
  },
});

def({
  id: '1.6-vector-to-scalar', section: '1.6', title: 'Convert a vector equation to a scalar equation', ref: 'Section 1.6',
  generate(r) {
    const P = r.vec(3, -4, 4), U = r.vec(3, -3, 3), W = notParallel(r, U, -3, 3), N = cross(U, W), D = dot(N, P);
    return {
      prompt: T`Find a scalar equation for the plane $${x} = ${col(P)} + s${col(U)} + t${col(W)},\ s,t\in\mathbb{R}$.`,
      answer: { type: 'plane', check: samePlane(N, D), example: [...N, D] },
      solution: T`A normal vector is orthogonal to both direction vectors, so take
        $${n} = ${col(U)}\times${col(W)} = ${col(N)}$. Setting $s = t = 0$ shows the plane contains $${pt('P', P)}$, so the right-hand side is
        $${N.map((c, i) => prod(c, P[i])).join(' + ')} = ${D}$:
        $$${planeEq(N, D)}.$$`,
    };
  },
});

def({
  id: '1.6-on-plane', section: '1.6', title: 'Is the point on the plane?', ref: 'Section 1.6', kind: 'concept',
  generate(r) {
    const { N, P, D } = scalarPlaneParts(r);
    const yes = r.chance();
    let Q = r.vec(3, -5, 5);
    const j = N.findIndex(c => c !== 0);
    // Adjust one coordinate so Q is on (or deliberately off) the plane.
    const target = yes ? D : D + r.pick([-2, -1, 1, 2]);
    const restSum = dot(N, Q) - N[j] * Q[j];
    if ((target - restSum) % N[j] !== 0) { Q = P.slice(); if (!yes) Q[j] += r.pick([-1, 1]); }
    else Q[j] = (target - restSum) / N[j];
    const val = dot(N, Q), on = val === D;
    return {
      prompt: T`Does the point $${pt('Q', Q)}$ lie on the plane $${planeEq(N, D)}$?`,
      answer: yesno(on),
      solution: T`Substitute: $${N.map((c, i) => prod(c, Q[i])).join(' + ')} = ${val}$, which ${on ? 'equals' : 'is not'} $${D}$. <b>${on ? 'Yes' : 'No'}.</b>`,
    };
  },
});

def({
  id: '1.6-parallel-plane', section: '1.6', title: 'Plane through a point parallel to a plane', ref: 'Parallel planes',
  generate(r) {
    const { N, D } = scalarPlaneParts(r), Q = r.vec(3, -5, 5), DQ = dot(N, Q);
    return {
      prompt: T`Find a scalar equation of the plane through $${pt('Q', Q)}$ that is parallel to the plane $${planeEq(N, D)}$.`,
      answer: { type: 'plane', check: samePlane(N, DQ), example: [...N, DQ] },
      solution: T`Parallel planes have parallel normal vectors, so reuse $${n} = ${col(N)}$:
        $$${planeEq(N, DQ)}.$$`,
    };
  },
});

def({
  id: '1.6-parallel-check', section: '1.6', title: 'Parallel lines or planes?', ref: 'Parallel lines and planes', kind: 'concept',
  generate(r) {
    const planes = r.chance();
    const A = primitive(r.vec(3, -4, 4)), yes = r.chance();
    const B0 = scale(r.pick([-2, -1, 2, 3]), A);
    let B = B0;
    // Nudge one entry for the "not parallel" case, never landing on the zero vector.
    if (!yes) do { B = B0.slice(); B[r.int(0, 2)] += r.pick([-1, 1]); } while (isZero(B));
    const isPar = parallel(A, B);
    if (planes) {
      return {
        prompt: T`Are the planes $${planeEq(A, r.int(-6, 6))}$ and $${planeEq(B, r.int(-6, 6))}$ parallel?`,
        answer: yesno(isPar),
        solution: T`Compare normal vectors $${col(A)}$ and $${col(B)}$: they are ${isPar ? '' : '<i>not</i> '}scalar multiples, so the planes are ${isPar ? '' : 'not '}parallel. <b>${isPar ? 'Yes' : 'No'}.</b>`,
      };
    }
    const P1 = r.vec(3, -4, 4), P2 = r.vec(3, -4, 4);
    return {
      prompt: T`Are the lines $${x} = ${col(P1)} + t${col(A)}$ and $${x} = ${col(P2)} + s${col(B)}$ parallel?`,
      answer: yesno(isPar),
      solution: T`Compare direction vectors $${col(A)}$ and $${col(B)}$: they are ${isPar ? '' : '<i>not</i> '}scalar multiples, so the lines are ${isPar ? '' : 'not '}parallel. <b>${isPar ? 'Yes' : 'No'}.</b>`,
    };
  },
});

def({
  id: '1.6-find-point', section: '1.6', title: 'Find any point on a plane', ref: 'Section 1.6',
  generate(r) {
    const { N, D } = scalarPlaneParts(r);
    const j = N.findIndex(c => c !== 0);
    const ex = [0, 0, 0]; ex[j] = F(D, N[j]);
    return {
      prompt: T`Find any point on the plane $${planeEq(N, D)}$.`,
      answer: {
        type: 'vector', n: 3, label: 'coords', example: ex.map(Number),
        check: vals => (near(dot(N, vals), D) ? { ok: true } : { ok: false, msg: T`That point gives $${+dot(N, vals).toFixed(4)} \neq ${D}$.` }),
      },
      solution: T`Choose two coordinates freely and solve for the third. For example, setting ${[0, 1, 2].filter(i => i !== j).map(i => `$x_${i + 1} = 0$`).join(' and ')} gives $${lc([N[j]], [`x_${j + 1}`])} = ${D}$${N[j] === 1 ? '' : T`, so $x_${j + 1} = ${num(ex[j])}$`}, and the point is $(${ex.map(num).join(', ')})$.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`A plane in $${R(3)}$ has exactly one normal vector.`, false, T`Any nonzero scalar multiple of a normal vector is also a normal vector.`, 'definition'],
  [T`$\vec{0}$ is a normal vector for every plane in $${R(3)}$.`, false, T`$\vec{0}$ is orthogonal to every $${PQ('P', 'Q')}$, but a normal vector must be nonzero.`, 'definition'],
  [T`The planes $x_1 + 2x_2 - x_3 = 4$ and $2x_1 + 4x_2 - 2x_3 = 1$ are parallel.`, true, T`Their normal vectors $${col([1, 2, -1])}$ and $${col([2, 4, -2])}$ are parallel: the second is $2$ times the first.`, 'definition'],
  [T`Lines in $${R(3)}$ with direction vectors $${col([1, -1, 2])}$ and $${col([2, -2, 3])}$ are parallel.`, false, T`The direction vectors are not scalar multiples: the first two entries would need the scalar $2$, but $3 \neq 2(2)$.`, 'definition'],
  [T`Lines in $${R(3)}$ with direction vectors $${col([1, -1, 2])}$ and $${col([-3, 3, -6])}$ are parallel.`, true, T`$${col([-3, 3, -6])} = -3${col([1, -1, 2])}$, so the direction vectors are parallel.`, 'definition'],
  [T`If $${n}$ is a normal vector for a plane and $P, Q$ lie on the plane, then $${n}\cdot${PQ('P', 'Q')} = 0$.`, true, T`That is the definition of a normal vector: it is orthogonal to $${PQ('P', 'Q')}$ for any two points on the plane.`, 'definition'],
  [T`If $${x} = ${OP()} + s${u} + t${v},\ s, t \in \mathbb{R}$ is a vector equation of a plane in $${R(3)}$, then $${u}\times${v}$ is a normal vector for it.`, true, T`$${u}\times${v}$ is orthogonal to $${u}$ and $${v}$, hence to every $s${u} + t${v}$; it is nonzero because $${u}$ and $${v}$ are nonparallel.`, 'theorem'],
  [T`If $${x} = ${OP()} + s${u} + t${v},\ s, t \in \mathbb{R}$ is a vector equation of a plane in $${R(3)}$, then $${u} + ${v}$ is a normal vector for it.`, false, T`$${u} + ${v}$ (the choice $s = t = 1$) is a direction <i>in</i> the plane, not orthogonal to it; $${u}\times${v}$ is a normal vector.`, 'theorem'],
  [T`If $${n}$ is a normal vector for a plane, then so is $-2${n}$.`, true, T`$-2${n}$ is nonzero and still orthogonal to every $${PQ('P', 'Q')}$ in the plane.`, 'theorem'],
  [T`Every scalar equation of the plane $x_1 - x_2 + 2x_3 = 3$ has right-hand side $3$.`, false, T`Multiplying by $2$ gives the scalar equation $2x_1 - 2x_2 + 4x_3 = 6$ of the same plane.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'a normal vector for a plane', def: T`a nonzero $${n}$ orthogonal to $${PQ('P', 'Q')}$ for any two points $P, Q$ on the plane`,
    wrong: [T`a nonzero $${n}$ parallel to $${PQ('P', 'Q')}$ for some two points $P, Q$ on the plane`,
      T`a nonzero $${n}$ orthogonal to $${PQ('P', 'Q')}$ for some two points $P, Q$ on the plane`,
      T`a nonzero $${n}$ orthogonal to $${OP()}$ for any point $P$ on the plane`] },
  { term: 'the scalar equation of a plane', def: T`$n_1x_1 + n_2x_2 + n_3x_3 = n_1a + n_2b + n_3c$ for normal $${n}$ and point $P(a,b,c)$`,
    wrong: [T`$n_1x_1 + n_2x_2 + n_3x_3 = 0$ for normal $${n}$ and point $P(a,b,c)$`,
      T`$ax_1 + bx_2 + cx_3 = n_1a + n_2b + n_3c$ for normal $${n}$ and point $P(a,b,c)$`,
      T`$n_1(x_1 + a) + n_2(x_2 + b) + n_3(x_3 + c) = 0$ for normal $${n}$ and point $P(a,b,c)$`,
      T`$${x} = ${OP()} + t${n},\ t \in \mathbb{R}$, for normal $${n}$ and point $P(a,b,c)$`] },
  { term: 'parallel planes in ℝ³', def: T`two planes whose normal vectors are parallel`,
    wrong: [T`two planes whose normal vectors are orthogonal`, T`two planes whose normal vectors have the same norm`,
      T`two planes whose scalar equations have the same right-hand side`] },
];

// ---------- Recall a theorem ----------

const theorems = [];

export default { section: '1.6', questions, trueFalse, definitions, theorems };
