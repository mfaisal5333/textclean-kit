# Contributing to TextClean Kit

Use Node.js 22 or newer and npm. Fork the repository, create a focused branch,
and install the locked development dependencies with `npm ci`.

1. Implement a small, focused change with API documentation and unit tests.
2. Preserve multilingual content and emoji sequences. Destructive behavior must be explicit.
3. Run `npm run format`, then `npm run check` and `npm pack --dry-run`.
4. Open a pull request describing the behavior, motivation, and validation.

Report bugs with the input, expected output, actual output, package version,
and runtime. Keep examples free of private information. Discuss breaking API
changes before implementing them. Never add a runtime dependency without discussion.

Maintainers review releases manually. CI does not publish packages. Update
CHANGELOG.md for user-facing changes and obtain project-owner approval before
publishing to GitHub or npm.
