import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaWandMagicSparkles, FaRocket, FaImage, FaVideo, FaPenNib, FaPalette, FaMoon, FaSun } from 'react-icons/fa6'
import { BsStars, BsHeartFill } from 'react-icons/bs'
import { IoSparkles } from 'react-icons/io5'
import { FaRobot } from 'react-icons/fa'

function Home() {
  const [theme, setTheme] = useState('dark');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [typedText, setTypedText] = useState('');
  const fullText = 'Design Studio';

  // Typing Effect
  useEffect(() => {
    let i = 0;
    const typing = setInterval(() => {
      if (i < fullText.length) {
        setTypedText(fullText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typing);
      }
    }, 100);
    return () => clearInterval(typing);
  }, []);

  // Mouse Parallax
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const tools = [
    {
      name: 'Quote Generator',
      desc: 'Healing quotes তৈরি কর',
      icon: BsHeartFill,
      link: '/quote-generator',
      color: 'from-pink-500 to-rose-500'
    },
    {
      name: 'Template Feed',
      desc: 'Ready-made templates',
      icon: FaImage,
      link: '/all-generators',
      color: 'from-purple-500 to-indigo-500'
    },
    {
      name: 'Post Generator',
      desc: 'Server এ Post Request',
      icon: FaPenNib,
      link: '/post-generator',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      name: 'All Generators',
      desc: 'সব Tools একসাথে',
      icon: FaPalette,
      link: '/anu-generators',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      name: 'Video Studio',
      desc: 'Animated Videos বানাও',
      icon: FaVideo,
      link: '/anu-video',
      color: 'from-orange-500 to-amber-500',
      badge: 'NEW'
    },
    {
      name: 'Anu Within Studio',
      desc: 'All-in-One Creative Suite',
      icon: FaWandMagicSparkles,
      link: '/anu-within-studio',
      color: 'from-pink-500 to-purple-500',
      badge: 'COMING SOON'
    },
    {
      name:'Mood wise quote',
      desc:'Mood AI',
      icon:FaRobot,
      link:'/mood-quote-ai',
      color:'from-blue-500 to-red-500',
      badge:'NEW'
    }

  ];

  const features = [
    { icon: '✨', title: 'Magic Quotes', desc: 'AI Powered' },
    { icon: '🎨', title: '32 Fonts', desc: 'Multi Language' },
    { icon: '🎬', title: 'Video Magic', desc: 'Animate Anything' },
    { icon: '🌈', title: 'Live Preview', desc: 'Real Time Edit' },
    { icon: '⚡', title: 'Instant Creation', desc: 'Fast & Easy' }
    ];

  return (
    <div className={`min-h-screen transition-all duration-700 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' 
        : 'bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50'
    } py-20 px-4 relative overflow-hidden`}>
      
      {/* Theme Toggle */}
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="fixed top-6 right-6 z-50 w-14 h-14 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center hover:scale-110 hover:rotate-180 transition-all duration-500 shadow-[0_0_30px_rgba(168,85,247,0.4)]"
      >
        {theme === 'dark' ? <FaSun className="text-2xl text-yellow-400" /> : <FaMoon className="text-2xl text-purple-600" />}
      </button>

      {/* Floating Create Button */}
      <Link to="/quote-generator" className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(236,72,153,0.6)] hover:scale-110 transition-all z-50 animate-bounce">
        <FaWandMagicSparkles className="text-2xl text-white" />
      </Link>

      {/* Animated Gradient Orbs - Parallax */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute w-96 h-96 rounded-full bg-purple-500/20 blur-3xl animate-pulse"
          style={{
            left: `${20 + mousePos.x * 0.02}%`,
            top: `${10 + mousePos.y * 0.02}%`,
            animationDuration: '4s'
          }}
        />
        <div 
          className="absolute w-96 h-96 rounded-full bg-pink-500/20 blur-3xl animate-pulse"
          style={{
            right: `${20 - mousePos.x * 0.02}%`,
            bottom: `${10 - mousePos.y * 0.02}%`,
            animationDuration: '6s',
            animationDelay: '1s'
          }}
        />
      </div>

      {/* Particle Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/30 rounded-full animate-float"
            style={{
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animationDelay: Math.random() * 5 + 's',
              animationDuration: Math.random() * 10 + 10 + 's'
            }}
          />
        ))}
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6 animate-float">
            <FaWandMagicSparkles className="text-5xl text-yellow-400 animate-spin-slow" />
            <h1 className="text-5xl md:text-7xl font-black bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent drop-shadow-2xl animate-gradient">
              Anu Within
            </h1>
          </div>
          <h2 className={`text-2xl md:text-4xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-purple-900'}`}>
            {typedText}<span className="animate-blink">|</span>
          </h2>
          <p className={`text-lg md:text-xl max-w-2xl mx-auto flex items-center justify-center gap-2 ${theme === 'dark' ? 'text-purple-200' : 'text-purple-700'}`}>
            <BsStars className="text-yellow-400 animate-pulse" />
            Healing Quotes • Animated Videos • Creative Tools
            <BsStars className="text-yellow-400 animate-pulse" />
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {features.map((feature, idx) => (
            <div 
              key={idx} 
              className="backdrop-blur-2xl bg-white/10 p-6 rounded-2xl border border-white/20 text-center hover:scale-105 hover:bg-white/20 transition-all duration-300 group"
            >
              <div className="text-4xl mb-2 group-hover:scale-125 transition-transform duration-300">{feature.icon}</div>
              <div className={`font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-purple-900'}`}>{feature.title}</div>
              <div className={`text-xs ${theme === 'dark' ? 'text-purple-300' : 'text-purple-600'}`}>{feature.desc}</div>
            </div>
          ))}
        </div>

        {/* Glass Card Welcome */}
        <div className="backdrop-blur-2xl bg-white/10 p-8 md:p-12 rounded-3xl shadow-[0_0_80px_rgba(168,85,247,0.5)] border border-white/20 mb-12 hover:shadow-[0_0_120px_rgba(168,85,247,0.7)] transition-all duration-500 hover:scale-[1.02]">
          <p className={`text-center text-xl md:text-2xl font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-purple-900'}`}>
            Welcome to Your Creative Space ✨
          </p>
          <p className={`text-center ${theme === 'dark' ? 'text-purple-200' : 'text-purple-700'}`}>
            Choose a tool below and start creating magic
          </p>
        </div>

        {/* Tools Grid - Magnetic Effect */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {tools.map((tool, idx) => {
            const IconComp = tool.icon;
            return (
              <Link
                key={idx}
                to={tool.link}
                className="group backdrop-blur-xl bg-white/10 p-8 rounded-3xl border border-white/20 hover:bg-white/20 hover:scale-105 hover:shadow-[0_0_50px_rgba(168,85,247,0.6)] transition-all duration-300 transform relative overflow-hidden"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left - rect.width / 2;
                  const y = e.clientY - rect.top - rect.height / 2;
                  e.currentTarget.style.transform = `perspective(1000px) rotateX(${-y/20}deg) rotateY(${x/20}deg) scale(1.05)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
                }}
              >
                {/* Ripple Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {tool.badge && (
                  <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse">
                    {tool.badge}
                  </div>
                )}
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-lg animate-float`}>
                  <IconComp className="text-3xl text-white" />
                </div>
                <h3 className={`text-xl font-bold mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-pink-400 group-hover:to-purple-400 group-hover:bg-clip-text transition-all ${theme === 'dark' ? 'text-white' : 'text-purple-900'}`}>
                  {tool.name}
                </h3>
                <p className={`text-sm ${theme === 'dark' ? 'text-purple-200' : 'text-purple-700'}`}>
                  {tool.desc}
                </p>
                <div className={`mt-4 flex items-center font-semibold group-hover:text-white transition-all ${theme === 'dark' ? 'text-purple-300' : 'text-purple-600'}`}>
                  Try Now 
                  <FaRocket className="ml-2 group-hover:translate-x-2 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Animated CTA Section */}
        <div className="backdrop-blur-2xl bg-gradient-to-r from-purple-600/20 to-pink-600/20 p-12 rounded-3xl border border-purple-400/30 text-center hover:scale-[1.02] transition-all duration-500 mb-12">
          <IoSparkles className="text-6xl text-yellow-400 mx-auto mb-4 animate-spin-slow" />
          <h3 className={`text-3xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-purple-900'}`}>
            Ready to Create Magic?
          </h3>
          <p className={`mb-6 ${theme === 'dark' ? 'text-purple-200' : 'text-purple-700'}`}>
            Start with any tool and let your creativity flow
          </p>
          <Link 
            to="/quote-generator"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:scale-110 hover:shadow-[0_0_40px_rgba(236,72,153,0.6)] transition-all"
          >
            <FaWandMagicSparkles />
            Start Creating Now
            <FaRocket />
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className={`text-sm ${theme === 'dark' ? 'text-purple-300' : 'text-purple-700'}`}>
            Made with <BsHeartFill className="inline text-pink-500 animate-pulse" /> by Anu Within
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
        .animate-blink {
          animation: blink 1s step-end infinite;
        }
      `}</style>
    </div>
  )
}

export default Home