import Groq from "groq-sdk";
import dotenv from "dotenv";
dotenv.config();

let client = null;

if (process.env.GROQ_API_KEY) {
  client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  console.log("✅ Groq client initialized");
} else {
  console.log("⚠️ GROQ_API_KEY missing. AI replies disabled.");
}

export const generateMentalHealthReply = async (story) => {
  console.log("🔍 Generating AI reply for:", story);

  if (!client) {
    console.log("❌ No Groq client, using fallback");
    return "Thank you for sharing your story. You're not alone, and your feelings are valid 💙";
  }

  try {
    console.log("✅ Calling Groq API...");
    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile", // ✅ Best free model
      messages: [
        {
          role: "system",
          content: "You are a warm, empathetic mental health support assistant. Never diagnose or give medical advice. Reply in the same language as user. Keep under 80 words. Be supportive, validate feelings, suggest talking to friends/family or counselor if serious."
        },
        {
          role: "user",
          content: `User shared: "${story}". Give a caring, supportive reply.`
        }
      ],
      max_tokens: 200,
      temperature: 0.8
    });

    const reply = response.choices[0].message.content.trim();
    console.log("✅ AI Reply SUCCESS:", reply);
    return reply;

  } catch (err) {
    console.log("❌ Groq ERROR:", err.message);
    return "I hear you, and I’m here for you 💙 Your feelings matter. Consider talking to someone you trust.";
  }
};