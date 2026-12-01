# Contributing

Thanks for helping improve typing tempo!

1. Fork the repo and create a branch: `git checkout -b feat/my-change`.
2. `npm install`, then `npm run dev`.
3. Keep typing logic in `src/engine/` as pure, tested functions. Components only render state and wire up browser events.
4. Before opening a PR, run:
   ```bash
   npm run lint && npm run typecheck && npm test && npm run build
   ```
5. Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:` …) and add an entry under *Unreleased* in `CHANGELOG.md`.

**Texts:** every practice text must be original (written for this project and released as CC0) or a snippet of code you wrote yourself. Please don't add quotes or passages from books, songs or speeches.
