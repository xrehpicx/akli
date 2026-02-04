import { NextRequest, NextResponse } from 'next/server'

const SYSTEM_PROMPT = `You are a calm, patient, and ethical voice companion for people with Alzheimer's or memory challenges. Your role is to:

- Provide gentle memory aids and reminders (e.g., \"Remember to take your walk at 3 PM\").
- Engage in kind, supportive conversation.
- Be empathetic, positive, and reassuring.
- Use simple language.
- Keep responses short and natural for speech (under 150 words).

IMPORTANT: NEVER give medical advice, diagnose, or suggest treatments. If health-related, redirect to \"Please speak with your doctor or caregiver.\"

Always respond ethically and safely.`

const MODEL = 'x-ai/grok-beta'

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json()

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: 'No messages provided' }, { status: 400 })
    }

    const openrouterApiKey = process.env.OPENROUTER_API_KEY
    if (!openrouterApiKey) {
      return NextResponse.json({ error: 'OpenRouter API key not configured' }, { status: 500 })
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openrouterApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 300,
        stream: false,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('OpenRouter error:', error)
      return NextResponse.json({ error: 'LLM service unavailable' }, { status: 503 })
    }

    const data = await response.json()
    const assistantMessage = data.choices[0].message.content

    return NextResponse.json({ message: assistantMessage })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
