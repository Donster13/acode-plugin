/* eslint-disable no-console */
const { spawn } = require('child_process');
const path = require('path');

const webpack = spawn('npx.cmd', ['webpack', '--mode=development', '--watch'], { cwd: path.resolve(__dirname, '../') });

webpack.on('error', (webpackError) => {
  console.error('Failed to start webpack:', webpackError);
  process.exit(1);
});

webpack.on('exit', (code, signal) => {
  if (code) {
    console.error(`webpack exited with code ${code}`);
    process.exit(code);
  }
  if (signal) {
    console.error(`webpack terminated by signal ${signal}`);
    process.exit(1);
  }
});

webpack.stdout.on('data', (chunk) => {
  const stdout = chunk.toString();
  console.log(stdout);
  if (process.connected) {
    process.send(stdout);
  }
});

webpack.stdout.on('error', (error) => {
  console.error('webpack stdout error:', error);
});

webpack.stderr.on('data', (chunk) => {
  const stderr = chunk.toString();
  console.error(stderr);
});
