const fs = require('fs');
const path = require('path');
const glob = require('glob');

const SRC_DIR = path.join(__dirname, '../apps/mobile/src/app');

let replacedCount = 0;

glob.sync(`${SRC_DIR}/**/*.tsx`).forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  // We want to replace backgroundColor: colors.white with backgroundColor: 'transparent'
  // ONLY if it's inside `container: {` or `screen: {`
  
  content = content.replace(/(container|screen):\s*\{([^}]*)backgroundColor:\s*(colors\.white|colors\.green\[50\])([^}]*)\}/g, (match, p1, p2, p3, p4) => {
    return `${p1}: {${p2}backgroundColor: 'transparent'${p4}}`;
  });

  if (content !== originalContent) {
    replacedCount++;
    fs.writeFileSync(file, content, 'utf8');
  }
});

console.log(`Replaced container backgrounds in ${replacedCount} files.`);
