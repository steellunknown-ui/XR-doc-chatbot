# XR DocBot — Pipeline XR Demo Project

An OpenRouter-powered AI Document Chatbot with document upload, summarization, model switching, and Markdown export.

## Intentional Test Errors (for Pipeline XR AI Fixer Demo)
1. **Minor TS Error** in `src/app/page.tsx`: assigns undeclared `modelUsed` on `ChatMessage`.
2. **Major TS Error** in `src/app/api/chat/route.ts`: assigns `data.choices?.[0]?.message` object to `string` instead of `.content`.
