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

export function emptyStats() {
  return { attempted: 0, correct: 0, streak: 0, best: 0, bySection: {} };
}

export function recordAttempt(stats, section, correct) {
  stats.attempted++;
  stats.bySection[section] ??= { a: 0, c: 0 };
  stats.bySection[section].a++;
  if (correct) {
    stats.correct++;
    stats.streak++;
    stats.best = Math.max(stats.best, stats.streak);
    stats.bySection[section].c++;
  } else stats.streak = 0;
  return stats;
}
