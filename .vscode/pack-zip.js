const path = require('path');
const fs = require('fs');
const jszip = require('jszip');

const iconFile = path.join(__dirname, '../icon.png');
const pluginJSON = path.join(__dirname, '../plugin.json');
const distFolder = path.join(__dirname, '../dist');
let readmeDotMd = path.join(__dirname, '../readme.md');

if (!fs.existsSync(readmeDotMd)) {
  readmeDotMd = path.join(__dirname, '../README.md');
}

// create zip file of dist folder

if (!fs.existsSync(distFolder)) {
  console.error(`Cannot create dist.zip: dist folder not found at ${distFolder}. Run the build first.`);
  process.exit(1);
}

const zip = new jszip();

zip.file('icon.png', fs.readFileSync(iconFile));
zip.file('plugin.json', fs.readFileSync(pluginJSON));
zip.file('readme.md', fs.readFileSync(readmeDotMd));

loadFile('', distFolder);

const output = fs.createWriteStream(path.join(__dirname, '../dist.zip'));

output.on('error', (error) => {
  console.error('Failed to write dist.zip:', error);
  process.exit(1);
});

output.on('finish', () => {
  console.log('dist.zip written.');
});

zip
  .generateNodeStream({ type: 'nodebuffer', streamFiles: true })
  .on('error', (error) => {
    console.error('Failed to generate zip archive:', error);
    process.exit(1);
  })
  .pipe(output);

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