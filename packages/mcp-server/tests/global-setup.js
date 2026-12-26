const { execSync } = require('node:child_process');
const path = require('node:path');

/** The stdio test starts `dist/index.js`, so every Jest run builds it from the current source. */
module.exports = () => {
  execSync('yarn build', { cwd: path.resolve(__dirname, '..'), stdio: 'inherit' });
};
