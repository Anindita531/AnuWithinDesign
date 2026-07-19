import mongoose from 'mongoose';
import Prompt from '../models/Prompt.js';
import dotenv from 'dotenv';

dotenv.config();

const prompts = [
  { text: "Write about 'Hope in Darkness'", category: 'hope' },
  { text: "Describe a moment when you felt truly alive", category: 'life' },
  { text: "What does 'home' mean to you?", category: 'life' },
  { text: "Write a letter to your younger self", category: 'motivation' },
  { text: "The strength I found in my weakness", category: 'struggle' },
  { text: "A conversation with the moon", category: 'general' },
  { text: "What if you had one day left?", category: 'life' },
  { text: "The person who changed my life", category: 'love' },
  { text: "Write about a dream you never told anyone", category: 'hope' },
  { text: "When the world said no, but you said yes", category: 'motivation' }
];

const seedPrompts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    await Prompt.deleteMany({}); // পুরোনো Delete
    
    const today = new Date();
    const promptsWithDate = prompts.map((p, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      return { ...p, date, isActive: true };
    });

    await Prompt.insertMany(promptsWithDate);
    console.log('✅ 10 Prompts Added Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

seedPrompts();