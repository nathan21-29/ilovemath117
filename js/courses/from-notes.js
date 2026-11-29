import { tf } from '../util.js';

export function chaptersFromNotes(outline) {
  return outline.map(([num, title, topics]) => ({
    num,
    title,
    sections: topics.map(([title, page, notes], index) => ({
      id: `${num}.${index + 1}`, title, page, notes,
    })),
    generators: topics.flatMap(([topic, page, notes, ...checks], index) => {
      const section = `${num}.${index + 1}`;
      return checks.map(([cat, statement, correct, explanation], check) => ({
        id: `${section}-${cat}-${check + 1}`,
        section,
        title: topic,
        ref: `PDF p. ${page}`,
        kind: cat === 'computation' ? 'numeric' : 'concept',
        cat,
        generate() {
          const numeric = cat === 'computation';
          return {
            prompt: numeric ? statement : `True or false? ${statement}`,
            answer: numeric ? { type: 'number', expected: correct } : tf(correct),
            solution: numeric ? explanation : `<b>${correct ? 'True' : 'False'}.</b> ${explanation}`,
            hint: notes,
          };
        },
      }));
    }),
  }));
}
