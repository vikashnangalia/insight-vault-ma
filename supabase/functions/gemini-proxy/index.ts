import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')

interface Part {
  text?: string
  inline_data?: { mime_type: string; data: string }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'AI is not configured.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const body = await req.json().catch(() => null)

    // Temporary debug/verify mode: confirms the server-side key is configured
    // and returns a non-sensitive fingerprint (never the full key).
    if (body && body.verify === true) {
      const key = GEMINI_API_KEY
      const fingerprint =
        key.length > 9 ? `${key.slice(0, 5)}…${key.slice(-4)}` : "set"
      // Live round-trip to prove the key actually works against Gemini.
      let liveOk = false
      try {
        const ping = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: 'ping' }] }],
              generationConfig: { temperature: 0 },
            }),
          },
        )
        liveOk = ping.ok
        await ping.text()
      } catch (_) {
        liveOk = false
      }
      console.log('gemini-proxy verify', { configured: true, fingerprint, liveOk })
      return new Response(
        JSON.stringify({ configured: true, fingerprint, liveOk }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    if (!body || !Array.isArray(body.parts)) {
      return new Response(
        JSON.stringify({ error: 'Invalid request: "parts" array is required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const parts = body.parts as Part[]

    // Guard against oversized payloads that exceed the worker memory limit.
    // ~7MB of base64 inline data (≈5MB raw) is the safe ceiling here.
    const MAX_INLINE_BYTES = 7_000_000
    let inlineBytes = 0
    for (const p of parts) {
      if (p.inline_data?.data) inlineBytes += p.inline_data.data.length
    }
    if (inlineBytes > MAX_INLINE_BYTES) {
      return new Response(
        JSON.stringify({
          error: 'Document is too large. Please try a smaller file or split it.',
          code: 'PAYLOAD_TOO_LARGE',
        }),
        { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const temperature =
      typeof body.temperature === 'number' ? body.temperature : 0.7
    const wantJson = body.json !== false

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: wantJson
            ? { temperature, responseMimeType: 'application/json' }
            : { temperature },
        }),
      },
    )

    if (!res.ok) {
      const errText = await res.text()
      console.error('Gemini API error', res.status, errText)
      return new Response(
        JSON.stringify({ error: 'AI is busy, please try again in a moment.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const data = await res.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) {
      return new Response(
        JSON.stringify({ error: 'AI is busy, please try again in a moment.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    console.error('gemini-proxy error', e)
    return new Response(
      JSON.stringify({ error: 'AI is busy, please try again in a moment.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  }
})
