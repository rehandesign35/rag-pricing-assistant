const assert = require('node:assert/strict');
const { citationMatchesExpected, extractCitationSources } = require('./citation-check');

const cases = [
  {
    response: 'The XR-400 panel is 400W. [source: spec-sheets.md]',
    expectedDocs: ['spec-sheets.md'],
    expectedSources: ['spec-sheets.md'],
    expectedMatch: true,
  },
  {
    response: 'The package costs $43,700. [SOURCE: pricing-table.md] It includes storage. [source: spec-sheets.md ]',
    expectedDocs: ['pricing-table.md'],
    expectedSources: ['pricing-table.md', 'spec-sheets.md'],
    expectedMatch: true,
  },
  {
    response: 'I do not have enough information to answer this accurately.',
    expectedDocs: ['financing-options.md'],
    expectedSources: [],
    expectedMatch: false,
  },
];

for (const testCase of cases) {
  assert.deepEqual(extractCitationSources(testCase.response), testCase.expectedSources);
  assert.equal(
    citationMatchesExpected(testCase.response, testCase.expectedDocs),
    testCase.expectedMatch,
  );
}

// --- Verifier-grade tests: 3 known-good citation input/output pairs ---
const verifierCases = [
  {
    name: 'single citation matches expected doc',
    response:
      'The wattage of the XR-400 panel is 400W [source: spec-sheets.md].',
    expectedDocs: ['spec-sheets.md'],
    expectedSources: ['spec-sheets.md'],
    expectedMatch: true,
  },
  {
    name: 'multi-citation where one expected doc is cited',
    response:
      'No, lease customers are not eligible for the state rebate [source: utility-incentives.md]. Leases are owned by the financing company [source: financing-options.md].',
    expectedDocs: ['pricing-table.md', 'utility-incentives.md'],
    expectedSources: ['utility-incentives.md', 'financing-options.md'],
    expectedMatch: true,
  },
  {
    name: 'citation present but does not match any expected doc',
    response:
      'The warranty is 12 years [source: spec-sheets.md].',
    expectedDocs: ['pricing-table.md', 'financing-options.md'],
    expectedSources: ['spec-sheets.md'],
    expectedMatch: false,
  },
];

for (const tc of verifierCases) {
  assert.deepEqual(
    extractCitationSources(tc.response),
    tc.expectedSources,
    `FAIL: ${tc.name} — extractCitationSources`,
  );
  assert.equal(
    citationMatchesExpected(tc.response, tc.expectedDocs),
    tc.expectedMatch,
    `FAIL: ${tc.name} — citationMatchesExpected`,
  );
}

console.log(
  `Citation checker passed ${cases.length + verifierCases.length} cases (${cases.length} original + ${verifierCases.length} verifier).`,
);