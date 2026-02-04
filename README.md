# Alzheimer's Voice Agent

A calm, ethical voice companion web app for memory aids and reminders using browser SpeechRecognition/STT, SpeechSynthesis/TTS, and OpenRouter LLM.

## Features
- Voice chat with live transcription
- Persistent chat history (localStorage)
- Toggle voice responses
- Tailwind-styled UI
- No medical advice (system prompt enforced)

## Setup
1. Clone repo
2. `npm install`
3. Get [OpenRouter API key](https://openrouter.ai/keys) (free tier ok)
4. Add to `.env.local`: `OPENROUTER_API_KEY=sk-or-...`
5. `npm run dev`

## Deploy to Vercel
- Connect GitHub repo to Vercel
- Add `OPENROUTER_API_KEY` env var in Vercel dashboard

## Browser Support
- Chrome/Edge/Safari (Speech APIs)

Ethical use only.