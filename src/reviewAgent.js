import fs from 'node:fs';
import path from 'node:path';
import { reviewCode, reviewFiles } from '../shared/src/reviewService.js';

function parseArgs(argv) {
  const args = { diff: '', changedFiles: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--diff') {
      args.diff = argv[index + 1] || '';
    } else if (arg === '--files') {
      args.changedFiles = (argv[index + 1] || '').split(',').map((value) => value.trim()).filter(Boolean);
    } else if (arg === '--report') {
      args.reportPath = argv[index + 1] || '';
    }
  }
  return args;
}

function loadFileContent(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

export async function runReviewAgent(cliArgs = process.argv.slice(2)) {
  const { diff, changedFiles, reportPath } = parseArgs(cliArgs);
  const files = changedFiles.length > 0 ? changedFiles : [];
  const fileContents = files.map((file) => ({
    path: file,
    content: loadFileContent(path.resolve(file))
  }));

  const result = reviewFiles({ diff, changedFiles: files, fileContents });
  const markdown = [
    '# PR Quality Review',
    '',
    `- **Quality Score:** ${result.score}/100`,
    `- **Status:** ${result.status}`,
    '',
    '## Findings',
    ''
  ];

  if (result.findings.length === 0) {
    markdown.push('- No issues found.');
  } else {
    result.findings.forEach((finding) => markdown.push(`- ${finding.message}`));
  }

  if (reportPath) {
    fs.writeFileSync(reportPath, markdown.join('\n'));
  }

  console.log(markdown.join('\n'));
  return { ...result, markdown };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runReviewAgent().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
