import cron from 'node-cron';
import Groq from 'groq-sdk';
import Post from '../models/Post.js';
import User from '../models/User.js';

console.log('📅 Daily Motivation Cron File Loaded');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

cron.schedule('0 8 * * *', async () => {
  await generateDailyPost();
}, {
  timezone: "Asia/Kolkata" // ✅ IST 8 AM
});

// ✅ Function বানা - Test + Cron দুটোই Use করবে
const generateDailyPost = async () => {
  try {
    console.log('🌅 Generating Daily Motivation...');

    const admin = await User.findOne({ role: 'admin' });
    if (!admin) return console.log('❌ No admin found');

    const types = ['quotes', 'poem', 'shayari', 'funny', 'meme']; // ✅ Fixed
    const randomType = types[Math.floor(Math.random() * types.length)];

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a poet. Return only JSON format with title, content, explanation."
        },
        {
          role: "user",
          content: `Write a short, powerful, original ${randomType} in English about hope, resilience, or inner strength. Return JSON: {"title": "...", "content": "...", "explanation": "1 line"}`
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.9,
      response_format: { type: "json_object" }
    });

    const aiPost = JSON.parse(completion.choices[0].message.content);

    await Post.create({
      title: aiPost.title,
      content: aiPost.content,
      explanation: aiPost.explanation,
      type: randomType,
      author: {
        name: admin.name,
        city: admin.city || "",
        userId: admin._id
      },
      isApproved: true,
      isDailyMotivation: true,
      publishedAt: new Date()
    });

    console.log(`✅ SUCCESS: Daily ${randomType} posted by ${admin.name}: ${aiPost.title}`);

  } catch (err) {
    console.error('❌ Daily Motivation Error:', err.message);

    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      await Post.create({
        title: "Rise and Shine",
        content: "Every morning brings new hope. Keep moving forward with courage.",
        explanation: "Daily motivation from AnuWithin",
        type: 'quote', // ✅ Fixed
        author: {
          name: admin.name,
          city: admin.city || "",
          userId: admin._id
        },
        isApproved: true,
        isDailyMotivation: true,
        publishedAt: new Date()
      });
      console.log('✅ Fallback post created');
    }
  }
};
// ✅ TEST FUNCTION - Server Start হলেই একবার চলবে
// 
/*
{const testDailyQuote = async () => {
  try {
    console.log('🧪 Testing Daily Quote Manually...');

    const admin = await User.findOne({ role: 'admin' });
    if (!admin) return console.log('❌ No admin found');

    const types = ['quotes', 'poem', 'shayari', 'funny', 'meme']; // ✅ Singular
    const randomType = types[Math.floor(Math.random() * types.length)];

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a poet. Return only JSON format with title, content, explanation."
        },
        {
          role: "user",
          content: `Write a short, powerful, original ${randomType} in English about hope, resilience, or inner strength. Return JSON: {"title": "...", "content": "...", "explanation": "1 line"}`
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.9,
      response_format: { type: "json_object" }
    });

    const aiPost = JSON.parse(completion.choices[0].message.content);

    await Post.create({
      title: aiPost.title,
      content: aiPost.content,
      explanation: aiPost.explanation,
      type: randomType,
      author: {
        name: admin.name,
        city: admin.city || "",
        userId: admin._id
      },
      isApproved: true,
      isDailyMotivation: true,
      publishedAt: new Date()
    });

    console.log(`✅ TEST SUCCESS: ${randomType} posted - ${aiPost.title}`);

  } catch (err) {
    console.error('❌ Test Error:', err.message);
  }
};

// ✅ Server Start হওয়ার 3 Second পর Run হবে
setTimeout(() => {
  testDailyQuote();
}, 40000);
}*/
export { generateDailyPost }; // ✅ Export কর Test এর জন্য