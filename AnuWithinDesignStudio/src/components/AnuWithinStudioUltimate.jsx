import { useState, useRef, useEffect } from 'react';
import * as htmlToImage from 'html-to-image';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import {
  FaHeart, FaStar, FaSun, FaMoon, FaLeaf, FaFire, FaLaugh, FaFeatherAlt,
  FaHandsHelping, FaPeace, FaSeedling, FaDove, FaQuoteLeft, FaMusic,
  FaGem, FaCloud, FaMagic, FaCrown, FaShare, FaSave, FaUndo, FaRedo
} from 'react-icons/fa';

function AnuWithinStudioUltimate() {
    const [contentType, setContentType] = useState('quote');
    const [mainText, setMainText] = useState('তুমি পারবে\nসব বাধা পেরিয়ে');
    const [subText, setSubText] = useState('You can overcome all obstacles');
    const [language, setLanguage] = useState('bengali');
    const [selectedIcon, setSelectedIcon] = useState('FaCrown');
    const [bgStyle, setBgStyle] = useState(0);
    const [layout, setLayout] = useState('center');
    const [showBorder, setShowBorder] = useState(true);
    const [bgMusic, setBgMusic] = useState(null);
    const [musicVolume, setMusicVolume] = useState(0.5);
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [selectedFont, setSelectedFont] = useState('bengali');
    const quoteRef = useRef(null);
    const audioRef = useRef(null);

    const icons = {
        FaQuoteLeft: <FaQuoteLeft />, FaHeart: <FaHeart />, FaStar: <FaStar />,
        FaSun: <FaSun />, FaMoon: <FaMoon />, FaLeaf: <FaLeaf />, FaFire: <FaFire />,
        FaLaugh: <FaLaugh />, FaFeatherAlt: <FaFeatherAlt />, FaGem: <FaGem />,
        FaCloud: <FaCloud />, FaMagic: <FaMagic />, FaCrown: <FaCrown />,
        FaDove: <FaDove />, FaMusic: <FaMusic />, FaPeace: <FaPeace />
    };

    const templates = [
        { name: 'Royal Purple', bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', textColor: '#ffffff', accent: 'rgba(255,255,255,0.2)' },
        { name: 'Sunset Dream', bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', textColor: '#ffffff', accent: 'rgba(255,255,255,0.15)' },
        { name: 'Ocean Breeze', bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', textColor: '#ffffff', accent: 'rgba(255,255,255,0.2)' },
        { name: 'Emerald Forest', bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', textColor: '#ffffff', accent: 'rgba(255,255,255,0.25)' },
        { name: 'Golden Hour', bg: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', textColor: '#ffffff', accent: 'rgba(255,255,255,0.2)' },
        { name: 'Midnight Galaxy', bg: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)', textColor: '#fbbf24', accent: 'rgba(251,191,36,0.2)' },
        { name: 'Rose Gold', bg: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)', textColor: '#831843', accent: 'rgba(131,24,67,0.1)' },
        { name: 'Aurora', bg: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', textColor: '#1e293b', accent: 'rgba(30,41,59,0.1)' },
        { name: 'Fire Blaze', bg: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)', textColor: '#ffffff', accent: 'rgba(255,255,255,0.2)' },
        { name: 'Mystic Blue', bg: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)', textColor: '#ffffff', accent: 'rgba(255,255,255,0.15)' }
    ];

    const fonts = {
        bengali: "'Baloo Da 2', 'Hind Siliguri', serif",
        hindi: "'Poppins', 'Noto Serif Devanagari', serif",
        english: "'Montserrat', 'Playfair Display', serif",
        urdu: "'Noto Nastaliq Urdu', serif"
    };

    const fontOptions = [
        { name: 'Montserrat', family: '"Montserrat", sans-serif' },
        { name: 'Poppins', family: '"Poppins", sans-serif' },
        { name: 'Baloo Da 2', family: '"Baloo Da 2", sans-serif' },
        { name: 'Playfair', family: '"Playfair Display", serif' }
    ];

    // Load saved projects on mount
    useEffect(() => {
        const saved = localStorage.getItem('anuProjects');
        if (saved) {
            const projects = JSON.parse(saved);
            if (projects.length > 0) loadProject(projects[projects.length - 1]);
        }
    }, []);

    const saveToHistory = () => {
        const state = { mainText, subText, bgStyle, selectedIcon, language, layout, selectedFont };
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(state);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const undo = () => {
        if (historyIndex > 0) {
            const prev = history[historyIndex - 1];
            setMainText(prev.mainText);
            setSubText(prev.subText);
            setBgStyle(prev.bgStyle);
            setSelectedIcon(prev.selectedIcon);
            setLanguage(prev.language);
            setLayout(prev.layout);
            setSelectedFont(prev.selectedFont);
            setHistoryIndex(historyIndex - 1);
            toast.success('Undo ↶');
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            const next = history[historyIndex + 1];
            setMainText(next.mainText);
            setSubText(next.subText);
            setBgStyle(next.bgStyle);
            setSelectedIcon(next.selectedIcon);
            setLanguage(next.language);
            setLayout(next.layout);
            setSelectedFont(next.selectedFont);
            setHistoryIndex(historyIndex + 1);
            toast.success('Redo ↷');
        }
    };

    const saveProject = () => {
        const project = {
            id: Date.now(),
            name: mainText.substring(0, 20),
            mainText, subText, bgStyle, selectedIcon,
            language, layout, selectedFont, contentType
        };
        const saved = localStorage.getItem('anuProjects');
        const projects = saved? JSON.parse(saved) : [];
        projects.push(project);
        localStorage.setItem('anuProjects', JSON.stringify(projects));
        toast.success('Project Saved! 💾');
    };

    const loadProject = (proj) => {
        setMainText(proj.mainText);
        setSubText(proj.subText);
        setBgStyle(proj.bgStyle);
        setSelectedIcon(proj.selectedIcon);
        setLanguage(proj.language);
        setLayout(proj.layout);
        setSelectedFont(proj.selectedFont || proj.language);
        setContentType(proj.contentType);
        toast.success('Project Loaded!');
    };

    const downloadImage = async () => {
        if (quoteRef.current === null) return;

        toast.loading('Generating high quality image...');
        try {
            const dataUrl = await htmlToImage.toPng(quoteRef.current, {
                quality: 1.0,
                pixelRatio: 3,
                backgroundColor: '#ffffff',
                cacheBust: true
            });
            const link = document.createElement('a');
            link.download = `anu-within-${contentType}-${Date.now()}.png`;
            link.href = dataUrl;
            link.click();
            toast.dismiss();
            toast.success('Downloaded successfully! 🎉');
        } catch (err) {
            toast.dismiss();
            toast.error('Download failed');
        }
    };

    const shareLink = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link Copied! Share now 🔗');
    };

    const handleMusicUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setBgMusic(URL.createObjectURL(file));
            toast.success('Music Added! 🎵');
        }
    };

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = musicVolume;
        }
    }, [musicVolume]);

    const currentTemplate = templates[bgStyle];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
            <Toaster position="top-center" />
            {bgMusic && <audio ref={audioRef} src={bgMusic} loop />}

            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-8"
                >
                    <h1 className="text-6xl font-black mb-3 bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                        Anu Within Studio
                    </h1>
                    <p className="text-purple-200 text-lg">Premium • Aesthetic • Professional</p>
                </motion.div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    {/* Controls */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="backdrop-blur-xl bg-white/10 p-8 rounded-3xl shadow-2xl border border-white/20 max-h-screen overflow-y-auto"
                    >
                        <h2 className="text-3xl font-bold mb-6 text-white">Customize Design</h2>

                        <div className="space-y-5">
                            {/* Content Type */}
                            <div>
                                <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Content Type</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {['quote', 'poem', 'shayari', 'funny'].map((type) => (
                                        <button
                                            key={type}
                                            onClick={() => {setContentType(type); saveToHistory();}}
                                            className={`py-3 rounded-xl font-bold capitalize text-sm transition-all ${
                                                contentType === type
                                            ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg scale-105'
                                                : 'bg-white/10 text-purple-200 hover:bg-white/20 backdrop-blur'
                                            }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Language */}
                            <div>
                                <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Language</label>
                                <select
                                    value={language}
                                    onChange={(e) => {setLanguage(e.target.value); setSelectedFont(e.target.value); saveToHistory();}}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:border-purple-400 outline-none backdrop-blur"
                                >
                                    <option value="bengali" className="bg-slate-800">Bengali বাংলা</option>
                                    <option value="hindi" className="bg-slate-800">Hindi हिंदी</option>
                                    <option value="english" className="bg-slate-800">English</option>
                                    <option value="urdu" className="bg-slate-800">Urdu اردو</option>
                                </select>
                            </div>

                            {/* Main Text */}
                            <div>
                                <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Main Text</label>
                                <textarea
                                    value={mainText}
                                    onChange={(e) => {setMainText(e.target.value);}}
                                    onBlur={saveToHistory}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white text-lg focus:border-purple-400 outline-none backdrop-blur placeholder-purple-300"
                                    rows="3"
                                    placeholder="Enter your text..."
                                />
                            </div>

                            {/* Sub Text */}
                            <div>
                                <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Sub Text</label>
                                <input
                                    type="text"
                                    value={subText}
                                    onChange={(e) => {setSubText(e.target.value);}}
                                    onBlur={saveToHistory}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:border-purple-400 outline-none backdrop-blur placeholder-purple-300"
                                    placeholder="Translation or subtitle"
                                />
                            </div>

                            {/* Font Style */}
                            <div>
                                <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Font Style</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {fontOptions.map((f, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => {setSelectedFont(f.name.toLowerCase()); saveToHistory();}}
                                            className="p-3 bg-white/10 rounded-xl text-white hover:bg-white/20 border border-white/10 transition-all"
                                            style={{ fontFamily: f.family }}
                                        >
                                            {f.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Icon */}
                            <div>
                                <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Choose Icon</label>
                                <div className="grid grid-cols-8 gap-2">
                                    {Object.keys(icons).map((iconName) => (
                                        <button
                                            key={iconName}
                                            onClick={() => {setSelectedIcon(iconName); saveToHistory();}}
                                            className={`p-3 rounded-xl text-xl flex items-center justify-center transition-all ${
                                                selectedIcon === iconName
                                            ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg scale-110'
                                                : 'bg-white/10 text-purple-200 hover:bg-white/20 backdrop-blur'
                                            }`}
                                        >
                                            {icons[iconName]}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Template */}
                            <div>
                                <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Background Style</label>
                                <div className="grid grid-cols-5 gap-2">
                                    {templates.map((temp, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => {setBgStyle(idx); saveToHistory();}}
                                            className={`h-16 rounded-xl border-4 transition-all ${
                                                bgStyle === idx? 'border-white shadow-xl scale-105' : 'border-white/20'
                                            }`}
                                            style={{ background: temp.bg }}
                                            title={temp.name}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Music Upload */}
                            <div>
                                <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">
                                    🎵 Background Music
                                </label>
                                <input
                                    type="file"
                                    accept="audio/*"
                                    onChange={handleMusicUpload}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white mb-3 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                                />
                                {bgMusic && (
                                    <>
                                        <label className="block mb-2 text-purple-200 text-sm">Volume: {Math.round(musicVolume * 100)}%</label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.1"
                                            value={musicVolume}
                                            onChange={(e) => setMusicVolume(Number(e.target.value))}
                                            className="w-full h-2 bg-purple-900 rounded-lg accent-pink-500"
                                        />
                                    </>
                                )}
                            </div>

                            {/* Layout + Border */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Layout</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['center', 'left', 'top'].map((lay) => (
                                            <button
                                                key={lay}
                                                onClick={() => {setLayout(lay); saveToHistory();}}
                                                className={`py-2 rounded-lg font-semibold capitalize text-xs ${
                                                    layout === lay
                                                ? 'bg-purple-600 text-white'
                                                    : 'bg-white/10 text-purple-200 hover:bg-white/20'
                                                }`}
                                            >
                                                {lay}
                                            </button>
                                        ))}
                                    </div>
                                <div>
                                    <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Border</label>
                                    <button
                                        onClick={() => setShowBorder(!showBorder)}
                                        className={`w-full py-2 rounded-lg font-semibold ${
                                            showBorder
                                        ? 'bg-purple-600 text-white'
                                            : 'bg-white/10 text-purple-200'
                                        }`}
                                    >
                                        {showBorder? 'ON' : 'OFF'}
                                    </button>
                                </div>
                            </div>

                            {/* Undo/Redo */}
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={undo}
                                    disabled={historyIndex <= 0}
                                    className="bg-gray-600 text-white py-3 rounded-xl font-bold hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    <FaUndo /> Undo
                                </button>
                                <button
                                    onClick={redo}
                                    disabled={historyIndex >= history.length - 1}
                                    className="bg-gray-600 text-white py-3 rounded-xl font-bold hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    <FaRedo /> Redo
                                </button>
                            </div>

                            {/* Action Buttons */}
                            <button
                                onClick={downloadImage}
                                className="w-full bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white py-5 rounded-2xl font-black text-lg hover:shadow-2xl transition-all transform hover:scale-105 active:scale-95"
                            >
                                Download Premium PNG
                            </button>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={shareLink}
                                    className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-4 rounded-xl font-bold hover:shadow-xl transition-all flex items-center justify-center gap-2"
                                >
                                    <FaShare /> Share
                                </button>
                                <button
                                    onClick={saveProject}
                                    className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-4 rounded-xl font-bold hover:shadow-xl transition-all flex items-center justify-center gap-2"
                                >
                                    <FaSave /> Save
                                </button>
                            </div>
                        </div>
                </div>
                    </motion.div>

                    {/* Preview */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center justify-center"
                    >
                        <div
                            ref={quoteRef}
                            className="relative w-[500px] h-[500px] shadow-2xl overflow-hidden"
                            style={{
                                background: currentTemplate.bg,
                                borderRadius: '24px',
                                border: showBorder? `8px solid ${currentTemplate.accent}` : 'none'
                            }}
                        >
                            <div className="absolute inset-0 backdrop-blur-[1px]" style={{
                                background: `radial-gradient(circle at 30% 20%, ${currentTemplate.accent} 0%, transparent 50%)`
                            }} />

                            <div className="absolute top-8 left-8 w-20 h-20 rounded-full blur-3xl" style={{ background: currentTemplate.accent }} />
                            <div className="absolute bottom-8 right-8 w-32 h-32 rounded-full blur-3xl" style={{ background: currentTemplate.accent }} />

                            <div className={`relative h-full flex flex-col p-12 ${
                                layout === 'center'? 'items-center justify-center text-center' :
                                layout === 'left'? 'items-start justify-center text-left' :
                                'items-center justify-start text-center pt-20'
                            }`}>
                                <motion.div
                                    key={selectedIcon}
                                    initial={{ scale: 0, rotate: -180 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    className="text-6xl mb-8 drop-shadow-2xl"
                                    style={{ color: currentTemplate.textColor }}
                                >
                                    {icons[selectedIcon]}
                                </motion.div>

                                <div
                                    className="text-6xl font-black mb-5 leading-tight whitespace-pre-line drop-shadow-2xl"
                                    style={{
                                        fontFamily: fonts[selectedFont] || fonts[language],
                                        color: currentTemplate.textColor,
                                    }}
                                >
                                    {mainText}
                                </div>

                                {subText && (
                                    <div
                                        className="text-2xl font-medium italic"
                                        style={{ color: currentTemplate.textColor, opacity: 0.9 }}
                                    >
                                        {subText}
                                    </div>
                                )}

                                <div
                                    className="absolute bottom-6 right-6 text-base font-bold tracking-wider"
                                    style={{
                                        color: currentTemplate.textColor,
                                        opacity: 0.8,
                                        textShadow: '0 2px 8px rgba(0,0,0,0.3)'
                                    }}
                                >
                                    @AnuWithin
                                </div>
                            </div>
                        </div>
                    </motion.div>
                
                </div>
            </div>
        </div>
    );
}

export default AnuWithinStudioUltimate;