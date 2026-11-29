// Section 1.7: Projections.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '1.7-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 1.7 or earlier sections.
// After editing, run `npm test` from the project root.

import {
  T, F, sub, dot, norm2, isZero, parallel, ftex, col, pt, planeEq, sqrtFracTex, projExact,
} from '../../util.js';
import {
  x, u, v, d, n, OP, PQ, fr, primitive, arrowFrom0,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

function projSetup(r) {
  const k = r.int(2, 3);
  let a, b;
  do { a = r.vec(k, -5, 5); b = r.vec(k, -4, 4); } while (dot(a, b) === 0 || parallel(a, b));
  return { k, a, b };
}

def({
  id: '1.7-proj', section: '1.7', title: 'Compute a projection', ref: 'Definition of projection',
  generate(r) {
    const { k, a, b } = projSetup(r), [t, p] = projExact(a, b);
    return {
      prompt: T`Let $${u} = ${col(a)}$ and $${v} = ${col(b)}$. Compute $\operatorname{proj}_{${v}} ${u}$.`,
      answer: { type: 'vector', n: k, expected: p.map(f => f.valueOf()) },
      solution: T`By the definition of projection,
        $$\operatorname{proj}_{${v}}${u} = \frac{${u}\cdot${v}}{\|${v}\|^2}${v} = ${fr(dot(a, b), norm2(b))}${col(b)}${Number(t.d) !== norm2(b) ? ` = ${ftex(t)}${col(b)}` : ''} = ${col(p)}.$$`,
      ...(k === 2 ? { solutionFigure: projFigure(a, b, p) } : {}),
    };
  },
});

def({
  id: '1.7-perp', section: '1.7', title: 'Compute a perpendicular', ref: 'Definition of projection',
  generate(r) {
    const { k, a, b } = projSetup(r), [t, p] = projExact(a, b);
    const q = a.map((c, i) => F(c).sub(p[i]));
    return {
      prompt: T`Let $${u} = ${col(a)}$ and $${v} = ${col(b)}$. Compute $\operatorname{perp}_{${v}} ${u}$.`,
      answer: { type: 'vector', n: k, expected: q.map(f => f.valueOf()) },
      solution: T`First $\operatorname{proj}_{${v}}${u} = ${fr(dot(a, b), norm2(b))}${col(b)}${Number(t.d) !== norm2(b) ? ` = ${ftex(t)}${col(b)}` : ''} = ${col(p)}$. Then
        $$\operatorname{perp}_{${v}}${u} = ${u} - \operatorname{proj}_{${v}}${u} = ${col(a)} - ${col(p)} = ${col(q)}.$$
        Check: $\operatorname{perp}_{${v}}${u} \cdot ${v} = 0$. ✓`,
      ...(k === 2 ? { solutionFigure: projFigure(a, b, p) } : {}),
    };
  },
});

function projFigure(a, b, p) {
  const pv = p.map(f => f.valueOf());
  const m = Math.max(...a.map(Math.abs), ...b.map(Math.abs), ...pv.map(Math.abs)) + 1.5;
  return {
    bbox: [-m, m, m, -m],
    draw(bd, c) {
      arrowFrom0(bd, b, v, c.accent2);
      arrowFrom0(bd, a, u, c.accent);
      arrowFrom0(bd, pv, T`\operatorname{proj}_{${v}}${u}`, c.good, { strokeWidth: 4 });
      bd.create('arrow', [pv, a], { strokeColor: c.bad, strokeWidth: 2, dash: 2, fixed: true });
      bd.create('text', [(pv[0] + a[0]) / 2 + 0.2, (pv[1] + a[1]) / 2, T`\operatorname{perp}_{${v}}${u}`], { fixed: true, color: c.bad, fontSize: 15 });
    },
  };
}

def({
  id: '1.7-dist-plane', section: '1.7', title: 'Distance from a point to a plane', ref: 'Distance from a point to a plane',
  generate(r) {
    const N = primitive(r.vec(3, -4, 4)), P0 = r.vec(3, -4, 4), D = dot(N, P0);
    let P; do { P = r.vec(3, -5, 5); } while (dot(N, P) === D);
    const num0 = dot(N, P) - D, nn = norm2(N);
    return {
      prompt: T`Find the shortest distance from $${pt('P', P)}$ to the plane $${planeEq(N, D)}$.`,
      answer: { type: 'number', expected: Math.abs(num0) / Math.sqrt(nn) },
      solution: T`$P_0${pt('', P0)}$ lies on the plane and $${n} = ${col(N)}$ is a normal vector. With $${PQ('P_0', 'P')} = ${col(sub(P, P0))}$, the distance is
        $$\left\|\operatorname{proj}_{${n}}${PQ('P_0', 'P')}\right\| = \frac{|${PQ('P_0', 'P')}\cdot${n}|}{\|${n}\|} = \frac{${Math.abs(num0)}}{\sqrt{${nn}}} = ${sqrtFracTex(F(num0 * num0, nn))}.$$`,
    };
  },
});

def({
  id: '1.7-dist-line', section: '1.7', title: 'Distance from a point to a line', ref: 'Distance from a point to a line',
  generate(r) {
    const k = r.int(2, 3), P0 = r.vec(k, -4, 4), Dd = r.vec(k, -3, 3);
    let P; do { P = r.vec(k, -5, 5); } while (isZero(sub(P, P0)) || parallel(sub(P, P0), Dd));
    const w0 = sub(P, P0), [, p] = projExact(w0, Dd);
    const q = w0.map((c, i) => F(c).sub(p[i]));
    const d2 = q.reduce((s, f) => s.add(f.mul(f)), F(0));
    return {
      prompt: T`Find the shortest distance from $${pt('P', P)}$ to the line $${x} = ${col(P0)} + t${col(Dd)},\ t\in\mathbb{R}$.`,
      answer: { type: 'number', expected: Math.sqrt(d2.valueOf()) },
      solution: T`The line passes through $P_0${pt('', P0)}$ with direction $${d} = ${col(Dd)}$, and $${PQ('P_0', 'P')} = ${col(w0)}$. The distance is $\|\operatorname{perp}_{${d}}${PQ('P_0', 'P')}\|$:
        $$\operatorname{perp}_{${d}}${PQ('P_0', 'P')} = ${col(w0)} - ${fr(dot(w0, Dd), norm2(Dd))}${col(Dd)} = ${col(q)},$$
        $$\left\|\operatorname{perp}_{${d}}${PQ('P_0', 'P')}\right\| = \sqrt{${ftex(d2)}}${sqrtFracTex(d2) === `\\sqrt{${ftex(d2)}}` ? '' : ` = ${sqrtFracTex(d2)}`}.$$`,
    };
  },
});

def({
  id: '1.7-closest-plane', section: '1.7', title: 'Closest point on a plane', ref: 'Closest point on a plane',
  generate(r) {
    const N = primitive(r.vec(3, -3, 3)), P0 = r.vec(3, -4, 4), D = dot(N, P0);
    let P; do { P = r.vec(3, -5, 5); } while (dot(N, P) === D);
    const w0 = sub(P, P0), [, p] = projExact(w0, N);
    const Q = P.map((c, i) => F(c).sub(p[i]));
    return {
      prompt: T`Find the point $Q$ on the plane $${planeEq(N, D)}$ that is closest to $${pt('P', P)}$.`,
      answer: { type: 'vector', n: 3, expected: Q.map(f => f.valueOf()), label: 'coords' },
      solution: T`Take $P_0${pt('', P0)}$ on the plane and $${n} = ${col(N)}$. Then $${PQ('P_0', 'P')} = ${col(w0)}$ and
        $$\operatorname{proj}_{${n}}${PQ('P_0', 'P')} = ${fr(dot(w0, N), norm2(N))}${col(N)} = ${col(p)}.$$
        $$${OP('Q')} = ${OP('P')} - \operatorname{proj}_{${n}}${PQ('P_0', 'P')} = ${col(Q)},$$ so $${pt('Q', Q)}$.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`$\operatorname{proj}_{${v}}${u}$ is a scalar multiple of $${v}$.`, true, T`By definition it equals $\frac{${u}\cdot${v}}{\|${v}\|^2}${v}$.`, 'definition'],
  [T`$\operatorname{perp}_{${v}}${u}$ is orthogonal to $${v}$.`, true, T`That is exactly how the decomposition was built.`, 'theorem'],
  [T`$\operatorname{proj}_{${v}}${u} = \operatorname{proj}_{${u}}${v}$ for all nonzero $${u}, ${v}$.`, false, T`Take $${u} = ${col([1, 0])}$ and $${v} = ${col([1, 1])}$: then $\operatorname{proj}_{${v}}${u} = \frac{1}{2}${col([1, 1])}$ but $\operatorname{proj}_{${u}}${v} = ${col([1, 0])}$.`, 'theorem'],
  [T`If $${u}\cdot${v} = 0$ then $\operatorname{proj}_{${v}}${u} = \vec{0}$.`, true, T`The coefficient $\frac{${u}\cdot${v}}{\|${v}\|^2}$ is $0$.`, 'theorem'],
  [T`$\operatorname{proj}_{${v}}${u} + \operatorname{perp}_{${v}}${u} = ${u}$.`, true, T`$\operatorname{perp}_{${v}}${u}$ is defined as $${u} - \operatorname{proj}_{${v}}${u}$.`, 'definition'],
  [T`$\operatorname{proj}_{2${v}}${u} = 2\operatorname{proj}_{${v}}${u}$ for all such $${u}, ${v}$.`, false, T`$\frac{${u}\cdot 2${v}}{\|2${v}\|^2}2${v} = \frac{4(${u}\cdot${v})}{4\|${v}\|^2}${v} = \operatorname{proj}_{${v}}${u}$, which differs from $2\operatorname{proj}_{${v}}${u}$ whenever $${u}\cdot${v} \neq 0$. The projection depends only on the direction of $${v}$.`, 'theorem'],
  [T`$\operatorname{proj}_{\vec{0}}${u}$ is defined.`, false, T`The projection onto $${v}$ requires $${v} \neq \vec{0}$; we would be dividing by $\|\vec{0}\|^2 = 0$.`, 'definition'],
  [T`$\operatorname{perp}_{${v}}${u}$ is a scalar multiple of $${v}$ for all such $${u}, ${v}$.`, false, T`$\operatorname{perp}_{${v}}${u}$ is orthogonal to $${v}$; it is a multiple of $${v}$ only when it is $\vec{0}$. It is $\operatorname{proj}_{${v}}${u}$ that is always a multiple of $${v}$.`, 'definition'],
];

// Shown before every true/false statement in this section.
const tfPreamble = T`Assume $${u}, ${v} \in \mathbb{R}^n$ with $${v} \neq \vec{0}$.`;

// ---------- Match the definition ----------

const definitions = [
  { term: 'the projection of u onto v', def: T`$\dfrac{${u}\cdot${v}}{\|${v}\|^2}${v}$ for $${v} \neq \vec{0}$`,
    wrong: [T`$\dfrac{${u}\cdot${v}}{\|${v}\|}${v}$ for $${v} \neq \vec{0}$`, T`$\dfrac{${u}\cdot${v}}{\|${v}\|^2}$ for $${v} \neq \vec{0}$`,
      T`$\dfrac{${u}\cdot${v}}{\|${v}\|^2}${u}$ for $${v} \neq \vec{0}$`, T`$\dfrac{${u}\cdot${v}}{\|${u}\|^2}${v}$ for $${v} \neq \vec{0}$`] },
  { term: 'the perpendicular of u onto v', def: T`$${u} - \operatorname{proj}_{${v}}${u}$ for $${v} \neq \vec{0}$`,
    wrong: [T`$${v} - \operatorname{proj}_{${v}}${u}$ for $${v} \neq \vec{0}$`, T`$\operatorname{proj}_{${v}}${u} - ${u}$ for $${v} \neq \vec{0}$`,
      T`$${u} - \operatorname{proj}_{${u}}${v}$ for $${v} \neq \vec{0}$`, T`$\operatorname{proj}_{${u}}${v}$ for $${v} \neq \vec{0}$`] },
];

// ---------- Recall a theorem ----------

const theorems = [];

export default { section: '1.7', questions, trueFalse, tfPreamble, definitions, theorems };
