import { useState, useRef, useEffect } from 'react';
import {
  FaHeart, FaStar, FaSun, FaMoon, FaLeaf, FaFire, FaCrown, FaGem,
  FaPlay, FaDownload, FaStop, FaPalette, FaMagic, FaTextHeight,
  FaLaugh, FaGrin, FaSmile, FaGrinStars, FaLaughBeam, FaTheaterMasks,
  FaLanguage, FaRocket
} from 'react-icons/fa';
import { FaWandMagicSparkles } from 'react-icons/fa6';
import {
  GiSparkles, GiFlowerEmblem, GiMoon, GiHeartPlus, GiFlowerPot,
  GiDandelionFlower, GiMoonBats, GiFlowerTwirl
} from 'react-icons/gi';
import {
  BsEmojiSmile, BsStars, BsHeartFill, BsSunFill, BsMoonStarsFill
} from 'react-icons/bs';
import ReactDOMServer from 'react-dom/server';

function AnuWithinVideoStudio() {
    const [language, setLanguage] = useState('english');
    const [contentType, setContentType] = useState('funny');
    const [mainText, setMainText] = useState('Life is Beautiful');
    const [subText, setSubText] = useState('Keep Smiling 😊✨');
    const [author, setAuthor] = useState('- Be Smiled with Us\n@AnuWithin');
    const [watermark, setWatermark] = useState('@AnuWithin');
    const [selectedIconIndex, setSelectedIconIndex] = useState(0);
    const [bgStyle, setBgStyle] = useState(21);
    const [designStyle, setDesignStyle] = useState('glass');
    const [textColor, setTextColor] = useState('#ffffff');
    const [iconColor, setIconColor] = useState('#ff9500');
    const [mainTextSize, setMainTextSize] = useState(58);
    const [subTextSize, setSubTextSize] = useState(36);
    const [authorSize, setAuthorSize] = useState(26);
    const [duration, setDuration] = useState(15);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [progress, setProgress] = useState(0);
    const [fontsLoaded, setFontsLoaded] = useState(false);
    const [iconImage, setIconImage] = useState(null);
    const [customEmojis, setCustomEmojis] = useState('😂🤣😄🎉💥🔥✨💯🤪😆😹');
    const canvasRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const animationRef = useRef(null);
    const startTimeRef = useRef(null);

    const languagePresets = {
        english: {
            name: 'English',
            font: '"Montserrat", "Poppins", sans-serif',
            subFont: '"Playfair Display", Georgia, serif',
            samples: {
                funny: { main: 'Diet starts Monday...', sub: 'Today is Sunday 😂' },
                quote: { main: 'Dream Big, Work Hard', sub: 'Success will follow ✨' },
                poem: { main: 'Roses are red', sub: 'Violets are blue 🌹' },
                shayari: { main: 'Your smile is magic', sub: 'My heart beats for you 💕' }
            }
        },
        bengali: {
            name: 'বাংলা',
            font: '"Baloo Da 2", "Hind Siliguri", sans-serif',
            subFont: '"Noto Sans Bengali", sans-serif',
            samples: {
                funny: { main: 'ডায়েট শুরু সোমবার...', sub: 'আজ রবিবার, কেক খাচ্ছি 😂' },
                quote: { main: 'স্বপ্ন দেখো, পরিশ্রম করো', sub: 'সফলতা আসবেই ✨' },
                poem: { main: 'আকাশ ভরা তারা', sub: 'মনে পড়ে তোমায় 🌙' },
                shayari: { main: 'তোমার হাসি জাদু', sub: 'আমার হৃদয় কাঁপে 💕' }
            }
        },
        hindi: {
            name: 'हिंदी',
            font: '"Poppins", "Noto Sans Devanagari", sans-serif',
            subFont: '"Playfair Display", serif',
            samples: {
                funny: { main: 'डाइट सोमवार से...', sub: 'आज रविवार है 😂' },
                quote: { main: 'सपने देखो, मेहनत करो', sub: 'सफलता मिलेगी ✨' },
                poem: { main: 'चांद तारे सब तेरे', sub: 'दिल मेरा तेरा 🌙' },
                shayari: { main: 'तेरी मुस्कान जादू', sub: 'दिल धड़कता है 💕' }
            }
        }
    };

    const contentPresets = {
        quote: {
            name: 'Motivational Quote',
            icons: [GiSparkles, BsStars, FaStar, FaSun, GiFlowerPot, FaCrown, FaGem, BsSunFill],
            defaultIconIndex: 0,
            bgSuggestions: [0, 3, 6, 9, 12, 13],
            animation: 'peaceful',
            textColor: '#ffffff',
            iconColor: '#a78bfa'
        },
        poem: {
            name: 'Poetry',
            icons: [GiMoon, GiMoonBats, BsMoonStarsFill, GiDandelionFlower, GiFlowerTwirl, GiFlowerEmblem, FaLeaf, FaMoon],
            defaultIconIndex: 0,
            bgSuggestions: [1, 4, 8, 10, 14],
            animation: 'flowing',
            textColor: '#ffffff',
            iconColor: '#a78bfa'
        },
        shayari: {
            name: 'Love Shayari',
            icons: [GiHeartPlus, FaHeart, BsHeartFill, FaHeart, FaHeart, FaHeart, FaHeart, FaHeart],
            defaultIconIndex: 0,
            bgSuggestions: [1, 7, 11, 15],
            animation: 'heartbeat',
            textColor: '#ffffff',
            iconColor: '#ff69b4'
        },
        funny: {
            name: 'Comedy/Funny',
            icons: [FaLaughBeam, FaGrinStars, FaSmile, BsEmojiSmile, FaLaugh, FaGrin, FaFire, FaTheaterMasks],
            defaultIconIndex: 0,
            bgSuggestions: [2, 5, 4, 16, 18, 19, 21],
            animation: 'bouncy',
            textColor: '#ffffff',
            iconColor: '#ff9500',
            emojis: ['😂', '🤣', '😄', '🎉', '🤪', '😆', '😹', '🙈', '💥', '🔥', '✨', '💯']
        }
    };

    const templates = [
        { name: 'Royal Purple', bg: ['#667eea', '#764ba2'] },
        { name: 'Sunset Dream', bg: ['#f093fb', '#f5576c'] },
        { name: 'Ocean Breeze', bg: ['#4facfe', '#00f2fe'] },
        { name: 'Dark Gold', bg: ['#1a1a2e', '#0f3460'] },
        { name: 'Emerald Forest', bg: ['#43e97b', '#38f9d7'] },
        { name: 'Fire Blaze', bg: ['#ff6b6b', '#feca57'] },
        { name: 'Cyber Neon', bg: ['#0f0c29', '#302b63'] },
        { name: 'Rose Gold', bg: ['#ffecd2', '#fcb69f'] },
        { name: 'Galaxy', bg: ['#1e0033', '#3d0066'] },
        { name: 'Aurora', bg: ['#00d4ff', '#090979'] },
        { name: 'Sunset Beach', bg: ['#ff9a56', '#ff6a88'] },
        { name: 'Midnight', bg: ['#000000', '#434343'] },
        { name: 'Cream Doodle', bg: ['#fffaf0', '#fff5e6'] },
        { name: 'Watercolor Paper', bg: ['#fef3c7', '#fde68a'] },
        { name: 'Anime Sky', bg: ['#87ceeb', '#4682b4'] },
        { name: 'Chalkboard', bg: ['#2d3748', '#1a202c'] },
        { name: 'Pop Art', bg: ['#ff6b9d', '#c06c84'] },
        { name: 'Clean White', bg: ['#ffffff', '#f7fafc'] },
        { name: 'Mint Fresh', bg: ['#a8edea', '#fed6e3'] },
        { name: 'Lavender', bg: ['#e0c3fc', '#8ec5fc'] },
        { name: 'Peach', bg: ['#ffecd2', '#fcb69f'] },
        { name: 'Sky Blue', bg: ['#89f7fe', '#66a6ff'] }
    ];

    const designStyles = {
        glass: { name: 'Glassmorphism', desc: 'Premium Blur' },
        neon: { name: 'Neon Glow', desc: 'Cyber Neon' },
        shadow3d: { name: '3D Shadow', desc: 'Deep 3D' },
        gradient: { name: 'Gradient Text', desc: 'Rainbow' },
        minimal: { name: 'Minimal Clean', desc: 'Professional' },
        vintage: { name: 'Vintage Film', desc: 'Retro' },
        sketch: { name: 'Cute Sketch', desc: 'Hand-Drawn' },
        watercolor: { name: 'Watercolor', desc: 'Paint Splash' },
        anime: { name: 'Anime Glow', desc: 'Japanese' },
        chalkboard: { name: 'Chalkboard', desc: 'School' },
        papercut: { name: 'Paper Cutout', desc: 'Layered' },
        popart: { name: 'Pop Art', desc: '80s Comic' },
        liquid: { name: 'Liquid Metal', desc: 'Chrome' }
    };

    const currentTemplate = templates[bgStyle];
    const currentPreset = contentPresets[contentType];
    const currentLang = languagePresets[language];
    const CurrentIcon = currentPreset.icons[selectedIconIndex];

    useEffect(() => {
        const convertIconToImage = () => {
            const iconSvg = ReactDOMServer.renderToString(
                <CurrentIcon size={150} color={iconColor} />
            );
            const img = new Image();
            const svgBlob = new Blob([iconSvg], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(svgBlob);
            img.onload = () => {
                setIconImage(img);
                URL.revokeObjectURL(url);
            };
            img.src = url;
        };
        convertIconToImage();
    }, [selectedIconIndex, contentType, iconColor]);

    useEffect(() => {
        if (contentType && language) {
            const preset = contentPresets[contentType];
            const langSample = currentLang.samples[contentType];
            setSelectedIconIndex(preset.defaultIconIndex);
            setTextColor(preset.textColor);
            setIconColor(preset.iconColor);
            setBgStyle(preset.bgSuggestions[0]);
            setMainText(langSample.main);
            setSubText(langSample.sub);
        }
    }, [contentType, language]);

    useEffect(() => {
        const loadFonts = async () => {
            const fontLink = document.createElement('link');
            fontLink.href = 'https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700;800&family=Noto+Sans+Bengali:wght@400;600;700;800&family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Poppins:wght@400;600;700;800;900&family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400&family=Permanent+Marker&family=Bangers&family=Montserrat:wght@400;600;700;800;900&family=Baloo+Da+2:wght@400;600;700;800&display=swap';
            fontLink.rel = 'stylesheet';
            document.head.appendChild(fontLink);
            await document.fonts.ready;
            setFontsLoaded(true);
            drawInitialFrame();
        };
        loadFonts();
    }, []);

    const drawInitialFrame = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = 1080;
        canvas.height = 1920;
        drawFrame(ctx, 0, duration * 1000);
    };

    useEffect(() => {
        if (fontsLoaded && iconImage) drawInitialFrame();
    }, [mainText, subText, author, bgStyle, textColor, iconColor, selectedIconIndex, designStyle, contentType, mainTextSize, subTextSize, authorSize, fontsLoaded, iconImage, customEmojis, language]);

    const wrapText = (ctx, text, maxWidth) => {
        const words = text.split(' ');
        const lines = [];
        let currentLine = words[0] || '';

        for (let i = 1; i < words.length; i++) {
            const testLine = currentLine + ' ' + words[i];
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && i > 0) {
                lines.push(currentLine);
                currentLine = words[i];
            } else {
                currentLine = testLine;
            }
        }
        lines.push(currentLine);
        return lines;
    };

    const drawFrame = (ctx, elapsed, totalDuration) => {
        const width = 1080;
        const height = 1920;
        const animation = currentPreset.animation;

        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, currentTemplate.bg[0]);
        gradient.addColorStop(1, currentTemplate.bg[1]);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // Animated Background Effects
        if (designStyle === 'watercolor') {
            ctx.globalAlpha = 0.2;
            for (let i = 0; i < 6; i++) {
                const x = (Math.sin(elapsed / 900 + i) * 0.5 + 0.5) * width;
                const y = (Math.cos(elapsed / 1100 + i) * 0.5 + 0.5) * height;
                const radius = 120 + Math.sin(elapsed / 400 + i) * 60;
                const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
                grad.addColorStop(0, `rgba(${100 + i * 35}, ${150 + i * 25}, ${255 - i * 25}, 0.4)`);
                grad.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        if (designStyle === 'chalkboard') {
            ctx.fillStyle = 'rgba(255,255,255,0.04)';
            for (let i = 0; i < 250; i++) {
                const x = Math.random() * width;
                const y = Math.random() * height;
                const size = Math.random() * 2.5;
                ctx.fillRect(x, y, size, size);
            }
        }

        if (designStyle === 'liquid') {
            ctx.globalAlpha = 0.25;
            for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                for (let x = 0; x < width; x += 4) {
                    const y = height / 2 + Math.sin((x + elapsed / 25 + i * 180) / 90) * (90 + i * 35);
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.strokeStyle = `rgba(255,255,255,${0.35 - i * 0.08})`;
                ctx.lineWidth = 45 - i * 10;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }

        if (designStyle === 'popart') {
            ctx.fillStyle = 'rgba(0,0,0,0.1)';
            for (let x = 0; x < width; x += 18) {
                for (let y = 0; y < height; y += 18) {
                    const size = 3 + Math.sin((x + y + elapsed / 90) / 45) * 2.5;
                    ctx.beginPath();
                    ctx.arc(x, y, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        // Animation Particles
        if (animation === 'peaceful') {
            ctx.fillStyle = 'rgba(255,255,255,0.18)';
            for (let i = 0; i < 60; i++) {
                const t = (elapsed / 2800) + i;
                const x = (Math.sin(t * 0.6 + i) * 0.5 + 0.5) * width;
                const y = ((elapsed / 70 + i * 55) % (height + 100)) - 50;
                const size = 2 + Math.sin(t) * 2;
                ctx.beginPath();
                ctx.arc(x, y, size, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (animation === 'flowing') {
            ctx.strokeStyle = 'rgba(255,255,255,0.15)';
            ctx.lineWidth = 2.5;
            for (let i = 0; i < 7; i++) {
                ctx.beginPath();
                for (let x = 0; x < width; x += 7) {
                    const y = height / 2 + Math.sin((x + elapsed / 22 + i * 110) / 55) * 130 + i * 65;
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
        } else if (animation === 'heartbeat') {
            const beat = Math.sin(elapsed / 180) * 0.5 + 0.5;
            ctx.fillStyle = `rgba(255,105,180,${0.12 + beat * 0.25})`;
            ctx.shadowBlur = 35;
            ctx.shadowColor = iconColor;
            for (let i = 0; i < 30; i++) {
                const t = (elapsed / 900) + i * 0.5;
                const x = (Math.sin(t) * 0.32 + 0.5) * width;
                const y = (Math.cos(t * 0.85) * 0.32 + 0.5) * height;
                const size = 7 + beat * 14;
                ctx.font = `${size}px sans-serif`;
                ctx.fillText('💗', x, y);
            }
            ctx.shadowBlur = 0;
        } else if (animation === 'bouncy') {
            const emojiArray = Array.from(customEmojis.match(/\p{Emoji}/gu) || []);
            const bounceEmojis = emojiArray.length > 0? emojiArray : ['😂', '🤣', '😄', '🎉', '🤪', '😆', '💥', '🔥', '✨', '💯', '😹', '🙈'];

            const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff9900', '#ff0099'];
            for(let i = 0; i < 25; i++) {
                const t = (elapsed / 650) + i;
                const x = (Math.sin(t * 0.5 + i) * 0.5 + 0.5) * width;
                const y = ((elapsed / 45 + i * 110) % (height + 100)) - 50;
                ctx.fillStyle = colors[i % colors.length] + '70';
                ctx.beginPath();
                ctx.arc(x, y, 4.5, 0, Math.PI * 2);
                ctx.fill();
            }

            for(let i = 0; i < 15; i++) {
                const t = (elapsed / 500) + i;
                const x = width/2 + (Math.sin(t * 0.9 + i) * 320);
                const bounce = Math.abs(Math.sin(t * 4)) * 100;
                const y = height/2 + bounce - 240 + (i % 7) * 80;
                const size = 46 + Math.sin(t * 3) * 12;
                const rotation = Math.sin(t * 2) * 0.6;

                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(rotation);
                ctx.globalAlpha = 0.98;
                ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowBlur = 18;
                ctx.shadowColor = 'rgba(0,0,0,0.6)';
                ctx.fillText(bounceEmojis[i % bounceEmojis.length], 0, 0);
                ctx.restore();
            }
        }

        let alpha = 1;
        const fadeInDuration = 1000;
        const fadeOutStart = totalDuration - 1000;

        if (elapsed < fadeInDuration) alpha = elapsed / fadeInDuration;
        else if (elapsed > fadeOutStart) alpha = (totalDuration - elapsed) / 1000;
        alpha = Math.max(0, Math.min(1, alpha));

        ctx.globalAlpha = alpha;

        if (designStyle === 'sketch') {
            ctx.fillStyle = 'rgba(167, 139, 250, 0.5)';
            ctx.font = '55px sans-serif';
            ctx.fillText('☁️', width * 0.12, height * 0.22);
            ctx.fillText('☁️', width * 0.88, height * 0.28);

            ctx.strokeStyle = 'rgba(167, 139, 250, 0.7)';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(width * 0.18, height * 0.18);
            ctx.quadraticCurveTo(width * 0.13, height * 0.23, width * 0.23, height * 0.28);
            ctx.stroke();

            ctx.fillStyle = iconColor;
            ctx.font = '28px sans-serif';
            const stars = ['✦', '✧', '⭐', '✨'];
            for (let i = 0; i < 10; i++) {
                const angle = (i / 10) * Math.PI * 2 + elapsed / 1800;
                const radius = 190 + Math.sin(elapsed / 450 + i) * 35;
                const x = width / 2 + Math.cos(angle) * radius;
                const y = height / 2 + Math.sin(angle) * radius;
                ctx.fillText(stars[i % 4], x, y);
            }
        }

        if (designStyle === 'glass') {
            ctx.fillStyle = 'rgba(255,255,255,0.15)';
            ctx.shadowBlur = 50;
            ctx.shadowColor = 'rgba(0,0,0,0.4)';
            ctx.beginPath();
            ctx.roundRect(width / 2 - 470, height / 2 - 540, 940, 1080, 60);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // Icon Draw - Funny Mode এ Direct Emoji
        if (contentType === 'funny') {
            ctx.save();
            ctx.translate(width / 2, height / 2 - 400);

            const bounce = Math.abs(Math.sin(elapsed / 260)) * 35;
            ctx.translate(0, -bounce);

            ctx.shadowBlur = 50;
            ctx.shadowColor = 'rgba(255,255,255,0.9)';
            ctx.fillStyle = 'rgba(255,255,255,0.25)';
            ctx.beginPath();
            ctx.arc(0, 0, 100, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowBlur = 60;
            ctx.shadowColor = iconColor;
            ctx.font = 'bold 140px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('😆', 0, 0);

            ctx.restore();
        } else if (iconImage) {
            ctx.save();
            ctx.translate(width / 2, height / 2 - 380);

            if (animation === 'heartbeat') {
                const scale = 1 + Math.sin(elapsed / 180) * 0.3;
                ctx.scale(scale, scale);
            } else {
                ctx.rotate((elapsed / 2800) % (Math.PI * 2));
            }

            ctx.shadowBlur = 60;
            ctx.shadowColor = iconColor;
            ctx.drawImage(iconImage, -80, -80, 160, 160);
            ctx.restore();
        }

        const pulse = 1 + Math.sin(elapsed / 750) * 0.035;
        ctx.save();
        ctx.translate(width / 2, height / 2);
        ctx.scale(pulse, pulse);

        if (designStyle === 'gradient') {
            const textGradient = ctx.createLinearGradient(-250, 0, 250, 0);
            textGradient.addColorStop(0, '#ff0000');
            textGradient.addColorStop(0.25, '#ff7f00');
            textGradient.addColorStop(0.5, '#ffff00');
            textGradient.addColorStop(0.75, '#00ff00');
            textGradient.addColorStop(1, '#0000ff');
            ctx.fillStyle = textGradient;
        } else if (designStyle === 'neon' || designStyle === 'anime') {
            ctx.fillStyle = textColor;
            ctx.shadowBlur = 70;
            ctx.shadowColor = textColor;
        } else if (designStyle === 'shadow3d') {
            ctx.fillStyle = textColor;
            ctx.shadowBlur = 0;
            ctx.shadowOffsetX = 14;
            ctx.shadowOffsetY = 14;
            ctx.shadowColor = 'rgba(0,0,0,0.9)';
        } else if (designStyle === 'liquid') {
            const chromeGrad = ctx.createLinearGradient(-250, -120, 250, 120);
            chromeGrad.addColorStop(0, '#ffffff');
            chromeGrad.addColorStop(0.5, '#cccccc');
            chromeGrad.addColorStop(1, '#ffffff');
            ctx.fillStyle = chromeGrad;
            ctx.shadowBlur = 30;
            ctx.shadowColor = 'rgba(255,255,255,0.95)';
        } else {
            ctx.fillStyle = textColor;
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.shadowBlur = 30;
        }

        let fontFamily = currentLang.font;
        if (designStyle === 'sketch') fontFamily = '"Baloo Da 2", ' + currentLang.font;
        if (designStyle === 'chalkboard') fontFamily = '"Permanent Marker", cursive';
        if (designStyle === 'popart') fontFamily = '"Bangers", Impact, sans-serif';

        ctx.font = `900 ${mainTextSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const lines = wrapText(ctx, mainText, 920);
        lines.forEach((line, i) => {
            const yOffset = -(lines.length - 1) * (mainTextSize * 0.65) + i * (mainTextSize * 1.3);
            if (designStyle === 'popart') {
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 9;
                ctx.strokeText(line, 0, yOffset);
            }
            ctx.fillText(line, 0, yOffset);
        });
        ctx.restore();

        if (subText) {
            ctx.font = `italic 600 ${subTextSize}px ${currentLang.subFont}`;
            ctx.globalAlpha = alpha * 0.98;
            ctx.textAlign = 'center';
            ctx.fillStyle = textColor;
            ctx.shadowBlur = designStyle === 'neon' || designStyle === 'anime'? 40 : 20;
            const subLines = wrapText(ctx, subText, 820);
            subLines.forEach((line, i) => {
                ctx.fillText(line, width / 2, height / 2 + 260 + i * (subTextSize * 1.3));
            });
        }

        if (author) {
            ctx.font = `600 ${authorSize}px "Playfair Display", Georgia, serif`;
            ctx.globalAlpha = alpha * 0.9;
            ctx.textAlign = 'center';
            ctx.fillStyle = textColor;
            ctx.shadowBlur = designStyle === 'neon' || designStyle === 'anime'? 32 : 14;
            const authorLines = author.split('\n');
            authorLines.forEach((line, i) => {
                ctx.fillText(line, width / 2, height / 2 + 360 + i * (authorSize * 1.3));
            });
        }

        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = textColor;
        ctx.shadowBlur = 15;
        ctx.fillText(watermark, width - 60, height - 60);

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    };

    const startAnimation = (isRecordingMode = false) => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = 1080;
        canvas.height = 1920;

        startTimeRef.current = Date.now();
        const totalDuration = duration * 1000;

        const animate = () => {
            const elapsed = Date.now() - startTimeRef.current;
            const progressPercent = (elapsed / totalDuration) * 100;

            setProgress(Math.min(100, progressPercent));
            drawFrame(ctx, elapsed, totalDuration);

            if (elapsed >= totalDuration) {
                cancelAnimationFrame(animationRef.current);
                if (isRecordingMode && mediaRecorderRef.current?.state === 'recording') {
                    setTimeout(() => mediaRecorderRef.current.stop(), 100);
                }
                setIsPlaying(false);
                setIsRecording(false);
                setProgress(100);
                return;
            }

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();
    };

    const startPreview = () => {
        if (isPlaying || isRecording) return;
        setIsPlaying(true);
        setProgress(0);
        startAnimation(false);
    };

    const downloadVideo = async () => {
        if (isRecording || isPlaying) return;
        setIsRecording(true);
        setProgress(0);

        const canvas = canvasRef.current;
        const stream = canvas.captureStream(30);

        mediaRecorderRef.current = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9',
            videoBitsPerSecond: 8000000
        });

        chunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };

        mediaRecorderRef.current.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `anu-within-${language}-${contentType}-${duration}s-${Date.now()}.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setIsRecording(false);
            setProgress(0);
            chunksRef.current = [];
        };

        mediaRecorderRef.current.start(100);
        startAnimation(true);
    };

    const stopAll = () => {
        setIsPlaying(false);
        setIsRecording(false);
        cancelAnimationFrame(animationRef.current);
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        setProgress(0);
    };

    useEffect(() => {
        return () => cancelAnimationFrame(animationRef.current);
    }, []);

    if (!fontsLoaded) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="text-white text-2xl animate-pulse flex items-center gap-3">
                    <FaRocket className="animate-bounce" />
                    Loading Fonts...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8 relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(30)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute rounded-full bg-white/5 animate-pulse"
                        style={{
                            width: Math.random() * 400 + 50 + 'px',
                            height: Math.random() * 400 + 50 + 'px',
                            left: Math.random() * 100 + '%',
                            top: Math.random() * 100 + '%',
                            animationDelay: Math.random() * 6 + 's',
                            animationDuration: Math.random() * 15 + 10 + 's'
                        }}
                    />
                ))}
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="text-center mb-8 animate-fade-in">
                    <h1 className="text-6xl md:text-8xl font-black mb-3 bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent drop-shadow-2xl animate-gradient">
                        Anu Within Studio Pro
                    </h1>
                    <p className="text-purple-200 text-lg flex items-center justify-center gap-2">
                        <FaWandMagicSparkles className="text-yellow-400 animate-pulse" />
                        Multi-Language • Attractive Design • Professional Quality
                    </p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    <div className="backdrop-blur-2xl bg-white/10 p-8 rounded-3xl shadow-[0_0_80px_rgba(168,85,247,0.5)] border border-white/20 max-h-screen overflow-y-auto hover:shadow-[0_0_120px_rgba(168,85,247,0.7)] transition-all duration-500">
                        <h2 className="text-3xl font-bold mb-6 text-white flex items-center gap-2">
                            <FaRocket className="text-pink-400 animate-spin-slow" /> Premium Design Studio
                        </h2>

                   <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase flex items-center gap-2 tracking-wider">
                            <FaLanguage /> Language
                        </label>
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            {Object.keys(languagePresets).map((lang) => (
                                <button
                                    key={lang}
                                    onClick={() => setLanguage(lang)}
                                    className={`p-4 rounded-2xl text-center transition-all duration-300 transform hover:scale-105 ${
                                        language === lang
                                       ? 'bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_35px_rgba(236,72,153,0.7)] scale-105'
                                            : 'bg-white/10 text-purple-200 hover:bg-white/20 backdrop-blur-xl border border-white/10'
                                    }`}
                                >
                                    <div className="font-bold text-base">{languagePresets[lang].name}</div>
                                </button>
                            ))}
                        </div>

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">
                            Content Type
                        </label>
                        <div className="grid grid-cols-2 gap-3 mb-6">
                            {Object.keys(contentPresets).map((type) => {
                                const IconComp = contentPresets[type].icons[0];
                                return (
                                    <button
                                        key={type}
                                        onClick={() => setContentType(type)}
                                        className={`p-4 rounded-2xl text-left transition-all duration-300 transform hover:scale-105 ${
                                            contentType === type
                                          ? 'bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_35px_rgba(236,72,153,0.7)] scale-105'
                                                : 'bg-white/10 text-purple-200 hover:bg-white/20 backdrop-blur-xl border-white/10'
                                        }`}
                                    >
                                        <div className="font-bold text-sm mb-2">{contentPresets[type].name}</div>
                                        <div className="text-3xl flex justify-center">
                                            <IconComp className={contentType === type? 'animate-bounce' : ''} />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase flex items-center gap-2 tracking-wider">
                            <FaMagic /> Design Style
                        </label>
                        <div className="grid grid-cols-2 gap-2 mb-6">
                            {Object.keys(designStyles).map((style) => (
                                <button
                                    key={style}
                                    onClick={() => setDesignStyle(style)}
                                    className={`p-3 rounded-xl text-left transition-all duration-300 transform hover:scale-105 ${
                                        designStyle === style
                                      ? 'bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-600 text-white shadow-[0_0_30px_rgba(236,72,153,0.6)] scale-105'
                                            : 'bg-white/10 text-purple-200 hover:bg-white/20 backdrop-blur-xl border border-white/10'
                                    }`}
                                >
                                    <div className="font-bold text-sm">{designStyles[style].name}</div>
                                    <div className="text-xs opacity-80">{designStyles[style].desc}</div>
                                </button>
                            ))}
                        </div>

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Main Text</label>
                        <textarea
                            value={mainText}
                            onChange={(e) => setMainText(e.target.value)}
                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white text-lg focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 outline-none backdrop-blur-xl mb-4 transition-all"
                            rows="3"
                        />

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Sub Text</label>
                        <input
                            type="text"
                            value={subText}
                            onChange={(e) => setSubText(e.target.value)}
                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 outline-none backdrop-blur-xl mb-4 transition-all"
                        />

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Author</label>
                        <textarea
                            value={author}
                            onChange={(e) => setAuthor(e.target.value)}
                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 outline-none backdrop-blur-xl mb-4 transition-all"
                            rows="2"
                        />

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Watermark</label>
                        <input
                            type="text"
                            value={watermark}
                            onChange={(e) => setWatermark(e.target.value)}
                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 outline-none backdrop-blur-xl mb-4 transition-all"
                        />

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase flex items-center gap-2 tracking-wider">
                            <FaTextHeight /> Main Text Size: {mainTextSize}px
                        </label>
                        <input
                            type="range"
                            min="32"
                            max="90"
                            value={mainTextSize}
                            onChange={(e) => setMainTextSize(Number(e.target.value))}
                            className="w-full h-3 bg-gradient-to-r from-purple-900 to-pink-900 rounded-lg appearance-none cursor-pointer mb-4 accent-pink-500"
                        />

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase flex items-center gap-2 tracking-wider">
                            <FaTextHeight /> Sub Text Size: {subTextSize}px
                        </label>
                        <input
                            type="range"
                            min="20"
                            max="55"
                            value={subTextSize}
                            onChange={(e) => setSubTextSize(Number(e.target.value))}
                            className="w-full h-3 bg-gradient-to-r from-purple-900 to-pink-900 rounded-lg appearance-none cursor-pointer mb-4 accent-pink-500"
                        />

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase flex items-center gap-2 tracking-wider">
                            <FaTextHeight /> Author Size: {authorSize}px
                        </label>
                        <input
                            type="range"
                            min="16"
                            max="45"
                            value={authorSize}
                            onChange={(e) => setAuthorSize(Number(e.target.value))}
                            className="w-full h-3 bg-gradient-to-r from-purple-900 to-pink-900 rounded-lg appearance-none cursor-pointer mb-4 accent-pink-500"
                        />

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase flex items-center gap-2 tracking-wider">
                            <FaPalette /> Text Color
                        </label>
                        <div className="flex gap-3 mb-4">
                            <input
                                type="color"
                                value={textColor}
                                onChange={(e) => setTextColor(e.target.value)}
                                className="w-20 h-12 rounded-lg cursor-pointer border-2 border-white/20 hover:border-purple-400 transition-all"
                            />
                            <input
                                type="text"
                                value={textColor}
                                onChange={(e) => setTextColor(e.target.value)}
                                className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 outline-none backdrop-blur-xl transition-all"
                            />
                        </div>

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase flex items-center gap-2 tracking-wider">
                            <FaPalette /> Icon Color
                        </label>
                        <div className="flex gap-3 mb-4">
                            <input
                                type="color"
                                value={iconColor}
                                onChange={(e) => setIconColor(e.target.value)}
                                className="w-20 h-12 rounded-lg cursor-pointer border-2 border-white/20 hover:border-purple-400 transition-all"
                            />
                            <input
                                type="text"
                                value={iconColor}
                                onChange={(e) => setIconColor(e.target.value)}
                                className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 outline-none backdrop-blur-xl transition-all"
                            />
                        </div>

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">
                            Icon for {contentPresets[contentType].name}
                        </label>
                        <div className="grid grid-cols-8 gap-2 mb-4">
                            {currentPreset.icons.map((IconComp, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setSelectedIconIndex(idx)}
                                    className={`p-3 rounded-xl text-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-110 ${
                                        selectedIconIndex === idx
                                      ? 'bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-600 shadow-[0_0_25px_rgba(236,72,153,0.7)] scale-110'
                                            : 'bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/10'
                                    }`}
                                    style={{ color: selectedIconIndex === idx? '#fff' : iconColor }}
                                >
                                    <IconComp />
                                </button>
                            ))}
                        </div>

                        {contentType === 'funny' && (
                        <>
                            <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">
                              Custom Emojis - Bounce করবে 🎉
                            </label>
                            <input
                              type="text"
                              value={customEmojis}
                              onChange={(e) => setCustomEmojis(e.target.value)}
                              placeholder="😂🤣😄🎉💥🔥"
                              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white text-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50 outline-none backdrop-blur-xl mb-2 transition-all"
                            />
                            <p className="text-xs text-purple-300 mb-4">
                              Emoji: 😂🤣😄🎉🤪😆😹🙈💥🔥✨💯
                            </p>
                        </>
                        )}

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">
                            Duration: {duration}s
                        </label>
                        <input
                            type="range"
                            min="3"
                            max="60"
                            step="1"
                            value={duration}
                            onChange={(e) => setDuration(Number(e.target.value))}
                            className="w-full h-3 bg-gradient-to-r from-purple-900 to-pink-900 rounded-lg appearance-none cursor-pointer mb-2 accent-pink-500"
                        />
                        <div className="flex justify-between text-xs text-purple-300 mb-4">
                            <span>3s</span>
                            <span>15s</span>
                            <span>30s</span>
                            <span>45s</span>
                            <span>60s</span>
                        </div>

                        <label className="block mb-3 font-semibold text-purple-200 text-sm uppercase tracking-wider">Background</label>
                        <div className="grid grid-cols-4 gap-2 mb-6">
                            {templates.map((temp, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setBgStyle(idx)}
                                    className={`h-16 rounded-xl border-4 transition-all duration-300 transform hover:scale-105 ${
                                        bgStyle === idx? 'border-white shadow-[0_0_25px_rgba(255,255,255,0.6)] scale-105' : 'border-white/20 hover:border-white/40'
                                    }`}
                                    style={{ background: `linear-gradient(135deg, ${temp.bg[0]}, ${temp.bg[1]})` }}
                                />
                            ))}
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <button
                                onClick={startPreview}
                                disabled={isPlaying || isRecording}
                                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-xl font-bold hover:shadow-[0_0_35px_rgba(34,197,94,0.7)] transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <FaPlay /> Play
                            </button>
                            <button
                                onClick={downloadVideo}
                                disabled={isPlaying || isRecording}
                                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-xl font-bold hover:shadow-[0_0_35px_rgba(236,72,153,0.7)] transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <FaDownload /> {isRecording? 'Rec' : 'Download'}
                            </button>
                            <button
                                onClick={stopAll}
                                disabled={!isPlaying &&!isRecording}
                                className="bg-gradient-to-r from-red-500 to-orange-600 text-white py-4 rounded-xl font-bold hover:shadow-[0_0_35px_rgba(239,68,68,0.7)] transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <FaStop /> Stop
                            </button>
                        </div>

                        {(isPlaying || isRecording) && (
                            <div className="mt-4 animate-fade-in">
                                <div className="w-full bg-white/20 rounded-full h-4 overflow-hidden backdrop-blur-xl">
                                    <div
                                        className="bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 h-4 rounded-full transition-all duration-300 shadow-[0_0_25px_rgba(236,72,153,0.9)]"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <p className="text-white text-center mt-3 text-lg font-bold">
                                    {isRecording? '🔴 Recording: ' : '▶️ Playing: '}
                                    {Math.floor((progress / 100) * duration)}s / {duration}s
                                </p>
                                <p className="text-purple-300 text-center text-sm mt-1">
                                    {Math.round(progress)}% Complete • {designStyles[designStyle].name}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-center">
                        <div className="relative group">
                            <div className="absolute -inset-2 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 rounded-3xl blur-2xl opacity-60 group-hover:opacity-80 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
                            <canvas
                                ref={canvasRef}
                                className="relative rounded-3xl shadow-2xl border-4 border-white/10"
                                style={{ maxWidth: '320px', width: '100%', height: 'auto' }}
                            />
                            {isRecording && (
                                <div className="absolute top-4 right-4 bg-red-600 text-white px-5 py-2 rounded-full font-bold flex items-center gap-2 animate-pulse shadow-[0_0_25px_rgba(239,68,68,0.9)]">
                                    <div className="w-3 h-3 bg-white rounded-full animate-ping"></div>
                                    REC
                                </div>
                            )}
                            <div className="absolute bottom-4 left-4 bg-black/60 text-white px-4 py-2 rounded-xl text-xs backdrop-blur-xl border border-white/20">
                                {currentPreset.name} • {designStyles[designStyle].name}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes gradient {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
         .animate-gradient {
                    background-size: 200% 200%;
                    animation: gradient 3s ease infinite;
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(-20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
         .animate-fade-in {
                    animation: fade-in 0.8s ease-out;
                }
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
         .animate-spin-slow {
                    animation: spin-slow 3s linear infinite;
                }
            `}</style>
        </div>
    );
}

export default AnuWithinVideoStudio;