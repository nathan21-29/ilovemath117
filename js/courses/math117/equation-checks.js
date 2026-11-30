import {
  absoluteInequality, endpointExponents, expandedConic, exponentialRate, logBaseShift,
  offset, parityTerms, powerIntegral, quadraticFactor, rotatedHyperbolaIntercept,
  shift, tailExponents, trigSubScale,
} from './computations.js';

export function circleCheck(rng) {
  const yCoefficient = rng.chance() ? 1 : rng.int(2, 6);
  const { equation, standard, radius } = expandedConic(rng, yCoefficient);
  const correct = yCoefficient === 1;
  const shape = correct
    ? `The squared terms have equal coefficients, so this is a circle of radius $${radius}$.`
    : 'The squared terms have unequal coefficients, so the semi-axes differ and the curve is an ellipse.';
  return {
    statement: `The equation $${equation}$ describes a circle.`,
    correct,
    explanation: `Completing the squares gives $${standard}$. ${shape}`,
  };
}

export function rotatedHyperbolaCheck(rng) {
  const level = rotatedHyperbolaIntercept(rng) ** 2;
  const correct = rng.chance();
  const asymptotes = correct ? '$y=x$ and $y=-x$' : 'the coordinate axes';
  return {
    statement: `The asymptotes of $x^2-y^2=${level}$ are ${asymptotes}.`,
    correct,
    explanation: `Since $(|x|-|y|)(|x|+|y|)=${level}$, the difference $|x|-|y|$ approaches zero as $|x|$ grows. The asymptotes are $y=x$ and $y=-x$.`,
  };
}

export function parityCheck(rng) {
  const { a, b } = parityTerms(rng);
  const cubic = rng.chance();
  return {
    statement: `The function $f(x)=${cubic ? 'x^3+' : ''}${a === 1 ? '' : a}x^2${offset(b)}$ is even.`,
    correct: !cubic,
    explanation: cubic
      ? 'The cubic term changes sign under $x\\mapsto -x$, while the other terms stay the same.'
      : 'Each term stays the same under $x\\mapsto -x$, so $f(-x)=f(x)$.',
  };
}

export function repeatedFactorCheck(rng) {
  const factor = shift('x', rng.nz(-8, 8));
  const correct = rng.chance();
  const first = `\\frac{A}{${factor}}`;
  const second = `\\frac{B}{(${factor})^2}`;
  return {
    statement: `The general partial-fraction contribution for a denominator factor $(${factor})^2$ is $${correct ? first + '+' : ''}${second}$.`,
    correct,
    explanation: `A repeated linear factor requires both terms, $${first}+${second}$.`,
  };
}

export function quadraticFactorCheck(rng) {
  const factor = `x^2+${quadraticFactor(rng)}`;
  const correct = rng.chance();
  return {
    statement: `The most general partial-fraction term over $${factor}$ is $\\frac{${correct ? 'Ax+B' : 'C'}}{${factor}}$.`,
    correct,
    explanation: 'The numerator can be any polynomial of degree less than two, so it has the form $Ax+B$.',
  };
}

export function absoluteInequalityCheck(rng) {
  const { a, b, bound } = absoluteInequality(rng);
  const expression = `${a}x${offset(b)}`;
  const correct = rng.chance();
  const interval = `-${bound}<${expression}<${bound}`;
  const claimed = correct ? interval : `-${bound}\\le ${expression}\\le ${bound}`;
  return {
    statement: `$|${expression}|<${bound}$ is equivalent to $${claimed}$.`,
    correct,
    explanation: `The distance must be strictly less than $${bound}$, so $${interval}$.`,
  };
}

export function unitStepCheck(rng) {
  const threshold = rng.int(-5, 5);
  const difference = rng.int(-5, 5);
  const argument = shift(String(threshold + difference), threshold);
  const value = Number(difference >= 0);
  const claimed = rng.int(0, 1);
  return {
    statement: `With this course's unit step, $H(${argument})=${claimed}$.`,
    correct: claimed === value,
    explanation: `The input is $${difference}$. The unit step is $0$ for negative inputs and $1$ for nonnegative inputs, so the value is $${value}$.`,
  };
}

export function arcsineCheck(rng) {
  const principal = rng.pick(['0', '\\pi/6', '\\pi/4', '\\pi/3', '-\\pi/6', '-\\pi/4', '-\\pi/3']);
  const angle = rng.chance() ? principal : `${principal}+2\\pi`;
  return {
    statement: `$\\arcsin(\\sin(${angle}))=${angle}$.`,
    correct: angle === principal,
    explanation: `Arcsine returns the angle in $[-\\pi/2,\\pi/2]$. The sine here equals $\\sin(${principal})$, so the result is $${principal}$.`,
  };
}

export function intermediateValueCheck(rng) {
  const a = rng.int(-6, 5);
  const b = a + rng.int(2, 8);
  const left = rng.int(1, 9);
  const correct = rng.chance();
  const right = rng.int(1, 9) * (correct ? -1 : 1);
  return {
    statement: `If $f$ is continuous on $[${a},${b}]$ with $f(${a})=${left}$ and $f(${b})=${right}$, then $f$ must have a zero in $(${a},${b})$.`,
    correct,
    explanation: correct
      ? 'The endpoints have opposite signs, so the Intermediate Value Theorem guarantees a zero.'
      : 'Both endpoint values are positive. The straight line joining the endpoints stays positive throughout the interval.',
  };
}

export function logarithmicCheck(rng) {
  const base = `x+${logBaseShift(rng)}`;
  const correct = rng.chance();
  const factor = correct ? 'x' : `(${base})`;
  return {
    statement: `For $y=(${base})^x$ and $x>0$, taking logs gives $\\ln y=${factor}\\ln(${base})$.`,
    correct,
    explanation: `Use $\\ln(u^v)=v\\ln u$ for $u>0$. The exponent here is $x$, so $\\ln y=x\\ln(${base})$.`,
  };
}

export function lhopitalCheck(rng) {
  const a = exponentialRate(rng);
  const correct = rng.chance();
  const numerator = `e^{${a}x}${correct ? '-1' : '+1'}`;
  return {
    statement: `L'Hôpital's rule applies directly to $\\lim_{x\\to0}\\frac{${numerator}}{x}$.`,
    correct,
    explanation: correct
      ? 'Both numerator and denominator tend to zero, and the quotient of their derivatives has a finite limit.'
      : 'The numerator tends to $2$ and the denominator tends to $0$. This is outside the indeterminate forms required by the rule.',
  };
}

export function trigSubstitutionCheck(rng) {
  const a = trigSubScale(rng);
  const correct = rng.chance();
  // Both proposed scales keep the substitution inside the radical's domain.
  const scale = correct ? a : `\\frac{${a}}{2}`;
  return {
    statement: `On $-\\frac{\\pi}{2}\\le\\theta\\le\\frac{\\pi}{2}$, the substitution $x=${scale}\\sin\\theta$ turns $\\sqrt{${a ** 2}-x^2}$ into $${a}\\cos\\theta$.`,
    correct,
    explanation: `Using $x=${a}\\sin\\theta$ gives $\\sqrt{${a ** 2}(1-\\sin^2\\theta)}=${a}\\cos\\theta$ on this interval. The coefficient must be $${a}$ for the two terms to factor this way.`,
  };
}

function powerIntegralCheck(rng, tail, claimConverges) {
  const p = rng.pick(tail ? tailExponents : [...endpointExponents, 1, 1.25, 1.5, 2]);
  const converges = tail ? p > 1 : p < 1;
  return {
    statement: `$${powerIntegral(p, tail)}$ ${claimConverges ? 'converges' : 'diverges'}.`,
    correct: converges === claimConverges,
    explanation: `This integral converges exactly when $p${tail ? '>' : '<'}1$. Here $p=${p}$, so it ${converges ? 'converges' : 'diverges'}.`,
  };
}

export const endpointIntegralCheck = rng => powerIntegralCheck(rng, false, true);
export const tailConvergenceCheck = rng => powerIntegralCheck(rng, true, true);
export const tailDivergenceCheck = rng => powerIntegralCheck(rng, true, false);
