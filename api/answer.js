require('dotenv').config();
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const OpenAI = require('openai');
const { retrieveChunks } = require('../retrieval/hybrid-retrieve');

const REFUSAL_STRING =
  "I don't have enough information in the provided documents to answer this accurately.";
const demoSources = [
  'spec-sheets.md',
  'pricing-table.md',
  'financing-options.md',
  'utility-incentives.md',
];

async function loadDemoSources() {
  return Promise.all(demoSources.map(async (filename) => ({
    source_doc: filename,
    content: await readFile(join(__dirname, '../data/source-docs', filename), 'utf8'),
  })));
}

function parseResponse(responseText) {
  const answer = String(responseText || '').trim();
  const refused = answer.startsWith(REFUSAL_STRING);
  const citedSources = Array.from(
    new Set(
      [...answer.matchAll(/\[source:\s*([^\]]+?)\s*\]/gi)].map((match) => match[1].trim()),
    ),
  );

  return { answer, refused, citedSources };
}

async function answerQuestion(question) {
  const groqKey = process.env.GROQ_API_KEY;
  const retrievedChunks = groqKey
    ? await loadDemoSources()
    : await retrieveChunks(question, 5);
  const context = retrievedChunks
    .map((chunk) => groqKey ? `Source: ${chunk.source_doc}\n${chunk.content}` : chunk.content)
    .join('\n\n');
  const sourceDocs = [...new Set(retrievedChunks.map((chunk) => chunk.source_doc))];
  const sourceList = sourceDocs.length > 0 ? sourceDocs.join(', ') : 'none';
  const systemPrompt = [
    'You answer only using the provided context.',
    'Do not use outside knowledge.',
    'Every factual claim must be followed immediately by a citation using the actual source document filename from the context, in the format [source: filename.md].',
    `Available source documents for this query are: ${sourceList}. You must cite one of these actual filenames, never use placeholder names.`,
    `If the retrieved context does not contain enough information to answer confidently and accurately, respond with exactly this string and nothing else: "${REFUSAL_STRING}"`,
  ].join(' ');
  const userPrompt = `Context:\n${context}\n\nQuestion: ${question}`;

  const client = groqKey
    ? new OpenAI({
      apiKey: groqKey,
      baseURL: 'https://api.groq.com/openai/v1',
      timeout: 12000,
      maxRetries: 0,
    })
    : new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: groqKey ? 'openai/gpt-oss-120b' : 'gpt-4o-mini',
    ...(groqKey ? { max_completion_tokens: 1024, reasoning_effort: 'low' } : {}),
    temperature: 0,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });

  const rawAnswer = completion.choices[0]?.message?.content || '';
  let parsed = parseResponse(rawAnswer);
  if (groqKey && (
    parsed.refused ||
    !parsed.citedSources.length ||
    parsed.citedSources.some((source) => !sourceDocs.includes(source))
  )) {
    parsed = parseResponse(REFUSAL_STRING);
  }

  return {
    rawAnswer,
    answer: parsed.answer,
    retrievedChunks,
    refused: parsed.refused,
    citedSources: parsed.citedSources,
  };
}

module.exports = { answerQuestion };
