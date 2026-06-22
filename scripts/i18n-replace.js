const fs = require('fs');
const path = require('path');
const glob = require('glob');

const SRC_DIR = path.join(__dirname, '../apps/mobile/src/app');
const EN_JSON_PATH = path.join(__dirname, '../apps/mobile/src/locales/en.json');

const enDict = require(EN_JSON_PATH);

const textRegex = /(<Text[^>]*>)\s*([^<{]+?)\s*(<\/Text>)/g;
const placeholderRegex = /placeholder="([^"]+)"/g;

// Create a reverse mapping
const reverseDict = {};
for (const key in enDict) {
  reverseDict[enDict[key]] = key;
}

let replacedCount = 0;

glob.sync(`${SRC_DIR}/**/*.tsx`).forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  // Ensure useTranslation is imported
  if (!content.includes('useTranslation')) {
    // Let's not auto-inject imports because of complex AST, we'll see if it's easier to just do it manually or via a regex if needed.
    // Actually, we can inject it after the last import
  }

  content = content.replace(textRegex, (match, p1, p2, p3) => {
    const text = p2.trim();
    if (text && reverseDict[text]) {
      replacedCount++;
      return `${p1}{t('${reverseDict[text]}')}${p3}`;
    }
    return match;
  });

  content = content.replace(placeholderRegex, (match, p1) => {
    const text = p1.trim();
    if (text && reverseDict[text]) {
      replacedCount++;
      return `placeholder={t('${reverseDict[text]}')}`;
    }
    return match;
  });

  if (content !== originalContent) {
    // Add useTranslation if missing
    if (!content.includes('useTranslation')) {
      content = `import { useTranslation } from 'react-i18next';\n` + content;
      // Also inject `const { t } = useTranslation();` inside the default export component!
      // This is tricky with Regex. 
      const defaultExportRegex = /export\s+default\s+function\s+\w+\s*\([^)]*\)\s*\{/;
      content = content.replace(defaultExportRegex, (match) => {
        return match + `\n  const { t } = useTranslation();`;
      });
    } else if (!content.includes('const { t } = useTranslation();') && !content.includes('const { t, i18n } = useTranslation();')) {
       const defaultExportRegex = /export\s+default\s+function\s+\w+\s*\([^)]*\)\s*\{/;
       content = content.replace(defaultExportRegex, (match) => {
         return match + `\n  const { t } = useTranslation();`;
       });
    }
    
    fs.writeFileSync(file, content, 'utf8');
  }
});

console.log(`Replaced ${replacedCount} strings.`);
