const path = require('path');
const fs = require('fs');

const VSCODE_DIR = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(VSCODE_DIR, '..');

const projectPath = (...segments) => path.join(PROJECT_ROOT, ...segments);
const vscPath = (...segments) => path.join(VSCODE_DIR, ...segments);

const ICON = projectPath('icon.png');
const PLUGIN_JSON = projectPath('plugin.json');
const DIST = projectPath('dist');
const SERVER_CRT = vscPath('server.crt');
const SERVER_KEY = vscPath('server.key');

function getReadmePath() {
  const lower = projectPath('readme.md');
  if (fs.existsSync(lower)) return lower;
  return projectPath('README.md');
}

module.exports = {
  PROJECT_ROOT,
  VSCODE_DIR,
  projectPath,
  vscPath,
  ICON,
  PLUGIN_JSON,
  DIST,
  SERVER_CRT,
  SERVER_KEY,
  getReadmePath,
};
