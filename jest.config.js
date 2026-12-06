/** @type {import('jest').Config} */
module.exports = {
  // Delegate to each workspace's own jest config so their babel/preset/module settings stay isolated.
  // example/showcase is excluded: its *.harness.* suites need a device runner.
  projects: ['<rootDir>/packages/react-native', '<rootDir>/packages/mcp-server'],
};
