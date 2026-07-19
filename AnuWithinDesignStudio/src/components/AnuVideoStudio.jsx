import { useState, useRef, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { FaVideo, FaPlay, FaPause, FaDownload, FaImage, FaRocket } from 'react-icons/fa6';
import { FaMagic } from 'react-icons/fa';
import { BsStars } from 'react-icons/bs';

function AnuVideoStudio() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [animationType, setAnimationType] = useState('bounce');
  const [duration, setDuration] = useState(3);
  const [isPlaying, setIsPlaying] = useState(false);
  const [cartoonStyle, setCartoonStyle] = useState('pop');
  const [bgColor, setBgColor] = useState('#a855f7');
  const [textOverlay, setTextOverlay] = useState('Amazing! ✨');
  const [textColor, setTextColor] = useState('#ffffff');
  const [particles, setParticles] = useState(true);
  const [particleCount, setParticleCount] = useState(80);
  const videoRef = useRef(null);
  const animationFrameRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const animations = {
    bounce: 'animate-bounce-slow',
    zoom: 'animate-zoom-in-out',
    rotate: 'animate-spin-slow',
    shake: 'animate-shake',
    pulse: 'animate-pulse-scale',
    slide: 'animate-slide-in',
    flip: 'animate-flip',
    wiggle: 'animate-wiggle'
  };

  const cartoonStyles = {
    pop: { contrast: 1.2, saturate: 1.5, brightness: 1.1 },
    comic: { contrast: 1.5, saturate: 2, hueRotate: 10 },
    anime: { contrast: 1.3, saturate: 1.8, brightness: 1.2 },
    vintage: { sepia: 0.3, contrast: 1.2, saturate: 1.4 },
    neon: { contrast: 1.4, saturate: 2, brightness: 1.3 }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImage(event.target.result);
        toast.success('Image loaded! Ready to animate 🎨');
      };
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    if (!videoRef.current) return;

    toast.loading('Recording video...');
    setIsPlaying(true);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1080;
    canvas.height = 1920;

    const stream = canvas.captureStream(30);
    mediaRecorderRef.current = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9'
    });

    chunksRef.current = [];
    mediaRecorderRef.current.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `anu-cartoon-${Date.now()}.webm`;
      a.click();
      toast.dismiss();
      toast.success('Video downloaded! 🎉');
      setIsPlaying(false);
    };

    mediaRecorderRef.current.start();

    // Pre-load image
    const img = new Image();
    img.src = uploadedImage;
    await new Promise(resolve => { img.onload = resolve; });

    // Particle system - Fixed
    const particlesArray = [];
    for (let i = 0; i < particleCount; i++) {
      particlesArray.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 4 + 2,
        speedX: (Math.random() - 0.5) * 2,
        speedY: (Math.random() - 0.5) * 2,
        opacity: Math.random() * 0.5 + 0.5
      });
    }

    // Animation Loop
    let startTime = Date.now();
    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed >= duration) {
        mediaRecorderRef.current.stop();
        cancelAnimationFrame(animationFrameRef.current);
        return;
      }

      // Draw background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw particles - FIXED: Bigger + More visible
      if (particles) {
        particlesArray.forEach(p => {
          p.x += p.speedX;
          p.y += p.speedY;

          // Wrap around
          if (p.x < 0) p.x = canvas.width;
          if (p.x > canvas.width) p.x = 0;
          if (p.y < 0) p.y = canvas.height;
          if (p.y > canvas.height) p.y = 0;

          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
          ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      }

      // Draw animated image - FIXED: Apply filters directly
      if (uploadedImage) {
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);

        // Apply animation
        if (animationType === 'bounce') {
          const bounce = Math.sin(elapsed * 3) * 50;
          ctx.translate(0, bounce);
        } else if (animationType === 'zoom') {
          const scale = 1 + Math.sin(elapsed * 2) * 0.2;
          ctx.scale(scale, scale);
        } else if (animationType === 'rotate') {
          ctx.rotate(elapsed * 2);
        } else if (animationType === 'shake') {
          ctx.translate(Math.sin(elapsed * 10) * 10, Math.cos(elapsed * 10) * 10);
        } else if (animationType === 'pulse') {
          const scale = 1 + Math.sin(elapsed * 4) * 0.15;
          ctx.scale(scale, scale);
        } else if (animationType === 'slide') {
          const slide = Math.sin(elapsed * 2) * 100;
          ctx.translate(slide, 0);
        } else if (animationType === 'flip') {
          ctx.scale(Math.cos(elapsed * 3), 1);
        } else if (animationType === 'wiggle') {
          ctx.rotate(Math.sin(elapsed * 8) * 0.2);
        }

        // Apply cartoon filter
        const style = cartoonStyles[cartoonStyle];
        let filterStr = '';
        if (style.contrast) filterStr += `contrast(${style.contrast}) `;
        if (style.saturate) filterStr += `saturate(${style.saturate}) `;
        if (style.brightness) filterStr += `brightness(${style.brightness}) `;
        if (style.sepia) filterStr += `sepia(${style.sepia}) `;
        if (style.hueRotate) filterStr += `hue-rotate(${style.hueRotate}deg) `;
        ctx.filter = filterStr;

        const size = 500;
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.filter = 'none';
        ctx.restore();
      }

      // Draw text overlay - FIXED: Better visibility
      if (textOverlay) {
        ctx.font = 'bold 70px Arial';
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;

        const textY = canvas.height * 0.85 + Math.sin(elapsed * 2) * 10;
        ctx.fillText(textOverlay, canvas.width / 2, textY);
        ctx.shadowBlur = 0;
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state!== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    cancelAnimationFrame(animationFrameRef.current);
    setIsPlaying(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-10 px-4">
      <Toaster position="top-center" />

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <FaVideo className="text-5xl text-purple-400 animate-pulse" />
            <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Cartoon Video Studio
            </h1>
          </div>
          <p className="text-purple-200 text-lg">Turn Your Images Into Animated Cartoons 🎬</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-3xl border border-white/20 max-h-screen overflow-y-auto">
            <h2 className="text-2xl font-bold text-white mb-6">Animation Controls</h2>

            <label className="block mb-4">
              <div className="bg-purple-600 hover:bg-purple-700 text-white py-4 px-6 rounded-xl text-center font-bold cursor-pointer transition-all hover:scale-105">
                <FaImage className="inline mr-2" />
                Upload Image
              </div>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            {uploadedImage && (
              <>
                <label className="block mb-2 font-semibold text-white">Animation Style</label>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {Object.keys(animations).map((anim) => (
                    <button
                      key={anim}
                      onClick={() => setAnimationType(anim)}
                      className={`py-2 px-3 rounded-lg font-semibold capitalize text-xs transition-all ${
                        animationType === anim
                         ? 'bg-purple-600 text-white scale-105'
                          : 'bg-white/10 text-purple-200 hover:bg-white/20'
                      }`}
                    >
                      {anim}
                    </button>
                  ))}
                </div>

                <label className="block mb-2 font-semibold text-white">Cartoon Filter</label>
                <select
                  value={cartoonStyle}
                  onChange={(e) => setCartoonStyle(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white mb-4 focus:border-purple-400 outline-none"
                >
                  <option value="pop">Pop Art 🎨</option>
                  <option value="comic">Comic Book 📚</option>
                  <option value="anime">Anime Style 🌸</option>
                  <option value="vintage">Vintage 📷</option>
                  <option value="neon">Neon Glow ⚡</option>
                </select>

                <label className="block mb-2 font-semibold text-white">
                  Duration: {duration}s
                </label>
                <input
                  type="range"
                  min="1"
                  max="60"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full h-3 bg-purple-900/50 rounded-lg appearance-none cursor-pointer mb-4"
                />

                <label className="block mb-2 font-semibold text-white">Text Overlay</label>
                <input
                  type="text"
                  value={textOverlay}
                  onChange={(e) => setTextOverlay(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white mb-4 focus:border-purple-400 outline-none"
                  placeholder="Add text..."
                />

                <label className="block mb-2 font-semibold text-white">Text Color</label>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-full h-12 rounded-xl cursor-pointer mb-4"
                />

                <label className="block mb-2 font-semibold text-white">Background Color</label>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-full h-12 rounded-xl cursor-pointer mb-4"
                />

                <div className="flex items-center justify-between mb-4 p-4 bg-white/5 rounded-xl">
                  <span className="text-white font-semibold">✨ Particles Effect</span>
                  <button
                    onClick={() => setParticles(!particles)}
                    className={`px-4 py-2 rounded-lg font-bold transition-all ${
                      particles? 'bg-purple-600 text-white' : 'bg-white/10 text-purple-200'
                    }`}
                  >
                    {particles? 'ON' : 'OFF'}
                  </button>
                </div>

                <label className="block mb-2 font-semibold text-white">
                  Particle Count: {particleCount}
                </label>
                <input
                  type="range"
                  min="20"
                  max="200"
                  value={particleCount}
                  onChange={(e) => setParticleCount(Number(e.target.value))}
                  className="w-full h-3 bg-purple-900/50 rounded-lg appearance-none cursor-pointer mb-4"
                />

                <button
                  onClick={isPlaying? stopRecording : startRecording}
                  disabled={!uploadedImage}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${
                    isPlaying
                     ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                  }`}
                >
                  {isPlaying? (
                    <><FaPause className="inline mr-2" /> Stop Recording</>
                  ) : (
                    <><FaPlay className="inline mr-2" /> Start Recording</>
                  )}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center justify-center">
            <div className="relative w-full max-w-md aspect-[9/16] bg-black rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(168,85,247,0.6)] border-4 border-purple-500/30">
              {uploadedImage? (
                <div
                  ref={videoRef}
                  className="w-full h-full flex items-center justify-center relative"
                  style={{ background: bgColor }}
                >
                  {particles && (
                    <div className="absolute inset-0 overflow-hidden">
                      {[...Array(30)].map((_, i) => (
                        <div
                          key={i}
                          className="absolute w-2 h-2 bg-white/70 rounded-full animate-float"
                          style={{
                            left: Math.random() * 100 + '%',
                            top: Math.random() * 100 + '%',
                            animationDelay: Math.random() * 3 + 's',
                            animationDuration: Math.random() * 3 + 2 + 's'
                          }}
                        />
                      ))}
                    </div>
                  )}

                  <img
                    src={uploadedImage}
                    alt="Preview"
                    className={`w-3/4 h-auto ${isPlaying? animations[animationType] : ''}`}
                    style={{
                      filter: Object.entries(cartoonStyles[cartoonStyle])
                       .map(([k, v]) => `${k}(${v})`)
                       .join(' '),
                      boxShadow: cartoonStyle === 'neon'? '0 0 40px currentColor' : 'none'
                    }}
                  />

                  {textOverlay && (
                    <div
                      className={`absolute bottom-20 left-1/2 -translate-x-1/2 text-4xl font-bold ${isPlaying? 'animate-bounce-slow' : ''}`}
                      style={{
                        color: textColor,
                        textShadow: '2px 2px 10px rgba(0,0,0,0.8)'
                      }}
                    >
                      {textOverlay}
                    </div>
                  )}

                  {!isPlaying && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <FaPlay className="text-6xl text-white/50" />
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-purple-300">
                  <div className="text-center">
                    <FaImage className="text-6xl mx-auto mb-4 opacity-50" />
                    <p>Upload an image to start</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-30px); }
        }
        @keyframes zoom-in-out {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        @keyframes pulse-scale {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
        @keyframes slide-in {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(50px); }
        }
        @keyframes flip {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(-1); }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-20px) translateX(10px); }
        }
       .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
       .animate-zoom-in-out {
          animation: zoom-in-out 2s ease-in-out infinite;
        }
       .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
       .animate-shake {
          animation: shake 0.5s ease-in-out infinite;
        }
       .animate-pulse-scale {
          animation: pulse-scale 1.5s ease-in-out infinite;
        }
       .animate-slide-in {
          animation: slide-in 2s ease-in-out infinite;
        }
       .animate-flip {
          animation: flip 2s ease-in-out infinite;
        }
       .animate-wiggle {
          animation: wiggle 0.8s ease-in-out infinite;
        }
       .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

export default AnuVideoStudio