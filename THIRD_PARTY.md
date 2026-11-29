# Source and dependencies

This local adaptation is based on **MATH 115 Drill**, served from
https://www.math.uwaterloo.ca/~edupont/math115/practice/ . The original question
bank, answer widgets, course structure, and five visual styles are retained.
The original source was retrieved on November 29, 2026. Original file hashes and
source URLs are recorded in `reference-manifest.json`. Authorship of that
material remains with its original authors; this adaptation does not imply
University of Waterloo endorsement. No license for the original app was
provided in the retrieved files.

Local changes include a bliss OLED theme, local assets, course registration,
course-scoped storage, shared selection/statistics helpers, graph lifecycle
management, input-feedback escaping, development tools, tests, and documentation.

Browser dependencies are vendored under `vendor/`:

| Dependency | Version | License | Source |
| --- | --- | --- | --- |
| KaTeX | 0.16.9 | MIT | https://github.com/KaTeX/KaTeX |
| math.js | 12.4.1 | Apache-2.0 | https://github.com/josdejong/mathjs |
| seedrandom | 3.0.5 | MIT | https://github.com/davidbau/seedrandom |
| JSXGraph | 1.8.0 | MIT or LGPL-3.0 | https://github.com/jsxgraph/jsxgraph |
| html-to-image | 1.11.13 | MIT | https://github.com/bubkoo/html-to-image |

Fonts are the reference's Google Fonts families: Archivo, IBM Plex Mono,
IBM Plex Sans, Inter, Kalam, Nunito, Source Sans 3, Source Serif 4, and STIX Two
Text. The Latin subsets are saved in `vendor/fonts/`. These fonts use the SIL
Open Font License. See the bundled `vendor/licenses/` notices. KaTeX's own math
fonts are included with KaTeX.
