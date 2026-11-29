import math115 from './math115/index.js';

// Register MATH 117 and ECE 105 here after their course notes and generators exist.
// The course picker appears automatically when a second course is registered.
export const courses = [math115];

export function getCourse(id) {
  return courses.find(course => course.id === id) || courses[0];
}
