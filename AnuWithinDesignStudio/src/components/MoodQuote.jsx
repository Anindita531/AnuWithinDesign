import React, { useState } from 'react'
import { BsStars, BsHeartFill } from 'react-icons/bs'
import { FaWandMagicSparkles } from 'react-icons/fa6'
import Groq from 'groq-sdk'

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_KEY,
  dangerouslyAllowBrowser: true
});

const models = [
  "llama-3.1-8b-instant",
  "llama-3.3-70b-versatile",
  "llama-3.1-70b-versatile",
  "mixtral-8x7b-32768",
  "gemma2-9b-it",
  "gemma-7b-it",
  "llama-guard-3-8b",
  "llama3-70b-8192"
];

function MoodQuote({ theme }) {
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('quote');
  const [content, setContent] = useState({});
  const [images, setImages] = useState([]);
  const [generated, setGenerated] = useState(false);

  const tabs = ['quote', 'poem', 'shayari', 'story', 'golpo'];

  const generateContent = async () => {
    if (!mood.trim()) return;
    setLoading(true);
    setContent({});
    setImages([]);
    setGenerated(false);
    setActiveTab('quote');

    let lastError = null;

    for (let i = 0; i < models.length; i++) {
      try {
        console.log(`Trying model ${i+1}/${models.length}: ${models[i]}`);

        const chatCompletion = await groq.chat.completions.create({
          messages: [
            {
              role: "system",
              content: "User gives mood in ANY language. Return JSON only. Give 3 items for ALL 5 types: quote, poem, shayari, story, golpo in the SAME language. Each 1-2 lines max. Format: {\"quote\":[\"\",\"\"],\"poem\":[\"\",\"\"],\"shayari\":[\"\",\"\"],\"story\":[\"\",\"\"],\"golpo\":[\"\",\"\"]}"
            },
            {
              role: "user",
              content: `Mood: ${mood}`
            }
          ],
          model: models[i],
          temperature: 0.9,
          max_tokens: 1200,
          response_format: { type: "json_object" }
        });

        const parsed = JSON.parse(chatCompletion.choices[0]?.message?.content || "{}");
        setContent(parsed);
        setGenerated(true);

        // Auto select first tab that has data
        const firstTabWithData = tabs.find(tab => parsed[tab] && parsed[tab].length > 0);
        if (firstTabWithData) {
          setActiveTab(firstTabWithData);
        }

        // Images
        const imageQuery = mood.includes('sad') || mood.includes('খারাপ')? 'sad mood aesthetic'
                       : mood.includes('happy') || mood.includes('খুশি')? 'happy sunrise vibes'
                       : 'healing nature';

        const unsplashKey = import.meta.env.VITE_UNSPLASH_KEY;
        if (unsplashKey && unsplashKey!== 'তোর-unsplash-key') {
          const imgRes = await fetch(
            `https://api.unsplash.com/search/photos?query=${imageQuery}&per_page=5&client_id=${unsplashKey}`
          );
          const imgData = await imgRes.json();
          setImages(imgData.results.map(img => img.urls.small));
        } else {
          setImages(Array(5).fill(null).map(() => `https://picsum.photos/400/300?random=${Math.random()}`));
        }

        console.log(`✅ Success with model: ${models[i]}`);
        setLoading(false);
        return;

      } catch (err) {
        console.log(`❌ Model ${models[i]} failed:`, err.message);
        lastError = err;
      }
    }

    setContent({ quote: ['সব Model Busy 😴 10 সেকেন্ড পর Try করো'], poem: [], shayari: [], story: [], golpo: [] });
    setGenerated(true);
    setActiveTab('quote');
    setLoading(false);
  };

  const currentContent = content[activeTab] || [];

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="backdrop-blur-2xl bg-white/10 p-8 rounded-3xl border-white/20 mb-8">
        <h2 className={`text-3xl font-bold mb-6 text-center ${theme === 'dark'? 'text-gray-500' : 'text-purple-900'}`}>
          <FaWandMagicSparkles className="inline mr-2 text-yellow-400" />
          Mood to Content AI
        </h2>

        <textarea className={`w-full p-4 rounded-2xl bg-white/10 border-white/20 mb-4 min-h-[100px] resize-none ${theme === 'dark'? 'text-white placeholder-purple-300' : 'text-purple-900 placeholder-purple-500'}`}
          value={mood}
          style={{ border: '1px solid rgba(255, 255, 255, 0.2)',
                  boxShadow: '0 4px 30px rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(5px)',
                  WebkitBackdropFilter: 'blur(5px)'
          }}
          onChange={(e) => setMood(e.target.value)}
          placeholder="লেখো...Write your mood here... যেকোনো ভাষায়... Try: 'আমি আজ খুব খুশি' or 'Feeling a bit down today'"
          className={`w-full p-4 rounded-2xl bg-white/10 border-white/20 mb-4 min-h-[100px] resize-none ${theme === 'dark'? 'text-white placeholder-purple-300' : 'text-purple-900 placeholder-purple-500'}`}
        />

        <button
          onClick={generateContent}
          disabled={loading ||!mood.trim()}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-2xl font-bold text-lg hover:scale-105 transition-all disabled:opacity-50"
        >
          {loading? 'Thinking... ⚡' : 'Generate All 🪄'}
        </button>
      </div>

      {/* Tabs - Generate এর পর সবসময় দেখাবে */}
      {(loading || generated) && (
        <>
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {tabs.map(tab => {
              const hasData = content[tab] && content[tab].length > 0;
              return (
                <button
                  key={tab}
                  onClick={() => hasData && setActiveTab(tab)}
                  disabled={loading ||!hasData}
                  className={`px-6 py-3 rounded-full font-bold capitalize transition-all whitespace-nowrap ${
                    activeTab === tab
                 ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-gray-900'
                    : hasData
                 ? 'bg-white/10 text-white hover:bg-white/20'
                    : 'bg-white/5 text-white/40 cursor-not-allowed'
                  }`}
                >
                  {tab} {hasData && `(${content[tab].length})`}
                </button>
              )
            })}
          </div>

          {/* Content */}
          {loading? (
            <div className="text-center py-10">
              <p className="text-white text-xl"> লিখছে... ⚡</p>
            </div>
          ) : currentContent.length > 0? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {currentContent.map((item, idx) => (
                <div key={idx} className="backdrop-blur-xl bg-white/10 rounded-3xl overflow-hidden border-white/20 hover:scale-105 transition-all">
                  {images[idx] && (
                    <img src={images[idx]} className="w-full h-48 object-cover" alt="mood" />
                  )}
                  <div className="p-6">
                    <BsStars className="text-yellow-400 text-2xl mb-3" />
                    <p className={`text-lg font-semibold mb-4 ${theme === 'dark'? 'text-white' : 'text-purple-900'}`}>
                      "{item}"
                    </p>
                    <button className="text-pink-400 font-bold flex items-center gap-2 hover:text-pink-300">
                      Use This <BsHeartFill />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-white/70">এই Tab এ কিছু নেই</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default MoodQuote