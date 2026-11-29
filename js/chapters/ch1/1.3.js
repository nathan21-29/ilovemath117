// Section 1.3: The Norm and the Dot Product.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '1.3-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 1.3 or earlier sections.
// After editing, run `npm test` from the project root.

import {
  T, F, add, sub, dot, norm2, parallel, ftex, paren, prod, col, pt, lc, simplifySqrt, surd,
  sqrtTex, sqrtFracTex, mc, yesno,
} from '../../util.js';
import {
  x, y, z, d, e, R, PQ, NV, niceVec,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

def({
  id: '1.3-norm', section: '1.3', title: 'Compute a norm', ref: 'Definition of the norm',
  generate(r) {
    const k = r.int(2, 4), a = r.chance(0.35) ? niceVec(r) : r.vec(k, -6, 6);
    const s = norm2(a);
    return {
      prompt: T`Compute $\|${x}\|$ for $${x} = ${col(a)}$.`,
      answer: { type: 'number', expected: Math.sqrt(s) },
      solution: T`By the definition of the norm,
        $$\|${x}\| = \sqrt{${a.map(c => `${paren(c)}^2`).join(' + ')}} = \sqrt{${s}}${sqrtTex(s) !== `\\sqrt{${s}}` ? ` = ${sqrtTex(s)}` : ''}.$$`,
    };
  },
});

def({
  id: '1.3-distance', section: '1.3', title: 'Distance between two points', ref: 'Distance between points',
  generate(r) {
    const k = r.int(2, 3), A = r.vec(k, -6, 6), B = r.vec(k, -6, 6), D = sub(B, A), s = norm2(D);
    return {
      prompt: T`Find the distance between the points $${pt('A', A)}$ and $${pt('B', B)}$.`,
      answer: { type: 'number', expected: Math.sqrt(s) },
      solution: T`The distance is the norm of $${PQ('A', 'B')} = ${col(D)}$:
        $$\|${PQ('A', 'B')}\| = \sqrt{${D.map(c => `${paren(c)}^2`).join(' + ')}} = ${s === 0 ? 0 : sqrtTex(s)}.$$`,
    };
  },
});

def({
  id: '1.3-dot', section: '1.3', title: 'Compute a dot product', ref: 'Definition of the dot product',
  generate(r) {
    const k = r.int(2, 4), a = r.vec(k, -7, 7), b = r.vec(k, -7, 7);
    return {
      prompt: T`Compute $${x} \cdot ${y}$ for $${x} = ${col(a)}$ and $${y} = ${col(b)}$.`,
      answer: { type: 'number', expected: dot(a, b) },
      solution: T`Multiply corresponding entries and add:
        $$${x} \cdot ${y} = ${a.map((c, i) => prod(c, b[i])).join(' + ')} = ${dot(a, b)}.$$`,
    };
  },
});

def({
  id: '1.3-unit-check', section: '1.3', title: 'Is it a unit vector?', ref: 'Definition of a unit vector', kind: 'concept',
  generate(r) {
    const nv = niceVec(r), L = Math.sqrt(norm2(nv));
    let v; do { v = r.vec(r.int(2, 4), -3, 3); } while (norm2(v) < 2);
    const s = norm2(v), rs = Math.sqrt(s), sq = Number.isInteger(rs) ? String(rs) : T`\sqrt{${s}}`;
    const ei = Array(r.int(2, 4)).fill(0); ei[r.int(0, ei.length - 1)] = r.pick([-1, 1]);
    const halves = Array.from({ length: r.pick([2, 4, 4]) }, () => F(r.pick([-1, 1]), 2));
    // x = pre * vec, where pre (if any) is 1/m and m2 = m^2.
    const cands = [
      { vec: nv.map(c => F(c, L)) },
      { pre: T`\frac{1}{${L * L}}`, m2: L ** 4, vec: nv },
      { pre: T`\frac{1}{${L + 1}}`, m2: (L + 1) ** 2, vec: nv },
      { pre: T`\frac{1}{${sq}}`, m2: s, vec: v },
      { pre: T`\frac{1}{${s}}`, m2: s * s, vec: v },
      { vec: ei }, { vec: halves }, { vec: v },
    ];
    const c = r.pick(cands);
    const sumSq = c.vec.map(e => (typeof e === 'number' ? F(e) : e)).reduce((t, e) => t.add(e.mul(e)), F(0)), s2 = c.pre ? sumSq.div(c.m2) : sumSq, unit = s2.equals(1);
    const sqTerm = e => (typeof e === 'number' ? `${paren(e)}^2` : T`\left(${ftex(e)}\right)^2`);
    const work = c.pre
      ? T`\left(${c.pre}\right)^2\left(${c.vec.map(sqTerm).join(' + ')}\right) = \frac{1}{${c.m2}} \cdot ${ftex(sumSq)}`
      : c.vec.map(sqTerm).join(' + ');
    return {
      prompt: T`Is $${x} = ${c.pre || ''}${col(c.vec)}$ a unit vector?`,
      answer: yesno(unit),
      solution: T`A unit vector has norm $1$. Here $$\|${x}\|^2 = ${work} = ${ftex(s2)},$$ so $\|${x}\| ${unit ? '= 1' : '\\neq 1'}$.
        <b>${unit ? 'Yes' : 'No'}.</b>`,
    };
  },
});

def({
  id: '1.3-normalize', section: '1.3', title: 'Normalize a vector', ref: 'Definition of normalization',
  generate(r) {
    const nice = r.chance(0.6);
    const a = nice ? niceVec(r) : r.vec(r.int(2, 3), -4, 4);
    const s = norm2(a), opp = r.chance(0.3);
    const sign = opp ? -1 : 1;
    const ans = a.map(c => (sign * c) / Math.sqrt(s));
    const [ra, rb] = simplifySqrt(s);
    const entries = a.map(c => surd(F(sign * c, ra * rb), rb).replace(/^(-?)\\frac\{(\d+)\\sqrt/, '$1\\frac{$2\\sqrt'));
    return {
      prompt: opp
        ? T`Find the unit vector in the <i>opposite</i> direction to $${x} = ${col(a)}$.`
        : T`Find the normalization $\hat{x}$ of $${x} = ${col(a)}$.`,
      answer: { type: 'vector', n: a.length, expected: ans },
      solution: T`First $\|${x}\| = \sqrt{${s}}${rb === 1 || ra > 1 ? ` = ${sqrtTex(s)}` : ''}$. By the definition of normalization,
        $$${opp ? '-' : ''}\hat{x} = ${opp ? '-' : ''}\frac{1}{\|${x}\|}${x} = ${col(entries)}.$$
        ${opp ? 'The negative of the normalization points the other way and still has norm 1.' : ''}`,
      hint: T`Divide each entry by $\|${x}\|$. You can type things like 1/sqrt(14).`,
    };
  },
});

// Angle templates: [x, y, theta TeX, theta value]. Angle is preserved by
// permuting coordinates, flipping signs of a coordinate in both, and positive scaling.
const ANGLES = [
  [[1, 0], [1, 1], T`\frac{\pi}{4}`, Math.PI / 4],
  [[1, 0], [-1, 1], T`\frac{3\pi}{4}`, 3 * Math.PI / 4],
  [[1, 1, 0], [0, 1, 1], T`\frac{\pi}{3}`, Math.PI / 3],
  [[1, 1, 0], [0, -1, 1], T`\frac{2\pi}{3}`, 2 * Math.PI / 3],
  [[1, 2, 2], [2, 1, -2], T`\frac{\pi}{2}`, Math.PI / 2],
  [[1, 1, 1, 1], [1, 0, 0, 0], T`\frac{\pi}{3}`, Math.PI / 3],
  [[1, 1, 1, 1], [-1, 0, 0, 0], T`\frac{2\pi}{3}`, 2 * Math.PI / 3],
  [[1, 1, 1, 1], [1, 1, 0, 0], T`\frac{\pi}{4}`, Math.PI / 4],
  [[1, -1, 0], [2, -2, 0], T`0`, 0],
  [[1, 2], [-2, -4], T`\pi`, Math.PI],
  [[3, 0, 0], [1, 1, 0], T`\frac{\pi}{4}`, Math.PI / 4],
  [[1, 0, 1], [1, 1, 0], T`\frac{\pi}{3}`, Math.PI / 3],
];
def({
  id: '1.3-angle', section: '1.3', title: 'Angle between two vectors', ref: 'Angle between vectors',
  generate(r) {
    const [a0, b0, thT, th] = r.pick(ANGLES), k = a0.length;
    const perm = r.shuffle([...Array(k).keys()]), flips = perm.map(() => (r.chance() ? -1 : 1));
    const sa = r.int(1, 3), sb = r.int(1, 2);
    const a = perm.map((p, i) => sa * flips[i] * a0[p]), b = perm.map((p, i) => sb * flips[i] * b0[p]);
    const dp = dot(a, b), na = norm2(a), nb = norm2(b);
    return {
      prompt: T`Find the angle $\theta$, in radians with $0 \le \theta \le \pi$, determined by $${x} = ${col(a)}$ and $${y} = ${col(b)}$.`,
      answer: { type: 'number', expected: th },
      solution: T`By the definition of the angle between vectors,
        $$\cos\theta = \frac{${x}\cdot${y}}{\|${x}\|\,\|${y}\|} = \frac{${dp}}{\sqrt{${na}}\,\sqrt{${nb}}} = ${ftex(F(dp * dp, na * nb)) === '0' ? '0' : (dp < 0 ? '-' : '') + sqrtFracTex(F(dp * dp, na * nb))},$$
        so $\theta = ${thT}$.`,
      hint: T`Answer in radians, e.g. pi/3 or 2pi/3.`,
    };
  },
});

def({
  id: '1.3-angle-type', section: '1.3', title: 'Acute, perpendicular or obtuse?', ref: 'Section 1.3', kind: 'concept',
  generate(r) {
    const k = r.int(2, 4);
    let a, b, want = r.pick([-1, 0, 1]);
    do { a = r.nzvec(k, -5, 5); b = r.vec(k, -5, 5); } while (Math.sign(dot(a, b)) !== want);
    const opts = ['Acute', 'Perpendicular', 'Obtuse'];
    const ci = want > 0 ? 0 : want === 0 ? 1 : 2;
    return {
      prompt: T`Do $${x} = ${col(a)}$ and $${y} = ${col(b)}$ determine an acute angle, are they perpendicular, or do they determine an obtuse angle?`,
      answer: { type: 'mc', options: opts, correct: ci, compact: true },
      solution: T`Only the sign of the dot product matters: $${x}\cdot${y} = ${dot(a, b)}${want > 0 ? ' > 0' : want < 0 ? ' < 0' : ''}$,
        so the vectors ${['determine an obtuse angle', 'are perpendicular', 'determine an acute angle'][want + 1]}.`,
    };
  },
});

def({
  id: '1.3-orth-k', section: '1.3', title: 'Make two vectors orthogonal', ref: 'Definition of orthogonal vectors',
  generate(r) {
    const a = r.vec(3, -5, 5), b = r.vec(3, -5, 5), j = r.int(0, 2);
    b[j] = r.nz(-5, 5);
    const rest = dot(a, b) - a[j] * b[j];
    const kval = F(-rest, b[j]);
    const aT = a.map((c, i) => (i === j ? 'k' : c));
    return {
      prompt: T`Find $k \in \mathbb{R}$ so that $${x} = ${col(aT)}$ and $${y} = ${col(b)}$ are orthogonal.`,
      answer: { type: 'number', expected: kval.valueOf() },
      solution: T`Orthogonal means $${x}\cdot${y} = 0$:
        $$${aT.map((c, i) => (c === 'k' ? `k(${b[i]})` : prod(c, b[i]))).join(' + ')} = ${lc([b[j]], ['k'])}${rest ? ` ${rest < 0 ? '-' : '+'} ${Math.abs(rest)}` : ''} = 0,$$
        so $k = ${ftex(kval)}$.`,
    };
  },
});

def({
  id: '1.3-parallel', section: '1.3', title: 'Are the vectors parallel?', ref: 'Definition of parallel vectors', kind: 'concept',
  generate(r) {
    const k = r.int(2, 4), a = r.nzvec(k, -4, 4);
    const even = a.every(t => t % 2 === 0);
    const c = r.pick([-3, -2, -1, 2, 3, ...(even ? [F(1, 2), F(-1, 2)] : [])]);
    const yes = r.chance();
    const b = a.map(t => F(t).mul(c).valueOf());
    if (!yes) b[r.int(0, k - 1)] += r.pick([-1, 1]);
    const ratios = b.map((t, i) => F(t, a[i]));
    return {
      prompt: T`Are $${x} = ${col(a)}$ and $${y} = ${col(b)}$ parallel?`,
      answer: yesno(yes),
      solution: yes
        ? T`<b>Yes.</b> $${y} = ${lc([c], [x])}$, so they are scalar multiples of one another.`
        : T`<b>No.</b> If $${y} = c${x}$, the ratios $y_i/x_i$ would all agree, but they are $${ratios.map(ftex).join(',\\ ')}$.`,
    };
  },
});

def({
  id: '1.3-algebra', cat: 'theorem', section: '1.3', title: 'Use properties of the dot product', ref: 'Properties of the dot product',
  generate(r) {
    const A = r.int(2, 5), B = r.int(2, 5), C = r.int(-A * B + 1, A * B - 1);
    const p = r.nz(-3, 3), q = r.nz(-3, 3), s = r.nz(-3, 3), t = r.nz(-3, 3);
    const variant = r.int(0, 2);
    let prompt, val, sol;
    if (variant === 0) {
      val = A * A + 2 * C + B * B;
      prompt = T`$\|${x} + ${y}\|^2$`;
      sol = T`$$\|${x}+${y}\|^2 = (${x}+${y})\cdot(${x}+${y}) = \|${x}\|^2 + 2(${x}\cdot${y}) + \|${y}\|^2 = ${A * A} + 2(${C}) + ${B * B} = ${val}.$$`;
    } else if (variant === 1) {
      val = p * s * A * A + (p * t + q * s) * C + q * t * B * B;
      const lhs = T`(${lc([p, q], [x, y])})\cdot(${lc([s, t], [x, y])})`;
      const co = [[p * s, A * A], [p * t + q * s, C], [q * t, B * B]];
      prompt = T`$${lhs}$`;
      sol = T`Expand using the properties of the dot product:
        $$${lhs} = ${lc(co.map(([k]) => k), [T`\|${x}\|^2`, T`(${x}\cdot${y})`, T`\|${y}\|^2`])} = ${co.filter(([k]) => k).map(([k, m]) => prod(k, m)).join(' + ')} = ${val}.$$`;
    } else {
      // ||cx - y||^2 also uses the norm property ||cx||^2 = c^2 ||x||^2.
      const c = r.pick([-3, -2, 2, 3]);
      val = c * c * A * A - 2 * c * C + B * B;
      prompt = T`$\|${c}${x} - ${y}\|^2$`;
      sol = T`$$\|${c}${x} - ${y}\|^2 = (${c}${x} - ${y})\cdot(${c}${x} - ${y}) = ${c * c}\|${x}\|^2 ${c > 0 ? '-' : '+'} ${2 * Math.abs(c)}(${x}\cdot${y}) + \|${y}\|^2
        = ${c * c}(${A * A}) ${c > 0 ? '-' : '+'} ${2 * Math.abs(c)}(${C}) + ${B * B} = ${val}.$$`;
    }
    return {
      prompt: T`Suppose $${x}, ${y} \in \mathbb{R}^n$ satisfy $\|${x}\| = ${A}$, $\|${y}\| = ${B}$ and $${x}\cdot${y} = ${C}$. Compute ${prompt}.`,
      answer: { type: 'number', expected: val },
      solution: sol,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`If $${x}\cdot${y} = 0$, then $${x} = \vec{0}$ or $${y} = \vec{0}$.`, false, T`$${col([1, 0])}\cdot${col([0, 1])} = 0$ but neither vector is zero.`, 'theorem'],
  [T`For all $${x}, ${y} \in \mathbb{R}^n$, $\|${x} + ${y}\| = \|${x}\| + \|${y}\|$.`, false, T`Only the Triangle Inequality $\|${x}+${y}\| \le \|${x}\| + \|${y}\|$ holds in general; try $${col([1, 0])}, ${col([0, 1])}$.`, 'theorem'],
  [T`For all $${x}, ${y} \in \mathbb{R}^n$, $|${x}\cdot${y}| \le \|${x}\|\,\|${y}\|$.`, true, T`This is the Cauchy–Schwarz Inequality.`, 'theorem'],
  [T`$\|-3${x}\| = -3\|${x}\|$ for all $${x} \in \mathbb{R}^n$.`, false, T`$\|c${x}\| = |c|\,\|${x}\|$, so $\|-3${x}\| = 3\|${x}\|$. A norm is never negative.`, 'theorem'],
  [T`$\vec{0}$ is orthogonal to every vector in $\mathbb{R}^n$.`, true, T`$${x}\cdot\vec{0} = 0$ for every $${x}$.`, 'definition'],
  [T`$\vec{0}$ is parallel to every vector in $\mathbb{R}^n$.`, false, T`Parallel is only defined for <i>nonzero</i> vectors.`, 'definition'],
  [T`$${x}\cdot${x} = \|${x}\|^2$ for all $${x} \in \mathbb{R}^n$.`, true, T`This is a property of the dot product.`, 'theorem'],
  [T`The dot product of two vectors in $\mathbb{R}^n$ is a vector in $\mathbb{R}^n$.`, false, T`The dot product is a real number (a scalar).`, 'definition'],
  [T`If $${x}$ is a unit vector then so is $-${x}$.`, true, T`$\|-${x}\| = |-1|\,\|${x}\| = 1$.`, 'theorem'],
  [T`Every nonzero vector has exactly two unit vectors parallel to it.`, true, T`They are $\hat{x}$ and $-\hat{x}$.`, 'theorem'],
  [T`The expression $${x}\cdot(${y}\cdot${z})$ is defined for $${x}, ${y}, ${z} \in ${R(3)}$.`, false, T`$${y}\cdot${z}$ is a scalar, and we cannot dot a vector with a scalar.`, 'definition'],
  [T`$${col([1, 2])}$ and $${col([-2, -4])}$ are parallel.`, true, T`Both are nonzero and $${col([-2, -4])} = -2${col([1, 2])}$.`, 'definition'],
  [T`Two nonzero vectors in $\mathbb{R}^n$ are orthogonal exactly when they are perpendicular.`, true, T`For nonzero vectors, $${x}\cdot${y} = 0$ means $\cos\theta = 0$, that is, $\theta = \frac{\pi}{2}$.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'the norm of x', def: T`the nonnegative real number $\sqrt{x_1^2 + \cdots + x_n^2}$`,
    wrong: [T`the nonnegative real number $x_1^2 + \cdots + x_n^2$`, T`the nonnegative real number $\sqrt{(x_1 + \cdots + x_n)^2}$`,
      T`the nonnegative real number $\sqrt{|x_1| + \cdots + |x_n|}$`] },
  { term: 'a unit vector', excl: ['the normalization of x'], def: T`a vector $${x}$ with $\|${x}\| = 1$`,
    wrong: [T`a vector $${x}$ with $x_1 = \cdots = x_n = 1$`, T`a vector $${x}$ with $x_1 + \cdots + x_n = 1$`,
      T`a vector $${x}$ with exactly one nonzero entry`] },
  { term: 'parallel vectors', def: T`two nonzero vectors that are scalar multiples of one another`,
    wrong: [T`two nonzero vectors with the same norm`, T`two nonzero vectors whose dot product is $0$`,
      T`two nonzero vectors whose dot product is positive`] },
  { term: 'the normalization of x', excl: ['a unit vector'], def: T`the vector $\dfrac{1}{\|${x}\|}${x}$ for nonzero $${x}$`,
    wrong: [T`the vector $\dfrac{1}{\|${x}\|^2}${x}$ for nonzero $${x}$`, T`the vector $\|${x}\|\,${x}$ for nonzero $${x}$`,
      T`the vector $-\dfrac{1}{\|${x}\|}${x}$ for nonzero $${x}$`] },
  { term: 'the dot product of x and y', def: T`the real number $x_1y_1 + \cdots + x_ny_n$`,
    wrong: [T`the vector with entries $x_1y_1, \ldots, x_ny_n$`, T`the real number $(x_1 + \cdots + x_n)(y_1 + \cdots + y_n)$`,
      T`the real number $(x_1y_1 + \cdots + x_ny_n)^2$`] },
  { term: 'orthogonal vectors', def: T`$${x}, ${y} \in \mathbb{R}^n$ with $${x}\cdot${y} = 0$`,
    wrong: [T`$${x}, ${y} \in \mathbb{R}^n$ with $${x}\cdot${y} = 1$`, T`$${x}, ${y} \in \mathbb{R}^n$ with $${x}\cdot${y} = \|${x}\|\,\|${y}\|$`,
      T`$${x}, ${y} \in \mathbb{R}^n$ with $${x} = c${y}$ for some $c \in \mathbb{R}$`] },
  { term: 'the angle between nonzero x and y', def: T`the $\theta \in [0, \pi]$ with $${x}\cdot${y} = \|${x}\|\,\|${y}\|\cos\theta$`,
    wrong: [T`the $\theta \in [0, \pi]$ with $${x}\cdot${y} = \|${x}\|\,\|${y}\|\sin\theta$`, T`the $\theta \in [0, \pi]$ with $${x}\cdot${y} = \cos\theta$`,
      T`the $\theta \in [0, 2\pi)$ with $${x}\cdot${y} = \|${x}\|\,\|${y}\|\cos\theta$`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { name: 'the Triangle Inequality', ctx: NV, group: 'the Triangle Inequality', excl: ['the Properties of the Norm'],
    stmt: T`\|${x} + ${y}\| \le \|${x}\| + \|${y}\|`,
    wrong: [T`\|${x} + ${y}\| \ge \|${x}\| + \|${y}\|`, T`\|${x} + ${y}\| = \|${x}\| + \|${y}\|`, T`|${x}\cdot${y}| \le \|${x}\| + \|${y}\|`] },
  { name: 'the Cauchy–Schwarz Inequality', ctx: NV, group: 'the Cauchy–Schwarz Inequality',
    stmt: T`|${x}\cdot${y}| \le \|${x}\|\,\|${y}\|`,
    wrong: [T`|${x}\cdot${y}| \ge \|${x}\|\,\|${y}\|`, T`${x}\cdot${y} = \|${x}\|\,\|${y}\|`, T`\|${x} + ${y}\| \le \|${x}\|\,\|${y}\|`] },
  { name: 'a property of the norm', ctx: T`${x} \in \mathbb{R}^n`, group: 'the Properties of the Norm',
    stmt: T`\|${x}\| \ge 0, \text{ with equality if and only if } ${x} = \vec{0}`,
    wrong: [T`\|${x}\| > 0 \text{ for every } ${x}`, T`\|${x}\| \ge 0, \text{ with equality if and only if } ${x} \text{ is a unit vector}`, T`\|${x}\| \ge 1 \text{ whenever } ${x} \neq \vec{0}`] },
  { name: 'a property of the norm', ctx: T`${x} \in \mathbb{R}^n \text{ and } c \in \mathbb{R}`, group: 'the Properties of the Norm',
    stmt: T`\|c${x}\| = |c|\,\|${x}\|`,
    wrong: [T`\|c${x}\| = c\,\|${x}\|`, T`\|c${x}\| = c^2\,\|${x}\|`, T`\|c${x}\| = \|${x}\|`] },
  { name: 'a property of the dot product', ctx: T`${x} \in \mathbb{R}^n`, group: 'the Properties of the Dot Product',
    stmt: T`${x}\cdot${x} = \|${x}\|^2`,
    wrong: [T`${x}\cdot${x} = \|${x}\|`, T`${x}\cdot${x} = 1`, T`${x}\cdot${x} = 2\|${x}\|`] },
  { name: 'a property of the dot product', ctx: T`${NV} \text{ and } c \in \mathbb{R}`, group: 'the Properties of the Dot Product',
    stmt: T`(c${x})\cdot${y} = c(${x}\cdot${y}) = ${x}\cdot(c${y})`,
    wrong: [T`(c${x})\cdot(c${y}) = c(${x}\cdot${y})`, T`(c${x})\cdot${y} = c^2(${x}\cdot${y})`, T`(c${x})\cdot${y} = c + ${x}\cdot${y}`] },
  { name: 'the relationship between the dot product and the angle', ctx: T`\text{nonzero } ${x}, ${y} \in ${R(2)} \text{ determining an angle } \theta`,
    stmt: T`${x}\cdot${y} = \|${x}\|\,\|${y}\|\cos\theta`,
    wrong: [T`${x}\cdot${y} = \|${x}\|\,\|${y}\|\sin\theta`, T`${x}\cdot${y} = \cos\theta`, T`\|${x}\|\,\|${y}\| = (${x}\cdot${y})\cos\theta`] },
];

export default { section: '1.3', questions, trueFalse, definitions, theorems };
