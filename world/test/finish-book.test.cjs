const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../src/App.tsx'), 'utf8');
const file = ts.createSourceFile('App.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const names = new Set(['parseAudioDurationToMinutes', 'formatMinutesToDuration', 'parseProgressValue', 'formatProgressInput', 'parseDraftProgress', 'formatProgressPercent']);
const functions = file.statements.filter((statement) => ts.isFunctionDeclaration(statement) && names.has(statement.name?.text));
assert.equal(functions.length, names.size);
let finishDeclaration;
function findFinish(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(file) === 'finishBook') finishDeclaration = node;
  ts.forEachChild(node, findFinish);
}
findFinish(file);
assert.ok(finishDeclaration);
const testSource = `${functions.map((statement) => statement.getText(file)).join('\n')}\nexports.run = (books, index, mode) => {\n  const editingBook = books[index];\n  const editingBookMode = mode;\n  const safeEditingBookIndex = index;\n  const editingTotal = parseDraftProgress(editingBook.totalProgress, mode);\n  const celebrationTimersRef = { current: [] };\n  const celebrationVersionRef = { current: 0 };\n  const fireworksCleanupRef = { current: null };\n  let form = { books };\n  const setProfileForm = (update) => { form = update(form); };\n  const ${finishDeclaration.getText(file)};\n  finishBook();\n  return { books: form.books, percent: formatProgressPercent(parseDraftProgress(form.books[index].currentProgress, mode), editingTotal) };\n};`;
const compiled = ts.transpileModule(testSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React } }).outputText;
const moduleExports = {};
vm.runInNewContext(compiled, { exports: moduleExports, window: { matchMedia: () => ({ matches: true }) } });

const books = [{ currentProgress: '10', totalProgress: '300' }, { currentProgress: '2', totalProgress: '10' }];
const pages = moduleExports.run(books, 0, 'pages');
assert.equal(pages.books[0].currentProgress, '300');
assert.equal(pages.books[1].currentProgress, '2');
assert.equal(pages.percent, '100%');
const audio = moduleExports.run([{ currentProgress: '20m', totalProgress: '5h5m' }], 0, 'audio');
assert.equal(audio.books[0].currentProgress, '5h5m');
assert.equal(audio.percent, '100%');
for (const total of ['', '0', 'invalid']) {
  const result = moduleExports.run([{ currentProgress: '10', totalProgress: total }], 0, 'pages');
  assert.equal(result.books[0].currentProgress, '10');
}
console.log('finish book tests passed');