// Section 7.3: Polar Form (powers of complex numbers, complex exponential form).
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '7.3-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 7.3 or earlier. Angles are
// multiples of π/6 and π/4, so every answer has an exact standard form.
// Polar answers (r, θ) accept any argument θ + 2kπ.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, num, near } from '../../util.js';
import {
  cx, cMul, cTex, complexAnswer, cNum, svNum, svTex, Sv, svMul, fz,
  trig, angTex, argTex, polarTex, expTex, fromPolar, principal,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

/** A "nice" point: a radius r (a + b√s) and angle t (a Fraction of π) giving small standard-form parts. */
function nice(r) {
  const fam = r.pick(['quarter', 'sixth', 'axis']), c = r.int(1, 3);
  if (fam === 'quarter') return { r: Sv(0, c, 2), rTex: c === 1 ? T`\sqrt{2}` : T`${c}\sqrt{2}`, t: F(r.pick([1, 3, 5, 7, -1, -3]), 4) };
  if (fam === 'sixth') return { r: Sv(2 * c), rTex: `${2 * c}`, t: F(r.pick([1, 2, 4, 5, 7, 8, 10, 11, -1, -2, -4, -5]), 6) };
  return { r: Sv(c + 1), rTex: `${c + 1}`, t: F(r.pick([0, 1, 2, 3, -1]), 2) };
}
const polarCheck = (rr, t) => vals => {
  const [r, th] = vals, k = (th - t) / (2 * Math.PI);
  const okR = near(r, rr), okT = near(k, Math.round(k));
  return { ok: okR && okT, marks: [okR, okT], msg: okR && !okT ? 'Your radius is right, but that angle is not an argument of this number.' : undefined };
};
const thetaNum = t => Number(fz(t).valueOf()) * Math.PI;

def({
  id: '7.3-to-standard', section: '7.3', title: 'Polar or exponential form to standard form', ref: 'Polar form',
  generate(r) {
    const { r: rad, rTex, t } = nice(r), v = fromPolar(rad, t), [c, s] = trig(t), exp = r.chance(0.4);
    return {
      prompt: T`Write $z = ${exp ? expTex(rTex, t) : polarTex(rTex, t)}$ in standard form.`,
      answer: complexAnswer(v),
      solution: T`${exp ? T`By definition $e^{i\theta} = \cos\theta + i\sin\theta$. ` : ''}$\cos ${argTex(t)} = ${svTex(c)}$ and $\sin ${argTex(t)} = ${svTex(s)}$, so
        $$z = ${rTex === '1' ? '' : rTex}\left(${cTex(cx(c, s))}\right) = ${cTex(v)}.$$`,
      hint: T`Type surds like sqrt(3) or 2sqrt(2).`,
    };
  },
});

def({
  id: '7.3-to-polar', section: '7.3', title: 'Standard form to polar form', ref: 'Polar form',
  generate(r) {
    const { r: rad, rTex, t } = nice(r), v = fromPolar(rad, t), p = principal(t), [c, s] = trig(p);
    return {
      prompt: T`Write $z = ${cTex(v)}$ in polar form $z = r(\cos\theta + i\sin\theta)$: give $r$ and an argument $\theta$ (in radians).`,
      answer: { type: 'numbers', labels: ['r', T`\theta`], expected: [svNum(rad), thetaNum(p)], check: polarCheck(svNum(rad), thetaNum(p)) },
      solution: T`$r = |z| = ${rTex}$. Then $\cos\theta = \frac{\operatorname{Re}(z)}{r} = ${svTex(c)}$ and $\sin\theta = \frac{\operatorname{Im}(z)}{r} = ${svTex(s)}$, so $\theta = ${angTex(p)}$ (or $${angTex(p)} + 2k\pi$ for any integer $k$):
        $$z = ${polarTex(rTex, p)}.$$`,
      hint: T`Type angles like pi/3 or -3pi/4, and surds like 2sqrt(2).`,
    };
  },
});

def({
  id: '7.3-multiply', section: '7.3', title: 'Multiply or divide in polar form', ref: 'Multiplication in polar form',
  generate(r) {
    // Arguments in (0, 2π), as the notes normally choose them.
    const arg = () => { const d = r.pick([3, 4, 6]); return F(r.int(1, 2 * d - 1), d); };
    const div = r.chance(0.35), r1 = r.int(1, 6), r2 = r.int(div ? 2 : 1, 6), t1 = arg(), t2 = arg();
    const R = div ? F(r1, r2) : F(r1 * r2), th = div ? t1.sub(t2) : t1.add(t2);
    const exp = r.chance();
    const fz1 = exp ? expTex(`${r1}`, t1) : polarTex(`${r1}`, t1), fz2 = exp ? expTex(`${r2}`, t2) : polarTex(`${r2}`, t2);
    return {
      prompt: T`Let $z_1 = ${fz1}$ and $z_2 = ${fz2}$. Write $${div ? T`\dfrac{z_1}{z_2}` : T`z_1z_2`}$ in the form $r(\cos\theta + i\sin\theta)$: give $r$ and an argument $\theta$ (in radians).`,
      answer: { type: 'numbers', labels: ['r', T`\theta`], expected: [Number(R.valueOf()), thetaNum(th)], check: polarCheck(Number(R.valueOf()), thetaNum(th)) },
      solution: T`${div ? 'Divide the radii and subtract the arguments' : 'Multiply the radii and add the arguments'}:
        $$r = ${div ? T`\frac{${r1}}{${r2}}` : T`${r1}(${r2})`}${div && num(R) === T`\frac{${r1}}{${r2}}` ? '' : ` = ${num(R)}`}, \qquad \theta = ${angTex(t1)} ${div ? '-' : '+'} ${angTex(t2)} = ${angTex(th)}.$$
        (Any $\theta + 2k\pi$ is also an argument.)`,
      hint: T`Type angles like 7pi/6.`,
    };
  },
});

def({
  id: '7.3-de-moivre', section: '7.3', title: "Powers with de Moivre's Theorem", ref: "de Moivre's Theorem",
  generate(r) {
    let rad, rTex, t, n, rn;
    do {
      ({ r: rad, rTex, t } = nice(r)); n = r.int(3, 8);
      rn = Sv(1); for (let k = 0; k < n; k++) rn = svMul(rn, rad);
    } while (svNum(rn) > 300 || Number(t.mul(2).d) === 1); // a real or purely imaginary base needs no de Moivre
    const z = fromPolar(rad, t);
    const nt = t.mul(n), v = fromPolar(rn, nt), p = principal(nt), [c, s] = trig(p);
    return {
      prompt: T`Use de Moivre's Theorem to write $(${cTex(z)})^{${n}}$ in standard form.`,
      answer: complexAnswer(v),
      solution: T`In polar form, $${cTex(z)} = ${polarTex(rTex, t)}$. By de Moivre's Theorem,
        $$(${cTex(z)})^{${n}} = (${rTex})^{${n}}\left(\cos ${argTex(nt)} + i\sin ${argTex(nt)}\right) = ${svTex(rn)}\left(${cTex(cx(c, s))}\right) = ${cTex(v)}.$$`,
      hint: T`Type surds like 16sqrt(3).`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`Every nonzero complex number has exactly one argument.`, false, T`If $\theta$ is an argument, so is $\theta + 2k\pi$ for every integer $k$.`, 'definition'],
  [T`In the polar form $z = r(\cos\theta + i\sin\theta)$, $r = |z|$.`, true, T`The radius is the modulus.`, 'definition'],
  [T`$e^{i\theta} = \cos\theta + i\sin\theta$.`, true, T`That is how $e^{i\theta}$ is defined.`, 'definition'],
  [T`$e^{i\pi} = 1$.`, false, T`$e^{i\pi} = \cos\pi + i\sin\pi = -1$.`, 'definition'],
  [T`$|e^{i\theta}| = 1$ for every real $\theta$.`, true, T`$\cos^2\theta + \sin^2\theta = 1$.`, 'theorem'],
  [T`To multiply two complex numbers in polar form, multiply their radii and add their arguments.`, true, T`$r_1e^{i\theta_1}r_2e^{i\theta_2} = r_1r_2e^{i(\theta_1 + \theta_2)}$.`, 'theorem'],
  [T`To multiply two complex numbers in polar form, multiply their radii and multiply their arguments.`, false, T`The arguments are <i>added</i>.`, 'theorem'],
  [T`If $z = r(\cos\theta + i\sin\theta) \neq 0$, then $z^n = r^n(\cos n\theta + i\sin n\theta)$ for every integer $n$.`, true, T`This is de Moivre's Theorem.`, 'theorem'],
  [T`If $z = r(\cos\theta + i\sin\theta)$, then $z^n = nr(\cos\theta^n + i\sin\theta^n)$ for every integer $n \ge 2$.`, false, T`$z^n = r^n(\cos n\theta + i\sin n\theta)$.`, 'theorem'],
  [T`To divide two complex numbers in polar form, divide their radii and divide their arguments.`, false, T`The arguments are <i>subtracted</i>: $\frac{r_1e^{i\theta_1}}{r_2e^{i\theta_2}} = \frac{r_1}{r_2}e^{i(\theta_1 - \theta_2)}$.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'the polar form of $z$', def: T`$z = r(\cos\theta + i\sin\theta)$ with $r = |z|$ and $\theta$ an argument of $z$`,
    wrong: [T`$z = r(\sin\theta + i\cos\theta)$ with $r = |z|$ and $\theta$ an argument of $z$`, T`$z = r(\cos\theta + i\sin\theta)$ with $r = |z|^2$ and $\theta$ an argument of $z$`, T`$z = r + \theta i$ with $r = |z|$ and $\theta$ an argument of $z$`] },
  { term: 'the complex exponential form of $z$', def: T`$z = re^{i\theta}$, where $z = r(\cos\theta + i\sin\theta)$ is a polar form of $z$`,
    quote: T`$z = re^{i\theta}$ with $r = |z|$ and $\theta$ an argument of $z$`,
    wrong: [T`$z = e^{r + i\theta}$, where $z = r(\cos\theta + i\sin\theta)$ is a polar form of $z$`, T`$z = re^{\theta}$, where $z = r(\cos\theta + i\sin\theta)$ is a polar form of $z$`, T`$z = \theta e^{ir}$, where $z = r(\cos\theta + i\sin\theta)$ is a polar form of $z$`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: "de Moivre's Theorem", ctx: T`$z = r(\cos\theta + i\sin\theta) \neq 0$`, group: "de Moivre's Theorem",
    stmt: T`$z^n = r^n(\cos(n\theta) + i\sin(n\theta))$ for every integer $n$.`,
    wrong: [T`$z^n = r^n(\cos\theta + i\sin\theta)$ for every integer $n$.`, T`$z^n = nr(\cos(n\theta) + i\sin(n\theta))$ for every integer $n$.`, T`$z^n = r^n(\cos(\theta^n) + i\sin(\theta^n))$ for every integer $n$.`] },
  { text: true, name: 'the rule for multiplying in polar form', ctx: T`$z_1 = r_1e^{i\theta_1}$ and $z_2 = r_2e^{i\theta_2}$`, group: 'multiplication in polar form',
    stmt: T`$z_1z_2 = r_1r_2e^{i(\theta_1 + \theta_2)}$.`,
    wrong: [T`$z_1z_2 = (r_1 + r_2)e^{i\theta_1\theta_2}$.`, T`$z_1z_2 = r_1r_2e^{i\theta_1\theta_2}$.`, T`$z_1z_2 = r_1r_2e^{i(\theta_1 - \theta_2)}$.`] },
];

export default { section: '7.3', questions, trueFalse, definitions, theorems };
