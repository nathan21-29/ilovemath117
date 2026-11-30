// Course-neutral selection and progress. No DOM and no course content here.
export const defaultSections = chapter => chapter.sections.filter(section => !section.optional).map(section => section.id);

export function questionPool(chapter, sections, category = 'all', topic = null) {
  return chapter.generators.filter(generator => topic
    ? generator.id === topic
    : sections.has(generator.section) && (category === 'all' || generator.cat === category));
}

export function parseQuestionHash(hash, chapters) {
  const match = hash.match(/^#([\w.-]+)\/(\w+)$/);
  if (!match) return null;
  for (const chapter of chapters) {
    const generator = chapter.generators?.find(item => item.id === match[1]);
    if (generator) return { chapter, generator, seed: match[2] };
  }
  return null;
}

export function recordQuestionAttempt(stats, questionId, correct) {
  const byQuestion = stats.byQuestion ??= {};
  const status = correct ? 'correct' : 'attempted';
  if (byQuestion[questionId] === 'correct' || byQuestion[questionId] === status) return false;
  byQuestion[questionId] = status;
  return true;
}
