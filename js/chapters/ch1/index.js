// Chapter 1: Vector Geometry. Collects each section file's questions and banks
// into the list of generators the app uses. To change a question, edit its
// section file (1.1.js … 1.8.js), not this one.

import { trueFalseQuestions, theoremQuestion, definitionQuestion } from '../recall.js';
import s11 from './1.1.js';
import s12 from './1.2.js';
import s13 from './1.3.js';
import s14 from './1.4.js';
import s15 from './1.5.js';
import s16 from './1.6.js';
import s17 from './1.7.js';
import s18 from './1.8.js';

const sections = [s11, s12, s13, s14, s15, s16, s17, s18];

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
