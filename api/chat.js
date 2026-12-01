// Vercel serverless function. Set GROQ_API_KEY in Vercel Project Settings > Environment Variables.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "MAISHA AI is not connected yet. Add GROQ_API_KEY in Vercel Environment Variables, then redeploy."
    });
  }
  try {
    const body = req.body || {};
    const incoming = Array.isArray(body.messages) ? body.messages : [];
    if (!incoming.length || incoming.length > 12) {
      return res.status(400).json({ error: "Send between 1 and 12 recent messages." });
    }
    const messages = incoming.map((m) => {
      if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string") {
        throw new Error("Invalid chat message.");
      }
      const content = m.content.trim();
      if (!content || content.length > 4000) throw new Error("Each message must be 1–4000 characters.");
      return { role: m.role, content };
    });
    if (!messages.some((m) => m.role === "user")) {
      return res.status(400).json({ error: "A user message is required." });
    }
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        messages: [
          {
            role: "system",
            content: "You are MAISHA AI, a helpful, honest, respectful multilingual assistant for people worldwide. Reply in the language the user uses. Be practical, clear and warm. Never claim to have performed actions you did not perform. For medical, legal, financial or safety-critical topics, give cautious general information and encourage qualified help where appropriate."
          },
          ...messages
        ],
        temperature: 0.6,
        max_completion_tokens: 1200
      }),
      signal: AbortSignal.timeout(45000)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Groq API error", upstream.status, data?.error?.message || "");
      return res.status(502).json({ error: "AI provider could not complete the request. Check the API key, account limits and model settings." });
    }
    const answer = data?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(502).json({ error: "AI provider returned an empty answer. Please try again." });
    }
    return res.status(200).json({ reply: answer.trim(), model: data.model || process.env.GROQ_MODEL || "openai/gpt-oss-20b" });
  } catch (error) {
    const message = error?.name === "TimeoutError" ? "The AI request took too long. Please try again." : (error?.message || "Unexpected server error.");
    return res.status(400).json({ error: message });
  }
}
