import Post from '../models/Post.js';
import GuestPost from '../models/GuestPost.js';
import { cosineSimilarity } from './embeddings.js';

export async function checkDuplicate(newContent, newEmbedding, excludeId = null) {
  try {
    if (!newEmbedding || newEmbedding.length === 0) {
      return { isDuplicate: false };
    }

    const query = {
      isApproved: true,
      embedding: { $exists: true, $ne: [] }
    };

    if (excludeId) query._id = { $ne: excludeId };

    const [userPosts, guestPosts] = await Promise.all([
      Post.find(query).select('title content embedding author').lean(),
      GuestPost.find(query).select('title content embedding name').lean()
    ]);

    const allPosts = [...userPosts,...guestPosts];

    for (let oldPost of allPosts) {
      if (!oldPost.embedding || oldPost.embedding.length === 0) continue;

      const similarity = cosineSimilarity(newEmbedding, oldPost.embedding);
      if (similarity < 0.90) continue;

      const lengthDiff = Math.abs(newContent.length - oldPost.content.length);
      const maxLength = Math.max(newContent.length, oldPost.content.length);
      if (lengthDiff / maxLength > 0.5) continue;

      const sameTopic = checkSameTopic(newContent, oldPost.content);
      if (!sameTopic) continue;

      return {
        isDuplicate: true,
        similarity: Math.round(similarity * 100),
        duplicateOf: oldPost._id,
        originalTitle: oldPost.title,
        author: oldPost.author?.name || oldPost.name || 'Unknown'
      };
    }

    return { isDuplicate: false };
  } catch (err) {
    console.error('❌ Duplicate Check Error:', err);
    return { isDuplicate: false };
  }
}

function checkSameTopic(text1, text2) {
  const keywords1 = extractKeywords(text1);
  const keywords2 = extractKeywords(text2);
  const common = keywords1.filter(k => keywords2.includes(k));
  return common.length >= 3;
}

function extractKeywords(text) {
  const stopWords = ['এর', 'তার', 'এই', 'সেই', 'করে', 'হয়', 'আছে', 'থেকে', 'জন্য', 'সাথে', 'দিয়ে'];
  return text.toLowerCase()
   .replace(/[^\u0980-\u09FFa-z\s]/g, '')
   .split(/\s+/)
   .filter(word => word.length > 3 &&!stopWords.includes(word))
   .slice(0, 15);
}