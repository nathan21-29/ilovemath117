import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, Rng, grade, parseEntry, katex } from './runtime.mjs';
import { questionPool, defaultSections, parseQuestionHash, recordQuestionAttempt } from '../js/practice.js';
import { createStore } from '../js/storage.js';
const { courses, getCourse, resolveCourse } = await import('../js/courses/index.js');

test('all eight reference chapters are complete and generator IDs are unique', () => {
  assert.equal(chapters.length, 8);
  const identifiers = new Set();
  for (const chapter of chapters) {
    assert.ok(chapter.generators.length > 0);
    for (const generator of chapter.generators) {
      assert.ok(!identifiers.has(generator.id), generator.id);
      identifiers.add(generator.id);
      assert.ok(chapter.sections.some(section => section.id === generator.section), generator.id);
    }
  }
  console.log(`${identifiers.size} question generators across ${chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0)} sections`);
});

test('the supplied question link reproduces the original vector subtraction', () => {
  const target = parseQuestionHash('#1.1-subtract/rzqdo5', chapters);
  assert.ok(target);
  const question = target.generator.generate(new Rng(`${target.generator.id}:${target.seed}`));
  assert.deepEqual(question.answer.expected, [7, -8, -5, 5]);
  assert.ok(grade(question.answer, [7, -8, -5, 5]).ok);
  assert.ok(!grade(question.answer, [-7, 8, 5, -5]).ok);
});

for (const { code, chapter } of courses.flatMap(course =>
  course.chapters.map(chapter => ({ code: course.code, chapter })))) {
  test(`${code} chapter ${chapter.num}: questions generate, grade, and render their maths`, () => {
    for (const generator of chapter.generators) {
      for (let sample = 0; sample < 8; sample++) {
        const seed = `${generator.id}:regression-${sample}`;
        const question = generator.generate(new Rng(seed));
        assert.ok(question.prompt && question.solution && question.answer, seed);
        const again = generator.generate(new Rng(seed));
        assert.equal(question.prompt, again.prompt, `${seed} must be deterministic`);
        assert.equal(question.solution, again.solution, `${seed} solution must be deterministic`);
        if (question.answer.type === 'mc') {
          assert.ok(grade(question.answer, [question.answer.correct]).ok, seed);
          assert.ok(!grade(question.answer, [(question.answer.correct + 1) % question.answer.options.length]).ok, seed);
        } else if (question.answer.expected !== undefined && !question.answer.check) {
          const values = Array.isArray(question.answer.expected) ? question.answer.expected.map(Number) : [Number(question.answer.expected)];
          assert.ok(values.every(Number.isFinite), seed);
          assert.ok(grade(question.answer, values).ok, seed);
        }
        for (const content of [question.prompt, question.solution, question.hint || '', ...(question.answer.options || [])]) {
          for (const match of content.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]*?)\$/g)) {
            assert.doesNotThrow(() => katex.renderToString(match[1] ?? match[2], { throwOnError: true, strict: 'ignore' }), `${seed}: ${match[0]}`);
          }
        }
      }
    }
  });
}

test('MATH 117 equation checks vary their formulas and include true and false cases', () => {
  const checks = [
    '1.5-theorem-2', '1.6-theorem-1', '2.2-definition-1', '3.2-theorem-1',
    '3.3-theorem-2', '4.1-definition-1', '4.3-theorem-1', '5.4-theorem-1',
    '7.1-theorem-1', '7.2-theorem-1', '8.6-theorem-2', '8.7-theorem-2',
    '13.1-theorem-1', '15.3-theorem-1', '15.4-theorem-1', '15.4-theorem-2',
  ];
  const chapters = getCourse('math117').chapters;
  for (const id of checks) {
    const prompts = new Set();
    const answers = new Set();
    for (let sample = 0; sample < 40; sample++) {
      const seed = String(sample);
      const { generator } = parseQuestionHash('#' + id + '/' + seed, chapters);
      const { prompt, answer } = generator.generate(new Rng(id + ':' + seed));
      prompts.add(prompt);
      answers.add(answer.correct);
      if (id === '1.5-theorem-2') {
        const equation = prompt.match(/\$x\^2([+-]\d+x)?\+(\d*)y\^2([+-]\d+y)?=(-?\d+)\$/);
        assert.ok(equation, prompt);
        const [, xTerm, yCoefficient, yTerm, rhs] = equation;
        const coefficient = Number(yCoefficient || 1);
        const xLinear = Number(xTerm?.slice(0, -1) ?? 0);
        const yLinear = Number(yTerm?.slice(0, -1) ?? 0);
        assert.ok(Number(rhs) + xLinear ** 2 / 4 + yLinear ** 2 / (4 * coefficient) > 0, prompt);
        assert.equal(answer.correct, coefficient === 1 ? 0 : 1, prompt);
      }
    }
    assert.ok(prompts.size >= 4, id);
    assert.deepEqual(answers, new Set([0, 1]), id);
  }
});

test('course-aware links preserve legacy MATH 115 links and carry new course IDs', () => {
  assert.deepEqual(courses.map(course => course.id), ['math115', 'math117', 'ece105']);
  assert.equal(resolveCourse('', '', 'ece105').id, 'ece105');
  assert.equal(resolveCourse('', '#1.1-subtract/rzqdo5', 'ece105').id, 'math115');
  for (const course of courses.slice(1)) {
    const ids = new Set();
    for (const chapter of course.chapters) {
      for (const section of chapter.sections) {
        assert.ok(section.notes && Number.isInteger(section.page));
        assert.ok(chapter.generators.some(generator => generator.section === section.id));
      }
      for (const generator of chapter.generators) {
        assert.ok(!ids.has(generator.id));
        ids.add(generator.id);
        const hash = `#${generator.id}/abc`;
        const selected = resolveCourse(`?course=${course.id}`, hash, 'math115');
        assert.equal(parseQuestionHash(hash, selected.chapters)?.generator, generator);
      }
    }
  }
});

test('exact values, implicit multiplication, Unicode, and malformed input', () => {
  for (const [entry, expected] of [['7/6', 7 / 6], ['2sqrt(3)/3', 2 * Math.sqrt(3) / 3], ['π/4', Math.PI / 4], ['√14', Math.sqrt(14)], ['−3', -3], ['2×3', 6]]) {
    assert.ok(Math.abs(parseEntry(entry).value - expected) < 1e-12, entry);
  }
  assert.ok(parseEntry('  ').empty);
  for (const entry of ['sqrt(', 'Infinity', '1/0', 'i', '<img src=x onerror=alert(1)>']) assert.ok(parseEntry(entry).error, entry);
});

test('rotation combines sections and category while topic focus overrides them', () => {
  const chapter = chapters[0];
  const sections = new Set(defaultSections(chapter));
  assert.equal(questionPool(chapter, sections).length, 69);
  assert.ok(!sections.has('1.8'));
  assert.ok(questionPool(chapter, new Set(['1.1']), 'definition').every(generator => generator.section === '1.1' && generator.cat === 'definition'));
  assert.equal(questionPool(chapter, new Set(), 'theorem', '1.1-subtract')[0].id, '1.1-subtract');
  assert.equal(questionPool(chapter, new Set(), 'definition').length, 0);
});

test('share links resolve cross-chapter questions and reject invalid targets', () => {
  assert.equal(parseQuestionHash(`#${chapters[7].generators[0].id}/abc123`, chapters).chapter.num, 8);
  for (const hash of ['', '#unknown/abc', '#1.1-subtract/', '#1.1-subtract/<img>']) assert.equal(parseQuestionHash(hash, chapters), null);
});

test('question progress upgrades a missed answer and keeps earlier successes', () => {
  const stats = { bySection: { '1.1': { a: 2, c: 1 } } };
  assert.equal(recordQuestionAttempt(stats, '1.1-subtract', false), true);
  assert.equal(stats.byQuestion['1.1-subtract'], 'attempted');
  assert.equal(recordQuestionAttempt(stats, '1.1-subtract', false), false);
  assert.equal(recordQuestionAttempt(stats, '1.1-subtract', true), true);
  assert.equal(recordQuestionAttempt(stats, '1.1-subtract', false), false);
  assert.equal(recordQuestionAttempt(stats, '1.1-add', false), true);
  assert.deepEqual(stats.byQuestion, { '1.1-subtract': 'correct', '1.1-add': 'attempted' });
});

test('each course has independent storage and denied storage is harmless', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const linear = createStore('study-site:math115', storage);
  const calculus = createStore('study-site:math117', storage);
  linear.set('stats', { correct: 5 });
  assert.deepEqual(linear.get('stats', {}), { correct: 5 });
  assert.deepEqual(calculus.get('stats', {}), {});
  const denied = createStore('denied', { getItem() { throw Error(); }, setItem() { throw Error(); } });
  assert.equal(denied.get('test', 42), 42);
  assert.doesNotThrow(() => denied.set('test', 42));
  assert.equal(getCourse('missing'), courses[0]);
});
