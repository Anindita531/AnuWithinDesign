import { pipeline } from '@xenova/transformers';

// ✅ Model একবারই Load হবে, Cache হবে
let embedder = null;

export async function getEmbedding(text) {
  try {
    if (!embedder) {
      console.log('🤖 Loading Multilingual Model... 50MB Download হতে পারে');
      embedder = await pipeline(
        'feature-extraction',
        'Xenova/paraphrase-multilingual-MiniLM-L12-v2' // ✅ বাংলা + English
      );
      console.log('✅ Embedding Model Ready');
    }

    // Text Clean কর
    const cleanText = text.trim().slice(0, 500); // First 500 chars নিলেই হবে

    const output = await embedder(cleanText, {
      pooling: 'mean',
      normalize: true
    });

    return Array.from(output.data); // 384 Dimension Vector
  } catch (err) {
    console.error('❌ Embedding Error:', err);
    return []; // Error হলে Empty Array
  }
}

export function cosineSimilarity(vecA, vecB) {
  if (!vecA ||!vecB || vecA.length === 0 || vecB.length === 0) return 0;
  if (vecA.length!== vecB.length) return 0;

  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const normA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const normB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (normA * normB);
}