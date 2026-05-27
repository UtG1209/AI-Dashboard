const Groq = require('groq-sdk');
const Anthropic = require('@anthropic-ai/sdk');

const GROQ_MODEL = 'llama-3.1-8b-instant';
const CLAUDE_MODEL = 'claude-sonnet-4-6';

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

async function summarizeArticle(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('summarizeArticle: text (string) is required');
  }
  return `[stub summary] ${text.slice(0, 120)}${text.length > 120 ? '…' : ''}`;
}

async function classifyArticle(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('classifyArticle: text (string) is required');
  }
  return 'developments';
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
  getGroq,
  getAnthropic,
  summarizeArticle,
  classifyArticle,
  tailorCV,
};
