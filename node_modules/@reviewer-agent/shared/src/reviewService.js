const SECRET_PATTERNS = [
  /gh[pousr]_[A-Za-z0-9]{16,}/i,
  /api[_-]?key\s*[:=]\s*["'][^"']{8,}/i,
  /token\s*[:=]\s*["'][^"']{8,}/i
];

function getFunctionBodies(code) {
  return code.match(
    /function\s+[A-Za-z0-9_$]+\s*\([^)]*\)\s*\{[^}]*\}/g
  ) || [];
}

function countDuplicates(code) {
  const normalized = code
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/\s+/g, ' '));

  const counts = new Map();

  normalized.forEach((line) => {
    counts.set(line, (counts.get(line) || 0) + 1);
  });

  return [...counts.entries()].filter(
    ([, count]) => count > 1
  ).length;
}

export function reviewCode({ oldCode = '', newCode = '' }) {
  const findings = [];
  let score = 100;

  const issues = [
    {
      pattern: /TODO/i,
      message: 'TODO comments detected.'
    },
    {
      pattern: /console\.log/i,
      message: 'console.log statements detected.'
    },
    {
      pattern: /debugger/i,
      message: 'debugger statements detected.'
    }
  ];

  issues.forEach(({ pattern, message }) => {
    if (pattern.test(newCode)) {
      findings.push({
        type: 'issue',
        severity: 'MEDIUM',
        message
      });

      score -= 15;
    }
  });

  if (SECRET_PATTERNS.some((pattern) => pattern.test(newCode))) {
    findings.push({
      type: 'issue',
      severity: 'HIGH',
      message: 'Hardcoded secret detected.'
    });

    score -= 25;
  }

  const functionBodies = getFunctionBodies(newCode);

  functionBodies.forEach((body) => {
    const length = body.split('\n').length;

    if (length > 50) {
      findings.push({
        type: 'issue',
        severity: 'MEDIUM',
        message: 'Function length exceeds 50 lines.'
      });

      score -= 10;
    }
  });

  if (/\bany\b/i.test(newCode)) {
    findings.push({
      type: 'issue',
      severity: 'MEDIUM',
      message: 'Use of any type detected.'
    });

    score -= 10;
  }

  if (countDuplicates(newCode) > 2) {
    findings.push({
      type: 'issue',
      severity: 'LOW',
      message: 'Duplicate code patterns detected.'
    });

    score -= 10;
  }

  if (
    oldCode.trim() &&
    newCode.trim() &&
    oldCode === newCode
  ) {
    findings.push({
      type: 'info',
      severity: 'LOW',
      message: 'No meaningful change detected.'
    });

    score -= 5;
  }

  const normalizedScore = Math.max(
    0,
    Math.min(100, score)
  );

  return {
    score: normalizedScore,
    status: normalizedScore >= 80 ? 'PASS' : 'FAIL',
    findings
  };
}

export function reviewFiles({
  diff = '',
  changedFiles = [],
  fileContents = []
}) {
  const findings = [];

  const fileReviews = fileContents.map((file) => {
    const review = reviewCode({
      oldCode: '',
      newCode: file.content
    });

    return {
      file: file.path,
      ...review
    };
  });

  fileReviews.forEach((review) => {
    findings.push(
      ...review.findings.map((finding) => ({
        ...finding,
        file: review.file
      }))
    );
  });

  // IMPORTANT FIX
  const totalScore =
    fileReviews.length === 0
      ? 100
      : Math.max(
          0,
          Math.min(
            100,
            Math.round(
              fileReviews.reduce(
                (sum, review) => sum + review.score,
                0
              ) / fileReviews.length
            )
          )
        );

  return {
    score: totalScore,
    status: totalScore >= 80 ? 'PASS' : 'FAIL',
    findings,
    diff,
    changedFiles
  };
}