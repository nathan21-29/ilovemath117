// Chapter registry. Section titles follow the MATH 115 course notes.
// To add a chapter: create chapters/chN/ (see ch1/ and the README), import its
// index.js here, and drop `comingSoon`.

import ch1 from './ch1/index.js';
import ch2 from './ch2/index.js';
import ch3 from './ch3/index.js';
import ch4 from './ch4/index.js';
import ch5 from './ch5/index.js';
import ch6 from './ch6/index.js';
import ch7 from './ch7/index.js';
import ch8 from './ch8/index.js';

export const chapters = [
  {
    num: 1, title: 'Vector Geometry', generators: ch1,
    sections: [
      { id: '1.1', title: 'Vectors in ℝⁿ' },
      { id: '1.2', title: 'Linear Combinations' },
      { id: '1.3', title: 'The Norm and the Dot Product' },
      { id: '1.4', title: 'Vector Equations of Lines and Planes' },
      { id: '1.5', title: 'The Cross Product in ℝ³' },
      { id: '1.6', title: 'The Scalar Equation of Planes in ℝ³' },
      { id: '1.7', title: 'Projections' },
      { id: '1.8', title: 'Area and Volume', optional: true },
    ],
  },
  {
    num: 2, title: 'Systems of Linear Equations', generators: ch2,
    sections: [
      { id: '2.1', title: 'Introduction and Terminology' },
      { id: '2.2', title: 'Solving Systems of Linear Equations' },
      { id: '2.3', title: 'Rank' },
      { id: '2.4', title: 'Homogeneous Systems' },
      { id: '2.5', title: 'Combining Elementary Row Operations' },
    ],
  },
  {
    num: 3, title: 'Matrices', generators: ch3,
    sections: [
      { id: '3.1', title: 'Matrix Algebra' },
      { id: '3.2', title: 'The Matrix–Vector Product' },
      { id: '3.3', title: 'The Matrix Equation Ax = b' },
      { id: '3.4', title: 'Matrix Multiplication' },
      { id: '3.5', title: 'Matrix Inverses' },
    ],
  },
  {
    num: 4, title: 'Subspaces of ℝⁿ', generators: ch4,
    sections: [
      { id: '4.1', title: 'Spanning Sets' },
      { id: '4.2', title: 'Geometry of Spanning Sets' },
      { id: '4.3', title: 'Linear Dependence and Independence' },
      { id: '4.4', title: 'Subspaces of ℝⁿ' },
      { id: '4.5', title: 'Bases and Dimension' },
      { id: '4.6', title: 'Fundamental Subspaces of a Matrix' },
      { id: '4.7', title: 'Summary: Invertibility Criteria' },
    ],
  },
  {
    num: 5, title: 'Linear Transformations', generators: ch5,
    sections: [
      { id: '5.1', title: 'Matrix and Linear Transformations' },
      { id: '5.2', title: 'Examples of Linear Transformations' },
      { id: '5.3', title: 'Operations on Linear Transformations' },
      { id: '5.4', title: 'Inverses of Linear Transformations' },
      { id: '5.5', title: 'The Kernel and the Range' },
    ],
  },
  {
    num: 6, title: 'Determinants', generators: ch6,
    sections: [
      { id: '6.1', title: 'Determinants and Invertibility' },
      { id: '6.2', title: 'Elementary Row and Column Operations' },
      { id: '6.3', title: 'Properties of Determinants' },
      { id: '6.4', title: 'Area, Volume and Determinants', optional: true },
      { id: '6.5', title: 'Adjugates and Matrix Inverses', optional: true },
    ],
  },
  {
    num: 7, title: 'Complex Numbers', generators: ch7,
    sections: [
      { id: '7.1', title: 'Basic Operations' },
      { id: '7.2', title: 'Conjugate and Modulus' },
      { id: '7.3', title: 'Polar Form' },
      { id: '7.4', title: 'Complex Polynomials' },
      { id: '7.5', title: 'Complex nth Roots' },
    ],
  },
  {
    num: 8, title: 'Eigenvalues and Eigenvectors', generators: ch8,
    sections: [
      { id: '8.1', title: 'Introduction' },
      { id: '8.2', title: 'Computing Eigenvalues and Eigenvectors' },
      { id: '8.3', title: 'Eigenspaces' },
      { id: '8.4', title: 'Diagonalization' },
      { id: '8.5', title: 'Powers of Matrices' },
    ],
  },
];
