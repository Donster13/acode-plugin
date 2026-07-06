/* eslint-disable import/no-extraneous-dependencies */
const fs = require('fs');
const path = require('path');
const liveServer = require('live-server');
const getNet = require('./getNet');
const { SERVER_CRT, SERVER_KEY, VSCODE_DIR } = require('./utils/paths');

const CORDOVA_FILES = ['cordova.js', 'cordova_plugins.js'];
const CORDOVA_WWW = '../platforms/android/app/src/main/assets/www/';

main();

async function main() {
  const { ip: host, port } = await getNet('dev');
  process.cwd = () => VSCODE_DIR;
  liveServer.start({
    open: false,
    port,
    host,
    cors: true,
    root: '../',
    ignore: 'node_modules,platforms,plugins',
    file: 'index.html',
    https: {
      cert: fs.readFileSync(SERVER_CRT),
      key: fs.readFileSync(SERVER_KEY),
      passphrase: '1234',
    },
    middleware: [(req, res, next) => {
      const match = CORDOVA_FILES.find((f) => req.originalUrl === `/${f}`);
      if (match) {
        sendFile(res, path.resolve(VSCODE_DIR, CORDOVA_WWW, match));
        return;
      }
      next();
    }],
  });

  process.send('OK');
}

function sendFile(res, filePath) {
  if (fs.existsSync(filePath)) {
    const stat = fs.statSync(filePath);

    res.writeHead(200, {
      'Content-Type': 'application/javascript',
      'Content-Length': stat.size,
    });

    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end(`ERROR cannot get ${filePath}`);
}
