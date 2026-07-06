const path = require('path');
const fs = require('fs');
const jszip = require('jszip');
const { ICON, PLUGIN_JSON, DIST, getReadmePath } = require('./utils/paths');

const zip = new jszip();

zip.file('icon.png', fs.readFileSync(ICON));
zip.file('plugin.json', fs.readFileSync(PLUGIN_JSON));
zip.file('readme.md', fs.readFileSync(getReadmePath()));

loadFile('', DIST);

zip
  .generateNodeStream({ type: 'nodebuffer', streamFiles: true })
  .pipe(fs.createWriteStream(path.join(DIST, '..', 'dist.zip')))
  .on('finish', () => {
    console.log('dist.zip written.');
  });

function loadFile(root, folder) {
  const distFiles = fs.readdirSync(folder);
  distFiles.forEach((file) => {

    const stat = fs.statSync(path.join(folder, file));

    if (stat.isDirectory()) {
      zip.folder(file);
      loadFile(path.join(root, file), path.join(folder, file));
      return;
    }

    if (!/LICENSE.txt/.test(file)) {
      zip.file(path.join(root, file), fs.readFileSync(path.join(folder, file)));
    }
  });
}
