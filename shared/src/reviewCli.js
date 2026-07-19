import fs from 'node:fs';
import { reviewCode } from './reviewService.js';

const [oldPath, newPath] = process.argv.slice(2);
const oldCode = oldPath ? fs.readFileSync(oldPath, 'utf8') : process.env.OLD_CODE || '';
const newCode = newPath ? fs.readFileSync(newPath, 'utf8') : process.env.NEW_CODE || '';

const result = reviewCode({ oldCode, newCode });
console.log(JSON.stringify(result, null, 2));

if (result.status === 'FAIL') {
  process.exitCode = 1;
}
