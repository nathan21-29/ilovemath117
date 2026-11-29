// Chapter 7: Complex Numbers. Collects each section file's questions and banks into
// the list of generators the app uses. To change a question, edit its section
// file (7.1.js … 7.5.js), not this one.

import { trueFalseQuestions, theoremQuestion, definitionQuestion } from '../recall.js';
import s71 from './7.1.js';
import s72 from './7.2.js';
import s73 from './7.3.js';
import s74 from './7.4.js';
import s75 from './7.5.js';

const sections = [s71, s72, s73, s74, s75];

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
