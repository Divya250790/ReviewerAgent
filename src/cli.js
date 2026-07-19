#!/usr/bin/env node
import { runReviewAgent } from './reviewAgent.js';

runReviewAgent(process.argv.slice(2)).then((result) => {
  if (result.status === 'FAIL') {
    process.exitCode = 1;
  }
});
