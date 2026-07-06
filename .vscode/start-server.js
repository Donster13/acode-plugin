/* eslint-disable import/no-extraneous-dependencies */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const liveServer = require('live-server');
const getNet = require('./getNet');

const serverCrt = path.resolve(__dirname, 'server.crt');
const serverKey = path.resolve(__dirname, 'server.key');

main();

async function main() {
  ensureDevCert();
  const { ip: host, port } = await getNet('dev');
  process.cwd = () => __dirname;
  liveServer.start({
    open: false,
    port,
    host,
    cors: true,
    root: '../',
    ignore: 'node_modules,platforms,plugins',
    file: 'index.html',
    https: {
      cert: fs.readFileSync(serverCrt),
      key: fs.readFileSync(serverKey),
    },
    middleware: [(req, res, next) => {
      const url = req.originalUrl;
      const www = '../platforms/android/app/src/main/assets/www/';

      if (url === '/cordova.js') {
        const file = path.resolve(__dirname, www, 'cordova.js');
        sendFile(res, file);
        return;
      }

      if (url === '/cordova_plugins.js') {
        const file = path.resolve(__dirname, www, 'cordova_plugins.js');
        sendFile(res, file);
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

// Generate a fresh, unencrypted self-signed certificate for the local HTTPS dev
// server if one is not already present. The key/cert are git-ignored and stay on
// the developer's machine, so no private key or passphrase is committed to the repo.
function ensureDevCert() {
  if (fs.existsSync(serverCrt) && fs.existsSync(serverKey)) {
    return;
  }

  try {
    execFileSync('openssl', [
      'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
      '-keyout', serverKey,
      '-out', serverCrt,
      '-days', '365',
      '-subj', '/CN=localhost',
    ], { stdio: 'ignore' });
    console.log('Generated self-signed dev certificate in .vscode/');
  } catch (err) {
    console.error(
      'Could not generate a dev certificate. Ensure OpenSSL is installed and on PATH.',
    );
    throw err;
  }
}
