/* eslint-disable no-console */
const { vscPath } = require('./utils/paths');
const { forkWithErrorHandler } = require('./utils/process-helpers');

main();

async function main() {
  let serverStarted = false;
  console.log('+--------------+');
  console.log('| Starting dev |');
  console.log('+--------------+');
  const webpack = forkWithErrorHandler(vscPath('run-webpack.js'), 'WEBPACK');
  webpack.on('message', (chunk) => {
    if (!serverStarted && chunk.search(/compiled\ssuccessfully/)) {
      forkWithErrorHandler(vscPath('start-server.js'), 'SERVER');
      serverStarted = true;
    }
  });
}
