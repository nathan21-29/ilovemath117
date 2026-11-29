// Section 7.5: Complex nth Roots.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '7.5-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: none new in this section,
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 7.5 or earlier.
// "Find all roots" answers accept the roots in any order.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, mc, num } from '../../util.js';
import { cx, cMul, cTex, complexSetAnswer, svNum, svTex, Sv, fromPolar, angTex, expTex, principal, trig, rc } from './shared.js';

const questions = [];
const def = q => questions.push(q);

def({
  id: '7.5-sqrt', section: '7.5', title: 'Square roots by equating parts', ref: 'Complex nth roots',
  generate(r) {
    const z = rc(r, -6, 6, { imag: false }), w = cMul(z, z), [a, b] = [svNum(z.re), svNum(z.im)], [u, v] = [svNum(w.re), svNum(w.im)];
    const neg = cx(-a, -b), [zp, zm] = a > 0 ? [z, neg] : [neg, z], A = Math.abs(a);
    return {
      prompt: T`Find all $z \in \mathbb{C}$ with $z^2 = ${cTex(w)}$.`,
      answer: complexSetAnswer([z, neg]),
      solution: T`Let $z = a + bi$. Then $z^2 = (a^2 - b^2) + 2abi = ${cTex(w)}$, so $a^2 - b^2 = ${u}$ and $2ab = ${v}$.
        ${T`From the second equation $b = \frac{${v / 2}}{a}$; substituting gives $a^4 ${u < 0 ? '+' : '-'} ${Math.abs(u)}a^2 - ${(v / 2) ** 2} = 0$, that is, $(a^2 - ${a * a})(a^2 + ${b * b}) = 0$. As $a$ is real, $a^2 + ${b * b} > 0$, so $a^2 = ${a * a}$ and $a = \pm ${A}$.`}
        Then $b = \frac{${v / 2}}{a}$ gives $b = ${svNum(zp.im)}$ when $a = ${A}$ and $b = ${svNum(zm.im)}$ when $a = -${A}$, so the solutions are $z = ${cTex(zp)}$ and $z = ${cTex(zm)}$.`.replace(/a\^4 \+ 0a\^2/, 'a^4').replace(/a\^4 - 0a\^2/, 'a^4'),
    };
  },
});

def({
  id: '7.5-nth-roots', section: '7.5', title: 'All nth roots', ref: 'Complex nth roots',
  generate(r) {
    const n = r.pick([2, 3, 3, 4, 4]), rho = r.pick([1, 2]);
    // A first root at an angle whose n-fold rotations stay at multiples of π/6 or π/4.
    const alpha = n === 3 ? F(r.int(0, 11), 6) : r.chance() ? F(r.int(0, 11), 6) : F(r.int(0, 7), 4);
    const phi = principal(alpha.mul(n)), R = rho ** n;
    const w = fromPolar(Sv(R), phi);
    const roots = Array.from({ length: n }, (_, k) => phi.add(2 * k).div(n)).map(t => ({ t, z: fromPolar(Sv(rho), t) }));
    return {
      prompt: T`Find all complex numbers $z$ with $z^{${n}} = ${cTex(w)}$, in standard form.`,
      answer: complexSetAnswer(roots.map(x => x.z)),
      solution: T`In exponential form, $${cTex(w)} = ${expTex(`${R}`, phi)}$. The ${n} roots are
        $$z_k = ${R}^{1/${n}}e^{i\frac{${angTex(phi)} + 2k\pi}{${n}}} = ${rho === 1 ? '' : rho}e^{i\frac{${angTex(phi)} + 2k\pi}{${n}}}, \quad k = 0, ${n === 2 ? '1' : n === 3 ? '1, 2' : '1, 2, 3'}:$$
        <ul>${roots.map((x, k) => { const [c, s] = trig(x.t); return `<li>$k = ${k}$: $${expTex(`${rho}`, x.t)} = ${rho === 1 ? '' : `${rho}\\left(${cTex(cx(c, s))}\\right) = `}${cTex(x.z)}$</li>`; }).join('')}</ul>`,
      hint: T`Write the right side as $Re^{i\varphi}$; the roots are $R^{1/n}e^{i(\varphi + 2k\pi)/n}$.`,
    };
  },
});

def({
  id: '7.5-count', section: '7.5', title: 'How many nth roots?', ref: 'Complex nth roots', kind: 'concept',
  generate(r) {
    // Sometimes w = 0, so that the hypothesis w ≠ 0 of the nth roots theorem matters.
    const n = r.int(2, 9), zero = r.chance(0.2), w = zero ? cx(0) : rc(r, -5, 5, { real: true });
    const prompt = T`How many distinct complex numbers $z$ satisfy $z^{${n}} = ${cTex(w)}$?`;
    if (zero) return {
      prompt,
      answer: mc(r, `$1$`, [`$${n}$`, `$0$`, 'Infinitely many']),
      solution: T`If $z^{${n}} = 0$ then $|z|^{${n}} = |z^{${n}}| = 0$, so $|z| = 0$ and $z = 0$. Only $z = 0$ works: there is $1$ solution. (The count of $n$ distinct $n$th roots is for a <i>nonzero</i> number.)`,
    };
    return {
      prompt,
      answer: mc(r, `$${n}$`, [...r.sample([...new Set([`$1$`, `$${2 * n}$`, `$${n - 1}$`])].filter(o => o !== `$${n}$`), 2), 'Infinitely many']),
      solution: T`A nonzero complex number has exactly $n$ distinct $n$th roots, so there are $${n}$. (They lie evenly spaced on a circle centred at $0$.)`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`A nonzero complex number has exactly $n$ distinct $n$th roots.`, true, T`They are $R^{1/n}e^{i(\varphi + 2k\pi)/n}$ for $k = 0, 1, \ldots, n - 1$.`, 'theorem'],
  [T`The $n$th roots of a nonzero complex number lie evenly spaced on a circle centred at $0$.`, true, T`They all have modulus $R^{1/n}$ and consecutive arguments differ by $2\pi/n$.`, 'theorem'],
  [T`$z^2 = -4$ has exactly one solution, $z = 2i$.`, false, T`It has two solutions: $2i$ and $-2i$.`, 'theorem'],
  [T`If $w = Re^{i\varphi} \neq 0$, the $n$th roots of $w$ are $R^{1/n}e^{i\frac{\varphi + 2k\pi}{n}}$ for $k = 0, 1, \ldots, n - 1$.`, true, T`This is the formula for complex $n$th roots.`, 'theorem'],
  [T`If $w = Re^{i\varphi} \neq 0$, the $n$th roots of $w$ are $R^{n}e^{i(n\varphi + 2k\pi)}$.`, false, T`Take the $n$th root of $R$ and divide the angles by $n$: $R^{1/n}e^{i(\varphi + 2k\pi)/n}$.`, 'theorem'],
  [T`The cube roots of $1$ are $1$, $-\frac{1}{2} + \frac{\sqrt{3}}{2}i$ and $-\frac{1}{2} - \frac{\sqrt{3}}{2}i$.`, true, T`$e^{i\cdot 0}$, $e^{i2\pi/3}$ and $e^{i4\pi/3}$.`, 'theorem'],
  [T`If $w = Re^{i\varphi} \neq 0$, every $n$th root of $w$ has modulus $R$.`, false, T`Each $n$th root has modulus $R^{1/n}$, since $|z|^n = |z^n| = R$.`, 'theorem'],
  [T`The only complex numbers $z$ with $z^4 = 1$ are $1$ and $-1$.`, false, T`There are four: $1$, $i$, $-1$ and $-i$ (note $i^4 = 1$).`, 'theorem'],
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the formula for complex nth roots', ctx: T`$w = Re^{i\varphi} \neq 0$ and a positive integer $n$`, group: 'complex nth roots',
    stmt: T`There are exactly $n$ distinct $n$th roots of $w$: $z_k = R^{1/n}e^{i\frac{\varphi + 2k\pi}{n}}$ for $k = 0, 1, \ldots, n - 1$.`,
    wrong: [T`There is exactly one $n$th root of $w$: $z = R^{1/n}e^{i\varphi/n}$.`, T`There are exactly $n$ distinct $n$th roots of $w$: $z_k = R^{n}e^{i(n\varphi + 2k\pi)}$ for $k = 0, 1, \ldots, n - 1$.`, T`There are infinitely many $n$th roots of $w$: $z_k = R^{1/n}e^{i\frac{\varphi + 2k\pi}{n}}$ for every integer $k$, all distinct.`] },
];

export default { section: '7.5', questions, trueFalse, definitions: [], theorems };
