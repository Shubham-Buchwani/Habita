const fs = require('fs');
const path = require('path');
const glob = require('glob');

const SRC_DIR = path.join(__dirname, '../apps/mobile/src/app');
const EN_JSON_PATH = path.join(__dirname, '../apps/mobile/src/locales/en.json');
const HI_JSON_PATH = path.join(__dirname, '../apps/mobile/src/locales/hi.json');

// Regex to find <Text>some string</Text>
// Doesn't match {t('...')} or nested tags
const textRegex = /<Text[^>]*>\s*([^<{]+?)\s*<\/Text>/g;
const placeholderRegex = /placeholder="([^"]+)"/g;

let enDict = require(EN_JSON_PATH);
let hiDict = require(HI_JSON_PATH);

function camelToSnakeCase(str) {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

function generateKey(str) {
  let key = str.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  if (key.length > 30) key = key.substring(0, 30).replace(/_+$/, '');
  return key;
}

let newKeysCount = 0;

glob.sync(`${SRC_DIR}/**/*.tsx`).forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let match;
  let modified = false;

  // Process Text tags
  while ((match = textRegex.exec(content)) !== null) {
    const text = match[1].trim();
    if (!text || text === 'Habita' || text === 'English' || text.includes('हिंदी')) continue;
    
    // Check if we already have this value
    let key = Object.keys(enDict).find(k => enDict[k] === text);
    if (!key) {
      key = generateKey(text);
      if (enDict[key]) key = key + '_' + Math.floor(Math.random() * 1000);
      enDict[key] = text;
      hiDict[key] = `[HI] ${text}`; // Placeholder for manual translation
      newKeysCount++;
    }
    
    // We will do replacement manually or with another script, but for now we just extract
  }

  // Process placeholders
  while ((match = placeholderRegex.exec(content)) !== null) {
    const text = match[1].trim();
    if (!text) continue;
    
    let key = Object.keys(enDict).find(k => enDict[k] === text);
    if (!key) {
      key = generateKey(text);
      if (enDict[key]) key = key + '_' + Math.floor(Math.random() * 1000);
      enDict[key] = text;
      hiDict[key] = `[HI] ${text}`;
      newKeysCount++;
    }
  }
});

fs.writeFileSync(EN_JSON_PATH, JSON.stringify(enDict, null, 2));
fs.writeFileSync(HI_JSON_PATH, JSON.stringify(hiDict, null, 2));

console.log(`Extraction complete. Added ${newKeysCount} new keys.`);
