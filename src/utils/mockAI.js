const responseLibrary = [
  {
    keywords: ['pricing', 'price', 'cost', 'plan', 'subscription'],
    response:
      'We keep pricing simple: a free starter tier for demos, a growth tier for teams, and a custom enterprise option. For a hackathon pitch, the best story is fast setup, low friction, and measurable support deflection.',
  },
  {
    keywords: ['feature', 'features', 'can you do', 'capabilities', 'what can', 'what does it do'],
    response:
      'This chatbot answers FAQs instantly, streams responses character by character, shows typing state, supports quick prompts, and keeps a clean conversation history. The UI is built to feel like a premium AI product rather than a generic widget.',
  },
  {
    keywords: ['setup', 'install', 'embed', 'integrat', 'deploy', 'add to site'],
    response:
      'Setup is intentionally lightweight: drop the app into your React/Vite project, connect your API or use the built-in smart fallback, then place it anywhere on your website. The interface is modular so you can swap the data source later without redesigning the UI.',
  },
  {
    keywords: ['accuracy', 'correct', 'train', 'trust', 'reliable', 'hallucination'],
    response:
      'To improve accuracy, feed the bot a curated FAQ set, add confidence thresholds, and route ambiguous queries to fallback answers or human support. In this demo, the local FAQ engine acts as a guardrail when no API is available.',
  },
  {
    keywords: ['support', 'human', 'agent', 'contact', 'escalat', 'fallback'],
    response:
      'If the bot cannot answer confidently, it should hand off to a human or surface a support link. That escalation path is where a polished chatbot feels production-ready instead of just impressive.',
  },
  {
    keywords: ['speed', 'fast', 'performance', 'fps', 'smooth', 'animation'],
    response:
      'The animations are intentionally lightweight: Framer Motion handles the message transitions, GSAP powers the intro sequence, and the 3D layer is subtle enough to keep the experience smooth on mid-range laptops and mobile devices.',
  },
];

const defaultSystemPrompt =
  'You are Nova FAQ AI, a concise support assistant. Give practical, accurate answers. If a question is unclear, ask one short clarifying follow-up.';

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
}

function toLLMMessages(history, message) {
  const previous = history
    .filter((item) => item.role === 'user' || item.role === 'assistant')
    .map((item) => ({
      role: item.role,
      text: item.text,
    }));

  return [...previous, { role: 'user', text: message }];
}

async function fetchGeminiReply(message, history = []) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.toLowerCase().startsWith('your_')) {
    return null;
  }

  const preferredModel = import.meta.env.VITE_GEMINI_MODEL?.trim();
  const candidateModels = [
    preferredModel,
    'gemini-2.0-flash',
    'gemini-1.5-flash',
  ].filter(Boolean);

  const conversation = toLLMMessages(history, message);

  const contents = conversation.map((item) => ({
    role: item.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: item.text }],
  }));

  let lastError = null;

  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: defaultSystemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.5,
          topP: 0.9,
          maxOutputTokens: 500,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      lastError = new Error(`Gemini request failed (${response.status}, model ${model}): ${errorText}`);
      // Try next model only for not-found style errors.
      if (response.status === 404) {
        continue;
      }
      throw lastError;
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts.map((part) => part.text || '').join('').trim();
    if (text) {
      return text;
    }
  }

  if (lastError) {
    throw lastError;
  }

  return null;
}

async function fetchOpenAICompatibleReply(message, history = []) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY?.trim();
  if (!apiKey || apiKey.toLowerCase().startsWith('your_')) {
    return null;
  }

  const baseUrl = import.meta.env.VITE_OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini';
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const conversation = toLLMMessages(history, message);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      messages: [
        { role: 'system', content: defaultSystemPrompt },
        ...conversation.map((item) => ({ role: item.role, content: item.text })),
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI-compatible request failed (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content === 'string') {
    return content.trim() || null;
  }

  if (Array.isArray(content)) {
    const text = content
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .join('')
      .trim();
    return text || null;
  }

  return null;
}

function findLibraryMatch(message) {
  const normalized = normalize(message);
  return responseLibrary.find(({ keywords }) => keywords.some((keyword) => normalized.includes(keyword)));
}

function detectFollowUp(message, history) {
  const normalized = normalize(message);
  const lastAssistant = [...history].reverse().find((item) => item.role === 'assistant')?.text || '';

  if (normalized.length <= 12 && lastAssistant) {
    return `If you mean the last topic, the short version is: ${lastAssistant.slice(0, 150)}${lastAssistant.length > 150 ? '...' : ''}`;
  }

  return null;
}

export function generateLocalReply(message, history = []) {
  // The fallback engine keeps the demo useful even when no external API is configured.
  const directMatch = findLibraryMatch(message);
  if (directMatch) {
    return directMatch.response;
  }

  const followUp = detectFollowUp(message, history);
  if (followUp) {
    return followUp;
  }

  return `I can help with that. For a strong FAQ experience, try asking about pricing, features, setup, accuracy, support, or integrations. If you want, I can also show how this answer engine works behind the scenes.`;
}

export async function fetchRemoteReply(message, history = []) {
  const apiUrl = import.meta.env.VITE_CHAT_API_URL;

  if (apiUrl) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, history }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      const text = data.reply || data.message || data.text;
      if (typeof text === 'string' && text.trim()) {
        return text;
      }
    } catch (error) {
      console.warn('Backend API failed, trying direct LLM providers:', error);
    }
  }

  let providerError = null;

  try {
    const geminiReply = await fetchGeminiReply(message, history);
    if (geminiReply) {
      return geminiReply;
    }
  } catch (error) {
    providerError = error;
    console.warn('Gemini failed, trying OpenAI-compatible provider:', error);
  }

  try {
    const openAIReply = await fetchOpenAICompatibleReply(message, history);
    if (openAIReply) {
      return openAIReply;
    }
  } catch (error) {
    providerError = error;
    console.warn('OpenAI-compatible provider failed:', error);
  }

  if (providerError) {
    console.warn('Falling back to local FAQ engine after provider failures.');
  }

  return generateLocalReply(message, history);
}
