import { mc, tf } from '../util.js';

const NOTE_RECALL_STEMS = [
  topic => `Which review statement matches ${topic}?`,
  topic => `Choose the key rule for ${topic}.`,
  topic => `Which statement should you remember about ${topic}?`,
  topic => `Select the correct summary of ${topic}.`,
  topic => `Which fact is central to ${topic}?`,
  topic => `What is the main idea behind ${topic}?`,
  topic => `Which statement is consistent with ${topic}?`,
  topic => `Pick the accurate review note for ${topic}.`,
];

// Supplemental computations are keyed by section title. Their local IDs are
// used in shared links, and their generators receive the same seeded RNG as
// the original bank. A generator may return a numeric expected value or an
// answer spec for multi-part questions.
export function chaptersFromNotes(outline, {
  targetPerSection = 9, additionalTopics = new Map(), computationFactory, computationQuestions = {},
} = {}) {
  const expanded = outline.map(([chapter, title, topics]) => [
    chapter,
    title,
    [...topics, ...(additionalTopics.get(chapter) || [])],
  ]);
  const allTopics = expanded.flatMap(([chapter, , topics]) => topics.map(([title, , notes], index) => ({
    section: `${chapter}.${index + 1}`,
    title,
    notes,
  })));

  return expanded.map(([num, title, topics]) => ({
    num,
    title,
    sections: topics.map(([title, page, notes], index) => ({
      id: `${num}.${index + 1}`, title, page, notes,
    })),
    generators: topics.flatMap(([topic, page, notes, ...checks], index) => {
      const section = `${num}.${index + 1}`;
      const computation = ({ id, title = topic, generate }) => ({
        id: `${section}-computation-${id}`,
        section,
        title,
        ref: `PDF p. ${page}`,
        kind: 'numeric',
        cat: 'computation',
        generate(rng) {
          const { prompt, expected, solution, hint = notes, answer = { type: 'number', expected } } = generate(rng);
          return { prompt, answer, solution, hint };
        },
      });
      let numericCheck = 0;
      const original = checks.map(([cat, statement, correct, explanation], check) => {
        if (cat === 'computation' && computationFactory) {
          const variant = numericCheck++;
          return computation({
            id: check + 1,
            generate: rng => computationFactory(topic, rng, variant),
          });
        }
        const variesBySeed = typeof statement === 'function';
        return {
          id: `${section}-${cat}-${check + 1}`,
          section,
          title: topic,
          ref: `PDF p. ${page}`,
          kind: cat === 'computation' ? 'numeric' : 'concept',
          cat,
          variesBySeed,
          generate(rng) {
            const numeric = cat === 'computation';
            const example = variesBySeed
              ? statement(rng)
              : { statement, correct, explanation };
            return {
              prompt: numeric ? example.statement : `True or false? ${example.statement}`,
              answer: numeric ? { type: 'number', expected: example.correct } : tf(example.correct),
              solution: numeric ? example.explanation : `<b>${example.correct ? 'True' : 'False'}.</b> ${example.explanation}`,
              hint: notes,
            };
          },
        };
      });

      const computations = (computationQuestions[topic] || []).map(computation);
      if (computationFactory && !numericCheck) {
        computations.unshift(computation({ id: 'practice', generate: rng => computationFactory(topic, rng) }));
      }

      // MATH 115 averages just under nine question types per section. Add
      // source-note recall items so new course units have the same practice
      // depth while their hand-authored computation/concept checks grow.
      const recallCount = Math.max(0, targetPerSection - original.length);
      const distractors = allTopics
        .filter(item => item.section !== section)
        .map(item => `${item.title}: ${item.notes}`);
      const recall = Array.from({ length: recallCount }, (_, i) => ({
        id: `${section}-review-${i + 1}`,
        section,
        title: topic,
        ref: `PDF p. ${page}`,
        kind: 'concept',
        cat: 'definition',
        generate(rng) {
          const correct = `${topic}: ${notes}`;
          const wrong = rng.sample(distractors.filter(item => item !== correct), 3);
          return {
            prompt: NOTE_RECALL_STEMS[i % NOTE_RECALL_STEMS.length](topic),
            answer: mc(rng, correct, wrong),
            solution: `The notes summarize ${topic} as: ${notes}`,
            hint: notes,
          };
        },
      }));

      return [...original, ...computations, ...recall];
    }),
  }));
}
