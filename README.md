# AI FAQ Chatbot

## Setup

```bash
npm install
npm run dev
```

## Connect A Real LLM (Fast)

1. Copy `.env.example` to `.env.local`.
2. Add one provider key.
3. Restart the dev server.

### Option A: Gemini (quickest)

In `.env.local`:

```bash
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_GEMINI_MODEL=gemini-1.5-flash
```

### Option B: OpenAI / OpenAI-compatible

In `.env.local`:

```bash
VITE_OPENAI_API_KEY=your_api_key
VITE_OPENAI_MODEL=gpt-4o-mini
VITE_OPENAI_BASE_URL=https://api.openai.com/v1
```

For OpenRouter, use:

```bash
VITE_OPENAI_BASE_URL=https://openrouter.ai/api/v1
```

### Option C: Your own backend

```bash
VITE_CHAT_API_URL=http://localhost:3001/api/chat
```

Priority order used by the app:

1. `VITE_CHAT_API_URL`
2. Gemini (`VITE_GEMINI_API_KEY`)
3. OpenAI-compatible (`VITE_OPENAI_API_KEY`)
4. Local smart fallback FAQ engine

## Build

```bash
npm run build
```

## Notes

- The app uses a smart local FAQ engine by default.
- If a provider/API call fails, the app automatically falls back to the local FAQ engine.
