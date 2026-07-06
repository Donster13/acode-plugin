/* eslint-disable no-console */
const { spawn } = require('child_process');
const { PROJECT_ROOT } = require('./utils/paths');
const { pipeOutput } = require('./utils/process-helpers');

const webpack = spawn('npx.cmd', ['webpack', '--mode=development', '--watch'], { cwd: PROJECT_ROOT });

webpack.on('error', (webpackError) => {
  if (webpackError) {
    console.error(webpackError);
    process.exit(1);
  }
});

pipeOutput(webpack, { forward: true });
