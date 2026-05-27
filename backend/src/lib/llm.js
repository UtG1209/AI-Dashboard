const Groq = require('groq-sdk');
const Anthropic = require('@anthropic-ai/sdk');

const GROQ_MODEL = 'llama-3.1-8b-instant';
const CLAUDE_MODEL = 'claude-sonnet-4-6';

const VALID_CATEGORIES = ['models', 'products', 'developments', 'research', 'funding'];

let _groq = null;
let _anthropic = null;

function getGroq() {
  if (_groq) return _groq;
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not set in .env');
  }
  _groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return _groq;
}

function getAnthropic() {
  if (_anthropic) return _anthropic;
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set in .env');
  }
  _anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return _anthropic;
}

async function classifyArticle(title, description) {
  if (!title || typeof title !== 'string') {
    throw new Error('classifyArticle: title (string) is required');
  }
  const safeDescription = typeof description === 'string' ? description : '';

  const prompt = [
    'You are classifying AI news articles. Given a title and description, return exactly one of these categories as a JSON object:',
    '{"category": "<models|products|developments|research|funding>"}',
    '',
    'Rules:',
    '- models: new AI model releases, model updates, benchmarks, capability announcements',
    '- products: product launches, feature releases, app updates, integrations, APIs',
    '- developments: company news, strategy, partnerships, hiring, leadership',
    '- research: papers, technical blog posts, breakthroughs, datasets',
    '- funding: investment rounds, valuations, acquisitions, IPOs',
    '',
    `Title: ${title}`,
    `Description: ${safeDescription}`,
    '',
    'Respond with JSON only.',
  ].join('\n');

  try {
    const groq = getGroq();
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0,
      max_tokens: 32,
      response_format: { type: 'json_object' },
    });

    const raw = completion?.choices?.[0]?.message?.content ?? '';
    const parsed = JSON.parse(raw);
    const cat = String(parsed.category || '').toLowerCase().trim();
    if (VALID_CATEGORIES.includes(cat)) return cat;

    console.warn('[llm.classifyArticle] unexpected category, defaulting to developments:', cat);
    return 'developments';
  } catch (err) {
    console.error('[llm.classifyArticle] Groq call failed, defaulting to developments:', err.message);
    return 'developments';
  }
}

async function summarizeArticle(title, description) {
  if (!title || typeof title !== 'string') {
    throw new Error('summarizeArticle: title (string) is required');
  }
  const safeDescription = typeof description === 'string' ? description : '';

  const prompt = [
    'Summarize this AI news article in one plain-English sentence of 25 words or less. Be specific. No fluff.',
    '',
    `Title: ${title}`,
    `Description: ${safeDescription}`,
    '',
    'Respond with just the sentence, no quotes.',
  ].join('\n');

  try {
    const groq = getGroq();
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 80,
    });

    const raw = (completion?.choices?.[0]?.message?.content ?? '').trim();
    const cleaned = raw.replace(/^["'`]+|["'`]+$/g, '').trim();
    return cleaned || title;
  } catch (err) {
    console.error('[llm.summarizeArticle] Groq call failed, falling back to title:', err.message);
    return title;
  }
}

async function* tailorCV(cv, jd) {
  if (!cv || !jd) {
    throw new Error('tailorCV: cv and jd are required');
  }
  yield '[stub tailored CV — task #019b will wire the real Claude streaming call]\n';
  yield `CV length: ${cv.length} chars · JD length: ${jd.length} chars\n`;
}

module.exports = {
  GROQ_MODEL,
  CLAUDE_MODEL,
  VALID_CATEGORIES,
  getGroq,
  getAnthropic,
  summarizeArticle,
  classifyArticle,
  tailorCV,
};
