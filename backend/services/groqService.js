import Groq from 'groq-sdk';
import { AppError } from '../middleware/errorMiddleware.js';

let groqClient = null;

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    throw new AppError(
      'GROQ_API_KEY is not configured on the server. Please set it in backend/.env.',
      500
    );
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
};

const LENGTH_GUIDANCE = {
  Short: 'Keep the email concise and to the point (around 50-100 words, 1-2 short paragraphs).',
  Medium: 'Write a well-balanced email with clear context and structure (around 120-200 words, 2-3 paragraphs).',
  Long: 'Write a thorough, detailed email covering all nuances (around 220-350 words, 3-4 paragraphs).',
};

const parseEmailJson = (rawText) => {
  if (!rawText || typeof rawText !== 'string') {
    throw new AppError('AI service returned an empty response.', 502);
  }

  let cleaned = rawText.trim();
  // Strip optional markdown code fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  try {
    const parsed = JSON.parse(cleaned);
    const subject = typeof parsed.subject === 'string' ? parsed.subject.trim() : '';
    const body = typeof parsed.body === 'string' ? parsed.body.trim() : '';

    if (!subject || !body) {
      throw new Error('Missing subject or body');
    }

    return { subject, body };
  } catch {
    throw new AppError('AI service returned an unexpected format. Please try again.', 502);
  }
};

const callGroqCompletion = async (systemPrompt, userPrompt) => {
  const client = getGroqClient();
  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
    });

    const content = completion?.choices?.[0]?.message?.content;
    return parseEmailJson(content);
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }

    const status = err?.status || err?.statusCode;
    if (status === 429) {
      throw new AppError(
        'AI service rate limit reached. Please wait a few seconds and try again.',
        429
      );
    }
    if (status === 401 || status === 403) {
      throw new AppError(
        'AI service authentication failed. Please check your GROQ_API_KEY.',
        502
      );
    }

    throw new AppError(
      err?.message ? `AI service error: ${err.message}` : 'Failed to communicate with AI service.',
      502
    );
  }
};

export const generateEmailWithAI = async ({ purpose, recipient, subject, tone, length }) => {
  const systemPrompt = [
    'You are MailMate AI, an expert executive email writing assistant.',
    'Generate a polished, natural, well-structured email based on the user instructions.',
    `Adopt a ${tone} tone.`,
    LENGTH_GUIDANCE[length] || LENGTH_GUIDANCE.Medium,
    'Always respond strictly as a valid JSON object with exactly two string keys: "subject" and "body".',
    'Do not include any extra keys, commentary, or markdown outside the JSON object.',
  ].join(' ');

  const userLines = [`Purpose / Instructions: ${purpose}`];
  if (recipient) userLines.push(`Recipient: ${recipient}`);
  if (subject) userLines.push(`Preferred Subject (refine if helpful): ${subject}`);
  userLines.push(`Tone: ${tone}`);
  userLines.push(`Length: ${length}`);

  return callGroqCompletion(systemPrompt, userLines.join('\n'));
};

export const rewriteEmailWithAI = async ({ originalEmail, tone, instructions }) => {
  const systemPrompt = [
    'You are MailMate AI, an expert email editor and communications specialist.',
    'Rewrite the provided email to improve grammar, clarity, flow, and sentence structure while strictly preserving the original meaning and key details.',
    `Adapt the rewritten email to a ${tone} tone.`,
    'Always respond strictly as a valid JSON object with exactly two string keys: "subject" and "body".',
    'If the original email has a subject line, refine it; otherwise craft a clear, fitting subject line.',
    'Do not include any extra keys, commentary, or markdown outside the JSON object.',
  ].join(' ');

  const userLines = [`Original Email:\n${originalEmail}`, `Target Tone: ${tone}`];
  if (instructions) {
    userLines.push(`Additional Instructions: ${instructions}`);
  }

  return callGroqCompletion(systemPrompt, userLines.join('\n\n'));
};

export const generateReplyWithAI = async ({ receivedEmail, instructions, tone }) => {
  const systemPrompt = [
    'You are MailMate AI, an expert email assistant.',
    'Draft a thoughtful, context-aware reply to the received email based on the user response instructions.',
    `Adopt a ${tone} tone.`,
    'Always respond strictly as a valid JSON object with exactly two string keys: "subject" and "body".',
    'Start the subject with "Re:" when appropriate based on the received email.',
    'Do not include any extra keys, commentary, or markdown outside the JSON object.',
  ].join(' ');

  const userLines = [
    `Received Email:\n${receivedEmail}`,
    `How to Respond: ${instructions}`,
    `Tone: ${tone}`,
  ];

  return callGroqCompletion(systemPrompt, userLines.join('\n\n'));
};
