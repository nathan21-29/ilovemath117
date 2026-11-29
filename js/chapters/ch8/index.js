// Chapter 8: Eigenvalues and Eigenvectors. Collects each section file's questions and banks into
// the list of generators the app uses. To change a question, edit its section
// file (8.1.js … 8.5.js), not this one.

import { trueFalseQuestions, theoremQuestion, definitionQuestion } from '../recall.js';
import s81 from './8.1.js';
import s82 from './8.2.js';
import s83 from './8.3.js';
import s84 from './8.4.js';
import s85 from './8.5.js';

const sections = [s81, s82, s83, s84, s85];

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
