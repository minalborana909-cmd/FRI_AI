export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text) {
      return Response.json({ error: "No text provided" }, { status: 400 });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    
    if (!apiKey) {
      // Fallback to browser's built-in speech synthesis via a silent response
      // The client will use the Web Speech API instead
      return Response.json({ useFallback: true }, { status: 200 });
    }

    // ElevenLabs Rachel voice (professional female voice similar to FRIDAY)
    const voiceId = "21m00Tcm4TlvDq8ikWAM"; // Rachel - professional female voice
    
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "Accept": "audio/mpeg",
          "Content-Type": "application/json",
          "xi-api-key": apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_turbo_v2_5",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) {
      // ElevenLabs API error - use browser fallback
      return Response.json({ useFallback: true }, { status: 200 });
    }

    const audioBuffer = await response.arrayBuffer();

    return new Response(audioBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.byteLength.toString(),
      },
    });
  } catch {
    // Network or other error - use browser fallback
    return Response.json({ useFallback: true }, { status: 200 });
  }
}
