# Contributing

Issues and pull requests are welcome.

- **A wrong structure, number or name?** Open an issue with the SMILES, MOL or CDXML text and what you expected.
- **Code:** `npm ci`, then `npm run build` and `npm test`. All tests must pass.
- Keep Obsidian's review free of errors and warnings. `AGENTS.md` lists the rules.
- A change in the chemistry needs a test in `test/engine.test.ts`.
- ChemEdit works offline. A new online request must be off by default and listed in the README.
