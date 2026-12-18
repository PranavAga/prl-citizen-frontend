// Writes an ESLint JSON report with only the rules SonarQube should import.
// Usage: node scripts/sonar-eslint-report.js <out.json> [files or globs...]
const fs = require('fs');

const { ESLint } = require('eslint');

const RULES = {
  'prefer-template': 'warn',
  'no-else-return': 'warn',
  '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
  'no-useless-assignment': 'warn',
};

async function main() {
  const [out = 'eslint-report.json', ...targets] = process.argv.slice(2);
  const eslint = new ESLint({ overrideConfig: { files: ['**/*.ts'], rules: RULES } });
  const results = await eslint.lintFiles(targets.length ? targets : ['src/main/app/**/*.ts', 'src/main/steps/**/*.ts']);
  const report = results
    .filter(r => !r.filePath.endsWith('.test.ts'))
    .map(r => {
      const messages = r.messages.filter(m => m.ruleId in RULES);
      return { filePath: r.filePath, messages, errorCount: 0, warningCount: messages.length };
    })
    .filter(r => r.messages.length);
  fs.writeFileSync(out, JSON.stringify(report));
  const total = report.reduce((n, r) => n + r.messages.length, 0);
  console.log(`${out}: ${total} issues in ${report.length} files`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
