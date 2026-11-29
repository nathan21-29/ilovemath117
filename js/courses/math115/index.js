// The reference generators remain in js/chapters to retain their original imports.
// Future courses own their own chapter files and import only shared engine helpers.
import { chapters } from '../../chapters/index.js';

export default {
  id: 'math115',
  code: 'MATH 115',
  name: 'Linear Algebra',
  title: 'MATH 115 Drill',
  storageKey: 'study-site:math115',
  chapters,
  categories: {
    definition: { label: 'Definition', plural: 'definition' },
    theorem: { label: 'Theorem', plural: 'theorem' },
    computation: { label: 'Computation', plural: 'computation' },
  },
  inputHelp: 'Type exact values: <code>7/6</code>, <code>-3</code>, <code>sqrt(14)</code>, <code>2sqrt(3)/3</code>, <code>pi/4</code>. Decimals are accepted if accurate to about 6 significant figures.',
  source: 'https://www.math.uwaterloo.ca/~edupont/math115/practice/',
};
