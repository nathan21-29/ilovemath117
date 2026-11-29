// Section 7.1: Basic Operations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '7.1-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 7.1 or earlier. Division is
// done by multiplying by x - yi (the word "conjugate" is introduced in 7.2).
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, mc, num } from '../../util.js';
import { cx, cAdd, cSub, cMul, cDiv, cConj, cPow, cTex, pTex, mulTex, rc, complexAnswer, mod2, svNum } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const re = z => svNum(z.re), im = z => svNum(z.im);

def({
  id: '7.1-arith', section: '7.1', title: 'Add, subtract or multiply complex numbers', ref: 'Complex arithmetic',
  generate(r) {
    const z = rc(r), w = rc(r), op = r.pick(['+', '-', '·', '·']);
    const v = op === '+' ? cAdd(z, w) : op === '-' ? cSub(z, w) : cMul(z, w);
    const [x, y, u, s] = [re(z), im(z), re(w), im(w)];
    const work = op === '·'
      ? T`${mulTex(z, w)} = (${x})(${u}) + (${x})(${s})i + (${y})(${u})i + (${y})(${s})i^2 = (${x * u} ${y * s >= 0 ? '-' : '+'} ${Math.abs(y * s)}) + (${x * s + y * u})i = ${cTex(v)}`
      : T`${pTex(z)} ${op} ${pTex(w)} = (${x} ${op} ${u < 0 ? `(${u})` : u}) + (${y} ${op} ${s < 0 ? `(${s})` : s})i = ${cTex(v)}`;
    return {
      prompt: T`Let $z = ${cTex(z)}$ and $w = ${cTex(w)}$. Compute $${op === '·' ? 'zw' : `z ${op} w`}$ in standard form.`,
      answer: { ...complexAnswer(v), lhs: op === '·' ? 'zw' : `z ${op} w` },
      solution: T`$$${work}.$$${op === '·' ? T` (Use $i^2 = -1$.)` : ''}`,
    };
  },
});

def({
  id: '7.1-divide', section: '7.1', title: 'Divide complex numbers', ref: 'Complex division',
  generate(r) {
    const z = rc(r, -6, 6, { real: true });
    let w; do w = rc(r, -4, 4); while (Math.abs(re(w)) + Math.abs(im(w)) === 1); // not ±1 or ±i
    const v = cDiv(z, w), wb = cConj(w);
    const top = cMul(z, wb), d = mod2(w);
    return {
      prompt: T`Write $\dfrac{${cTex(z)}}{${cTex(w)}}$ in standard form.`,
      answer: complexAnswer(v),
      solution: T`Multiply the numerator and denominator by $${cTex(wb)}$:
        $$\frac{${cTex(z)}}{${cTex(w)}} \cdot \frac{${cTex(wb)}}{${cTex(wb)}} = \frac{${cTex(top)}}{${re(w) < 0 ? `(${re(w)})` : re(w)}^2 + ${im(w) < 0 ? `(${im(w)})` : im(w)}^2} = \frac{${cTex(top)}}{${num(d)}} = ${cTex(v)}.$$`,
    };
  },
});

def({
  id: '7.1-parts', section: '7.1', title: 'Real and imaginary parts', ref: 'Real and imaginary parts', kind: 'concept',
  generate(r) {
    // A real product would make the distractor 0i equal to the answer 0.
    let z, w, v;
    do { z = rc(r); w = rc(r); v = cMul(z, w); } while (im(v) === 0);
    const which = r.pick(['Re', 'Im']);
    const a = re(v), b = im(v), right = which === 'Re' ? a : b;
    const opts = [...new Set([which === 'Re' ? String(b) : cTex(cx(0, b)), String(which === 'Re' ? b : a), String(-right), String(a + b), String(right + 2), String(right - 2)])].filter(o => o !== String(right));
    return {
      prompt: T`Let $z = ${mulTex(z, w)}$. What is $\operatorname{${which}}(z)$?`,
      answer: mc(r, `$${right}$`, opts.slice(0, 3).map(o => `$${o}$`)),
      solution: T`$z = ${cTex(v)}$, so $\operatorname{Re}(z) = ${a}$ and $\operatorname{Im}(z) = ${b}$. The imaginary part is a real number: it is $${b}$, not $${cTex(cx(0, b))}$.`,
    };
  },
});

def({
  id: '7.1-power-i', section: '7.1', title: 'Powers of i', ref: 'Integer powers of complex numbers',
  generate(r) {
    const k = r.chance(0.25) ? -r.int(1, 9) : r.int(5, 60), m = ((k % 4) + 4) % 4;
    const v = [cx(1), cx(0, 1), cx(-1), cx(0, -1)][m];
    return {
      prompt: T`Write $i^{${k}}$ in standard form.`,
      answer: complexAnswer(v),
      solution: T`Since $i^4 = 1$, powers of $i$ repeat every $4$: $i^0 = 1$, $i^1 = i$, $i^2 = -1$, $i^3 = -i$. ${k < 0 ? T`Here $i^{${k}} = i^{${k}}\cdot (i^4)^{${Math.ceil(-k / 4)}} = i^{${k + 4 * Math.ceil(-k / 4)}}$` : T`Here $${k} = 4(${Math.floor(k / 4)}) + ${m}$, so $i^{${k}} = (i^4)^{${Math.floor(k / 4)}}i^{${m}} = i^{${m}}$`} $= ${cTex(v)}$.`,
    };
  },
});

def({
  id: '7.1-solve', section: '7.1', title: 'Solve a linear equation in z', ref: 'Complex division',
  generate(r) {
    let a; do a = rc(r, -4, 4); while (Math.abs(re(a)) + Math.abs(im(a)) === 1); // not ±1 or ±i
    const z = rc(r, -5, 5, { real: true }), c = rc(r, -6, 6, { real: true });
    const d = cAdd(cMul(a, z), c), rhs = cSub(d, c), ct = cTex(c);
    // A one-term constant is written "- 5" or "- 4i", not "+ (-5)".
    const cTerm = / [+-] /.test(ct) ? `+ (${ct})` : ct.startsWith('-') ? `- ${ct.slice(1)}` : `+ ${ct}`;
    return {
      prompt: T`Solve $${pTex(a)}z ${cTerm} = ${cTex(d)}$ for $z \in \mathbb{C}$, in standard form.`,
      answer: complexAnswer(z),
      solution: T`Subtract: $${pTex(a)}z = ${cTex(rhs)}$. Divide by multiplying top and bottom by $${cTex(cConj(a))}$:
        $$z = \frac{${cTex(rhs)}}{${cTex(a)}} = \frac{${cTex(cMul(rhs, cConj(a)))}}{${num(mod2(a))}} = ${cTex(z)}.$$`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`$\operatorname{Im}(3 - 4i) = -4i$.`, false, T`The imaginary part is the real number $-4$.`, 'definition'],
  [T`$\operatorname{Re}(z)$ and $\operatorname{Im}(z)$ are real numbers for every $z \in \mathbb{C}$.`, true, T`For $z = x + yi$ they are $x, y \in \mathbb{R}$.`, 'definition'],
  [T`A complex number $z$ is purely imaginary if $\operatorname{Re}(z) = 0$.`, true, T`That is the definition.`, 'definition'],
  [T`Two complex numbers are equal if and only if they have the same real parts and the same imaginary parts.`, true, T`That is the definition of equality.`, 'definition'],
  [T`$(x + yi)(u + vi) = (xu - yv) + (xv + yu)i$ for all $x, y, u, v \in \mathbb{R}$.`, true, T`Expand and use $i^2 = -1$.`, 'definition'],
  [T`$(x + yi)(u + vi) = xu + yvi$ for all $x, y, u, v \in \mathbb{R}$.`, false, T`$(x + yi)(u + vi) = (xu - yv) + (xv + yu)i$; e.g. $i \cdot i = -1$, not $0$.`, 'definition'],
  [T`Every real number is a complex number.`, true, T`$x = x + 0i$.`, 'definition'],
  [T`For $z \neq 0$, $z^{-1} = \frac{1}{z}$ and $z^0 = 1$.`, true, T`That is how integer powers are defined.`, 'definition'],
  [T`$i^2 = 1$.`, false, T`$i^2 = -1$.`, 'definition'],
  [T`A complex number $z$ is purely imaginary if $\operatorname{Im}(z) = 0$.`, false, T`$\operatorname{Im}(z) = 0$ makes $z$ real; $z$ is purely imaginary when $\operatorname{Re}(z) = 0$.`, 'definition'],
  [T`Two complex numbers are equal if they have the same real parts.`, false, T`Their imaginary parts must also agree: $1 + i \neq 1 - i$.`, 'definition'],
  [T`$(x + yi) - (u + vi) = (x - u) + (y + v)i$ for all $x, y, u, v \in \mathbb{R}$.`, false, T`Subtract both parts: $(x + yi) - (u + vi) = (x - u) + (y - v)i$.`, 'definition'],
  [T`Multiplication of complex numbers is commutative: $uv = vu$ for all $u, v \in \mathbb{C}$.`, true, T`This is one of the properties of arithmetic in $\mathbb{C}$.`, 'theorem'],
  [T`For $u, v, z \in \mathbb{C}$, $z(u + v) = zu + zv$.`, true, T`The distributive law holds in $\mathbb{C}$.`, 'theorem'],
  [T`For $u, v, z \in \mathbb{C}$, $(uv)z = u(vz)$.`, true, T`Multiplication in $\mathbb{C}$ is associative.`, 'theorem'],
  [T`Subtraction of complex numbers is commutative: $u - v = v - u$ for all $u, v \in \mathbb{C}$.`, false, T`$u - v = -(v - u)$; e.g. $i - 0 = i$ but $0 - i = -i$.`, 'theorem'],
  [T`Every $z \in \mathbb{C}$ has a multiplicative inverse $z^{-1}$ with $z^{-1}z = 1$.`, false, T`Only $z \neq 0$ does: $0 \cdot w = 0$ for every $w$.`, 'theorem'],
  [T`For all nonzero $u, v \in \mathbb{C}$ with $u + v \neq 0$, $(u + v)^{-1} = u^{-1} + v^{-1}$.`, false, T`Take $u = v = 1$: $(1 + 1)^{-1} = \frac{1}{2}$ but $1^{-1} + 1^{-1} = 2$.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'the real part of $z = x + yi$', def: T`the real number $x$`, excl: ['the imaginary part of $z = x + yi$'],
    wrong: [T`the real number $y$`, T`the real number $x + y$`, T`the complex number $x + yi$`] },
  { term: 'the imaginary part of $z = x + yi$', def: T`the real number $y$`, excl: ['the real part of $z = x + yi$'],
    wrong: [T`the complex number $yi$`, T`the real number $x$`, T`the real number $-y$`] },
  { term: 'a purely imaginary number', def: T`a complex number $z$ with $\operatorname{Re}(z) = 0$`,
    wrong: [T`a complex number $z$ with $\operatorname{Im}(z) = 0$`, T`a complex number $z$ with $\operatorname{Re}(z) = \operatorname{Im}(z)$`, T`a complex number $z$ with $\operatorname{Im}(z) \neq 0$`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { name: 'part of the properties of arithmetic in ℂ', ctx: T`u, v, z \in \mathbb{C}`, group: 'properties of arithmetic in ℂ',
    stmt: T`z(u + v) = zu + zv \quad\text{and}\quad uv = vu`, wrong: [T`z(u + v) = zu + v \quad\text{and}\quad uv = vu`, T`z(u + v) = zu + zv \quad\text{and}\quad uv = -vu`, T`z(u + v) = zu + zv \quad\text{and}\quad u - v = v - u`] },
  { name: 'part of the properties of arithmetic in ℂ', ctx: T`u, v, z \in \mathbb{C}`, group: 'properties of arithmetic in ℂ',
    stmt: T`(u + v) + z = u + (v + z) \quad\text{and}\quad z + (-z) = 0`, wrong: [T`(u + v) + z = u + (v + z) \quad\text{and}\quad z + (-z) = z`, T`(u + v)z = u + vz \quad\text{and}\quad z + (-z) = 0`, T`(u - v) - z = u - (v - z) \quad\text{and}\quad z + (-z) = 0`] },
  { name: 'part of the properties of arithmetic in ℂ', ctx: T`z \in \mathbb{C}`, group: 'properties of arithmetic in ℂ',
    stmt: T`z(1) = z, \text{ and } z^{-1}z = 1 \text{ if } z \neq 0`, wrong: [T`z(1) = z, \text{ and } z^{-1}z = 1 \text{ for every } z`, T`z(0) = z, \text{ and } z^{-1}z = 1 \text{ if } z \neq 0`, T`z(1) = 1, \text{ and } z^{-1}z = z \text{ if } z \neq 0`] },
];

export default { section: '7.1', questions, trueFalse, definitions, theorems };
