import Prompt from '../models/Prompt.js';

// ✅ Today's Prompt Get কর
export const getTodaysPrompt = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let prompt = await Prompt.findOne({
      date: { $gte: today, $lt: tomorrow },
      isActive: true
    }).lean();

    // ✅ আজকের Prompt না থাকলে Random একটা দে
    if (!prompt) {
      const count = await Prompt.countDocuments({ isActive: true });
      const random = Math.floor(Math.random() * count);
      prompt = await Prompt.findOne({ isActive: true }).skip(random).lean();
    }

    res.json(prompt || { text: "Write from your heart today ✨", category: 'general' });
  } catch (err) {
    console.error('Get prompt error:', err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ Admin - New Prompt Add কর
export const createPrompt = async (req, res) => {
  try {
    const { text, category, date } = req.body;
    
    const prompt = await Prompt.create({
      text,
      category: category || 'general',
      date: date || new Date()
    });

    res.status(201).json(prompt);
  } catch (err) {
    console.error('Create prompt error:', err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ User Prompt Use করলে Track কর
export const markPromptUsed = async (req, res) => {
  try {
    const { promptId } = req.params;
    const userId = req.user.id;

    await Prompt.findByIdAndUpdate(promptId, {
      $addToSet: { usedBy: userId }
    });

    res.json({ msg: 'Prompt marked as used' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};// Existing getTodaysPrompt এর নিচে Add কর
export const getRandomPrompt = async (req, res) => {
  try {
    // Random 1 টা Prompt নিয়ে আসবে
    const randomPrompt = await Prompt.aggregate([
      { $match: { isActive: true } },
      { $sample: { size: 1 } } // MongoDB Random
    ]);

    if (!randomPrompt || randomPrompt.length === 0) {
      return res.status(404).json({ msg: "No prompts found" });
    }

    res.json(randomPrompt[0]);
  } catch (err) {
    console.error("Random prompt error:", err);
    res.status(500).json({ msg: "Error fetching random prompt" });
  }
};