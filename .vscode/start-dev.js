/* eslint-disable no-console */
const { fork, spawn } = require('child_process');
const path = require('path');

main();

async function main() {
  let serverStarted = false;
  console.log('+--------------+');
  console.log('| Starting dev |');
  console.log('+--------------+');
  const webpack = fork(path.resolve(__dirname, './run-webpack.js'));
  webpack.on('message', (chunk) => {
    if (!serverStarted && chunk.search(/compiled\ssuccessfully/) !== -1) {
      startServer();
      serverStarted = true;
    }
  });

  webpack.on('error', (err) => {
    console.error('WEBPACK ERROR', err);
    webpack.kill(1);
    process.exit(1);
  });

  webpack.on('exit', (code) => {
    if (code) {
      console.error(`webpack process exited with code ${code}`);
      process.exit(code);
    }
  });
}

async function startServer() {
  const server = fork(path.resolve(__dirname, './start-server.js'));
  server.on('error', (err) => {
    console.error('SERVER ERROR', err);
    server.kill(1);
    process.exit(1);
  });

  server.on('exit', (code) => {
    if (code) {
      console.error(`server process exited with code ${code}`);
      process.exit(code);
    }
  });
}
