const n = (r, a = 2, b = 9) => r.int(a, b);
const nz = (r, a = -8, b = 8) => { let x; do x = r.int(a, b); while (!x); return x; };
const pick = (r, xs) => r.pick(xs);
const item = (id, generate) => ({ id, generate });

// One source-specific, randomized numeric exam question for every MATH 117
// section. Each generator uses only the supplied seeded RNG.
export const examQuestions = {
  "Parabolas": [item("evaluate-horizontal-parabola", r => {
    const a=nz(r,-4,4), h=r.int(-6,6), k=r.int(-6,6), d=n(r,1,5), answer=a*d*d+h;
    return {prompt:`For $x=${a}(y-${k})^2+${h}$, find $x$ when $y=${k+d}$.`,
      expected:answer, solution:`Substitute $y=${k+d}$: $x=${a}(${d})^2+${h}=${answer}$.`};
  })],
  "Ellipses": [item("ellipse-area", r => {
    const a=n(r,2,7), b=n(r,2,7), answer=Math.PI*a*b;
    return {prompt:`An ellipse has semi-axes $a=${a}$ and $b=${b}$. Find its area.`,
      expected:answer, solution:`$A=\\pi ab=\\pi(${a})(${b})\\approx${answer}$.`};
  })],
  "Hyperbolas": [item("hyperbola-focus-distance", r => {
    const [a,b,c]=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);
    return {prompt:`For $x^2/${a*a}-y^2/${b*b}=1$, find the positive $x$-coordinate of a focus.`,
      expected:c, solution:`For this hyperbola, $c^2=a^2+b^2$, so $c=${c}$.`};
  })],
  "Circles": [item("circle-circumference", r => {
    const rad=n(r,2,9), answer=2*Math.PI*rad;
    return {prompt:`A circle has radius $${rad}$. Find its circumference.`,
      expected:answer, solution:`$C=2\\pi r=2\\pi(${rad})\\approx${answer}$.`};
  })],
  "Completing squares for conics": [item("complete-square-radius", r => {
    const h=r.int(-5,5), k=r.int(-5,5), rad=n(r,2,8), rhs=rad*rad-h*h-k*k;
    return {prompt:`Complete the square in $x^2${-2*h>=0?"+":""}${-2*h}x+y^2${-2*k>=0?"+":""}${-2*k}y=${rhs}$. Find the radius.`,
      expected:rad, solution:`Completing squares gives $(x-${h})^2+(y-${k})^2=${rad*rad}$, so $r=${rad}$.`};
  })],
  "Rotated hyperbolas": [item("rotated-hyperbola-intercept", r => {
    const root=n(r,2,8), k=root*root;
    return {prompt:`For $x^2-y^2=${k}$, find the positive $x$-intercept.`,
      expected:root, solution:`Set $y=0$: $x^2=${k}$, so the positive intercept is $x=${root}$.`};
  })],
  "Composition and inverses": [item("compose-in-reverse-order", r => {
    const a=nz(r,-5,5), b=r.int(-6,6), c=n(r), x=r.int(-4,4), fx=a*x+b, answer=fx*fx+c;
    return {prompt:`If $f(x)=${a}x${b>=0?"+":""}${b}$ and $g(x)=x^2+${c}$, find $g(f(${x}))$.`,
      expected:answer, solution:`$f(${x})=${fx}$, so $g(f(${x}))=(${fx})^2+${c}=${answer}$.`};
  })],
  "Parity": [item("evaluate-parity-at-negative-input", r => {
    const a=n(r,1,5), x=n(r,1,5), answer=-(x**3)+a*x*x;
    return {prompt:`For $f(x)=x^3+${a}x^2$, find $f(-${x})$.`,
      expected:answer, solution:`$f(-${x})=-${x}^3+${a}(${x})^2=${answer}$.`};
  })],
  "Domains and ranges": [item("range-of-shifted-root", r => {
    const c=r.int(-8,8), d=r.int(-8,8);
    return {prompt:`For $f(x)=\\sqrt{x-${c}}+${d}$, find the minimum value in the range.`,
      expected:d, solution:`The square root is at least $0$, attained at $x=${c}$, so the minimum output is $${d}$.`};
  })],
  "Composition domains": [item("intersection-of-root-domains", r => {
    const root=n(r,2,8), a=root*root, answer=2*root;
    return {prompt:`For $h(x)=\\sqrt{${a}-x^2}$, find the length of its domain interval.`,
      expected:answer, solution:`$${a}-x^2\\ge0$ gives $-${root}\\le x\\le${root}$, an interval of length $${answer}$.`};
  })],
  "Inverse functions and the horizontal line test": [item("inverse-affine-value", r => {
    const a=n(r,2,7), b=r.int(-8,8), x=r.int(-6,6), y=a*x+b;
    return {prompt:`If $f(x)=${a}x${b>=0?"+":""}${b}$, find $f^{-1}(${y})$.`,
      expected:x, solution:`Solve $${a}x${b>=0?"+":""}${b}=${y}$ to obtain $x=${x}$.`};
  })],
  "Even and odd decomposition": [item("odd-component-value", r => {
    const a=n(r,1,6), b=r.int(-5,5), x=r.int(-4,4), answer=x**3+b*x;
    return {prompt:`For $f(x)=x^3+${a}x^2${b>=0?"+":""}${b}x$, find $f_o(${x})$.`,
      expected:answer, solution:`The odd part is $x^3+${b}x$, so $f_o(${x})=${answer}$.`};
  })],
  "Absolute value and unit step": [item("absolute-value-evaluation", r => {
    const a=n(r,2,7), b=r.int(-8,8), x=r.int(-6,6), value=a*x+b;
    return {prompt:`Evaluate $|\\,${a}(${x})${b>=0?"+":""}${b}\\,|$.`,
      expected:Math.abs(value), solution:`The expression inside absolute value is $${value}$, so the result is $${Math.abs(value)}$.`};
  })],
  "Absolute-value inequalities": [item("integer-solutions-absolute-inequality", r => {
    const a=r.int(-6,6), rad=n(r,2,7), answer=2*rad+1;
    return {prompt:`How many integers satisfy $|x-${a}|\\le${rad}$?`,
      expected:answer, solution:`The integers run from $${a-rad}$ through $${a+rad}$, for $${answer}$ values.`};
  })],
  "Building piecewise functions with the unit step": [item("unit-step-evaluate-after-switch", r => {
    const a=n(r), b=r.int(-6,6), c=r.int(-5,5), t0=r.int(-5,5), t=t0+n(r,1,5), answer=c+a*t+b;
    return {prompt:`Let $f(t)=${c}+(${a}t${b>=0?"+":""}${b})H(t-${t0})$. Find $f(${t})$.`,
      expected:answer, solution:`Since $${t}\\ge${t0}$, $H(t-${t0})=1$, so $f(${t})=${answer}$.`};
  })],
  "Partial fractions": [item("coefficient-simple-poles", r => {
    const a=n(r,1,7); let b=n(r,1,7); while (a===b) b=n(r,1,7);
    const m=n(r,1,5), answer=m/(a-b);
    return {prompt:`Find $A$ in $\\frac{${m}}{(x-${a})(x-${b})}=\\frac{A}{x-${a}}+\\frac{B}{x-${b}}$.`,
      expected:answer, solution:`Set $x=${a}$ after clearing denominators: $${m}=A(${a}-${b})$, so $A=${answer}$.`};
  })],
  "Polynomial division and remainders": [item("remainder-theorem", r => {
    const a=r.int(-7,7), b=n(r,1,15), c=r.int(-8,8), answer=a*a+b*a+c;
    return {prompt:`Find the remainder when $x^2+${b}x${c>=0?"+":""}${c}$ is divided by $x-(${a})$.`,
      expected:answer, solution:`Evaluate the numerator at $x=${a}$: $(${a})^2+${b}(${a})${c>=0?"+":""}${c}=${answer}$.`};
  })],
  "Partial fractions with irreducible quadratics": [item("quadratic-factor-coefficient", r => {
    const a=n(r,1,6), b=n(r,1,7), answer=1/(a*a+b*b);
    return {prompt:`Find $A$ in $\\frac{1}{(x-${a})(x^2+${b*b})}=\\frac{A}{x-${a}}+\\frac{Bx+C}{x^2+${b*b}}$.`,
      expected:answer, solution:`Set $x=${a}$ after clearing denominators: $1=A(${a*a}+${b*b})$, so $A=${answer}$.`};
  })],
  "Hyperbolic and inverse functions": [item("hyperbolic-cosh-identity", r => {
    const [s,d,c]=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);
    return {prompt:`If $\\sinh x=${s}/${d}$ and $x>0$, find $\\cosh x$.`,
      expected:c/d, solution:`Using $\\cosh^2x-\\sinh^2x=1$ and $\\cosh x>0$ gives $\\cosh x=${c}/${d}$.`};
  })],
  "Sinusoidal reduction": [item("sinusoid-amplitude", r => {
    const [a,b,answer]=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);
    return {prompt:`Find the amplitude of $${a}\\cos(\\omega t)+${b}\\sin(\\omega t)$.`,
      expected:answer, solution:`$A=\\sqrt{${a}^2+${b}^2}=${answer}$.`};
  })],
  "Basic trigonometric values and equations": [item("number-of-trig-equation-solutions", r => {
    const c=pick(r,[-1,0,1]), answer=c===0?2:1;
    return {prompt:`How many solutions does $\\cos x=${c}$ have on $[0,2\\pi)$?`,
      expected:answer, solution:c===0?`$x=\\pi/2,3\\pi/2$, so there are 2 solutions.`:`There is one solution in $[0,2\\pi)$.`};
  })],
  "Inverse-trigonometric ranges": [item("principal-arcsine-composition", r => {
    const [angle,answer]=pick(r,[[Math.PI/6,Math.PI/6],[5*Math.PI/6,Math.PI/6],[7*Math.PI/6,-Math.PI/6],[11*Math.PI/6,-Math.PI/6]]);
    return {prompt:`Evaluate $\\arcsin(\\sin(${angle}))$ in radians.`,
      expected:answer, solution:`The principal range is $[-\\pi/2,\\pi/2]$, so the value is $${answer}$.`};
  })],
  "Inverse tangent and secant": [item("tan-arccos", r => {
    const [a,b,c]=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);
    return {prompt:`Evaluate $\\tan(\\arccos(${a}/${c}))$.`,
      expected:b/a, solution:`A right triangle has adjacent side $${a}$ and opposite side $${b}$, so the tangent is $${b}/${a}$.`};
  })],
  "Hyperbolic identities": [item("sinh-from-cosh", r => {
    const [s,d,c]=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);
    return {prompt:`If $\\cosh x=${c}/${d}$ and $x>0$, find $\\sinh x$.`,
      expected:s/d, solution:`From $\\cosh^2x-\\sinh^2x=1$, $\\sinh x=${s}/${d}$.`};
  })],
  "Sequences and functions": [item("sequence-leading-coefficients", r => {
    const a=nz(r), b=nz(r), c=r.int(-8,8), d=nz(r);
    return {prompt:`Evaluate $\\lim_{n\\to\\infty}\\frac{${a}n^2+${c}n}{${b}n^2+${d}}$.`,
      expected:a/b, solution:`Divide by $n^2$; the limit is $${a}/${b}=${a/b}$.`};
  })],
  "Limit laws and squeeze theorem": [item("sine-small-angle-limit", r => {
    const k=n(r,1,8);
    return {prompt:`Evaluate $\\lim_{x\\to0}\\frac{\\sin(${k}x)}{x}$.`,
      expected:k, solution:`Rewrite as $${k}\\frac{\\sin(${k}x)}{${k}x}$; the limit is $${k}$.`};
  })],
  "One-sided and infinite limits": [item("vertical-asymptote-location", r => {
    const a=r.int(-8,8); let b=n(r); while (a===-b) b=n(r);
    const answer=Math.max(a,-b);
    return {prompt:`For $f(x)=\\frac{${b}}{(x-(${a}))(x+${b})}$, give the larger x-coordinate of its two vertical asymptotes.`,
      expected:answer, solution:`The denominator vanishes at $x=${a}$ and $x=${-b}$, and the numerator is nonzero. The larger coordinate is $x=${answer}$.`};
  })],
  "Continuity and existence theorems": [item("continuous-linear-root", r => {
    const a=nz(r), root=r.int(-8,8), b=-a*root;
    return {prompt:`Find the zero of the continuous function $f(x)=${a}x${b>=0?"+":""}${b}$.`,
      expected:root, solution:`Set $f(x)=0$: $${a}x${b>=0?"+":""}${b}=0$, so $x=${root}$.`};
  })],
  "Intermediate Value Theorem": [item("ivp-square-root", r => {
    const root=n(r,2,8), c=root*root;
    return {prompt:`The continuous function $f(x)=x^2-${c}$ has a positive zero. Find it.`,
      expected:root, solution:`$x^2=${c}$, so the positive zero is $x=${root}$.`};
  })],
  "Extreme Value Theorem": [item("quadratic-extreme-on-interval", r => {
    const end=n(r,2,8), c=r.int(-5,5), answer=end*end+c;
    return {prompt:`Find the absolute maximum of $f(x)=x^2+${c}$ on $[0,${end}]$.`,
      expected:answer, solution:`The maximum occurs at the endpoint with largest absolute value: $f(${end})=${answer}$.`};
  })],
  "Rules and implicit differentiation": [item("implicit-circle-slope", r => {
    const [x,y,rad]=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);
    return {prompt:`On $x^2+y^2=${rad*rad}$, find $dy/dx$ at $(${x},${y})$.`,
      expected:-x/y, solution:`Implicit differentiation gives $dy/dx=-x/y=-${x}/${y}$.`};
  })],
  "Mean Value Theorem and L’Hôpital’s rule": [item("mvt-point-square", r => {
    const a=r.int(-6,2), b=n(r,a+2,a+10), c=(a+b)/2;
    return {prompt:`For $f(x)=x^2$ on $[${a},${b}]$, find the MVT point $c$.`,
      expected:c, solution:`The secant slope is $${a+b}$ and $f'(c)=2c$, so $c=${c}$.`};
  })],
  "Related rates and linearization": [item("circle-related-rate", r => {
    const rad=n(r,2,8), rate=n(r,1,5), answer=2*Math.PI*rad*rate;
    return {prompt:`A circle's radius increases at $${rate}\\,\\mathrm{cm/s}$ when $r=${rad}\\,\\mathrm{cm}$. Find $dA/dt$ in $\\mathrm{cm}^2/\\mathrm{s}$.`,
      expected:answer, solution:`$dA/dt=2\\pi r\\,dr/dt=2\\pi(${rad})(${rate})\\approx${answer}$.`};
  })],
  "Derivative rules": [item("product-rule-evaluation", r => {
    const a=n(r), b=n(r), x=r.int(-4,4), answer=2*x+a+b;
    return {prompt:`For $f(x)=(x+${a})(x+${b})$, find $f'(${x})$.`,
      expected:answer, solution:`$f'(x)=2x+${a+b}$, so $f'(${x})=${answer}$.`};
  })],
  "Derivatives of inverses": [item("inverse-derivative", r => {
    const slope=n(r,2,9), x=r.int(-5,5), y=r.int(-8,8);
    return {prompt:`If $f(${x})=${y}$ and $f'(${x})=${slope}$, find $(f^{-1})'(${y})$.`,
      expected:1/slope, solution:`$(f^{-1})'(f(${x}))=1/f'(${x})=1/${slope}$.`};
  })],
  "Logarithmic differentiation": [item("log-differentiate-power", r => {
    const a=n(r,2,8), answer=Math.log(a);
    return {prompt:`For $y=(x+${a})^x$, find $y'(0)$.`,
      expected:answer, solution:`Taking logs gives $\\ln y=x\\ln(x+${a})$, hence $y'(0)=\\ln(${a})\\approx${answer}$.`};
  })],
  "L'Hôpital's rule": [item("lhopital-exponential-limit", r => {
    const a=nz(r);
    return {prompt:`Evaluate $\\lim_{x\\to0}\\frac{e^{${a}x}-1}{x}$.`,
      expected:a, solution:`This is $0/0$; L'Hôpital's rule gives $${a}e^0=${a}$.`};
  })],
  "Tangent-line approximation": [item("linearize-square-root", r => {
    const a=pick(r,[1,4,9,16,25]), delta=pick(r,[.04,.09,.16]), answer=Math.sqrt(a)+delta/(2*Math.sqrt(a));
    return {prompt:`Use the linearization of $f(x)=\\sqrt{x}$ at $x=${a}$ to estimate $\\sqrt{${a+delta}}$.`,
      expected:answer, solution:`$L(x)=\\sqrt{${a}}+\\frac{x-${a}}{2\\sqrt{${a}}}$, so $L(${a+delta})\\approx${answer}$.`};
  })],
  "Critical points and concavity": [item("critical-point-quadratic", r => {
    const a=r.int(-8,8), c=r.int(-5,5);
    return {prompt:`For $f(x)=(x-${a})^2+${c}$, find the critical x-coordinate.`,
      expected:a, solution:`$f'(x)=2(x-${a})=0$ at $x=${a}$.`};
  })],
  "Closed-interval method": [item("closed-interval-maximum", r => {
    const a=r.int(-5,5), width=n(r,2,8), c=r.int(-6,6), answer=width*width+c;
    return {prompt:`Find the absolute maximum of $f(x)=(x-${a})^2+${c}$ on $[${a},${a+width}]$.`,
      expected:answer, solution:`Compare endpoint and critical-point values; the maximum is $${answer}$.`};
  })],
  "First and second derivative tests": [item("second-derivative-test", r => {
    const a=n(r,1,7), b=r.int(-8,8), vertex=-b/(2*a);
    return {prompt:`For $f(x)=${a}x^2+${b}x$, give the x-coordinate of its local minimum.`,
      expected:vertex, solution:`$f'(x)=2(${a})x+${b}=0$ gives $x=${vertex}$, and $f''(x)=${2*a}>0$.`};
  })],
  "Building a curve sketch": [item("cubic-inflection-point", r => {
    const a=r.int(-8,8), b=r.int(-6,6);
    return {prompt:`For $f(x)=(x-${a})^3+${b}$, find the x-coordinate of its inflection point.`,
      expected:a, solution:`$f''(x)=6(x-${a})$ changes sign at $x=${a}$.`};
  })],
  "Riemann sums and the Fundamental Theorem": [item("ftc-derivative-integral", r => {
    const a=n(r,1,5), x=r.int(-4,4), c=r.int(-5,5), answer=a*x*x+c;
    return {prompt:`If $G(x)=\\int_0^x(${a}t^2+${c})\\,dt$, find $G'(${x})$.`,
      expected:answer, solution:`By the Fundamental Theorem of Calculus, $G'(${x})=${a}(${x})^2+${c}=${answer}$.`};
  })],
  "Definite and indefinite integrals": [item("definite-power-integral", r => {
    const a=n(r,1,6), b=n(r,2,8), answer=a*b*b*b/3;
    return {prompt:`Evaluate $\\int_0^{${b}}${a}x^2\\,dx$.`,
      expected:answer, solution:`$[${a}x^3/3]_0^{${b}}=${answer}$.`};
  })],
  "Riemann-sum limits": [item("left-riemann-sum-squares", r => {
    const m=n(r,2,8), answer=(m-1)*(2*m-1)/(6*m*m);
    return {prompt:`For $f(x)=x^2$ on $[0,1]$, compute the left Riemann sum with $${m}$ equal subintervals.`,
      expected:answer, solution:`With $\\Delta x=\\frac{1}{${m}}$, the left sum is $\\frac{1}{${m}}\\sum_{i=0}^{${m-1}}\\left(\\frac{i}{${m}}\\right)^2=\\frac{${(m-1)*(2*m-1)}}{${6*m*m}}$.`};
  })],
  "Substitution and integration by parts": [item("u-substitution-integral", r => {
    const a=n(r,1,5), b=n(r,1,4), p=n(r,1,3), answer=((b*b+a)**(p+1)-a**(p+1))/(p+1);
    return {prompt:`Evaluate $\\int_0^{${b}}2x(x^2+${a})^{${p}}\\,dx$.`,
      expected:answer, solution:`Set $u=x^2+${a}$ and change the limits; the integral evaluates to $${answer}$.`};
  })],
  "Substitution with definite bounds": [item("substitution-transformed-bounds", r => {
    const b=n(r,1,3), answer=Math.sin(b*b);
    return {prompt:`Evaluate $\\int_0^{${b}}2x\\cos(x^2)\\,dx$.`,
      expected:answer, solution:`Let $u=x^2$; the limits become $0$ and $${b*b}$, so the value is $\\sin(${b*b})\\approx${answer}$.`};
  })],
  "Integration by parts": [item("integration-by-parts-exponential", r => {
    const p=n(r,1,4); let answer=Math.E-1;
    for (let k=1;k<=p;k++) answer=Math.E-k*answer;
    return {prompt:`Evaluate $\\int_0^1x^{${p}}e^x\\,dx$.`,
      expected:answer, solution:`Repeated integration by parts gives $${answer}$.`};
  })],
  "Repeated and cyclic integration by parts": [item("repeated-parts-scaled", r => {
    const scale=n(r,1,6), answer=scale*(Math.E-2);
    return {prompt:`Evaluate $\\int_0^1${scale}x^2e^x\\,dx$.`,
      expected:answer, solution:`Two integrations by parts give $${scale}(e-2)\\approx${answer}$.`};
  })],
  "Area and average value": [item("average-linear-function", r => {
    const a=n(r,1,7), b=n(r,2,8), answer=a*b/2;
    return {prompt:`Find the average value of $f(x)=${a}x$ on $[0,${b}]$.`,
      expected:answer, solution:`$f_{avg}=\\frac1{${b}}\\int_0^{${b}}${a}x\\,dx=${answer}$.`};
  })],
  "Area between curves": [item("area-under-square", r => {
    const b=n(r,1,8), answer=b**3/3;
    return {prompt:`Find the area between $y=x^2$ and the x-axis on $[0,${b}]$.`,
      expected:answer, solution:`$A=\\int_0^{${b}}x^2\\,dx=${answer}$.`};
  })],
  "Average value and integral mean value theorem": [item("integral-mean-value-point", r => {
    const b=n(r,2,9), answer=b/Math.sqrt(3);
    return {prompt:`For $f(x)=x^2$ on $[0,${b}]$, find $c\\in[0,${b}]$ such that $f(c)$ is the average value.`,
      expected:answer, solution:`The average is $${b*b/3}$, so $c^2=${b*b/3}$ and $c\\approx${answer}$.`};
  })],
  "Trig substitution and rational integrals": [item("radical-after-trig-substitution", r => {
    const a=n(r,3,10), ratio=pick(r,[.25,.4,.6,.75]), x=a*ratio, answer=a*Math.sqrt(1-ratio*ratio);
    return {prompt:`For $\\sqrt{${a*a}-x^2}$, use $x=${a}\\sin\\theta$. Find the radical's value when $x=${x}$.`,
      expected:answer, solution:`$\\sqrt{${a*a}-${x}^2}\\approx${answer}$.`};
  })],
  "Trig substitutions for quadratic radicals": [item("trig-substitution-angle", r => {
    const a=n(r,4,12), ratio=pick(r,[.25,.5,.75]), x=a*ratio, answer=Math.asin(ratio);
    return {prompt:`For $\\sqrt{${a*a}-x^2}$, let $x=${a}\\sin\\theta$ with $-\\frac{\\pi}{2}\\le\\theta\\le\\frac{\\pi}{2}$. If $x=${x}$, find $\\theta$ in radians.`,
      expected:answer, solution:`$\\sin\\theta=${ratio}$, so $\\theta\\approx${answer}$.`};
  })],
  "Rational-function integration": [item("logarithmic-rational-integral", r => {
    const a=n(r,1,8), b=n(r,1,8), answer=Math.log((a+b)/a);
    return {prompt:`Evaluate $\\int_0^{${b}}\\frac{1}{x+${a}}\\,dx$.`,
      expected:answer, solution:`$[\\ln(x+${a})]_0^{${b}}=\\ln((${a+b})/${a})\\approx${answer}$.`};
  })],
  "Arc length": [item("linear-arc-length", r => {
    const m=n(r,1,6), b=n(r,1,8), answer=b*Math.sqrt(1+m*m);
    return {prompt:`Find the arc length of $y=${m}x$ from $x=0$ to $x=${b}$.`,
      expected:answer, solution:`$L=\\int_0^{${b}}\\sqrt{1+${m}^2}\\,dx\\approx${answer}$.`};
  })],
  "Arc length with either variable": [item("arc-length-as-x-of-y", r => {
    const m=n(r,1,5), b=n(r,1,8), answer=b*Math.sqrt(1+m*m);
    return {prompt:`Find the arc length of $x=${m}y$ from $y=0$ to $y=${b}$.`,
      expected:answer, solution:`$L=\\int_0^{${b}}\\sqrt{1+(dx/dy)^2}\\,dy\\approx${answer}$.`};
  })],
  "Volumes of revolution": [item("volume-cone-by-disks", r => {
    const m=n(r,1,5), b=n(r,1,6), answer=Math.PI*m*m*b**3/3;
    return {prompt:`Rotate the region under $y=${m}x$ on $[0,${b}]$ about the x-axis. Find the volume.`,
      expected:answer, solution:`$V=\\pi\\int_0^{${b}}(${m}x)^2\\,dx\\approx${answer}$.`};
  })],
  "Infinite limits of integration": [item("exponential-tail-integral", r => {
    const a=n(r,1,8);
    return {prompt:`Evaluate $\\int_0^\\infty e^{-${a}x}\\,dx$.`,
      expected:1/a, solution:`The limit of $[-e^{-${a}x}/${a}]_0^b$ as $b\\to\\infty$ is $1/${a}$.`};
  })],
  "Type 1 improper integrals": [item("p-power-tail-value", r => {
    const p=n(r,2,7);
    return {prompt:`Evaluate $\\int_1^\\infty x^{-${p}}\\,dx$.`,
      expected:1/(p-1), solution:`Since $p=${p}>1$, the integral converges to $1/(${p}-1)$.`};
  })],
  "Type 2 improper integrals": [item("endpoint-power-integral", r => {
    const p=pick(r,[-.5,0,.25,.5,.75]);
    return {prompt:`Evaluate $\\int_0^1x^{-${p}}\\,dx$.`,
      expected:1/(1-p), solution:`Because $p=${p}<1$, the value is $1/(1-${p})=${1/(1-p)}$.`};
  })],
  "p-integrals": [item("p-integral-convergence", r => {
    const p=pick(r,[.5,1,1.5,2,3]), answer=p>1?1:0;
    return {prompt:`Enter 1 if $\\int_1^\\infty x^{-${p}}dx$ converges and 0 if it diverges.`,
      expected:answer, solution:`This p-integral converges exactly when $p>1$; for $p=${p}$ the answer is $${answer}$.`};
  })],
};
