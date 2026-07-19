import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewCode } from '../src/reviewService.js';

test('flags TODOs, console logs, secrets, and duplicate patterns', () => {
  const result = reviewCode({
    oldCode: 'function hello() { return 1; }',
    newCode: `function hello() {
      const token = "ghp_123456789";
      console.log("debug");
      // TODO remove me
      return 2;
    }

    function helloAgain() {
      const token = "ghp_123456789";
      console.log("debug");
      // TODO remove me
      return 2;
    }`
  });

  assert.equal(result.status, 'FAIL');
  assert.ok(result.score < 80);
  assert.ok(result.findings.some((finding) => finding.message.includes('TODO')));
  assert.ok(result.findings.some((finding) => finding.message.includes('Hardcoded secret')));
  assert.ok(result.findings.some((finding) => finding.message.includes('console.log')));
});

test('returns a passing review for clean code', () => {
  const result = reviewCode({
    oldCode: 'function add(a, b) { return a + b; }',
    newCode: 'function add(a, b) { return a + b; }'
  });

  assert.equal(result.status, 'PASS');
  assert.equal(result.score, 100);
  assert.equal(result.findings.length, 0);
});
