// Build a portable HTML copy that works without a local web server.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const svg = 'data:image/svg+xml;base64,' + Buffer.from(read('orb.svg')).toString('base64');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + read('styles.css') + '\n</style>')
  .replace('<script src="app.js" defer></script>', '')
  .replace('src="orb.svg"', 'src="' + svg + '"')
  .replace('</body>', '<script>\n' + read('app.js').replace(/<\/script/gi, '<\\/script') + '\n</script>\n</body>');
fs.writeFileSync(path.join(__dirname, 'devspace-standalone.html'), html);
console.log('Created devspace-standalone.html');
