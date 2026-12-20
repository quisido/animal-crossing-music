# Animal Crossing music

Synchronize your day's background music with Animal Crossing.

## Contributing

Node 22.12 or newer is required (see the `engines` field in package.json).
This repository uses npm; use `npm ci` for reproducible installs.

### First install

To install this repository to begin local development, use the following
commands in order:

- `npm ci` to install the locked dependencies.
- `npm start` to run the website locally at http://localhost:5173/animal-crossing-music/.

### Development mode

To run the website locally, use `npm start`.

### Testing

To run the linter, type-checker, and unit tests, use `npm test`.

To run the unit tests in watch mode, use `npm run test-watch`.

### Deployment

Pushing to `master` runs `.github/workflows/deploy.yml`, which tests, builds,
and publishes the `build/` folder to GitHub Pages. In the repository settings,
set Pages' "Source" to "GitHub Actions".
