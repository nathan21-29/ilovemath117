// Section 7.2: Conjugate and Modulus.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '7.2-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 7.2 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, num, sqrtTex } from '../../util.js';
import { cx, cAdd, cMul, cDiv, cConj, cTex, pTex, mulTex, rc, complexAnswer, mod2, svNum, fz } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const re = z => svNum(z.re), im = z => svNum(z.im);
const bar = t => T`\overline{${t}}`;
// No points on the axes: a conjugate bar over a real number, or a factor of ±1, would be pointless.
const PYTH = [[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6]];

def({
  id: '7.2-conj', section: '7.2', title: 'Conjugate of an expression', ref: 'Properties of conjugates',
  generate(r) {
    const z = rc(r, -5, 5), w = rc(r, -5, 5), prod = r.chance();
    const inner = prod ? cMul(z, w) : cAdd(z, w), v = cConj(inner);
    const exprTex = prod ? mulTex(z, w) : `${pTex(z)} + ${pTex(w)}`;
    return {
      prompt: T`Write $${bar(exprTex)}$ in standard form.`,
      answer: complexAnswer(v),
      solution: T`$${exprTex} = ${cTex(inner)}$, and the conjugate changes the sign of the imaginary part: $$${bar(exprTex)} = ${cTex(v)}.$$
        (Equivalently, the conjugate of a ${prod ? 'product is the product' : 'sum is the sum'} of the conjugates: $${bar(exprTex)} = ${prod ? mulTex(cConj(z), cConj(w)) : `${pTex(cConj(z))} + ${pTex(cConj(w))}`}$.)`,
    };
  },
});

def({
  id: '7.2-modulus', section: '7.2', title: 'Modulus', ref: 'Properties of modulus',
  generate(r) {
    if (r.chance(0.4)) {
      const z = rc(r, -6, 6, { real: true }), m2 = re(z) ** 2 + im(z) ** 2;
      return {
        prompt: T`Compute $|${cTex(z)}|$.`,
        answer: { type: 'number', expected: Math.sqrt(m2) },
        solution: T`$$|${cTex(z)}| = \sqrt{${re(z) < 0 ? `(${re(z)})` : re(z)}^2 + ${im(z) < 0 ? `(${im(z)})` : im(z)}^2} = \sqrt{${m2}}${sqrtTex(m2) === `\\sqrt{${m2}}` ? '' : ` = ${sqrtTex(m2)}`}.$$`,
        hint: T`Type square roots like sqrt(13).`,
      };
    }
    const pick = () => { const [a, b] = r.pick(PYTH); return cx(a * r.pick([1, -1]), b * r.pick([1, -1])); };
    let z, w, v, k, mz, mw, mv, val;
    do {
      z = pick(); w = pick(); v = pick(); k = r.int(1, 3);
      mz = Math.hypot(re(z), im(z)); mw = Math.hypot(re(w), im(w)); mv = Math.hypot(re(v), im(v));
      val = F(mz ** k * mw, mv);
    } while (val.valueOf() > 300);
    const pw = k > 1 ? `^{${k}}` : '';
    return {
      prompt: T`Compute $\left| \dfrac{${k > 1 ? `(${cTex(z)})^{${k}}` : pTex(z)}${bar(cTex(w))}}{${cTex(v)}} \right|$.`,
      answer: { type: 'number', expected: Number(val.valueOf()) },
      solution: T`Use $|zw| = |z||w|$, $|z/w| = |z|/|w|$ and $|${bar('z')}| = |z|$:
        $$\frac{|${cTex(z)}|${pw}\,|${cTex(w)}|}{|${cTex(v)}|} = \frac{${mz}${pw}(${mw})}{${mv}} = ${num(val)}.$$`,
    };
  },
});

def({
  id: '7.2-inverse', section: '7.2', title: 'Inverse using the conjugate', ref: 'Modulus and inverses',
  generate(r) {
    const z = rc(r, -5, 5), d = mod2(z), v = cDiv(cx(1), z);
    return {
      prompt: T`Write $(${cTex(z)})^{-1}$ in standard form.`,
      answer: complexAnswer(v),
      solution: T`$z^{-1} = \dfrac{${bar('z')}}{|z|^2}$: $$\frac{${cTex(cConj(z))}}{${re(z) < 0 ? `(${re(z)})` : re(z)}^2 + ${im(z) < 0 ? `(${im(z)})` : im(z)}^2} = \frac{${cTex(cConj(z))}}{${num(d)}} = ${cTex(v)}.$$`,
    };
  },
});

def({
  id: '7.2-conj-eq', section: '7.2', title: 'Solve an equation involving z̄', ref: 'Properties of conjugates',
  generate(r) {
    let a, b;
    do { a = r.nz(-4, 4); b = r.nz(-4, 4); } while (Math.abs(a) === Math.abs(b));
    const z = rc(r, -5, 5, { real: true }), [x, y] = [re(z), im(z)];
    const c = cx((a + b) * x, (a - b) * y);
    const lhs = `${a === 1 ? '' : a === -1 ? '-' : a}z ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${bar('z')}`;
    return {
      prompt: T`Find $z \in \mathbb{C}$ with $${lhs} = ${cTex(c)}$.`,
      answer: complexAnswer(z),
      solution: T`Write $z = x + yi$, so $${bar('z')} = x - yi$. Then
        $$${lhs} = ${a === 1 ? '' : a === -1 ? '-' : a}(x + yi) ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}(x - yi) = ${a + b}x + ${a - b}yi.$$
        Equating real and imaginary parts with $${cTex(c)}$: $${a + b}x = ${re(c)}$ and $${a - b}y = ${im(c)}$, so $x = ${x}$, $y = ${y}$ and $z = ${cTex(z)}$.`.replace(/\+ -/g, '- ').replace(/ 1x/g, ' x').replace(/ 1y/g, ' y').replace(/-1x/g, '-x').replace(/-1y/g, '-y').replace(/\$1x/g, '$x').replace(/\$1y/g, '$y'),
    };
  },
});

// ---------- True or false ----------

const zw = T`z, w \in \mathbb{C}`;
const trueFalse = [
  [T`For $${zw}$, $${bar('z + w')} = ${bar('z')} + ${bar('w')}$.`, true, T`Conjugation respects sums.`, 'theorem'],
  [T`For $${zw}$, $${bar('zw')} = ${bar('z')}\,${bar('w')}$.`, true, T`Conjugation respects products.`, 'theorem'],
  [T`For $z \in \mathbb{C}$, $z${bar('z')} = |z|^2$.`, true, T`$(x + yi)(x - yi) = x^2 + y^2$.`, 'theorem'],
  [T`For $z \in \mathbb{C}$, $z + ${bar('z')} = 2\operatorname{Im}(z)$.`, false, T`$z + ${bar('z')} = 2\operatorname{Re}(z)$; it is $z - ${bar('z')}$ that equals $2i\operatorname{Im}(z)$.`, 'theorem'],
  [T`$z \in \mathbb{R}$ if and only if $z = ${bar('z')}$.`, true, T`$x + yi = x - yi$ exactly when $y = 0$.`, 'theorem'],
  [T`For $${zw}$, $|z + w| = |z| + |w|$.`, false, T`Only $|z + w| \le |z| + |w|$ (the Triangle Inequality); e.g. $|1 + (-1)| = 0 < 2$.`, 'theorem'],
  [T`For $${zw}$, $|zw| = |z||w|$.`, true, T`The modulus is multiplicative.`, 'theorem'],
  [T`For $z \in \mathbb{C}$, $|${bar('z')}| = |z|$.`, true, T`$x^2 + (-y)^2 = x^2 + y^2$.`, 'theorem'],
  [T`For $z \neq 0$, $z^{-1} = \dfrac{${bar('z')}}{|z|^2}$.`, true, T`$z \cdot ${bar('z')}/|z|^2 = |z|^2/|z|^2 = 1$.`, 'theorem'],
  [T`For $z \in \mathbb{C}$, $|z|^2 = z^2$.`, false, T`$|z|^2 = z${bar('z')}$, which differs from $z^2$ unless $z$ is real: $|i|^2 = 1$ but $i^2 = -1$.`, 'theorem'],
  [T`For $z \in \mathbb{C}$, $z - ${bar('z')} = 2\operatorname{Im}(z)$.`, false, T`$z - ${bar('z')} = 2i\operatorname{Im}(z)$: for $z = i$, $z - ${bar('z')} = 2i$, not $2$.`, 'theorem'],
  [T`A complex number $z$ is purely imaginary if and only if $${bar('z')} = z$.`, false, T`$${bar('z')} = z$ exactly when $z$ is real; $z$ is purely imaginary if and only if $${bar('z')} = -z$.`, 'theorem'],
  [T`For $${zw}$, $|z - w| = |z| - |w|$.`, false, T`$|0 - 1| = 1$ but $|0| - |1| = -1$; the modulus is never negative.`, 'theorem'],
  [T`The modulus of $z = x + yi$ is $x^2 + y^2$.`, false, T`$|z| = \sqrt{x^2 + y^2}$.`, 'definition'],
  [T`The conjugate of $z = x + yi$ is $${bar('z')} = -x + yi$.`, false, T`$${bar('z')} = x - yi$: only the imaginary part changes sign.`, 'definition'],
  [T`Geometrically, $${bar('z')}$ is the reflection of $z$ in the real axis.`, true, T`$(x, y) \mapsto (x, -y)$.`, 'definition'],
  [T`The modulus of $z = x + yi$ is the nonnegative real number $\sqrt{x^2 + y^2}$.`, true, T`That is the definition of $|z|$.`, 'definition'],
  [T`$|z|$ is the distance from $0$ to $z$ in the complex plane.`, true, T`$z = x + yi$ is the point $(x, y)$, at distance $\sqrt{x^2 + y^2} = |z|$ from the origin.`, 'definition'],
  [T`The conjugate of a real number $x$ is $-x$.`, false, T`$x = x + 0i$, so its conjugate is $x - 0i = x$.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'the complex conjugate of $z = x + yi$', def: T`the complex number $x - yi$`,
    wrong: [T`the complex number $-x + yi$`, T`the complex number $-x - yi$`, T`the complex number $y + xi$`] },
  { term: 'the modulus of $z = x + yi$', def: T`the nonnegative real number $\sqrt{x^2 + y^2}$`,
    wrong: [T`the nonnegative real number $x^2 + y^2$`, T`the nonnegative real number $|x| + |y|$`, T`the nonnegative real number $\sqrt{(x + y)^2}$`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { name: 'part of the properties of conjugates', ctx: zw, group: 'properties of conjugates',
    stmt: T`${bar('zw')} = ${bar('z')}\,${bar('w')} \quad\text{and}\quad z${bar('z')} = \operatorname{Re}(z)^2 + \operatorname{Im}(z)^2`,
    wrong: [T`${bar('zw')} = ${bar('z')}\,w \quad\text{and}\quad z${bar('z')} = \operatorname{Re}(z)^2 + \operatorname{Im}(z)^2`, T`${bar('zw')} = ${bar('z')}\,${bar('w')} \quad\text{and}\quad z${bar('z')} = \operatorname{Re}(z)^2 - \operatorname{Im}(z)^2`, T`${bar('zw')} = -${bar('z')}\,${bar('w')} \quad\text{and}\quad z${bar('z')} = \operatorname{Re}(z)^2 + \operatorname{Im}(z)^2`] },
  { name: 'the Triangle Inequality', ctx: zw, group: 'properties of modulus',
    stmt: T`|z + w| \le |z| + |w|`, wrong: [T`|z + w| = |z| + |w|`, T`|z + w| \ge |z| + |w|`, T`|z + w| \le |z||w|`] },
  { name: 'part of the properties of modulus', ctx: zw, group: 'properties of modulus',
    stmt: T`|zw| = |z||w| \quad\text{and}\quad z${bar('z')} = |z|^2`, wrong: [T`|zw| = |z| + |w| \quad\text{and}\quad z${bar('z')} = |z|^2`, T`|zw| = |z||w| \quad\text{and}\quad z${bar('z')} = |z|`, T`|zw| = |z||w| \quad\text{and}\quad z + ${bar('z')} = |z|^2`] },
];

export default { section: '7.2', questions, trueFalse, definitions, theorems };
