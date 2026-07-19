import mongoose from 'mongoose';

const promptSchema = new mongoose.Schema({
  text: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['motivation', 'life', 'love', 'struggle', 'hope', 'general'],
    default: 'general'
  },
  date: { type: Date, required: true, unique: true }, // ✅ একদিনে একটা Prompt
  isActive: { type: Boolean, default: true },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] // কারা Use করেছে
}, { timestamps: true });

export default mongoose.model('Prompt', promptSchema);