<div align="center">

<img src="public/favicon.svg" width="80" alt="typing tempo logo, a metronome" />

# typing tempo

**A typing speed test with rhythm: WPM, accuracy, a per-key error heatmap and your progress over time.**

[![CI](https://github.com/IvanowGG/typing-tempo/actions/workflows/ci.yml/badge.svg)](https://github.com/IvanowGG/typing-tempo/actions/workflows/ci.yml)
[![Pages](https://github.com/IvanowGG/typing-tempo/actions/workflows/pages.yml/badge.svg)](https://ivanowgg.github.io/typing-tempo/)
[![Release](https://img.shields.io/github/v/release/IvanowGG/typing-tempo?sort=semver)](https://github.com/IvanowGG/typing-tempo/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Preact](https://img.shields.io/badge/Preact-11-673ab8?logo=preact&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)

[**Open the app →**](https://ivanowgg.github.io/typing-tempo/)

<img src="docs/screenshots/home-light.png" alt="typing tempo in light mode during a 30 second test, with the progress chart below" width="900" />

</div>

## Features

- **Four modes**: *time* (15, 30, 60 or 120 seconds, endless text), *words* (10, 25, 50 or 100), *passage* (short, medium or long original texts) and *code* (JavaScript, Python, Go and Rust snippets).
- **Code mode that feels like an editor**: press <kbd>Enter</kbd> at the end of a line and the indentation of the next line is filled in for you. Auto-filled spaces don't count towards your speed.
- **Honest numbers**: WPM counts correct characters only (5 characters = 1 word), raw WPM counts everything, accuracy is computed from *every keystroke* (fixed mistakes still count), and consistency measures how even your pace was second by second.
- **Result screen** with a per-second WPM / raw chart (errors are marked with ×) and a keyboard heatmap of the keys you missed.
- **Your rhythm**: every test is saved in your browser. A progress chart with a 10-test moving average, personal bests per mode and an all-time key heatmap show what to practise.
- **Punctuation and numbers** options for time and words modes.
- **Smooth to type**: gliding caret, three-line view that scrolls as you go, word-level wrapping, wrong characters highlighted in place.
- **Keyboard first**: <kbd>Esc</kbd> or <kbd>Tab</kbd> + <kbd>Enter</kbd> restarts, <kbd>Ctrl</kbd> + <kbd>Backspace</kbd> deletes a word, <kbd>Enter</kbd> on the result screen starts the next test.
- **Light and dark themes** (follows your system, switchable), responsive down to phones, respects reduced motion.
- **Private**: no accounts, no servers, no tracking. All texts are original and released as CC0.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

## Installation

| Way | How |
| --- | --- |
| **Use it online** | Open <https://ivanowgg.github.io/typing-tempo/>. |
| **Release zip** | Download `typing-tempo-vX.Y.Z.zip` from [Releases](https://github.com/IvanowGG/typing-tempo/releases), unzip it and serve the folder with any static server (`npx serve .`). It is built with relative paths, so any folder works. |
| **From source** | `npm install && npm run build`. The static site is written to `dist/`. |
| **Your own GitHub Pages** | Fork the repo and set *Settings → Pages → Source* to **GitHub Actions**. `pages.yml` builds with your repository name as the base path. |

## Usage

1. Pick a mode at the top (`time`, `words`, `passage`, `code`) and its option. Settings are remembered.
2. Start typing. The clock starts with your first key; the big number counts down (time mode) or shows words done.
3. When the test ends you get the result screen. Press <kbd>Enter</kbd> for the next test, or *Repeat this text*.
4. Scroll to **Your rhythm** to see your progress, personal bests and the keys you miss most often.

### How the numbers are calculated

| Metric | Formula |
| --- | --- |
| WPM | correct characters ÷ 5 ÷ minutes |
| Raw WPM | all typed characters ÷ 5 ÷ minutes |
| Accuracy | (keystrokes − wrong keystrokes) ÷ keystrokes |
| Consistency | 100 × (1 − standard deviation ÷ mean) of the raw speed in each second |
| Key error rate | wrong presses ÷ presses, per physical key (shifted symbols count on their base key) |

## Screenshots

| | |
| --- | --- |
| ![Result screen with WPM chart and key heatmap](docs/screenshots/results.png) | ![Code mode in dark theme](docs/screenshots/code-dark.png) |
| Result screen: per-second tempo and missed keys | Code mode (Python) with auto-indent, dark theme |
| ![History in dark theme](docs/screenshots/history-dark.png) | <img src="docs/screenshots/mobile-dark.png" alt="Mobile view" width="260" /> |
| Your rhythm: progress, personal bests, all-time heatmap | Phone layout |

## Architecture

```
src/
├── engine/
│   ├── session.ts      # pure, immutable typing engine: typeChar, backspace, finish, samples, stats
│   └── text.ts         # seeded PRNG, word generator (punctuation/numbers), passage and code pickers
├── data/               # word list, original CC0 passages, code snippets
├── lib/
│   ├── settings.ts     # settings model and test specs per mode
│   └── storage.ts      # history, personal bests and key aggregation in localStorage
├── components/         # TypingArea, ModeBar, Results, History, LineChart, KeyHeatmap, Logo
├── App.tsx             # state, timers, shortcuts, theme
└── styles.css          # design tokens and layout (light + dark)
```

The engine never touches the DOM: every keystroke returns a new `Session`, and stats are derived from it. That keeps the UI thin and lets the tests cover timing edge cases (time limits, auto-indent, Ctrl+Backspace) without a browser.

## Development & tests

```bash
npm run lint        # ESLint (typescript-eslint)
npm run typecheck   # tsc --noEmit
npm test            # Vitest: engine, text data, storage and component tests (jsdom)
npm run build       # production build to dist/
```

CI runs the same four steps on every push. Pushing a `v*` tag builds a release zip; every push to `main` deploys GitHub Pages.

## Roadmap

- Custom text mode (paste your own text)
- Optional metronome click to train a steady pace
- Other keyboard layouts for the heatmap (Dvorak, Colemak, Bulgarian phonetic)

## License

[MIT](LICENSE) © Ivailo Ivanov. Practice texts are original and dedicated to the public domain (CC0).
