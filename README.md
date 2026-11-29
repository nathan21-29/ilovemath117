# Study Site

A local clone of [MATH 115 Drill](https://www.math.uwaterloo.ca/~edupont/math115/practice/), saved in the primary source folder:

`C:\Users\Nathan\my_repos\studySite`

All 8 chapters, 45 sections, and 398 randomized question generators are included. The app retains chapter/section selection, topic drills, category filters, live math previews, exact-answer checking, hints where supplied, worked solutions, graphs, first-try statistics, streaks, and reproducible question links.

The five reference styles are Course Notes, Studio, Blueprint, Chalkboard, and Swiss. **bliss** is the sixth style and local default: pure black surfaces, Vercel-inspired borders, and the `#f0d3c9` accent. Your selection persists across visits. The original styles follow the system's light/dark preference where supported.

**Copy question image** puts a 2× PNG on the clipboard, ready to paste into a notes app. It includes the question title, prompt, equations, diagrams, and any multiple-choice options. It omits numeric answer fields, selection/correctness highlights, controls, and solutions. If the browser denies image clipboard access, a PNG download link appears. Image clipboard access requires localhost or HTTPS.

## Run locally

Double-click **`start.cmd`**, then open [http://localhost:5173](http://localhost:5173). Keep the terminal running while using the site. Press Ctrl+C to stop.

Alternatively, with Node.js 20+ active:

```sh
npm run dev
```

No installation or npm packages are required. All browser libraries and fonts are local; the app makes no external requests. Run through the local server because ES modules do not work by double-clicking `index.html`.

The launcher also supports the installed NVM for Windows runtime even if no global Node version is active:

```powershell
.\scripts\start.ps1 -Test
.\scripts\start.ps1 -Build
```

With a normal active Node version, use `npm test`, `npm run build`, and `npm run preview`. The build creates a portable static website in `dist/`. It can be served under a subdirectory. No hosting account, API key, database, or backend is required.

The original shared question works locally:

[Subtract vectors, seed rzqdo5](http://localhost:5173/#1.1-subtract/rzqdo5)

Statistics and preferences are stored in this browser. Statistics measure the first attempt: retrying a missed question does not turn it into a first-try success. Showing a solution before answering counts as a miss, and hints do not. Resetting statistics also starts a fresh attempt on the current question. Questions skipped without an attempt are not counted. Links reproduce questions; they do not contain or share progress.

## Architecture

| Module | Responsibility |
| --- | --- |
| `js/courses/index.js` | Course registry and course lookup |
| `js/courses/math115/index.js` | MATH 115 metadata, categories, help, and chapter registration |
| `js/chapters/ch1/` … `ch8/` | Original MATH 115 section generators, recall banks, and course-specific helpers |
| `js/app.js` | Browser UI, navigation, question lifecycle, and graph lifecycle |
| `js/practice.js` | Course-neutral question pools, share-link parsing, and scoring |
| `js/answers.js` | Reusable math input widgets, parsing, and grading |
| `js/util.js` | Seeded randomness, arithmetic, comparisons, and TeX helpers |
| `js/storage.js` | Namespaced browser persistence |
| `js/themes.js` | Theme registry and preferences |
| `js/question-image.js` | Question PNG capture and clipboard/download handling |
| `css/style.css` | Original layout and five reference themes |
| `css/bliss.css` | bliss theme and small responsive/accessibility refinements |
| `vendor/` | Local math, graph, image-export libraries, fonts, and licenses |
| `tests/` | Generator/TeX checks, seed reproduction, parsing, grading, pooling, scoring, and storage |

## Courses

Use **Course** in the top bar to switch between MATH 115, MATH 117, and ECE 105. MATH 117 uses Thinula De Silva’s lecture notes and ECE 105 uses *Making Physics Make Sense*. Open the review panel above practice to read the chapter summaries and find the PDF page references. The two course packs include original numerical and true-or-false checks on selected topics.

Each course supplies `id`, `code`, `name`, `title`, a unique `storageKey`, `chapters`, `categories`, and `inputHelp`. The current UI uses the categories `definition`, `theorem`, and `computation`. Course-specific data remains outside the shared engine. New answer widgets (for example units, symbolic expressions, or calculus forms) belong in `answers.js`; course-specific answer checks can already be attached to answer specifications.

Each chapter supplies its number, title, sections (`id`, `title`, optional `optional`) and generators. A generator supplies `id`, `section`, `title`, `cat`, optional `ref`, and `generate(rng)`. It returns:

```js
{
  prompt: 'An HTML prompt with $inline$ or $$display$$ TeX',
  answer: { type: 'number', expected: 3 },
  hint: 'Optional help before the solution',
  solution: 'A complete worked solution, with TeX',
  // Optional: figure, solutionFigure; see the existing visual questions.
}
```

Use only the supplied `rng` inside a generator so links reproduce the same question. Stable IDs and seeds retain the original `#generator-id/seed` link format. New course links include `?course=math117` or `?course=ece105`. Each course's chapter choices, selected sections, category, and statistics use a separate storage namespace. Themes are shared across courses.

Supported answer forms currently include scalars, vectors, multiple numeric entries, matrices, lines, parametric equations, planes, solution sets, bases, complex numbers, multiple choice, and interactive graphs. Scalar entry accepts numerical expressions such as fractions and radicals; it does not grade general symbolic equivalence or physical units yet.

## Verification and source

Run `npm test` to exercise all courses at eight seeds per generator, render prompt, solution, hint, and option TeX with the bundled KaTeX, self-grade direct and multiple-choice answers, test the shared engine, and verify local HTTP serving.

Browser verification covers live previews, incomplete/wrong/correct answers, retry statistics, first-try success, hints, topic randomization, chapter/category selection, theme persistence, share copying, graph recolouring without answer loss, image clipboard output, and mobile navigation.

See `THIRD_PARTY.md` and `vendor/licenses/` for attribution and dependency notices. `reference-manifest.json` records the initial source capture. `scripts/import-reference.ps1` and `scripts/vendor-fonts.ps1` document the initial import; they are not needed to run or build the app. The importer's `-Force` option intentionally overwrites the original paths and should not be used on this customized working copy.

# ilovemath117
