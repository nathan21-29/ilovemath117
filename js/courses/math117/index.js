import { chaptersFromNotes } from '../from-notes.js';
import { formatMath117Questions } from './latex.js';
import { additionalTopics } from './coverage.js';
import { math117Computation } from './computations.js';
import { examQuestions } from './exam-questions.js';

const chapters = chaptersFromNotes([
  [1, "Conics", [
    ["Parabolas", 6, "In $y=a(x-h)^2+k$, the vertex is $(h,k)$. If $a\\lt 0$, the parabola opens downward.",
      ["computation","Find the $x$-coordinate of the vertex of $y=-2(x-3)^2+5$.",3,"The squared term vanishes when $x=3$."]],
    ["Ellipses", 7, "In standard form, the denominators are the squares of the horizontal and vertical semi-axis lengths.",
      ["computation","What is the horizontal semi-axis length of $\\frac{x^2}{25}+\\frac{y^2}{9}=1$?",5,"The horizontal semi-axis is $\\sqrt{25}=5$."]],
    ["Hyperbolas", 10, "In $\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1$, the branches open left and right and the asymptotes are $y=\\pm\\frac{b}{a}x$.",
      ["computation","Give the positive asymptote slope for $\\frac{x^2}{9}-\\frac{y^2}{36}=1$.",2,"The slope is $\\frac{b}{a}=\\frac{6}{3}=2$."]],
  ]],
  [2, "Functions", [
    ["Composition and inverses", 13, "Evaluate the inner function first in a composition. An inverse reverses the input-output pairing and requires a one-to-one function.",
      ["computation","If $f(x)=2x+1$ and $g(x)=x^2$, find $f(g(3))$.",19,"First $g(3)=9$, then $f(9)=19$."]],
    ["Parity", 16, "An even function satisfies $f(-x)=f(x)$. An odd function satisfies $f(-x)=-f(x)$. Both require a domain symmetric about zero.",
      ["definition","The function $f(x)=x^3+x$ is even.",false,"Substitution gives $f(-x)=-f(x)$, so it is odd."]],
  ]],
  [3, "Piecewise Functions", [
    ["Absolute value and unit step", 17, "Choose the piece using the input, then evaluate. Absolute value measures distance from zero. A unit step is zero before its threshold and one after it.",
      ["computation","Find the value of $\\lvert 2-7\\rvert$.",5,"Since $2-7=-5$, its distance from zero is $5$."]],
  ]],
  [4, "Rational Functions", [
    ["Partial fractions", 23, "Start with a proper rational function, using polynomial division when needed. A repeated linear factor requires terms for each power of that factor.",
      ["definition","A denominator of $(x-1)^2$ requires only a term of the form $\\frac{B}{(x-1)^2}$ in the general decomposition.",false,"The general form also includes $\\frac{A}{x-1}$."]],
  ]],
  [5, "Trigonometric Functions", [
    ["Hyperbolic and inverse functions", 25, "The hyperbolic cosine is $\\frac{e^x+e^{-x}}{2}$. Inverse trig functions use restricted ranges so each input has one output.",
      ["computation","Find $\\cosh(0)$.",1,"Both exponential terms are $1$ at zero."]],
    ["Sinusoidal reduction", 35, "A linear combination $a\\cos x+b\\sin x$ has amplitude $\\sqrt{a^2+b^2}$. Its phase depends on both coefficients.",
      ["computation","Find the amplitude of $3\\cos x+4\\sin x$.",5,"The amplitude is $\\sqrt{9+16}=5$."]],
  ]],
  [6, "Limits", [
    ["Sequences and functions", 39, "A sequence limit concerns large indices. A two-sided function limit requires matching left and right limits, regardless of the value at the point.",
      ["computation","Find $\\lim_{x\\to 2}\\frac{x^2-4}{x-2}$.",4,"For $x\\ne 2$ the quotient equals $x+2$, which approaches $4$."]],
  ]],
  [7, "Continuity", [
    ["Continuity and existence theorems", 49, "Continuity at $a$ requires $\\lim_{x\\to a} f(x)=f(a)$. On a closed interval, continuity guarantees extreme values and every value between the endpoint outputs.",
      ["theorem","A function continuous on $[0,3]$ with $f(0)=-4$ and $f(3)=2$ must have a zero in $(0,3)$.",true,"Zero lies strictly between the endpoint values, so the Intermediate Value Theorem guarantees a root."]],
  ]],
  [8, "Derivatives", [
    ["Rules and implicit differentiation", 54, "The derivative is the limit of the difference quotient. For a composite function multiply by the inner derivative. When differentiating implicitly, treat $y$ as a function of $x$.",
      ["computation","On $x^2+y^2=25$, find $\\frac{dy}{dx}$ at $(3,4)$.",-0.75,"Differentiation gives $2x+2y\\frac{dy}{dx}=0$, so the slope is $-\\frac{3}{4}$."]],
    ["Mean Value Theorem and L’Hôpital’s rule", 63, "The Mean Value Theorem matches a tangent slope to the secant slope when a function is continuous on the closed interval and differentiable inside. L’Hôpital’s rule initially applies to suitable $\\frac{0}{0}$ and $\\frac{\\infty}{\\infty}$ forms.",
      ["computation","For $f(x)=x^2$ on $[1,5]$, find the point $c$ where $f'(c)$ matches the secant slope.",3,"The secant slope is $\\frac{25-1}{5-1}=6$, so $2c=6$."]],
    ["Related rates and linearization", 68, "Differentiate a relation with respect to time before substituting instantaneous measurements. Near $a$, approximate $f(x)$ by $f(a)+f'(a)(x-a)$.",
      ["computation","A circle’s radius increases at $2\\,\\mathrm{cm/s}$. What is the area growth rate in $\\mathrm{cm^2/s}$ when the radius is $3\\,\\mathrm{cm}$?",37.69911184307752,"From $A=\\pi r^2$, differentiate to get $\\frac{dA}{dt}=2\\pi r\\frac{dr}{dt}=12\\pi\\,\\mathrm{cm^2/s}$."]],
  ]],
  [9, "Curve Sketching", [
    ["Critical points and concavity", 73, "For absolute extrema on a closed interval, compare endpoint and interior critical-point values. Inflection points require a change in concavity.",
      ["theorem","Every point where $f''(x)=0$ is an inflection point.",false,"For $x^4$, $f''(0)=0$ but $f''(x)=12x^2$ has no sign change."]],
  ]],
  [10, "Integration", [
    ["Riemann sums and the Fundamental Theorem", 86, "A Riemann sum adds products of sample heights and subinterval widths. If $F'=f$ and $f$ is continuous, the definite integral is $F(b)-F(a)$.",
      ["computation","Find $\\int_0^3 2x\\,dx$.",9,"Use the antiderivative $x^2$ to get $3^2-0^2=9$."]],
  ]],
  [11, "Integration Techniques", [
    ["Substitution and integration by parts", 102, "Substitution reverses the chain rule. For a definite integral, change the bounds to match the new variable. Integration by parts follows $\\int u\\,dv=uv-\\int v\\,du$.",
      ["computation","Evaluate $\\int_0^1 2x(x^2+1)^2\\,dx$.",2.3333333333333335,"Let $u=x^2+1$. The integral becomes $\\int_1^2 u^2\\,du=\\frac{8-1}{3}$."]],
  ]],
  [12, "Applications of Integration", [
    ["Area and average value", 111, "For vertical slices, integrate top minus bottom and split where the ordering changes. Average value on $[a,b]$ is the integral divided by $b-a$.",
      ["computation","Find the average value of $f(x)=x^2$ on $[0,3]$.",3,"The integral is $9$. Divide by the interval length $3$."]],
  ]],
  [13, "More Integration Techniques", [
    ["Trig substitution and rational integrals", 117, "For $\\sqrt{a^2-x^2}$ with $a>0$, the substitution $x=a\\sin\\theta$ uses $1-\\sin^2\\theta=\\cos^2\\theta$. Rational integrals often reduce by division and partial fractions.",
      ["theorem","The substitution $x=3\\sin\\theta$ can simplify $\\sqrt{9-x^2}$ on $[-3,3]$.",true,"With $\\theta\\in[-\\frac{\\pi}{2},\\frac{\\pi}{2}]$, the radical becomes $3\\cos\\theta$."]],
  ]],
  [14, "More Applications of Integration", [
    ["Arc length", 123, "For a smooth graph $y=f(x)$, arc length is $\\int_a^b\\sqrt{1+[f'(x)]^2}\\,dx$.",
      ["computation","Find the arc length of $y=\\frac{3x}{4}$ from $x=0$ to $x=4$.",5,"The integrand is $\\sqrt{1+\\frac{9}{16}}=\\frac{5}{4}$. Multiply by $4$."]],
  ]],
  [15, "Improper Integrals", [
    ["Infinite limits of integration", 126, "Replace an infinite bound with a finite cutoff and take a limit. When both bounds are infinite, split at a finite point and require both limits to exist separately.",
      ["computation","Evaluate $\\int_1^\\infty x^{-2}\\,dx$.",1,"The integral up to $b$ is $1-\\frac{1}{b}$, which approaches $1$."]],
  ]],
], {
  additionalTopics,
  computationFactory: math117Computation,
  computationQuestions: examQuestions,
});

export default {
  id: 'math117',
  code: 'MATH 117',
  name: 'Calculus 1',
  title: 'MATH 117 Drill',
  storageKey: 'study-site:math117',
  chapters: formatMath117Questions(chapters),
  categories: {
    definition: { label: 'Definition', plural: 'definition' },
    theorem: { label: 'Theorem', plural: 'theorem' },
    computation: { label: 'Computation', plural: 'computation' },
  },
  inputHelp: 'Enter a number without units. Exact values such as <code>7/3</code>, <code>sqrt(2)</code>, and <code>12pi</code> also work.',
  source: 'Thinula De Silva, MATH 117 Lecture Notes (Fall 2026)',
};
