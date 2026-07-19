import { badWords, spamPatterns } from './badWords.js';

export const checkPostContent = (content, title) => {
  const text = `${title} ${content}`.toLowerCase();
  const flags = [];

  // Bad Words Check
  const foundBadWords = badWords.filter(word => text.includes(word));
  if (foundBadWords.length > 0) {
    flags.push(`Bad words: ${foundBadWords.join(', ')}`);
  }

  // Spam Pattern Check
  spamPatterns.forEach((pattern, idx) => {
    if (pattern.test(text)) {
      const reasons = ['Links detected', 'Phone number detected', 'Spam text', 'Contact info'];
      flags.push(reasons[idx]);
    }
  });

  // Length Check
  if (content.length < 10) flags.push('Too short');
  if (content.length > 5000) flags.push('Too long');

  // ALL CAPS Check
  if (content === content.toUpperCase() && content.length > 20) {
    flags.push('Excessive caps');
  }

  return {
    isFlagged: flags.length > 0,
    flags,
    score: Math.min(flags.length, 5)
  };
};