// Keep existing TeX and HTML structure while sending MATH 117 prose through KaTeX, too.
const contentParts = /(\$\$(?:\\.|[^\\])*?\$\$|\$(?:\\.|[^$\\])*\$|<\/?[A-Za-z][^<>]*>)/g;

const proseEscapes = {
  '\\': '\\textbackslash{}',
  '{': '\\{',
  '}': '\\}',
  '$': '\\$',
  '%': '\\%',
  '&': '\\&',
  '#': '\\#',
  '_': '\\_',
  '^': '\\textasciicircum{}',
  '~': '\\textasciitilde{}',
  '<': '\\textless{}',
  '>': '\\textgreater{}',
};

function latexText(prose) {
  const words = prose.trim().split(/\s+/);
  if (!words[0]) return prose;
  const leading = prose.match(/^\s*/)[0];
  const trailing = prose.match(/\s*$/)[0];
  const tex = words.map(word => word.replace(/[\\{}$%&#_^~<>]/g, char => proseEscapes[char]))
    .map(word => '\\text{' + word + '}').join('\\ \\allowbreak ');
  // KaTeX can wrap at each explicit word boundary, even on narrow screens.
  return leading + '$' + tex + '$' + trailing;
}

/**
 * Format one MATH 117 prompt, option, hint, or solution as LaTeX text.
 * Prose is wrapped in `\\text{...}`; existing `$...$` and `$$...$$`
 * fragments remain math, and bare comparison signs in those fragments become
 * `\\lt` / `\\gt` so the app's HTML insertion step cannot consume them.
 */
export function formatMath117QuestionText(content) {
  return content?.split(contentParts).map((part, i) => {
    if (i % 2 === 0) return latexText(part);
    if (part.startsWith('$')) {
      // The app inserts the strings as HTML before KaTeX reads the math.
      return part.replaceAll('<', '\\lt ').replaceAll('>', '\\gt ');
    }
    return part;
  }).join('');
}

export function formatMath117Questions(chapters) {
  return chapters.map(chapter => ({
    ...chapter,
    generators: chapter.generators.map(generator => ({
      ...generator,
      generate(rng) {
        const question = generator.generate(rng);
        const { answer } = question;
        return {
          ...question,
          prompt: formatMath117QuestionText(question.prompt),
          solution: formatMath117QuestionText(question.solution),
          hint: formatMath117QuestionText(question.hint),
          answer: answer.type === 'mc' ? { ...answer, options: answer.options.map(formatMath117QuestionText) } : answer,
        };
      },
    })),
  }));
}

