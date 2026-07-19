import { reviewCode } from '../shared/src/reviewService.js';

export function reviewWithBedrock({ diff = '', changedFiles = [], fileContents = [] }) {
  const result = reviewCode({ oldCode: diff, newCode: fileContents.map((file) => file.content).join('\n\n') });
  return {
    provider: 'bedrock',
    ...result,
    diff,
    changedFiles
  };
}
