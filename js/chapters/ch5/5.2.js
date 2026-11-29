// Section 5.2: Examples of Linear Transformations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '5.2-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 5.2 or earlier.
// Rotations use the special angles kπ/6 and kπ/4, with exact answers like (√3 − 2)/2.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, col, lc, mc, num, dot } from '../../util.js';
import {
  R, matTex, flat, std, xs, projMatrix, reflLine, projPlane, reflPlane, fnum, fz,
  ANGLES, Sv, svAdd, svScale, svNum, svTex, svMatTex, rotMatrix,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, dv = T`\vec{d}`, nv = T`\vec{n}`;
const e = i => T`\vec{e}_{${i}}`;
const fracTimes = (f, v) => (f.equals(1) ? col(v) : f.equals(-1) ? `-${col(v)}` : `${num(f)}${col(v)}`);
const matMulF = (A, x) => A.map(row => row.reduce((s, a, j) => s.add(fz(a).mul(x[j])), F(0)));

/** A small direction vector in R^2 that is not along an axis. */
function dir2(r) {
  let d;
  do d = [r.nz(-3, 3), r.nz(-3, 3)]; while (Math.abs(d[0]) === Math.abs(d[1]) && r.chance(0.6));
  return d;
}
const NORMALS = [[1, 1, 1], [1, -1, 2], [1, 2, 2], [2, -1, 2], [1, 0, 1], [0, 1, -1], [1, 1, 0], [2, 1, 2], [1, -2, 2], [1, -1, 1]];

def({
  id: '5.2-proj', section: '5.2', title: 'Standard matrix of a projection onto a line', ref: 'Projections are linear',
  generate(r) {
    const d = dir2(r), n2 = dot(d, d), P = projMatrix(d);
    const t = j => F(d[j], n2);
    return {
      prompt: T`Let $T : ${R(2)} \to ${R(2)}$ be the projection onto the line through the origin with direction vector $${dv} = ${col(d)}$, that is, $T(${xv}) = \operatorname{proj}_{${dv}} ${xv}$. Find $${std()}$.`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(P) },
      solution: T`$\|${dv}\|^2 = ${n2}$. The columns of $${std()}$ are
        $$T(${e(1)}) = \frac{${e(1)} \cdot ${dv}}{\|${dv}\|^2}${dv} = ${fracTimes(t(0), d)} = ${col(P.map(row => row[0]))}, \qquad T(${e(2)}) = \frac{${e(2)} \cdot ${dv}}{\|${dv}\|^2}${dv} = ${fracTimes(t(1), d)} = ${col(P.map(row => row[1]))},$$
        so $$${std()} = ${matTex(P)}.$$`,
    };
  },
});

def({
  id: '5.2-refl-line', section: '5.2', title: 'Standard matrix of a reflection through a line', ref: 'Reflections',
  generate(r) {
    const d = dir2(r), P = projMatrix(d), Rf = reflLine(d);
    return {
      prompt: T`Let $T : ${R(2)} \to ${R(2)}$ be the reflection through the line through the origin with direction vector $${dv} = ${col(d)}$. Find $${std()}$.`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(Rf) },
      solution: T`A reflection through this line is $T(${xv}) = 2\operatorname{proj}_{${dv}} ${xv} - ${xv}$. With $\|${dv}\|^2 = ${dot(d, d)}$,
        $$P = \left[\,\operatorname{proj}_{${dv}} ${e(1)} \ \ \operatorname{proj}_{${dv}} ${e(2)}\,\right] = ${matTex(P)}.$$
        Column $i$ of $${std()}$ is $T(${e('i')}) = 2\operatorname{proj}_{${dv}} ${e('i')} - ${e('i')}$, which is column $i$ of $2P - I$, so
        $$${std()} = 2${matTex(P)} - ${matTex([[1, 0], [0, 1]])} = ${matTex(Rf)}.$$`,
    };
  },
});

def({
  id: '5.2-plane', section: '5.2', title: 'Projection onto or reflection through a plane', ref: 'Projections and reflections',
  generate(r) {
    let nn = r.pick(NORMALS).map(a => a * r.pick([1, -1]));
    if (nn.find(a => a !== 0) < 0) nn = nn.map(a => -a + 0);
    const refl = r.chance();
    const n2 = dot(nn, nn), P = projMatrix(nn), M = refl ? reflPlane(nn) : projPlane(nn);
    const eq = `${lc(nn, xs(3))} = 0`;
    return {
      prompt: refl
        ? T`Let $T : ${R(3)} \to ${R(3)}$ be the reflection through the plane $${eq}$, that is, $T(${xv}) = ${xv} - 2\operatorname{proj}_{${nv}} ${xv}$ for a normal vector $${nv}$. Find $${std()}$.`
        : T`Let $T : ${R(3)} \to ${R(3)}$ be the projection onto the plane $${eq}$, that is, $T(${xv}) = \operatorname{perp}_{${nv}} ${xv}$ for a normal vector $${nv}$. Find $${std()}$.`,
      answer: { type: 'matrix', rows: 3, cols: 3, expected: flat(M) },
      solution: T`A normal vector is $${nv} = ${col(nn)}$, with $\|${nv}\|^2 = ${n2}$. The standard matrix of $\operatorname{proj}_{${nv}}$ has columns $\frac{${e('i')} \cdot ${nv}}{\|${nv}\|^2}${nv}$:
        $$P = ${matTex(P)}.$$
        Column $i$ of $${std()}$ is $T(${e('i')}) = ${refl ? T`${e('i')} - 2\operatorname{proj}_{${nv}} ${e('i')}` : T`${e('i')} - \operatorname{proj}_{${nv}} ${e('i')}`}$, which is column $i$ of $I - ${refl ? '2' : ''}P$, so $$${std()} = I - ${refl ? '2' : ''}P = ${matTex(M)}.$$`,
    };
  },
});

def({
  id: '5.2-apply', section: '5.2', title: 'Project or reflect a vector', ref: 'Projections and reflections',
  generate(r) {
    const d = dir2(r), refl = r.chance(), M = refl ? reflLine(d) : projMatrix(d), x = r.vec(2, -4, 4);
    const y = matMulF(M, x), k = dot(x, d), n2 = dot(d, d), p = d.map(a => F(k * a, n2));
    const pr = T`\operatorname{proj}_{${dv}} ${xv} = \frac{${xv} \cdot ${dv}}{\|${dv}\|^2}${dv} = ${k === 0 ? T`\vec{0}` : T`${fracTimes(F(k, n2), d)} = ${col(p)}`}`;
    return {
      prompt: T`Let $T : ${R(2)} \to ${R(2)}$ be the ${refl ? 'reflection through' : 'projection onto'} the line through the origin with direction vector $${dv} = ${col(d)}$. Compute $T\left(${col(x)}\right)$.`,
      answer: { type: 'vector', n: 2, expected: y.map(fnum) },
      solution: T`With $${xv} = ${col(x)}$, $${xv} \cdot ${dv} = ${k}$ and $\|${dv}\|^2 = ${n2}$, so $$${pr}.$$
        ${refl
    ? T`A reflection through the line is $T(${xv}) = 2\operatorname{proj}_{${dv}} ${xv} - ${xv}$, so $$T\left(${col(x)}\right) = 2${col(p)} - ${col(x)} = ${col(y)}.$$`
    : T`So $T\left(${col(x)}\right) = ${col(y)}$.`}`,
    };
  },
});

def({
  id: '5.2-rotate', section: '5.2', title: 'Rotate a vector', ref: 'Rotations',
  generate(r) {
    const ang = r.pick(ANGLES), cw = r.chance(0.3), x = r.vec(2, -3, 3), M = rotMatrix(ang, cw);
    const y = M.map(row => svAdd(svScale(x[0], row[0]), svScale(x[1], row[1])));
    return {
      prompt: T`Rotate $${xv} = ${col(x)}$ ${cw ? 'clockwise' : 'counterclockwise'} about the origin by an angle of $${ang.tex}$. What is the resulting vector?`,
      answer: { type: 'vector', n: 2, expected: y.map(svNum) },
      solution: T`${cw ? T`A clockwise rotation by $${ang.tex}$ is a counterclockwise rotation by $-${ang.tex}$, with` : 'The rotation has'} standard matrix
        $$\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} = ${svMatTex(M)}\quad (\theta = ${cw ? '-' : ''}${ang.tex}).$$
        So the result is $$${svMatTex(M)}${col(x)} = ${col(y.map(svTex))}.$$`,
      hint: T`Type surds like sqrt(3)/2 or (1 - 2sqrt(3))/2.`,
    };
  },
});

def({
  id: '5.2-rot-matrix', section: '5.2', title: 'Standard matrix of a rotation', ref: 'Rotations',
  generate(r) {
    const ang = r.pick(ANGLES), cw = r.chance(0.4), M = rotMatrix(ang, cw);
    return {
      prompt: T`Find the standard matrix of the ${cw ? 'clockwise' : 'counterclockwise'} rotation about the origin by an angle of $${ang.tex}$ in $${R(2)}$.`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: M.flat().map(svNum) },
      solution: T`${cw ? T`A clockwise rotation by $${ang.tex}$ is a counterclockwise rotation by $\theta = -${ang.tex}$, and $\cos\left(-${ang.tex}\right) = \cos ${ang.tex}$, $\sin\left(-${ang.tex}\right) = -\sin ${ang.tex}$.` : T`Here $\theta = ${ang.tex}$.`}
        $$\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} = ${svMatTex(M)}.$$`,
      hint: T`Type surds like sqrt(3)/2.`,
    };
  },
});

// Named transformations of R^2 (t > 1 an integer, s ≠ 0): name, standard matrix, family, and why.
const X12 = T`\begin{bmatrix} x_1 \\ x_2 \end{bmatrix}`;
const NAMED = [
  (t, s) => ({ name: `a horizontal stretch by a factor of $${t}$`, M: [[t, 0], [0, 1]], fam: 'scale', why: `it multiplies $x_1$ by $${t}$ and leaves $x_2$ alone` }),
  (t, s) => ({ name: `a vertical stretch by a factor of $${t}$`, M: [[1, 0], [0, t]], fam: 'scale', why: `it multiplies $x_2$ by $${t}$ and leaves $x_1$ alone` }),
  (t, s) => ({ name: `a horizontal compression by a factor of $\\frac{1}{${t}}$`, M: [[F(1, t), 0], [0, 1]], fam: 'scale', why: `it multiplies $x_1$ by $\\frac{1}{${t}}$ and leaves $x_2$ alone` }),
  (t, s) => ({ name: `a vertical compression by a factor of $\\frac{1}{${t}}$`, M: [[1, 0], [0, F(1, t)]], fam: 'scale', why: `it multiplies $x_2$ by $\\frac{1}{${t}}$ and leaves $x_1$ alone` }),
  (t, s) => ({ name: `a dilation by a factor of $${t}$`, M: [[t, 0], [0, t]], fam: 'scale', why: `it multiplies every vector by $${t}$` }),
  (t, s) => ({ name: `a contraction by a factor of $\\frac{1}{${t}}$`, M: [[F(1, t), 0], [0, F(1, t)]], fam: 'scale', why: `it multiplies every vector by $\\frac{1}{${t}}$` }),
  (t, s) => ({ name: `a horizontal shear by a factor of $${s}$`, M: [[1, s], [0, 1]], fam: 'shear', why: T`it sends $${X12}$ to $\begin{bmatrix} ${lc([1, s], ['x_1', 'x_2'])} \\ x_2 \end{bmatrix}$` }),
  (t, s) => ({ name: `a vertical shear by a factor of $${s}$`, M: [[1, 0], [s, 1]], fam: 'shear', why: T`it sends $${X12}$ to $\begin{bmatrix} x_1 \\ ${lc([s, 1], ['x_1', 'x_2'])} \end{bmatrix}$` }),
  () => ({ name: T`a counterclockwise rotation about the origin by $\frac{\pi}{2}$`, M: [[0, -1], [1, 0]], fam: 'rotation', why: T`a quarter turn counterclockwise takes $${e(1)}$ to $${e(2)}$ and $${e(2)}$ to $-${e(1)}$` }),
  () => ({ name: T`a clockwise rotation about the origin by $\frac{\pi}{2}$`, M: [[0, 1], [-1, 0]], fam: 'rotation', why: T`a quarter turn clockwise takes $${e(1)}$ to $-${e(2)}$ and $${e(2)}$ to $${e(1)}$` }),
  () => ({ name: T`a rotation about the origin by $\pi$`, M: [[-1, 0], [0, -1]], fam: 'rotation', why: T`a half turn sends every vector to its negative` }),
  () => ({ name: T`a reflection through the $x_1$-axis`, M: [[1, 0], [0, -1]], fam: 'reflection', why: T`it fixes $${e(1)}$ and sends $${e(2)}$ to $-${e(2)}$` }),
  () => ({ name: T`a reflection through the $x_2$-axis`, M: [[-1, 0], [0, 1]], fam: 'reflection', why: T`it sends $${e(1)}$ to $-${e(1)}$ and fixes $${e(2)}$` }),
  () => ({ name: T`a reflection through the line $x_2 = x_1$`, M: [[0, 1], [1, 0]], fam: 'reflection', why: T`it swaps the two coordinates, so $${e(1)}$ and $${e(2)}$ trade places` }),
  () => ({ name: T`a reflection through the line $x_2 = -x_1$`, M: [[0, -1], [-1, 0]], fam: 'reflection', why: T`it sends $${e(1)}$ to $-${e(2)}$ and $${e(2)}$ to $-${e(1)}$` }),
  () => ({ name: T`a projection onto the $x_1$-axis`, M: [[1, 0], [0, 0]], fam: 'projection', why: T`it keeps $x_1$ and sets $x_2$ to $0$` }),
  () => ({ name: T`a projection onto the $x_2$-axis`, M: [[0, 0], [0, 1]], fam: 'projection', why: T`it keeps $x_2$ and sets $x_1$ to $0$` }),
];
const pickNamed = r => {
  const t = r.int(2, 4), s = r.nz(-3, 3);
  return r.shuffle(NAMED).map(f => f(t, s));
};
const cap = s => s[0].toUpperCase() + s.slice(1);
const shape = M => (fnum(M[0][1]) === 0 && fnum(M[1][0]) === 0 ? 'diagonal' : fnum(M[0][0]) === 0 && fnum(M[1][1]) === 0 ? 'antidiagonal' : 'other');
const images = (M, lhs) => T`$${lhs(1)} = ${col(M.map(row => row[0]))}$ and $${lhs(2)} = ${col(M.map(row => row[1]))}$`;

def({
  id: '5.2-identify', section: '5.2', title: 'Name the transformation from its matrix', ref: 'Geometric transformations of ℝ²', kind: 'concept',
  generate(r) {
    const [right, ...rest] = pickNamed(r);
    // Near misses first: up to two from the same family, then others with the same shape of matrix.
    const fam = rest.filter(o => o.fam === right.fam).slice(0, 2);
    const wrongs = [...fam, ...rest.filter(o => o.fam !== right.fam && shape(o.M) === shape(right.M)), ...rest.filter(o => !fam.includes(o))]
      .filter((o, i, a) => a.indexOf(o) === i).slice(0, 3);
    return {
      prompt: T`The linear transformation $T : ${R(2)} \to ${R(2)}$ has standard matrix $$${std()} = ${matTex(right.M)}.$$ Which transformation is $T$?`,
      answer: mc(r, cap(right.name), wrongs.map(o => cap(o.name))),
      solution: T`Look at where the standard basis vectors go: ${images(right.M, i => T`${std()}${e(i)}`)}. This is ${right.name}: ${right.why}.`,
    };
  },
});

def({
  id: '5.2-name-matrix', section: '5.2', title: 'Write the matrix of a named transformation', ref: 'Geometric transformations of ℝ²',
  generate(r) {
    const [{ name, M, why }] = pickNamed(r);
    return {
      prompt: T`Find the standard matrix of ${name} in $${R(2)}$.`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(M) },
      solution: T`The columns of $${std()}$ are $T(${e(1)})$ and $T(${e(2)})$. ${cap(why)}, so ${images(M, i => T`T(${e(i)})`)}:
        $$${std()} = ${matTex(M)}.$$`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`For $${dv} \neq \vec{0}$ in $\mathbb{R}^n$, $T(${xv}) = \operatorname{proj}_{${dv}} ${xv}$ is a linear transformation.`, true, T`$\operatorname{proj}_{${dv}}(c_1${xv} + c_2\vec{y}) = c_1\operatorname{proj}_{${dv}} ${xv} + c_2\operatorname{proj}_{${dv}} \vec{y}$.`, 'theorem'],
  [T`For $${dv} \neq \vec{0}$ in $\mathbb{R}^n$, $T(${xv}) = \operatorname{perp}_{${dv}} ${xv}$ is a linear transformation.`, true, T`Since $\operatorname{perp}_{${dv}} ${xv} = ${xv} - \operatorname{proj}_{${dv}} ${xv}$ and $\operatorname{proj}_{${dv}}$ is linear, $\operatorname{perp}_{${dv}}(c_1${xv} + c_2\vec{y}) = c_1${xv} + c_2\vec{y} - (c_1\operatorname{proj}_{${dv}} ${xv} + c_2\operatorname{proj}_{${dv}} \vec{y}) = c_1\operatorname{perp}_{${dv}} ${xv} + c_2\operatorname{perp}_{${dv}} \vec{y}$.`, 'theorem'],
  [T`The reflection through a line in $\mathbb{R}^2$ that does not pass through the origin is a linear transformation.`, false, T`It does not send $\vec{0}$ to $\vec{0}$.`, 'theorem'],
  [T`The standard matrix of a counterclockwise rotation by $\theta$ in $\mathbb{R}^2$ is $\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$.`, true, T`Rotating $\vec{e}_1$ by $\theta$ gives $\begin{bmatrix} \cos\theta \\ \sin\theta \end{bmatrix}$ and rotating $\vec{e}_2$ gives $\begin{bmatrix} -\sin\theta \\ \cos\theta \end{bmatrix}$; these are the columns.`, 'theorem'],
  [T`The standard matrix of a counterclockwise rotation by $\theta$ in $\mathbb{R}^2$ is $\begin{bmatrix} \cos\theta & \sin\theta \\ -\sin\theta & \cos\theta \end{bmatrix}$.`, false, T`That is the clockwise rotation by $\theta$; the counterclockwise one has $-\sin\theta$ in the top right.`, 'theorem'],
  [T`A clockwise rotation by $\theta$ is a counterclockwise rotation by $-\theta$.`, true, T`Rotating clockwise is rotating counterclockwise by a negative angle.`, 'theorem'],
  [T`$\begin{bmatrix} 1 & s \\ 0 & 1 \end{bmatrix}$ is the standard matrix of a horizontal shear by a factor of $s$.`, true, T`It sends $\begin{bmatrix} x_1 \\ x_2 \end{bmatrix}$ to $\begin{bmatrix} x_1 + sx_2 \\ x_2 \end{bmatrix}$.`, 'definition'],
  [T`$\begin{bmatrix} t & 0 \\ 0 & t \end{bmatrix}$ with $t > 1$ is the standard matrix of a horizontal stretch by a factor of $t$.`, false, T`It scales both coordinates: a dilation by a factor of $t$. A horizontal stretch is $\begin{bmatrix} t & 0 \\ 0 & 1 \end{bmatrix}$.`, 'definition'],
  [T`$\begin{bmatrix} t & 0 \\ 0 & 1 \end{bmatrix}$ with $0 < t < 1$ is the standard matrix of a horizontal compression by a factor of $t$.`, true, T`It multiplies $x_1$ by $t$ and leaves $x_2$ alone.`, 'definition'],
  [T`If $T$ is the reflection through the line through the origin with direction $${dv}$ in $\mathbb{R}^2$, then $T(${xv}) = 2\operatorname{proj}_{${dv}} ${xv} - ${xv}$.`, true, T`$T(${xv}) = ${xv} - 2\operatorname{perp}_{${dv}} ${xv} = 2\operatorname{proj}_{${dv}} ${xv} - ${xv}$.`, 'theorem'],
  [T`If $T$ is the reflection through the plane through the origin with normal $${nv}$ in $\mathbb{R}^3$, then $T(${xv}) = ${xv} - 2\operatorname{proj}_{${nv}} ${xv}$.`, true, T`Subtracting twice the normal component flips $${xv}$ to the other side of the plane.`, 'theorem'],
  [T`The projection onto the plane through the origin with normal $${nv}$ in $\mathbb{R}^3$ is $T(${xv}) = \operatorname{proj}_{${nv}} ${xv}$.`, false, T`It is $\operatorname{perp}_{${nv}} ${xv}$: remove the normal component, keep the part in the plane.`, 'theorem'],
  [T`If $T$ is the reflection through the line through the origin with direction $${dv}$ in $\mathbb{R}^2$, then $T(${xv}) = ${xv} - 2\operatorname{proj}_{${dv}} ${xv}$.`, false, T`$${xv} - 2\operatorname{proj}_{${dv}} ${xv}$ sends $${dv}$ to $-${dv}$, so it does not fix the line; it is the reflection through the perpendicular line. The reflection through the line is $T(${xv}) = 2\operatorname{proj}_{${dv}} ${xv} - ${xv}$.`, 'theorem'],
  [T`For nonzero $${dv} \in \mathbb{R}^n$, replacing $${dv}$ by $2${dv}$ changes $\operatorname{proj}_{${dv}} ${xv}$ for some $${xv} \in \mathbb{R}^n$.`, false, T`$\operatorname{proj}_{2${dv}} ${xv} = \frac{${xv} \cdot 2${dv}}{\|2${dv}\|^2}(2${dv}) = \frac{4(${xv} \cdot ${dv})}{4\|${dv}\|^2}${dv} = \operatorname{proj}_{${dv}} ${xv}$: the projection depends only on the line.`, 'theorem'],
  [T`$\begin{bmatrix} 1 & 0 \\ s & 1 \end{bmatrix}$ with $s \neq 0$ is the standard matrix of a horizontal shear by a factor of $s$.`, false, T`It sends $\begin{bmatrix} x_1 \\ x_2 \end{bmatrix}$ to $\begin{bmatrix} x_1 \\ sx_1 + x_2 \end{bmatrix}$, a vertical shear. A horizontal shear is $\begin{bmatrix} 1 & s \\ 0 & 1 \end{bmatrix}$.`, 'definition'],
  [T`$\begin{bmatrix} t & 0 \\ 0 & t \end{bmatrix}$ with $0 < t < 1$ is the standard matrix of a dilation by a factor of $t$.`, false, T`For $0 < t < 1$ it is a contraction by a factor of $t$; a dilation has $t > 1$.`, 'definition'],
  [T`$\begin{bmatrix} 1 & 0 \\ 0 & t \end{bmatrix}$ with $t > 1$ is the standard matrix of a vertical stretch by a factor of $t$.`, true, T`It multiplies $x_2$ by $t$ and leaves $x_1$ alone.`, 'definition'],
];

// ---------- Match the definition ----------

const lt = M => T`the linear transformation of $\mathbb{R}^2$ with standard matrix $${M}$`;
const definitions = [
  { term: T`a horizontal shear by a factor of $s$`, def: lt(T`\begin{bmatrix} 1 & s \\ 0 & 1 \end{bmatrix}`),
    wrong: [lt(T`\begin{bmatrix} 1 & 0 \\ s & 1 \end{bmatrix}`), lt(T`\begin{bmatrix} s & 0 \\ 0 & 1 \end{bmatrix}`), lt(T`\begin{bmatrix} 1 & -s \\ 0 & 1 \end{bmatrix}`)] },
  { term: T`a dilation by a factor of $t > 1$`, def: lt(T`\begin{bmatrix} t & 0 \\ 0 & t \end{bmatrix}`),
    wrong: [lt(T`\begin{bmatrix} t & 0 \\ 0 & 1 \end{bmatrix}`), lt(T`\begin{bmatrix} 1 & 0 \\ 0 & t \end{bmatrix}`), lt(T`\begin{bmatrix} \frac{1}{t} & 0 \\ 0 & \frac{1}{t} \end{bmatrix}`)] },
  { term: T`a horizontal stretch by a factor of $t > 1$`, def: lt(T`\begin{bmatrix} t & 0 \\ 0 & 1 \end{bmatrix}`),
    wrong: [lt(T`\begin{bmatrix} 1 & 0 \\ 0 & t \end{bmatrix}`), lt(T`\begin{bmatrix} t & 0 \\ 0 & t \end{bmatrix}`), lt(T`\begin{bmatrix} \frac{1}{t} & 0 \\ 0 & 1 \end{bmatrix}`)] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the linearity of projections', ctx: T`$${dv} \in \mathbb{R}^n$ with $${dv} \neq \vec{0}$`, group: 'projections are linear',
    stmt: T`$${xv} \mapsto \operatorname{proj}_{${dv}} ${xv}$ and $${xv} \mapsto \operatorname{perp}_{${dv}} ${xv}$ are linear transformations $\mathbb{R}^n \to \mathbb{R}^n$.`,
    wrong: [T`$${xv} \mapsto \operatorname{proj}_{${dv}} ${xv}$ is linear but $${xv} \mapsto \operatorname{perp}_{${dv}} ${xv}$ is not.`, T`$${xv} \mapsto \operatorname{proj}_{${dv}} ${xv}$ is linear only when $\|${dv}\| = 1$.`, T`$${xv} \mapsto \operatorname{proj}_{${dv}} ${xv}$ is a linear transformation $\mathbb{R}^n \to \mathbb{R}$.`] },
];

export default { section: '5.2', questions, trueFalse, definitions, theorems };
