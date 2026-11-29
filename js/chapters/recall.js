// Builders for the recall-style questions every chapter shares: true/false,
// "Match the definition" and "Recall a theorem". Section files supply the banks;
// a chapter's index.js turns them into generators with these functions.

import { T, mc, tf } from '../util.js';

/**
 * True/false generators for a section from a bank of
 * [statement, truth value, explanation, category] items: one generator per
 * category present, so definition and theorem practice can be filtered apart.
 */
export function trueFalseQuestions(sec, bank, preamble = '') {
  const kinds = [['definition', 'def', 'True or false: definitions'], ['theorem', 'thm', 'True or false: properties and theorems']];
  const out = [];
  for (const [cat, short, title] of kinds) {
    const items = bank.filter(b => b[3] === cat);
    if (!items.length) continue;
    out.push({
      id: `${sec}-tf-${short}`, section: sec, title, ref: `Section ${sec}`, kind: 'concept', cat,
      generate(r) {
        const [stmt, val, why] = r.pick(items);
        return {
          prompt: T`True or false? ${preamble ? preamble + ' ' : ''}${stmt}`,
          answer: tf(val),
          solution: T`<b>${val ? 'True' : 'False'}.</b> ${why}`,
        };
      },
    });
  }
  return out;
}

/**
 * "Recall a theorem" for section `sec`. `bank` holds the whole chapter's theorem
 * items, each tagged with its section `s`; distractor result names come from
 * this section and earlier ones.
 */
export function theoremQuestion(sec, bank) {
  // Items marked `text: true` write ctx/stmt as prose with inline $…$ math;
  // otherwise ctx/stmt are pure TeX.
  const m = th => s => (th.text ? s : `$${s}$`);
  const md = th => s => (th.text ? `<div class="quote">${s}</div>` : `$$${s}$$`);
  return {
    id: `${sec}-thm`, section: sec, cat: 'theorem', title: 'Recall a theorem', ref: `Section ${sec}`, kind: 'concept',
    generate(r) {
      const th = r.pick(bank.filter(t => t.s === sec));
      const groups = [...new Set(bank.filter(t => t.s <= sec && t.group).map(t => t.group))]
        .filter(g => g !== th.group && !(th.excl || []).includes(g));
      const cap = s => s[0].toUpperCase() + s.slice(1);
      // "Which result is this?" needs a named result, enough other names to choose from, and a
      // section whose results belong to more than one group (or the answer never changes).
      const ownGroups = new Set(bank.filter(t => t.s === sec && t.group).map(t => t.group));
      if (th.group && groups.length >= 3 && ownGroups.size >= 2 && r.chance(0.35)) {
        return {
          prompt: T`For ${m(th)(th.ctx)}, the statement ${md(th)(th.stmt)} is part of which result?`,
          answer: mc(r, cap(th.group), r.sample(groups, 3).map(cap)),
          solution: th.name.toLowerCase() === th.group.toLowerCase() ? T`This is ${th.name}.` : T`This is ${th.name}, part of ${th.group}.`,
        };
      }
      return {
        prompt: T`For ${m(th)(th.ctx)}, which of the following is ${th.name}?`,
        answer: mc(r, m(th)(th.stmt), th.wrong.map(m(th))),
        solution: th.text ? T`${cap(th.name)} states: ${md(th)(th.stmt)}` : T`${cap(th.name)} states that ${m(th)(th.stmt)}.`,
      };
    },
  };
}

/** Plain-text term names may use ℝⁿ, ℝ³, x₁,…,xₖ and single vector letters; typeset them. */
const termTex = t => t.replace(/ℝⁿ/g, '$\\mathbb{R}^n$').replace(/ℝ³/g, '$\\mathbb{R}^3$')
  .replace(/\b([xyuv])₁,…,([xyuv])ₖ/g, '$\\vec{$1}_1, \\ldots, \\vec{$2}_k$')
  .replace(/\b(of|and|onto|nonzero) ([xyuv])\b/g, '$1 $\\vec{$2}$').replace(/\band ([xyuv])\b/g, 'and $\\vec{$1}$');

/**
 * "Match the definition" for section `sec`. `bank` holds the whole chapter's
 * definition items, each tagged with its section `s`; distractors come from this
 * section and earlier ones.
 */
export function definitionQuestion(sec, bank) {
  return {
    id: `${sec}-def`, section: sec, cat: 'definition', title: 'Match the definition', ref: `Section ${sec}`, kind: 'concept',
    generate(r) {
      const pool = bank.filter(dd => dd.s === sec), D = r.pick(pool);
      // Terms whose definitions overlap (a normalization is a unit vector) never appear as each other's distractors.
      const earlier = bank.filter(dd => dd !== D && dd.s <= sec && !(D.excl || []).includes(dd.term) && !(dd.excl || []).includes(D.term));
      if (r.chance() || earlier.length < 3) {
        // Which statement defines the term?
        const wrongs = D.wrong.slice();
        while (wrongs.length < 3) { const o = r.pick(earlier); if (!wrongs.includes(o.def)) wrongs.push(o.def); }
        return {
          prompt: T`Which of the following is the definition of <b>${termTex(D.term)}</b>?`,
          answer: mc(r, D.def, r.sample(wrongs, 3)),
          solution: T`<b>${termTex(D.term)[0].toUpperCase() + termTex(D.term).slice(1)}</b>: ${D.def}.`,
        };
      }
      // `quote` (optional) restates the definition without the term's own symbol, e.g. adj(A).
      // Wrong terms come from the same section first (usually the closest relatives, e.g. proj
      // and perp), then from earlier sections.
      const near = r.shuffle(earlier.filter(o => o.s === sec)), far = r.shuffle(earlier.filter(o => o.s !== sec));
      const wrongs = [...near, ...far].slice(0, 3).map(o => termTex(o.term)), q = D.quote ?? D.def;
      return {
        prompt: T`Which term is being defined? <div class="quote">${q[0].toUpperCase() + q.slice(1)}</div>`,
        answer: mc(r, termTex(D.term), wrongs),
        solution: T`This is the definition of ${termTex(D.term)}.`,
      };
    },
  };
}
