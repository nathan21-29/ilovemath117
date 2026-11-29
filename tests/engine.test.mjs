import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, Rng, grade, parseEntry, katex } from './runtime.mjs';
import { questionPool, defaultSections, parseQuestionHash, emptyStats, recordAttempt } from '../js/practice.js';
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

test('first-try statistics, per-section totals, streaks, and reset', () => {
  const stats = emptyStats();
  recordAttempt(stats, '1.1', true);
  recordAttempt(stats, '1.1', true);
  recordAttempt(stats, '2.1', false);
  recordAttempt(stats, '2.1', true);
  assert.deepEqual(stats, { attempted: 4, correct: 3, streak: 1, best: 2, bySection: { '1.1': { a: 2, c: 2 }, '2.1': { a: 2, c: 1 } } });
  assert.deepEqual(emptyStats(), { attempted: 0, correct: 0, streak: 0, best: 0, bySection: {} });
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
