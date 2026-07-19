import { useState, useRef } from 'react';
import * as htmlToImage from 'html-to-image';
import {
  FaHeart, FaStar, FaSun, FaMoon, FaLeaf, FaFire,
  FaHandsHelping, FaPeace, FaSeedling, FaDove
} from 'react-icons/fa';

function AnuWithinStudio() {
    const [bengaliText, setBengaliText] = useState('তুমি পারবে\nসব বাধা পেরিয়ে');
    const [englishText, setEnglishText] = useState('You can do it\nOvercome all obstacles');
    const [contentAuthor, setContentAuthor] = useState('- রবীন্দ্রনাথ ঠাকুর'); // Quote এর Author
    const [watermark, setWatermark] = useState('@AnuWithin'); // Fixed Watermark
    const [selectedIcon, setSelectedIcon] = useState('FaHeart');
    const [bgStyle, setBgStyle] = useState(0);
    const [textSize, setTextSize] = useState('large');
    const quoteRef = useRef(null);

    const icons = {
        FaHeart: <FaHeart />,
        FaStar: <FaStar />,
        FaSun: <FaSun />,
        FaMoon: <FaMoon />,
        FaLeaf: <FaLeaf />,
        FaFire: <FaFire />,
        FaHandsHelping: <FaHandsHelping />,
        FaPeace: <FaPeace />,
        FaSeedling: <FaSeedling />,
        FaDove: <FaDove />
    };

    const templates = [
        { name: 'Purple Dream', bg: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)', textColor: '#4c1d95' },
        { name: 'Sunset Glow', bg: 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)', textColor: '#7c2d12' },
        { name: 'Ocean Calm', bg: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)', textColor: '#1e3a8a' },
        { name: 'Forest Hope', bg: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)', textColor: '#14532d' },
        { name: 'Golden Light', bg: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)', textColor: '#713f12' },
        { name: 'Soft Lavender', bg: 'linear-gradient(135deg, #e9defa 0%, #fbfcdb 100%)', textColor: '#5b21b6' }
    ];

    const textSizes = {
        small: { bn: 'text-4xl', en: 'text-lg', icon: 'text-4xl' },
        medium: { bn: 'text-5xl', en: 'text-xl', icon: 'text-5xl' },
        large: { bn: 'text-6xl', en: 'text-2xl', icon: 'text-6xl' }
    };

    const downloadImage = () => {
        if (quoteRef.current === null) return;

        htmlToImage.toPng(quoteRef.current, {
            quality: 1.0,
            pixelRatio: 3,
            backgroundColor: '#ffffff'
        })
     .then((dataUrl) => {
            const link = document.createElement('a');
            link.download = `anu-within-${Date.now()}.png`;
            link.href = dataUrl;
            link.click();
        });
    };

    const currentTemplate = templates[bgStyle];
    const currentSize = textSizes[textSize];

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
                        Anu Within Studio
                    </h1>
                    <p className="text-gray-600">Create healing quotes for your YouTube Community</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Controls */}
                    <div className="bg-white p-6 rounded-2xl shadow-xl">
                        <h2 className="text-2xl font-bold mb-6 text-purple-700">Customize Your Quote</h2>

                        <label className="block mb-2 font-semibold text-gray-700">Bengali Quote</label>
                        <textarea
                            value={bengaliText}
                            onChange={(e) => setBengaliText(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4 text-lg focus:border-purple-500 outline-none"
                            rows="3"
                            placeholder="তুমি পারবে"
                        />

                        <label className="block mb-2 font-semibold text-gray-700">English Translation</label>
                        <textarea
                            value={englishText}
                            onChange={(e) => setEnglishText(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4 focus:border-purple-500 outline-none"
                            rows="2"
                            placeholder="You can do it"
                        />

                        <label className="block mb-2 font-semibold text-gray-700">Quote Author</label>
                        <input
                            type="text"
                            value={contentAuthor}
                            onChange={(e) => setContentAuthor(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4 focus:border-purple-500 outline-none"
                            placeholder="- Rabindranath Tagore"
                        />

                        <label className="block mb-2 font-semibold text-gray-700">Watermark</label>
                        <input
                            type="text"
                            value={watermark}
                            onChange={(e) => setWatermark(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4 focus:border-purple-500 outline-none"
                            placeholder="@AnuWithin"
                        />

                        <label className="block mb-2 font-semibold text-gray-700">Choose Icon</label>
                        <div className="grid grid-cols-5 gap-2 mb-4">
                            {Object.keys(icons).map((iconName) => (
                                <button
                                    key={iconName}
                                    onClick={() => setSelectedIcon(iconName)}
                                    className={`p-3 rounded-lg text-2xl flex items-center justify-center transition ${
                                        selectedIcon === iconName
                                     ? 'bg-purple-600 text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-purple-100'
                                    }`}
                                >
                                    {icons[iconName]}
                                </button>
                            ))}
                        </div>

                        <label className="block mb-2 font-semibold text-gray-700">Template Style</label>
                        <div className="grid grid-cols-3 gap-2 mb-4">
                            {templates.map((temp, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setBgStyle(idx)}
                                    className={`h-16 rounded-lg border-4 transition ${
                                        bgStyle === idx? 'border-purple-600 scale-105' : 'border-gray-200'
                                    }`}
                                    style={{ background: temp.bg }}
                                    title={temp.name}
                                />
                            ))}
                        </div>

                        <label className="block mb-2 font-semibold text-gray-700">Text Size</label>
                        <div className="flex gap-2 mb-6">
                            {['small', 'medium', 'large'].map((size) => (
                                <button
                                    key={size}
                                    onClick={() => setTextSize(size)}
                                    className={`flex-1 py-2 rounded-lg font-semibold capitalize ${
                                        textSize === size
                                     ? 'bg-purple-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-purple-100'
                                    }`}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={downloadImage}
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition transform hover:scale-105"
                        >
                            Download PNG for YouTube
                        </button>
                    </div>

                    {/* Preview */}
                    <div className="flex items-center justify-center">
                        <div
                            ref={quoteRef}
                            className="relative w-[500px] h-[500px] bg-white shadow-2xl rounded-2xl overflow-hidden"
                            style={{ background: currentTemplate.bg }}
                        >
                            <div className="absolute inset-0 opacity-20" style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' /%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23noise)' /%3E%3C/svg%3E")`
                            }} />

                            <div className="relative h-full flex flex-col items-center justify-center text-center p-12">
                                <div className={`${currentSize.icon} mb-6`} style={{ color: currentTemplate.textColor }}>
                                    {icons[selectedIcon]}
                                </div>

                                <div
                                    className={`${currentSize.bn} font-bold mb-4 leading-tight whitespace-pre-line`}
                                    style={{
                                        fontFamily: "'Noto Serif Bengali', serif",
                                        color: currentTemplate.textColor,
                                        textShadow: '2px 2px 8px rgba(255,255,255,0.5)'
                                    }}
                                >
                                    {bengaliText}
                                </div>

                                <div
                                    className={`${currentSize.en} italic font-medium whitespace-pre-line mb-3`}
                                    style={{ color: currentTemplate.textColor, opacity: 0.8 }}
                                >
                                    {englishText}
                                </div>

                                {/* Content Author - Quote এর নিচে */}
                                {contentAuthor && (
                                    <div
                                        className="text-lg font-semibold italic mt-2"
                                        style={{ color: currentTemplate.textColor, opacity: 0.9 }}
                                    >
                                        {contentAuthor}
                                    </div>
                                )}

                                {/* Watermark - Right Bottom */}
                               <div className="absolute bottom-6 right-6 text-sm font-bold" style={{ color: currentTemplate.textColor, opacity: 0.7 }}>
                                   {watermark}<p className='text-xl font-bold mb-4 text-purple-700'> @AnuWithin</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Presets */}
                <div className="mt-8 bg-white p-6 rounded-2xl shadow-xl">
                    <h3 className="text-xl font-bold mb-4 text-purple-700">Quick Motivational Presets</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                            {bn: 'তুমি পারবে\nসব বাধা পেরিয়ে', en: 'You can do it\nOvercome all obstacles', author: '- স্বামী বিবেকানন্দ', icon: 'FaFire'},
                            {bn: 'ভয় পেয়ো না\nআলো আসবেই', en: "Don't be afraid\nLight will come", author: '- রবীন্দ্রনাথ ঠাকুর', icon: 'FaSun'},
                            {bn: 'নতুন শুরু\nনতুন আশা', en: 'New Beginning\nNew Hope', author: '- কাজী নজরুল ইসলাম', icon: 'FaSeedling'},
                            {bn: 'শান্তি খুঁজে নাও\nনিজের মধ্যে', en: 'Find your peace\nWithin yourself', author: '', icon: 'FaDove'}
                        ].map((preset, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    setBengaliText(preset.bn);
                                    setEnglishText(preset.en);
                                    setContentAuthor(preset.author);
                                    setSelectedIcon(preset.icon);
                                }}
                                className="p-3 bg-purple-50 hover:bg-purple-100 rounded-lg text-sm text-left transition"
                            >
                                <div className="font-bold text-purple-900 whitespace-pre-line">{preset.bn}</div>
                                <div className="text-xs text-gray-600 whitespace-pre-line">{preset.en}</div>
                                {preset.author && <div className="text-xs text-purple-700 italic mt-1">{preset.author}</div>}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AnuWithinStudio;