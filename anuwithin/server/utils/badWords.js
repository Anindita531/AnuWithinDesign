export const badWords = [
  'spam', 'scam', 'fake', 'porn', 'xxx', 'sex',
  'fuck', 'shit', 'bitch', 'asshole', 'chutia', 'maderchod'
];

export const spamPatterns = [
  /http[s]?:\/\//gi, // Links
  /\b\d{10}\b/g, // Phone numbers
  /(.)\1{4,}/g, // Repeated: aaaaa
  /whatsapp|telegram|call me/gi // Spam words
];