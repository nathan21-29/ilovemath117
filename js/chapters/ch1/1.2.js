// Section 1.2: Linear Combinations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '1.2-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 1.2 or earlier sections.
// After editing, run `npm test` from the project root.

import {
  T, F, add, scale, cross, isZero, ftex, prod, col, lc, yesno,
} from '../../util.js';
import {
  x, y, z, w, e, R, cross3,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

def({
  id: '1.2-evaluate', section: '1.2', title: 'Evaluate a linear combination', ref: 'Linear combinations',
  generate(r) {
    const k = r.int(3, 4), m = r.int(2, 3);
    const vs = Array.from({ length: m }, () => r.vec(k, -5, 5));
    const cs = Array.from({ length: m }, () => r.nz(-4, 4));
    const res = vs.reduce((s, vv, i) => add(s, scale(cs[i], vv)), Array(k).fill(0));
    const expr = cs.map((c, i) => (i === 0 ? '' : c < 0 ? ' - ' : ' + ') + (Math.abs(c) === 1 ? (i === 0 && c < 0 ? '-' : '') : (i === 0 ? c : Math.abs(c))) + col(vs[i])).join('');
    return {
      prompt: T`Evaluate the linear combination $$${expr}.$$`,
      answer: { type: 'vector', n: k, expected: res },
      solution: T`Scale each vector, then add entry by entry:
        $$${cs.map((c, i) => (i ? '+ ' : '') + col(scale(c, vs[i]))).join(' ')} = ${col(res)}.$$`,
    };
  },
});

def({
  id: '1.2-std-basis', section: '1.2', title: 'Write a vector using e₁, …, eₖ', ref: 'Linear combinations',
  generate(r) {
    const k = r.int(2, 4), a = r.vec(k, -9, 9);
    const es = Array.from({ length: k }, (_, i) => e(i + 1)), cs = es.map((_, i) => `c_{${i + 1}}`);
    return {
      prompt: T`In $${R(k)}$, let $${es.join(', ')}$ be the vectors where $\vec{e}_i$ has a $1$ in entry $i$ and zeros elsewhere.
        Find $${cs.join(', ')} \in \mathbb{R}$ such that $${col(a)} = ${es.map((ee, i) => `${cs[i]}${ee}`).join(' + ')}$.`,
      answer: { type: 'numbers', labels: cs, expected: a },
      solution: T`Each entry of the vector is the coefficient on the matching $\vec{e}_i$:
        $$${col(a)} = ${lc(a, es)}.$$`,
    };
  },
});

def({
  id: '1.2-find-coeffs', section: '1.2', title: 'Find coefficients of a linear combination', ref: 'Linear combinations',
  generate(r) {
    const k = r.pick([2, 2, 3]);
    let a, b;
    // The first two equations determine c_1, c_2, and no equation reads 0 = 0.
    do { a = r.vec(k, -4, 4); b = r.vec(k, -4, 4); } while (isZero(cross3(a.slice(0, 2), b.slice(0, 2))) || a.some((ai, i) => ai === 0 && b[i] === 0));
    const c1 = r.int(-5, 5), c2 = r.nz(-5, 5), t = add(scale(c1, a), scale(c2, b));
    const eqs = t.map((ti, i) => `${lc([a[i], b[i]], ['c_1', 'c_2'])} &= ${ti}`).join(T` \\ `);
    return {
      prompt: T`Let $${x} = ${col(a)}$, $${y} = ${col(b)}$ and $${w} = ${col(t)}$. Find $c_1, c_2 \in \mathbb{R}$ such that $${w} = c_1${x} + c_2${y}$.`,
      answer: { type: 'numbers', labels: ['c_1', 'c_2'], expected: [c1, c2] },
      solution: T`Equating entries of $${w} = c_1${x} + c_2${y}$ gives the system
        $$\begin{aligned} ${eqs} \end{aligned}$$
        Solving (e.g. eliminate one unknown between the first two equations${k === 3 ? ', then check the third' : ''}) gives $c_1 = ${c1}$ and $c_2 = ${c2}$.
        Check: $${lc([c1, c2], [col(a), col(b)])} = ${col(t)}$. ✓`,
    };
  },
});

def({
  id: '1.2-rearrange', section: '1.2', title: 'Rearrange a linear relation', ref: 'Linear combinations',
  generate(r) {
    const cs = [r.nz(-6, 6), r.nz(-6, 6), r.nz(-6, 6)], names = [x, y, z];
    const i = r.int(0, 2), others = [0, 1, 2].filter(j => j !== i);
    const coeffs = others.map(j => F(-cs[j], cs[i]));
    return {
      prompt: T`Let $${x}, ${y}, ${z} \in \mathbb{R}^n$ satisfy $${lc(cs, names)} = \vec{0}$. Express $${names[i]}$ as a linear combination of $${names[others[0]]}$ and $${names[others[1]]}$:
        $$${names[i]} = a\,${names[others[0]]} + b\,${names[others[1]]}.$$`,
      answer: { type: 'numbers', labels: ['a', 'b'], expected: coeffs.map(f => f.valueOf()) },
      solution: T`Move the other two terms across${cs[i] === 1 ? '' : T` and divide by $${cs[i]}$`}:
        $$${cs[i] === 1 ? '' : T`${lc([cs[i]], [names[i]])} = ${lc(others.map(j => -cs[j]), others.map(j => names[j]))}
        \quad\Longrightarrow\quad `}${names[i]} = ${lc(coeffs, others.map(j => names[j]))}.$$
        So $a = ${ftex(coeffs[0])}$ and $b = ${ftex(coeffs[1])}$.`,
    };
  },
});

def({
  id: '1.2-is-combo', section: '1.2', title: 'Is it a linear combination?', ref: 'Linear combinations', kind: 'concept',
  generate(r) {
    let a, b;
    do { a = r.vec(3, -3, 3); b = r.vec(3, -3, 3); } while (isZero(cross(a, b)) || a.some((ai, i) => ai === 0 && b[i] === 0));
    const c1 = r.nz(-3, 3), c2 = r.nz(-3, 3);
    let t = add(scale(c1, a), scale(c2, b));
    const yes = r.chance();
    // Entry j is the one changed in the "no" case; the other two equations (whose 2x2
    // determinant is the jth entry of x × y, so nonzero) still give c1, c2.
    const j = cross(a, b).findIndex(q => q !== 0), [p, q] = [0, 1, 2].filter(i => i !== j);
    if (!yes) { t = t.slice(); t[j] += r.pick([-2, -1, 1, 2]); }
    const eqs = t.map((ti, i) => `${lc([a[i], b[i]], ['c_1', 'c_2'])} &= ${ti}`).join(T` \\ `);
    const ord = ['first', 'second', 'third'];
    return {
      prompt: T`Let $${x} = ${col(a)}$ and $${y} = ${col(b)}$. Can $${w} = ${col(t)}$ be expressed as a linear combination of $${x}$ and $${y}$?`,
      answer: yesno(yes),
      solution: T`Equating entries of $${w} = c_1${x} + c_2${y}$ gives
        $$\begin{aligned} ${eqs} \end{aligned}$$
        The ${ord[p]} and ${ord[q]} equations give $c_1 = ${c1}$ and $c_2 = ${c2}$. ` + (yes
        ? T`These also satisfy the ${ord[j]} equation: $${lc([c1, c2], [col(a), col(b)])} = ${col(t)}$. <b>Yes.</b>`
        : T`But then the left side of the ${ord[j]} equation is $${prod(a[j], c1)} + ${prod(b[j], c2)} = ${a[j] * c1 + b[j] * c2} \neq ${t[j]}$, so the system has no solution. <b>No.</b>`),
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`$\vec{0}$ is a linear combination of any vectors $${x}_1, \ldots, ${x}_k \in \mathbb{R}^n$.`, true, T`Take every coefficient equal to $0$.`, 'definition'],
  [T`Every $${x} \in ${R(3)}$ is a linear combination of $${e(1)}, ${e(2)}, ${e(3)}$.`, true, T`$${x} = x_1${e(1)} + x_2${e(2)} + x_3${e(3)}$.`, 'theorem'],
  [T`A linear combination of vectors in $\mathbb{R}^n$ is again a vector in $\mathbb{R}^n$.`, true, T`$\mathbb{R}^n$ is closed under addition and scalar multiplication, so it is closed under linear combinations.`, 'theorem'],
  [T`Every vector in $${R(2)}$ is a linear combination of $${col([1, 2])}$ and $${col([2, 4])}$.`, false, T`Every linear combination of these is a multiple of $${col([1, 2])}$, so e.g. $${col([1, 0])}$ cannot be reached.`, 'theorem'],
  [T`$${x}_1$ is a linear combination of $${x}_1$ and $${x}_2$.`, true, T`$${x}_1 = 1${x}_1 + 0${x}_2$.`, 'definition'],
  [T`In a linear combination $c_1${x}_1 + \cdots + c_k${x}_k$, the scalars $c_i$ must be nonzero.`, false, T`A linear combination allows any real scalars, including $0$.`, 'definition'],
  [T`$${col([3, 5])}$ is a linear combination of the single vector $${col([1, 1])}$.`, false, T`A linear combination of one vector is a scalar multiple $c${col([1, 1])} = ${col(['c', 'c'])}$, whose two entries are equal.`, 'definition'],
  [T`For all $${x}, ${y}, ${z} \in \mathbb{R}^n$: if $${x}$ is a linear combination of $${y}$ and $${z}$, then $${y}$ is a linear combination of $${x}$ and $${z}$.`, false, T`Take $${y} = ${col([1, 0])}$ and $${x} = ${z} = ${col([0, 1])}$: then $${x} = 0${y} + ${z}$, but every linear combination of $${x}$ and $${z}$ has first entry $0$.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'a linear combination of x₁,…,xₖ', def: T`a vector of the form $c_1${x}_1 + \cdots + c_k${x}_k$ with $c_1, \ldots, c_k \in \mathbb{R}$`,
    wrong: [T`a vector of the form $c_1${x}_1 + \cdots + c_k${x}_k$ with $c_1, \ldots, c_k \in \mathbb{R}$ all nonzero`,
      T`a vector of the form $c(${x}_1 + \cdots + ${x}_k)$ with $c \in \mathbb{R}$`,
      T`a vector of the form $c_1${x}_1 + \cdots + c_k${x}_k$ with $c_1, \ldots, c_k \in \mathbb{R}$ and $c_1 + \cdots + c_k = 1$`,
      T`a vector of the form $${x}_1 + \cdots + ${x}_k$`] },
];

// ---------- Recall a theorem ----------

const theorems = [];

export default { section: '1.2', questions, trueFalse, definitions, theorems };
