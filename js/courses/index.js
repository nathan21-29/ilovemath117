import math115 from './math115/index.js';
import math117 from './math117/index.js';
import ece105 from './ece105/index.js';

export const courses = [math115, math117, ece105];

export function resolveCourse(search, hash, preferred) {
  const requested = new URLSearchParams(search).get('course');
  // Existing MATH 115 question links omit the course parameter.
  return getCourse(requested || (hash ? math115.id : preferred));
}

export function getCourse(id) {
  return courses.find(course => course.id === id) || courses[0];
}
