// Chapter 4: Subspaces of ℝⁿ. Collects each section file's questions and banks into
// the list of generators the app uses. To change a question, edit its section
// file (4.1.js … 4.7.js), not this one.

import { trueFalseQuestions, theoremQuestion, definitionQuestion } from '../recall.js';
import s41 from './4.1.js';
import s42 from './4.2.js';
import s43 from './4.3.js';
import s44 from './4.4.js';
import s45 from './4.5.js';
import s46 from './4.6.js';
import s47 from './4.7.js';

const sections = [s41, s42, s43, s44, s45, s46, s47];

// Definition and theorem distractors may come from earlier sections, so the
// builders see the whole chapter's banks, each item tagged with its section.
const allDefinitions = sections.flatMap(s => s.definitions.map(item => ({ s: s.section, ...item })));
const allTheorems = sections.flatMap(s => s.theorems.map(item => ({ s: s.section, ...item })));

const gens = [];
for (const s of sections) {
  gens.push(...s.questions);
  gens.push(...trueFalseQuestions(s.section, s.trueFalse, s.tfPreamble));
  if (s.theorems.length) gens.push(theoremQuestion(s.section, allTheorems));
  if (s.definitions.length) gens.push(definitionQuestion(s.section, allDefinitions));
}

// Every generator has a category: 'definition', 'theorem' or 'computation' (default).
export default gens.map(g => ({ cat: 'computation', ...g }));
