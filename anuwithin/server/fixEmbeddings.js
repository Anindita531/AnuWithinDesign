import mongoose from 'mongoose';
import Post from './models/Post.js';
import { getEmbedding } from './utils/embeddings.js';
import dotenv from 'dotenv';
dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const posts = await Post.find({ 
  isApproved: true, 
  $or: [
    { embedding: { $exists: false } },
    { embedding: { $size: 0 } }
  ]
});

console.log(`Found ${posts.length} posts without embeddings`);

for (let post of posts) {
  const embedding = await getEmbedding(post.content || post.title);
  post.embedding = embedding;
  await post.save();
  console.log(`✅ Updated: ${post.title}`);
}

console.log('Done!');
process.exit(0);