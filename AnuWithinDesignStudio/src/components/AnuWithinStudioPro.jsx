import { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import toast, { Toaster } from 'react-hot-toast';
import {
  FaHeart, FaStar, FaSun, FaMoon, FaLeaf, FaFire, FaLaugh, FaFeatherAlt,
  FaHandsHelping, FaPeace, FaSeedling, FaDove, FaQuoteLeft, FaMusic, FaImage, FaEye,
  FaPen, FaBook, FaSadTear, FaKiss, FaHandHoldingHeart, FaCloud, FaTree, FaWater,
  FaPrayingHands, FaOm, FaYinYang, FaTrophy, FaCrown, FaRocket, FaLightbulb,
  FaGuitar, FaPalette, FaCamera, FaMagic, FaGift, FaBirthdayCake, FaTrash
} from 'react-icons/fa';

function AnuWithinStudioPro() {
    const [contentType, setContentType] = useState('quote');
    const [mainText, setMainText] = useState('তুমি পারবে\nসব বাধা পেরিয়ে');
    const [subText, setSubText] = useState('You can overcome all obstacles');
    const [contentAuthor, setContentAuthor] = useState('- রবীন্দ্রনাথ ঠাকুর');
    const [watermark, setWatermark] = useState('@AnuWithin');
    const [language, setLanguage] = useState('bengali');
    const [fontStyle, setFontStyle] = useState('serif');
    const [selectedIcon, setSelectedIcon] = useState('FaQuoteLeft');
    const [bgStyle, setBgStyle] = useState(0);
    const [layout, setLayout] = useState('center');
    const [fontSize, setFontSize] = useState(56);
    const [aspectRatio, setAspectRatio] = useState('square');
    const [bgImage, setBgImage] = useState(null);
    const [textGlow, setTextGlow] = useState(false);
    const [transparentBg, setTransparentBg] = useState(false);
    const [textColor, setTextColor] = useState('#4c1d95');
    const [textStroke, setTextStroke] = useState(false);
    const [strokeColor, setStrokeColor] = useState('#ffffff');
    const [bgOpacity, setBgOpacity] = useState(100);
    const [stickers, setStickers] = useState([]);
    const [textLayers, setTextLayers] = useState([]);
    const [draggingId, setDraggingId] = useState(null);
    const [dragType, setDragType] = useState(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const exportRef = useRef(null);

    const icons = {
        FaQuoteLeft: <FaQuoteLeft />, FaFeatherAlt: <FaFeatherAlt />, FaPen: <FaPen />, FaBook: <FaBook />,
        FaHeart: <FaHeart />, FaLaugh: <FaLaugh />, FaSadTear: <FaSadTear />, FaKiss: <FaKiss />, FaHandHoldingHeart: <FaHandHoldingHeart />,
        FaStar: <FaStar />, FaSun: <FaSun />, FaMoon: <FaMoon />, FaCloud: <FaCloud />, FaLeaf: <FaLeaf />, FaTree: <FaTree />, FaFire: <FaFire />, FaWater: <FaWater />, FaSeedling: <FaSeedling />,
        FaPeace: <FaPeace />, FaDove: <FaDove />, FaPrayingHands: <FaPrayingHands />, FaOm: <FaOm />, FaYinYang: <FaYinYang />,
        FaTrophy: <FaTrophy />, FaCrown: <FaCrown />, FaRocket: <FaRocket />, FaLightbulb: <FaLightbulb />, FaHandsHelping: <FaHandsHelping />,
        FaMusic: <FaMusic />, FaGuitar: <FaGuitar />, FaPalette: <FaPalette />, FaCamera: <FaCamera />,
        FaMagic: <FaMagic />, FaGift: <FaGift />, FaBirthdayCake: <FaBirthdayCake />
    };

    const templates = [
        { name: 'Purple Dream', bg: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)', textColor: '#4c1d95' },
        { name: 'Sunset Glow', bg: 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)', textColor: '#7c2d12' },
        { name: 'Ocean Calm', bg: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)', textColor: '#1e3a8a' },
        { name: 'Forest Hope', bg: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)', textColor: '#14532d' },
        { name: 'Golden Light', bg: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)', textColor: '#713f12' },
        { name: 'Dark Elegant', bg: 'linear-gradient(135deg, #2c3e50 0%, #4a4a4a 100%)', textColor: '#f3f4f6' },
        { name: 'Rose Petal', bg: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', textColor: '#831843' },
        { name: 'Mint Fresh', bg: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)', textColor: '#064e3b' }
    ];

    const fonts = {
        bengali: {
            serif: "'Noto Serif Bengali', serif",
            modern: "'Hind Siliguri', sans-serif",
            calligraphy: "'Galada', cursive",
            display: "'Atma', cursive",
            bold: "'Baloo Da 2', cursive",
            handwritten: "'Galada', cursive",
            vintage: "'Tiro Bangla', serif",
            minimal: "'Hind Siliguri', sans-serif"
        },
        hindi: {
            serif: "'Noto Serif Devanagari', serif",
            modern: "'Hind', sans-serif",
            calligraphy: "'Kalam', cursive",
            display: "'Yatra One', cursive",
            bold: "'Baloo 2', cursive",
            handwritten: "'Kalam', cursive",
            vintage: "'Tiro Devanagari Hindi', serif",
            minimal: "'Poppins', sans-serif"
        },
        english: {
            serif: "'Playfair Display', serif",
            modern: "'Montserrat', sans-serif",
            calligraphy: "'Dancing Script', cursive",
            display: "'Bebas Neue', sans-serif",
            bold: "'Anton', sans-serif",
            handwritten: "'Caveat', cursive",
            vintage: "'Cormorant Garamond', serif",
            minimal: "'Raleway', sans-serif"
        },
        urdu: {
            serif: "'Noto Nastaliq Urdu', serif",
            modern: "'Gulzar', serif",
            calligraphy: "'Amiri', serif",
            display: "'Scheherazade New', serif",
            bold: "'Lateef', cursive",
            handwritten: "'Amiri', serif",
            vintage: "'Scheherazade New', serif",
            minimal: "'Noto Sans Arabic', sans-serif"
        }
    };

    const aspectRatios = {
        square: { width: 1080, height: 1080, label: 'Square 1:1', desc: 'Instagram Post' },
        portrait: { width: 1080, height: 1920, label: 'Portrait 9:16', desc: 'YouTube Shorts, Reels' },
        landscape: { width: 1920, height: 1080, label: 'Landscape 16:9', desc: 'YouTube Video' },
        ytThumbnail: { width: 1280, height: 720, label: 'YT Thumbnail', desc: 'YouTube Cover' },
        facebook: { width: 1200, height: 630, label: 'Facebook 1.91:1', desc: 'FB Post' },
        twitter: { width: 1600, height: 900, label: 'Twitter 16:9', desc: 'Twitter Post' }
    };

    const presets = {
        quote: [
            {bn: 'তুমি পারবে\nসব বাধা পেরিয়ে', en: 'You can do it\nOvercome all obstacles', author: '- স্বামী বিবেকানন্দ', icon: 'FaFire'},
            {bn: 'ভয় পেয়ো না\nআলো আসবেই', en: "Don't be afraid\nLight will come", author: '- রবীন্দ্রনাথ ঠাকুর', icon: 'FaSun'},
            {bn: 'हर मुश्किल आसान है\nहिम्मत रखो', en: 'Every difficulty is easy\nKeep courage', author: '- मुंशी प्रेमचंद', icon: 'FaStar'},
        ],
        poem: [
            {bn: 'আকাশের তারা গুনি\nস্বপ্নের জাল বুনি', en: 'Counting stars in sky\nWeaving dreams', author: '- জীবনানন্দ দাশ', icon: 'FaMoon'},
            {bn: 'चांद की चांदनी\nदिल की रौशनी', en: 'Moonlight\nLight of heart', author: '', icon: 'FaFeatherAlt'},
        ],
        shayari: [
            {bn: 'দিলের কথা বলি না\nচোখে চোখে বুঝি', en: 'Don\'t speak heart\'s words\nUnderstand eye to eye', author: '- কাজী নজরুল ইসলাম', icon: 'FaHeart'},
            {bn: 'इश्क़ का इज़हार\nलफ़्ज़ों के बिना', en: 'Expression of love\nWithout words', author: '- मिर्ज़ा ग़ालिब', icon: 'FaDove'},
        ],
        funny: [
            {bn: 'চা ছাড়া আমি\nWiFi ছাড়া Phone', en: 'Me without tea\nPhone without WiFi', author: '', icon: 'FaLaugh'},
            {bn: 'Monday আসলেই\nমাথা Hang হয়ে যায়', en: 'When Monday comes\nBrain hangs', author: '', icon: 'FaLaugh'},
        ],
        love: [
            {bn: 'তোমার হাসিতে\nআমার সকাল হয়', en: 'My morning starts\nWith your smile', author: '', icon: 'FaHeart'},
            {bn: 'तेरे बिना\nअधूरा हूँ मैं', en: 'Without you\nI am incomplete', author: '', icon: 'FaKiss'},
            {bn: 'ভালোবাসা মানে\nতোমার নামে বাঁচা', en: 'Love means\nLiving in your name', author: '', icon: 'FaHandHoldingHeart'},
        ],
        sad: [
            {bn: 'চোখের জল\nমনের কথা বলে', en: 'Tears speak\nThe heart\'s words', author: '', icon: 'FaSadTear'},
            {bn: 'दिल टूटा है\nआवाज़ नहीं', en: 'Heart is broken\nNo sound', author: '', icon: 'FaSadTear'},
            {bn: 'একা লাগে\nযখন তুমি নাই', en: 'I feel alone\nWhen you\'re not here', author: '', icon: 'FaCloud'},
        ],
        friendship: [
            {bn: 'বন্ধু মানে\nসুখে দুঃখে পাশে', en: 'Friend means\nTogether in joy and sorrow', author: '', icon: 'FaHandsHelping'},
            {bn: 'दोस्ती का रिश्ता\nखून से बढ़कर', en: 'Friendship\nStronger than blood', author: '', icon: 'FaHandsHelping'},
            {bn: 'তুই আমার\nBest Friend Forever', en: 'You are my\nBest Friend Forever', author: '', icon: 'FaStar'},
        ],
        motivation: [
            {bn: 'হার মানবি না\nলড়ে যা', en: 'Don\'t give up\nKeep fighting', author: '- স্বামী বিবেকানন্দ', icon: 'FaRocket'},
            {bn: 'सपने वो नहीं\nजो सोते वक्त आए', en: 'Dreams aren\'t what\nYou see in sleep', author: '- APJ Abdul Kalam', icon: 'FaLightbulb'},
            {bn: 'Success আসে\nপরিশ্রমের পরে', en: 'Success comes\nAfter hard work', author: '', icon: 'FaTrophy'},
        ]
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setBgImage(event.target.result);
                toast.success('Photo uploaded! 📸');
            };
            reader.readAsDataURL(file);
        }
    };

    const addSticker = (iconName) => {
        const newSticker = {
            id: Date.now(),
            icon: iconName,
            x: 20,
            y: 20,
            size: 60
        };
        setStickers([...stickers, newSticker]);
        toast.success('Sticker added! Drag to move 🎨');
    };

    const deleteSticker = (id) => {
        setStickers(stickers.filter(sticker => sticker.id!== id));
        toast.success('Sticker deleted! 🗑️');
    };

    const addTextLayer = () => {
        const newLayer = {
            id: Date.now(),
            text: 'New Text',
            x: 50,
            y: 80,
            size: 32,
            color: textColor
        };
        setTextLayers([...textLayers, newLayer]);
        toast.success('Text layer added! Drag to move ✍️');
    };

    const deleteTextLayer = (id) => {
        setTextLayers(textLayers.filter(layer => layer.id!== id));
        toast.success('Text deleted! 🗑️');
    };

    const handleDragStart = (e, id, type, currentX, currentY) => {
        e.preventDefault();
        setDraggingId(id);
        setDragType(type);

        const rect = e.currentTarget.parentElement.getBoundingClientRect();
        const clientX = e.type === 'touchstart'? e.touches[0].clientX : e.clientX;
        const clientY = e.type === 'touchstart'? e.touches[0].clientY : e.clientY;

        setDragOffset({
            x: clientX - rect.left - (currentX * rect.width / 100),
            y: clientY - rect.top - (currentY * rect.height / 100)
        });
    };

    const handleDragMove = (e) => {
        if (!draggingId) return;

        const rect = exportRef.current?.getBoundingClientRect();
        if (!rect) return;

        const clientX = e.type === 'touchmove'? e.touches[0].clientX : e.clientX;
        const clientY = e.type === 'touchmove'? e.touches[0].clientY : e.clientY;

        const newX = ((clientX - rect.left - dragOffset.x) / rect.width) * 100;
        const newY = ((clientY - rect.top - dragOffset.y) / rect.height) * 100;

        const clampedX = Math.max(0, Math.min(100, newX));
        const clampedY = Math.max(0, Math.min(100, newY));

        if (dragType === 'sticker') {
            setStickers(stickers.map(s =>
                s.id === draggingId? {...s, x: clampedX, y: clampedY } : s
            ));
        } else if (dragType === 'text') {
            setTextLayers(textLayers.map(t =>
                t.id === draggingId? {...t, x: clampedX, y: clampedY } : t
            ));
        }
    };

    const handleDragEnd = () => {
        setDraggingId(null);
        setDragType(null);
    };

    const downloadImage = async () => {
        if (exportRef.current === null) return;

        const currentRatio = aspectRatios[aspectRatio];

        toast.loading('Generating image...');

        try {
            await document.fonts.ready;

            exportRef.current.style.display = 'block';
            await new Promise(resolve => setTimeout(resolve, 500));

            const canvas = await html2canvas(exportRef.current, {
                width: currentRatio.width,
                height: currentRatio.height,
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: transparentBg? null : '#ffffff',
                logging: false,
                windowWidth: currentRatio.width,
                windowHeight: currentRatio.height
            });

            exportRef.current.style.display = 'none';

            const dataUrl = canvas.toDataURL('image/png', 1.0);

            const link = document.createElement('a');
            link.download = `anu-within-${contentType}-${aspectRatio}-${Date.now()}.png`;
            link.href = dataUrl;
            link.click();

            toast.dismiss();
            toast.success(`Downloaded ${currentRatio.width}x${currentRatio.height}! 🎉`);
        } catch (err) {
            toast.dismiss();
            toast.error('Download failed!');
            console.error('Download Error:', err);
            exportRef.current.style.display = 'none';
        }
    };

    const currentTemplate = templates[bgStyle];
    const currentRatio = aspectRatios[aspectRatio];

    const previewWidth = currentRatio.width > currentRatio.height? 500 : (500 * currentRatio.width / currentRatio.height);
    const previewHeight = currentRatio.height > currentRatio.width? 500 : (500 * currentRatio.height / currentRatio.width);

    const getLayoutStyle = (isExport) => {
        const padding = isExport? 120 : 48;
        const baseStyles = {
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            width: isExport? '80%' : '85%',
            textAlign: 'center'
        };

        if (layout === 'center') {
            return {...baseStyles, top: '50%', transform: 'translate(-50%, -50%)' };
        } else if (layout === 'top') {
            return {...baseStyles, top: `${padding}px` };
        } else {
            return {
    ...baseStyles,
                top: '50%',
                transform: 'translateY(-50%)',
                left: `${padding}px`,
                textAlign: 'left'
            };
        }
    };

    const ExportContent = ({ isExport = false }) => {
        const scale = isExport? 2 : 1;
        const layoutStyle = getLayoutStyle(isExport);

        return (
            <div
                onMouseMove={handleDragMove}
                onMouseUp={handleDragEnd}
                onMouseLeave={handleDragEnd}
                onTouchMove={handleDragMove}
                onTouchEnd={handleDragEnd}
                style={{
                    background: transparentBg? 'transparent' : (bgImage? `url(${bgImage})` : currentTemplate.bg),
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    width: isExport? `${currentRatio.width}px` : `${previewWidth}px`,
                    height: isExport? `${currentRatio.height}px` : `${previewHeight}px`,
                    borderRadius: isExport? '0' : '24px',
                    position: 'relative',
                    overflow: 'hidden',
                    opacity: bgOpacity / 100
                }}
            >
                {bgImage &&!transparentBg && (
                    <div style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(0,0,0,0.3)',
                        zIndex: 1
                    }} />
                )}

                {!bgImage &&!transparentBg && (
                    <div style={{
                        position: 'absolute',
                        inset: 0,
                        opacity: 0.15,
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' /%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23noise)' /%3E%3C/svg%3E")`,
                        zIndex: 1
                    }} />
                )}

                {stickers.map((sticker) => (
                    <div
                        key={sticker.id}
                        style={{
                            position: 'absolute',
                            left: `${sticker.x}%`,
                            top: `${sticker.y}%`,
                            fontSize: `${sticker.size * scale}px`,
                            color: textColor,
                            transform: 'translate(-50%, -50%)',
                            zIndex: 10,
                            filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))',
                            cursor: draggingId === sticker.id? 'grabbing' : 'grab'
                        }}
                        onMouseDown={(e) => handleDragStart(e, sticker.id, 'sticker', sticker.x, sticker.y)}
                        onTouchStart={(e) => handleDragStart(e, sticker.id, 'sticker', sticker.x, sticker.y)}
                    >
                        {icons[sticker.icon]}
                        {!isExport && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteSticker(sticker.id);
                                }}
                                style={{
                                    position: 'absolute',
                                    top: '-10px',
                                    right: '-10px',
                                    background: '#ef4444',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '20px',
                                    height: '20px',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                ×
                            </button>
                        )}
                    </div>
                ))}

                {textLayers.map((layer) => (
                    <div
                        key={layer.id}
                        style={{
                            position: 'absolute',
                            left: `${layer.x}%`,
                            top: `${layer.y}%`,
                            fontSize: `${layer.size * scale}px`,
                            color: layer.color,
                            fontFamily: fonts[language][fontStyle],
                            fontWeight: 'bold',
                            transform: 'translate(-50%, -50%)',
                            whiteSpace: 'pre-line',
                            zIndex: 10,
                            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                            cursor: draggingId === layer.id? 'grabbing' : 'grab',
                            userSelect: 'none'
                        }}
                        onMouseDown={(e) => handleDragStart(e, layer.id, 'text', layer.x, layer.y)}
                        onTouchStart={(e) => handleDragStart(e, layer.id, 'text', layer.x, layer.y)}
                    >
                        {layer.text}
                        {!isExport && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteTextLayer(layer.id);
                                }}
                                style={{
                                    position: 'absolute',
                                    top: '-10px',
                                    right: '-10px',
                                    background: '#ef4444',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '20px',
                                    height: '20px',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                ×
                            </button>
                        )}
                    </div>
                ))}

                <div style={{...layoutStyle, zIndex: 5}}>
                    <div style={{
                        fontSize: `${fontSize * scale * 0.8}px`,
                        color: textColor,
                        marginBottom: `${24 * scale}px`,
                        filter: textGlow? `drop-shadow(0 0 20px ${textColor})` : 'none'
                    }}>
                        {icons[selectedIcon]}
                    </div>

                    <div
                        style={{
                            fontFamily: fonts[language][fontStyle],
                            color: textColor,
                            fontSize: `${fontSize * scale}px`,
                            fontWeight: 'bold',
                            lineHeight: 1.2,
                            whiteSpace: 'pre-line',
                            textShadow: textStroke
                 ? `-${2*scale}px -${2*scale}px 0 ${strokeColor}, ${2*scale}px -${2*scale}px 0 ${strokeColor}, -${2*scale}px ${2*scale}px 0 ${strokeColor}, ${2*scale}px ${2*scale}px 0 ${strokeColor}`
                                : textGlow
                    ? `0 0 20px ${textColor}, 2px 2px 8px rgba(0,0,0,0.5)`
                                : '2px 2px 8px rgba(255,255,255,0.6)',
                            marginBottom: `${16 * scale}px`,
                            WebkitTextStroke: textStroke? `${2*scale}px ${strokeColor}` : 'none'
                        }}
                    >
                        {mainText}
                    </div>

                    {subText && (
                        <div
                            style={{
                                color: textColor,
                                opacity: 0.85,
                                fontSize: `${fontSize * scale * 0.4}px`,
                                fontStyle: 'italic',
                                fontWeight: 500,
                                whiteSpace: 'pre-line',
                                marginBottom: `${12 * scale}px`
                            }}
                        >
                            {subText}
                        </div>
                    )}

                    {contentAuthor && (
                        <div
                            style={{
                                color: textColor,
                                opacity: 0.9,
                                fontSize: `${fontSize * scale * 0.35}px`,
                                fontWeight: 600,
                                fontStyle: 'italic'
                            }}
                        >
                            {contentAuthor}
                        </div>
                    )}
                </div>

                <div
                    style={{
                        position: 'absolute',
                        bottom: `${24 * scale}px`,
                        right: `${24 * scale}px`,
                        color: textColor,
                        opacity: 0.7,
                        fontSize: `${16 * scale}px`,
                        fontWeight: 'bold',
                        zIndex: 5
                    }}
                >
                    {watermark}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
            <Toaster position="top-center" />

            <div style={{ display: 'none' }} ref={exportRef}>
                <ExportContent isExport={true} />
            </div>

            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-2">
                        Anu Within Studio Pro
                    </h1>
                    <p className="text-gray-600">8 Content Types • 32 Fonts • Drag & Drop Stickers</p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-2xl shadow-2xl max-h-screen overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-6 text-purple-700">Create Your Content</h2>

                        <label className="block mb-2 font-semibold text-gray-700">Aspect Ratio</label>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                            {Object.keys(aspectRatios).map((ratio) => (
                                <button
                                    key={ratio}
                                    onClick={() => setAspectRatio(ratio)}
                                    className={`p-3 rounded-lg text-left transition ${
                                        aspectRatio === ratio
                         ? 'bg-purple-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-purple-100'
                                    }`}
                                >
                                    <div className="font-bold text-sm">{aspectRatios[ratio].label}</div>
                                    <div className="text-xs opacity-80">{aspectRatios[ratio].desc}</div>
                                </button>
                            ))}
                        </div>

                        <label className="block mb-2 font-semibold text-gray-700">Background Photo</label>
                        <div className="flex gap-2 mb-4">
                            <label className="flex-1 cursor-pointer bg-purple-100 hover:bg-purple-200 text-purple-700 py-3 px-4 rounded-lg text-center font-semibold transition">
                                <FaImage className="inline mr-2" />
                                Upload Photo
                                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                            </label>
                            {bgImage && (
                                <button
                                    onClick={() => setBgImage(null)}
                                    className="px-4 py-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-semibold"
                                >
                                    Remove
                                </button>
                            )}
                        </div>

                        {bgImage && (
                            <div className="mb-4">
                                <label className="block mb-2 font-semibold text-gray-700">
                                    Background Opacity: {bgOpacity}%
                                </label>
                                <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    value={bgOpacity}
                                    onChange={(e) => setBgOpacity(Number(e.target.value))}
                                    className="w-full h-3 bg-purple-200 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                        )}

                        <label className="block mb-2 font-semibold text-gray-700">Content Type</label>
                        <div className="grid grid-cols-4 gap-2 mb-4">
                            {['quote', 'poem', 'shayari', 'funny', 'love', 'sad', 'friendship', 'motivation'].map((type) => (
                                <button
                                    key={type}
                                    onClick={() => setContentType(type)}
                                    className={`py-2 rounded-lg font-semibold capitalize text-xs ${
                                        contentType === type
                         ? 'bg-purple-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-purple-100'
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>

                        <label className="block mb-2 font-semibold text-gray-700">Language</label>
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4 focus:border-purple-500 outline-none"
                        >
                            <option value="bengali">Bengali বাংলা</option>
                            <option value="hindi">Hindi हिंदी</option>
                            <option value="english">English</option>
                            <option value="urdu">Urdu اردو</option>
                        </select>

                        <label className="block mb-2 font-semibold text-gray-700">Font Style</label>
                        <div className="grid grid-cols-4 gap-2 mb-4">
                            {Object.keys(fonts[language]).map((style) => (
                                <button
                                    key={style}
                                    onClick={() => setFontStyle(style)}
                                    className={`py-2 px-1 rounded-lg font-semibold capitalize text-xs ${
                                        fontStyle === style
                         ? 'bg-purple-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-purple-100'
                                    }`}
                                    style={{ fontFamily: fonts[language][style] }}
                                >
                                    {style}
                                </button>
                            ))}
                        </div>

                        <label className="block mb-2 font-semibold text-gray-700">Main Text</label>
                        <textarea
                            value={mainText}
                            onChange={(e) => setMainText(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4 text-lg focus:border-purple-500 outline-none"
                            rows="4"
                            placeholder="Enter your quote/poem/shayari..."
                        />

                        <label className="block mb-2 font-semibold text-gray-700">Sub Text / Translation</label>
                        <textarea
                            value={subText}
                            onChange={(e) => setSubText(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4 focus:border-purple-500 outline-none"
                            rows="2"
                            placeholder="Optional subtitle or translation"
                        />

                        <label className="block mb-2 font-semibold text-gray-700">Quote/Poem Author</label>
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

                        <label className="block mb-2 font-semibold text-gray-700">
                            Main Text Size: {fontSize}px
                        </label>
                        <input
                            type="range"
                            min="24"
                            max="96"
                            value={fontSize}
                            onChange={(e) => setFontSize(Number(e.target.value))}
                            className="w-full h-3 bg-purple-200 rounded-lg appearance-none cursor-pointer mb-4"
                        />

                        <label className="block mb-2 font-semibold text-gray-700">Text Color</label>
                        <div className="flex gap-2 mb-4">
                            <input
                                type="color"
                                value={textColor}
                                onChange={(e) => setTextColor(e.target.value)}
                                className="w-20 h-12 rounded-lg cursor-pointer border-2 border-purple-200"
                            />
                            <input
                                type="text"
                                value={textColor}
                                onChange={(e) => setTextColor(e.target.value)}
                                className="flex-1 px-4 py-3 border-2 border-purple-200 rounded-lg focus:border-purple-500 outline-none"
                                placeholder="#4c1d95"
                            />
                        </div>

                        <div className="flex items-center justify-between mb-4 p-3 bg-orange-50 rounded-lg">
                            <label className="font-semibold text-gray-700">
                                Text Outline/Stroke
                            </label>
                            <button
                                onClick={() => setTextStroke(!textStroke)}
                                className={`px-4 py-2 rounded-lg font-semibold transition ${
                                    textStroke? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                {textStroke? 'ON' : 'OFF'}
                            </button>
                        </div>

                        {textStroke && (
                            <div className="mb-4">
                                <label className="block mb-2 font-semibold text-gray-700">Stroke Color</label>
                                <input
                                    type="color"
                                    value={strokeColor}
                                    onChange={(e) => setStrokeColor(e.target.value)}
                                    className="w-full h-12 rounded-lg cursor-pointer border-2 border-purple-200"
                                />
                            </div>
                        )}

                        <div className="flex items-center justify-between mb-4 p-3 bg-purple-50 rounded-lg">
                            <label className="font-semibold text-gray-700">
                                <FaEye className="inline mr-2" />
                                Neon Text Glow
                            </label>
                            <button
                                onClick={() => setTextGlow(!textGlow)}
                                className={`px-4 py-2 rounded-lg font-semibold transition ${
                                    textGlow? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                {textGlow? 'ON ✨' : 'OFF'}
                            </button>
                        </div>
                        <div className="flex items-center justify-between mb-4 p-3 bg-blue-50 rounded-lg">
                            <label className="font-semibold text-gray-700">
                                Transparent PNG
                            </label>
                            <button
                                onClick={() => setTransparentBg(!transparentBg)}
                                className={`px-4 py-2 rounded-lg font-semibold transition ${
                                    transparentBg? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                {transparentBg? 'ON' : 'OFF'}
                            </button>
                        </div>

                        <label className="block mb-2 font-semibold text-gray-700">Choose Main Icon ({Object.keys(icons).length} Icons)</label>
                        <div className="grid grid-cols-7 gap-2 mb-4 max-h-48 overflow-y-auto">
                            {Object.keys(icons).map((iconName) => (
                                <button
                                    key={iconName}
                                    onClick={() => setSelectedIcon(iconName)}
                                    className={`p-3 rounded-lg text-xl flex items-center justify-center transition ${
                                        selectedIcon === iconName
                       ? 'bg-purple-600 text-white'
                                            : 'bg-gray-100 text-gray-600 hover:bg-purple-100'
                                    }`}
                                    title={iconName.replace('Fa', '')}
                                >
                                    {icons[iconName]}
                                </button>
                            ))}
                        </div>

                        <label className="block mb-2 font-semibold text-gray-700">Add Stickers ({stickers.length}) - Drag to Move</label>
                        <div className="grid grid-cols-7 gap-2 mb-4 max-h-32 overflow-y-auto">
                            {Object.keys(icons).map((iconName) => (
                                <button
                                    key={iconName}
                                    onClick={() => addSticker(iconName)}
                                    className="p-3 rounded-lg text-xl flex items-center justify-center transition bg-green-100 text-green-700 hover:bg-green-200 hover:scale-110"
                                    title={`Add ${iconName.replace('Fa', '')}`}
                                >
                                    {icons[iconName]}
                                </button>
                            ))}
                        </div>
                        {stickers.length > 0 && (
                            <button
                                onClick={() => setStickers([])}
                                className="w-full mb-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-semibold"
                            >
                                <FaTrash className="inline mr-2" />
                                Clear All Stickers
                            </button>
                        )}

                        <button
                            onClick={addTextLayer}
                            className="w-full mb-4 py-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg font-semibold"
                        >
                            Add Extra Text Layer - Drag to Move
                        </button>
                        {textLayers.length > 0 && (
                            <button
                                onClick={() => setTextLayers([])}
                                className="w-full mb-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-semibold"
                            >
                                <FaTrash className="inline mr-2" />
                                Clear All Text Layers
                            </button>
                        )}

                        <label className="block mb-2 font-semibold text-gray-700">Background Style</label>
                        <div className="grid grid-cols-4 gap-2 mb-4">
                            {templates.map((temp, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {setBgStyle(idx); setBgImage(null);}}
                                    className={`h-14 rounded-lg border-4 transition ${
                                        bgStyle === idx &&!bgImage? 'border-purple-600 scale-105' : 'border-gray-200'
                                    }`}
                                    style={{ background: temp.bg }}
                                    title={temp.name}
                                />
                            ))}
                        </div>

                        <label className="block mb-2 font-semibold text-gray-700">Layout</label>
                        <div className="grid grid-cols-3 gap-2 mb-6">
                            {['center', 'left', 'top'].map((lay) => (
                                <button
                                    key={lay}
                                    onClick={() => setLayout(lay)}
                                    className={`py-2 rounded-lg font-semibold capitalize ${
                                        layout === lay
                       ? 'bg-purple-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-purple-100'
                                    }`}
                                >
                                    {lay}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={downloadImage}
                            className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition transform hover:scale-105"
                        >
                            Download {currentRatio.label} PNG
                        </button>
                    </div>

                    <div className="flex items-center justify-center">
                        <ExportContent isExport={false} />
                    </div>
                </div>

                <div className="mt-8 bg-white p-6 rounded-2xl shadow-xl">
                    <h3 className="text-xl font-bold mb-4 text-purple-700">Quick Presets - {contentType.toUpperCase()}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {presets[contentType]?.map((preset, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    setMainText(preset.bn);
                                    setSubText(preset.en);
                                    setContentAuthor(preset.author);
                                    setSelectedIcon(preset.icon);
                                }}
                                className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 rounded-lg text-left transition border-2 border-transparent hover:border-purple-300"
                            >
                                <div className="font-bold text-purple-900 mb-1 whitespace-pre-line">{preset.bn}</div>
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

export default AnuWithinStudioPro;