const pick = (r, xs) => r.pick(xs);
const int = (r, a = 2, b = 9) => r.int(a, b);
const nonzero = (r, a = -8, b = 8) => r.nz(a, b);
const q = (prompt, expected, solution) => ({ prompt, expected, solution });
export const shift = (variable, centre) => centre === 0 ? variable : variable + (centre < 0 ? '+' : '-') + Math.abs(centre);
export const offset = n => n === 0 ? '' : n > 0 ? '+' + n : String(n);

export function expandedConic(r, yCoefficient = 1) {
  const h = r.int(-5, 5), k = r.int(-5, 5), radius = int(r, 2, 8);
  const coefficient = yCoefficient === 1 ? '' : yCoefficient;
  const linearX = h ? offset(-2 * h) + 'x' : '';
  const linearY = k ? offset(-2 * yCoefficient * k) + 'y' : '';
  const rhs = radius ** 2 - h ** 2 - yCoefficient * k ** 2;
  return {
    equation: `x^2${linearX}+${coefficient}y^2${linearY}=${rhs}`,
    standard: `(${shift('x', h)})^2+${coefficient}(${shift('y', k)})^2=${radius ** 2}`,
    radius,
  };
}

export const parityTerms = r => ({ a: int(r, 1, 5), b: r.int(-5, 5) });
export const absoluteInequality = r => ({ a: int(r, 2, 6), b: nonzero(r), bound: int(r, 2, 12) });
export const quadraticFactor = r => int(r, 1, 7) ** 2;
export const rotatedHyperbolaIntercept = r => int(r, 2, 8);
export const trigSubScale = r => int(r, 2, 10);
export const logBaseShift = r => int(r, 2, 8);
export const exponentialRate = r => nonzero(r);
export const tailExponents = [.5, 1, 1.5, 2, 2.5];
export const endpointExponents = [.125, .25, .375, .5, .625, .75, .875];
export const powerIntegral = (p, tail) => `\\int_${tail ? '{1}^{\\infty}' : '0^1'} x^{-${p}}\\,dx`;

const families = {
  parabola(r) {
    const h = r.int(-8, 8), k = r.int(-8, 8), a = nonzero(r, -5, 5);
    return q("Find the x-coordinate of the vertex of $y=" + a + "(" + shift('x', h) + ")^2" + offset(k) + "$.", h,
      "The squared term vanishes at $x=" + h + "$, so the vertex is $(" + h + "," + k + ")$.");
  },
  ellipse(r) {
    const a = int(r, 2, 10), b = int(r, 2, 10);
    return q("Find the horizontal semi-axis length of $x^2/" + (a*a) + "+y^2/" + (b*b) + "=1$.", a,
      "The horizontal denominator is $(" + a + ")^2$, so the semi-axis length is $" + a + "$.");
  },
  hyperbola(r) {
    const a = int(r), b = int(r);
    return q("Give the positive asymptote slope of $x^2/" + (a*a) + "-y^2/" + (b*b) + "=1$.", b/a,
      "The positive slope is $b/a=" + b + "/" + a + "=" + (b/a) + "$.");
  },
  circle(r) {
    const h = r.int(-7, 7), k = r.int(-7, 7), rad = int(r);
    return q("Find the radius of $(" + shift('x', h) + ")^2+(" + shift('y', k) + ")^2=" + (rad*rad) + "$.", rad,
      "The right side is $r^2=" + (rad*rad) + "$, so $r=" + rad + "$.");
  },
  completeCircle(r) {
    const { equation, standard, radius } = expandedConic(r);
    return q(`Complete the square in $${equation}$. Find the radius.`, radius,
      `Completing squares gives $${standard}$, so $r=${radius}$.`);
  },
  rotatedHyperbola(r) {
    const x = nonzero(r, -5, 5), y = nonzero(r, -6, 6);
    return q("On the rotated hyperbola $xy=" + (x * y) + "$, find $y$ when $x=" + x + "$.", y,
      "Substitute $x=" + x + "$ into $xy=" + (x * y) + "$ and divide by $" + x + "$ to get $y=" + y + "$.");
  },
  composition(r) {
    const a = nonzero(r,-5,5), b = r.int(-8,8), c = int(r,1,8), x = r.int(-5,5), gx=x*x+c, ans=a*gx+b;
    return q("If $f(x)=" + a + "x" + (b>=0?"+":"") + b + "$ and $g(x)=x^2+" + c + "$, find $f(g(" + x + "))$.", ans,
      "$g(" + x + ")=" + gx + "$, then $f(" + gx + ")=" + ans + "$.");
  },
  sqrtDomain(r) {
    const c = r.int(-9,9);
    return q("For $f(x)=\\sqrt{" + shift('x', c) + "}$, give the least allowed input.", c,
      "Require $" + shift('x', c) + "\\ge0$, so the domain begins at $" + c + "$.");
  },
  compositionDomain(r) {
    const a = int(r), b = nonzero(r);
    return q("Let $f(u)=\\sqrt{u}$ and $g(x)=" + a + "x" + offset(b) + "$. Find the least $x$ in the domain of $f(g(x))$.", -b / a,
      "The inner value must be nonnegative. Solving $" + a + "x" + offset(b) + "\\ge0$ gives $x\\ge " + (-b) + "/" + a + "$.");
  },
  inverseLinear(r) {
    const a=int(r,2,7), b=r.int(-9,9), x=r.int(-6,6), y=a*x+b;
    return q("If $f(x)=" + a + "x" + (b>=0?"+":"") + b + "$, find $f^{-1}(" + y + ")$.", x,
      "Solving $" + a + "x" + (b>=0?"+":"") + b + "=" + y + "$ gives $x=" + x + "$.");
  },
  evenValue(r) {
    const { a, b } = parityTerms(r);
    const x=r.int(-4,4), ans=a*x*x+b;
    return q("For $f(x)=x^3+" + a + "x^2" + (b>=0?"+":"") + b + "$, find its even component at $" + x + "$.", ans,
      "The even component is $" + a + "x^2" + (b>=0?"+":"") + b + "$, which equals $" + ans + "$.");
  },
  absEquation(r) {
    const a=r.int(-9,9), d=int(r);
    return q("The solutions of $|" + shift('x', a) + "|=" + d + "$ have what sum?", 2*a,
      "The solutions are $" + (a-d) + "$ and $" + (a+d) + "$; their sum is $" + (2*a) + "$.");
  },
  absInequality(r) {
    const { a, b, bound } = absoluteInequality(r);
    return q("Find the upper endpoint of the solution interval for $|" + a + "x" + offset(b) + "|<" + bound + "$.", (bound - b) / a,
      "Solve $-" + bound + "<" + a + "x" + offset(b) + "<" + bound + "$. The upper endpoint comes from $" + a + "x" + offset(b) + "=" + bound + "$.");
  },
  unitStep(r) {
    const c=r.int(-8,8), a=nonzero(r,-5,5), b=r.int(-7,7), t0=r.int(-5,5), t=t0+int(r,1,5), ans=c+a*t+b;
    return q("Let $f(t)=" + c + "+(" + a + "t" + offset(b) + ")H(" + shift('t', t0) + ")$. Find $f(" + t + ")$.", ans,
      "Since $" + t + "\\ge" + t0 + "$, the step is 1 and $f(" + t + ")=" + ans + "$.");
  },
  remainder(r) {
    const a=r.int(-6,6), c=int(r,1,12), ans=a*a+c;
    return q("Find the remainder when $x^2+" + c + "$ is divided by $" + shift('x', a) + "$.", ans,
      "By the remainder theorem, evaluate at $" + a + "$: $(" + a + ")^2+" + c + "=" + ans + "$.");
  },
  partialLinear(r) {
    const a = int(r, 1, 8), gap = int(r, 1, 6), coefficient = nonzero(r);
    const b = a + gap;
    return q("Decompose $\\frac{" + coefficient + "}{(x+" + a + ")(x+" + b + ")}$. Find the coefficient of $1/(x+" + a + ")$.", coefficient / gap,
      "Multiply by $x+" + a + "$ and set $x=-" + a + "$. The remaining denominator is $" + gap + "$.");
  },
  partialQuadratic(r) {
    const a=int(r,1,5), c=quadraticFactor(r), ans=1/(a*a+c);
    return q("In the decomposition of $1/((x-" + a + ")(x^2+" + c + "))$, find the coefficient of $1/(x-" + a + ")$.", ans,
      "Set $x=" + a + "$ after multiplying by $(x-" + a + ")$: the coefficient is $" + ans + "$.");
  },
  trigValue(r) {
    const xs=[["\\pi/6",.5],["\\pi/2",1],["5\\pi/6",.5],["3\\pi/2",-1],["7\\pi/6",-.5],["11\\pi/6",-.5]], v=pick(r,xs);
    return q("Evaluate $\\sin(" + v[0] + ")$.", v[1], "From the unit circle, the value is $" + v[1] + "$.");
  },
  trigRoots(r) {
    const n = int(r, 1, 8);
    const last = 2 * n;
    return q("How many solutions does $\\sin(" + n + "x)=0$ have on $[0,2\\pi]$?", last + 1,
      "The zeros occur at $x=k\\pi/" + n + "$ for $k=0,1,\\ldots," + last + "$, so there are $" + (last + 1) + "$ solutions.");
  },
  inverseTrig(r) {
    const x=pick(r,[-1,-.5,0,.5,1]), ans=Math.asin(x);
    return q("Evaluate $\\arcsin(" + x + ")$ in radians.", ans,
      "The principal arcsine value in $[-\\pi/2,\\pi/2]$ is approximately $" + ans + "$.");
  },
  arctan(r) {
    const x=pick(r,[-3,-2,-1,0,1,2,3]), ans=Math.atan(x);
    return q("Evaluate $\\arctan(" + x + ")$ in radians.", ans, "The principal angle is approximately $" + ans + "$.");
  },
  hyperbolic(r) {
    const v=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);
    return q("If $\\sinh x=" + v[0] + "/" + v[1] + "$ and $x>0$, find $\\cosh x$.", v[2]/v[1],
      "Using $\\cosh^2x-\\sinh^2x=1$ and $\\cosh x>0$ gives $" + v[2] + "/" + v[1] + "$.");
  },
  amplitude(r) {
    const v=pick(r,[[3,4,5],[5,12,13],[8,15,17]]), s=pick(r,[-1,1]);
    return q("Find the amplitude of $" + v[0] + "\\cos x" + (s>0?"+":"-") + v[1] + "\\sin x$.", v[2],
      "$A=\\sqrt{" + v[0] + "^2+" + v[1] + "^2}=" + v[2] + "$.");
  },
  sequenceRatio(r) {
    const a=nonzero(r), c=nonzero(r), b=r.int(-9,9), d=r.int(-9,9);
    return q("Evaluate $\\lim_{n\\to\\infty}(" + a + "n" + (b>=0?"+":"") + b + ")/(" + c + "n" + (d>=0?"+":"") + d + ")$.", a/c,
      "The leading coefficients determine the limit: $" + a + "/" + c + "=" + (a/c) + "$.");
  },
  removableLimit(r) {
    const a = nonzero(r), b = nonzero(r);
    return q("Evaluate $\\lim_{x\\to " + a + "}\\frac{(" + shift('x', a) + ")(x" + offset(b) + ")}{" + shift('x', a) + "}$.", a + b,
      "For $x\\ne " + a + "$ the quotient simplifies to $x" + offset(b) + "$, whose limit is $" + (a + b) + "$.");
  },
  verticalAsymptote(r) {
    const a=r.int(-9,9);
    return q("For $f(x)=1/(" + shift('x', a) + ")$, give the x-coordinate of its vertical asymptote.", a,
      "The denominator is zero at $" + a + "$.");
  },
  piecewiseContinuity(r) {
    const cut = r.int(-4, 4), slope = nonzero(r, -5, 5), intercept = r.int(-7, 7);
    const limit = slope * cut + intercept;
    return q("Find $c$ so $f(x)=" + slope + "x" + offset(intercept) + "$ for $x<" + cut + "$ and $f(x)=c$ for $x\\ge " + cut + "$ is continuous.", limit,
      "The left limit at $" + cut + "$ is $" + slope + "(" + cut + ")" + offset(intercept) + "=" + limit + "$ and must equal $c$.");
  },
  continuityRoot(r) {
    const a=nonzero(r), root=r.int(-8,8), b=-a*root;
    return q("Find the zero of the continuous linear function $f(x)=" + a + "x" + (b>=0?"+":"") + b + "$.", root,
      "Solving $" + a + "x" + (b>=0?"+":"") + b + "=0$ gives $" + root + "$.");
  },
  derivativePoly(r) {
    const a=nonzero(r,-5,5), b=r.int(-8,8), x=r.int(-4,4), ans=3*a*x*x+b;
    return q("If $f(x)=" + a + "x^3" + (b>=0?"+":"") + b + "x$, find $f'(" + x + ")$.", ans,
      "$f'(x)=" + (3*a) + "x^2" + (b>=0?"+":"") + b + "$, so the value is $" + ans + "$.");
  },
  implicit(r) {
    const v=pick(r,[[3,4,5],[5,12,13],[8,15,17]]), swap=r.chance(), x=swap?v[0]:v[1], y=swap?v[1]:v[0];
    return q("On $x^2+y^2=" + (v[2]*v[2]) + "$, find $dy/dx$ at $(" + x + "," + y + ")$.", -x/y,
      "Implicit differentiation gives $dy/dx=-x/y=-" + x + "/" + y + "$.");
  },
  inverseDerivative(r) {
    const m=int(r,2,9), x=r.int(-6,6), y=r.int(-8,8);
    return q("If $f(" + x + ")=" + y + "$ and $f'(" + x + ")=" + m + "$, find $(f^{-1})'(" + y + ")$.", 1/m,
      "$(f^{-1})'(f(" + x + "))=1/f'(" + x + ")=1/" + m + "$.");
  },
  logDerivative(r) {
    const a=logBaseShift(r), ans=Math.log(a);
    return q("For $y=(x+" + a + ")^x$, find $y'(0)$.", ans,
      "Logarithmic differentiation gives $y'(0)=\\ln(" + a + ")\\approx" + ans + "$.");
  },
  lhopital(r) {
    const a=exponentialRate(r);
    return q("Evaluate $\\lim_{x\\to0}(e^{" + a + "x}-1)/x$.", a,
      "This is $0/0$; L'Hôpital's rule gives $" + a + "e^0=" + a + "$.");
  },
  linearApprox(r) {
    const a=pick(r,[1,4,9,16,25]), d=pick(r,[.04,.09,.16]), ans=Math.sqrt(a)+d/(2*Math.sqrt(a));
    return q("Use a tangent-line approximation to estimate $\\sqrt{" + (a+d) + "}$ near $" + a + "$.", ans,
      "$L(x)=\\sqrt{" + a + "}+(x-" + a + ")/(2\\sqrt{" + a + "})$, giving approximately $" + ans + "$.");
  },
  mvt(r) {
    const a=r.int(-6,3), b=r.int(a+2,a+10), c=(a+b)/2;
    return q("For $f(x)=x^2$ on $[" + a + "," + b + "]$, find the MVT point $c$.", c,
      "The secant slope is $" + (a+b) + "$ and $f'(c)=2c$, so $c=" + c + "$.");
  },
  relatedRate(r) {
    const rad=int(r), rate=int(r,1,5), ans=2*Math.PI*rad*rate;
    return q("A circle's radius is increasing at $" + rate + "\\,\\mathrm{cm/s}$ when its radius is $" + rad + "\\,\\mathrm{cm}$. Find $dA/dt$ in $\\mathrm{cm}^2/\\mathrm{s}$.", ans,
      "$dA/dt=2\\pi r\\,dr/dt=2\\pi(" + rad + ")(" + rate + ")\\approx" + ans + "$.");
  },
  closedInterval(r) {
    const a = r.int(-5, 5), left = int(r, 1, 6), right = int(r, 1, 8), c = r.int(-6, 6);
    const ans = Math.max(left ** 2, right ** 2) + c;
    return q("Find the absolute maximum value of $f(x)=(" + shift('x', a) + ")^2" + offset(c) + "$ on $[" + (a - left) + "," + (a + right) + "]$.", ans,
      "The critical point at $x=" + a + "$ gives $" + c + "$ and the endpoints give $" + (left ** 2 + c) + "$ and $" + (right ** 2 + c) + "$. The largest value is $" + ans + "$.");
  },
  criticalPoint(r) {
    const a=r.int(-8,8), c=r.int(-7,7);
    const translated = shift('x', a);
    return q("For $f(x)=(" + translated + ")^2" + offset(c) + "$, give the critical x-coordinate.", a,
      "$f'(x)=2(" + translated + ")$ is zero at $" + a + "$.");
  },
  inflection(r) {
    const a=r.int(-8,8), b=r.int(-5,5);
    const translated = shift('x', a);
    return q("For $f(x)=(" + translated + ")^3" + offset(b) + "$, give the inflection x-coordinate.", a,
      "$f''(x)=6(" + translated + ")$ changes sign at $" + a + "$.");
  },
  riemann(r) {
    const n=int(r,2,8), ans=n*(n-1)/2;
    return q("For $f(x)=x$ on $[0," + n + "]$, use " + n + " unit-width left rectangles. Find the Riemann sum.", ans,
      "The sum is $0+1+\\cdots+" + (n-1) + "=" + ans + "$.");
  },
  definiteIntegral(r) {
    const a=int(r,1,6), b=int(r,2,8), ans=a*b*b*b/3;
    return q("Evaluate $\\int_0^{" + b + "}" + a + "x^2\\,dx$.", ans,
      "$[" + a + "x^3/3]_0^{" + b + "}=" + ans + "$.");
  },
  substitution(r) {
    const c=int(r,1,5), b=int(r,1,4), n=int(r,1,3), ans=((b*b+c)**(n+1)-c**(n+1))/(n+1);
    return q("Evaluate $\\int_0^{" + b + "}2x(x^2+" + c + ")^" + n + "\\,dx$.", ans,
      "Let $u=x^2+" + c + "$; the transformed integral evaluates to $" + ans + "$.");
  },
  parts(r) {
    const k=int(r,1,4), ans=(Math.exp(k)*(k-1)+1)/(k*k);
    return q("Evaluate $\\int_0^1xe^{" + k + "x}\\,dx$.", ans,
      "Take $u=x$ and $dv=e^{" + k + "x}\\,dx$. The antiderivative is $e^{" + k + "x}(" + k + "x-1)/" + (k * k) + "$. Subtract its value at $0$ from its value at $1$.");
  },
  cyclicParts(r) {
    const k = int(r, 1, 4), ans = (Math.exp(k * Math.PI) + 1) / (k * k + 1);
    return q("Evaluate $\\int_0^\\pi e^{" + k + "x}\\sin x\\,dx$.", ans,
      "Integrating by parts twice and isolating the repeated integral gives the antiderivative $e^{" + k + "x}(" + k + "\\sin x-\\cos x)/" + (k * k + 1) + "$. Evaluating yields $(e^{" + k + "\\pi}+1)/" + (k * k + 1) + "$.");
  },
  areaBetween(r) {
    const a=int(r,1,6), b=int(r,1,6), ans=a*b*b/2;
    return q("Find the area between $y=" + a + "x$ and $y=0$ on $[0," + b + "]$.", ans,
      "$\\int_0^{" + b + "}" + a + "x\\,dx=" + ans + "$.");
  },
  average(r) {
    const b=int(r,2,9), ans=b*b/3;
    return q("Find the average value of $f(x)=x^2$ on $[0," + b + "]$.", ans,
      "$f_{avg}=\\frac1{" + b + "}\\int_0^{" + b + "}x^2dx=" + ans + "$.");
  },
  trigSub(r) {
    const a = trigSubScale(r);
    const [radical, fraction] = pick(r, [['', 6], ['\\sqrt{2}', 4], ['\\sqrt{3}', 3]]);
    const x = '\\frac{' + a + radical + '}{2}';
    const sine = '\\frac{' + (radical || '1') + '}{2}';
    return q("Evaluate $\\int_0^{" + x + "}\\frac{dx}{\\sqrt{" + (a * a) + "-x^2}}$.", Math.PI / fraction,
      "Take $x=" + a + "\\sin\\theta$ with $0\\le\\theta\\le\\pi/2$. The radical and $dx$ cancel to give $d\\theta$. The new bounds are $0$ and $\\arcsin(" + sine + ")=\\pi/" + fraction + "$.");
  },
  rationalIntegral(r) {
    const a=int(r,1,8), b=int(r,1,8), ans=Math.log((a+b)/a);
    return q("Evaluate $\\int_0^{" + b + "}\\frac{1}{x+" + a + "}\\,dx$.", ans,
      "$\\ln((" + (a+b) + ")/" + a + ")\\approx" + ans + "$.");
  },
  arcLength(r) {
    const m=int(r,1,5), b=int(r,1,8), ans=b*Math.sqrt(1+m*m);
    return q("Find the length of $y=" + m + "x$ from $x=0$ to $x=" + b + "$.", ans,
      "$L=\\int_0^{" + b + "}\\sqrt{1+" + m + "^2}\\,dx\\approx" + ans + "$.");
  },
  volume(r) {
    const rad=int(r,1,5), h=int(r,1,8), ans=Math.PI*rad*rad*h;
    return q("Rotate a rectangle of height " + rad + " and length " + h + " about its length. Find the volume.", ans,
      "$V=\\pi r^2h=\\pi(" + rad + ")^2(" + h + ")\\approx" + ans + "$.");
  },
  improper1(r) {
    const p=int(r,2,6), ans=1/(p-1);
    return q(`Evaluate $${powerIntegral(p, true)}$.`, ans,
      "Since $" + p + ">1$, it converges to $1/(" + p + "-1)=" + ans + "$.");
  },
  improper2(r) {
    const p=pick(r,endpointExponents), ans=1/(1-p);
    return q(`Evaluate $${powerIntegral(p, false)}$.`, ans,
      "Since $" + p + "<1$, it converges to $1/(1-" + p + ")=" + ans + "$.");
  },
  pIntegral(r) {
    const p=pick(r,tailExponents), ans=p>1?1:0;
    return q(`Enter 1 if $${powerIntegral(p, true)}$ converges, or 0 if it diverges.`, ans,
      "This p-integral converges exactly when $p>1$; here $p=" + p + "$.");
  },
};

const topics = {
  "Parabolas":"parabola", "Ellipses":"ellipse", "Hyperbolas":"hyperbola", "Circles":"circle",
  "Completing squares for conics":"completeCircle", "Rotated hyperbolas":"rotatedHyperbola",
  "Composition and inverses":"composition", "Parity":"evenValue", "Domains and ranges":"sqrtDomain",
  "Composition domains":"compositionDomain", "Inverse functions and the horizontal line test":"inverseLinear",
  "Even and odd decomposition":"evenValue", "Absolute value and unit step":"absEquation",
  "Absolute-value inequalities":"absInequality", "Building piecewise functions with the unit step":"unitStep",
  "Partial fractions":"partialLinear", "Polynomial division and remainders":"remainder",
  "Partial fractions with irreducible quadratics":"partialQuadratic",
  "Hyperbolic and inverse functions":"hyperbolic", "Sinusoidal reduction":"amplitude",
  "Basic trigonometric values and equations":["trigValue", "trigRoots"],
  "Inverse-trigonometric ranges":"inverseTrig", "Inverse tangent and secant":"arctan",
  "Hyperbolic identities":"hyperbolic", "Sequences and functions":"removableLimit",
  "Limit laws and squeeze theorem":"sequenceRatio", "One-sided and infinite limits":"verticalAsymptote",
  "Continuity and existence theorems":"piecewiseContinuity", "Intermediate Value Theorem":"continuityRoot",
  "Extreme Value Theorem":"closedInterval", "Rules and implicit differentiation":"implicit",
  "Mean Value Theorem and L’Hôpital’s rule":"mvt", "Related rates and linearization":"relatedRate",
  "Derivative rules":"derivativePoly", "Derivatives of inverses":"inverseDerivative",
  "Logarithmic differentiation":"logDerivative", "L'Hôpital's rule":"lhopital",
  "Tangent-line approximation":"linearApprox", "Critical points and concavity":"criticalPoint",
  "Closed-interval method":"closedInterval", "First and second derivative tests":"criticalPoint",
  "Building a curve sketch":"inflection", "Riemann sums and the Fundamental Theorem":"definiteIntegral",
  "Definite and indefinite integrals":"definiteIntegral", "Riemann-sum limits":"riemann",
  "Substitution and integration by parts":"substitution", "Substitution with definite bounds":"substitution",
  "Integration by parts":"parts", "Repeated and cyclic integration by parts":"cyclicParts",
  "Area and average value":"average", "Area between curves":"areaBetween",
  "Average value and integral mean value theorem":"average",
  "Trig substitution and rational integrals":"trigSub",
  "Trig substitutions for quadratic radicals":"trigSub", "Rational-function integration":"rationalIntegral",
  "Arc length":"arcLength", "Arc length with either variable":"arcLength",
  "Volumes of revolution":"volume", "Infinite limits of integration":"improper1",
  "Type 1 improper integrals":"improper1", "Type 2 improper integrals":"improper2", "p-integrals":"pIntegral",
};

export function math117Computation(topic, rng, variant = 0) {
  const topicFamilies = topics[topic];
  const key = Array.isArray(topicFamilies) ? topicFamilies[variant] : topicFamilies;
  if (!key || !families[key]) throw new Error("No randomized MATH 117 computation mapped for topic: " + topic);
  return families[key](rng);
}
