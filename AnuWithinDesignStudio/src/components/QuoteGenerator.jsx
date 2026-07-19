import { useState, useRef } from 'react';
import * as htmlToImage from 'html-to-image';

function QuoteGenerator() {
    const [bengaliText, setBengaliText] = useState('তুমি একা নও');
    const [englishText, setEnglishText] = useState('You are not alone');
    const [bgStyle, setBgStyle] = useState(1);
    const quoteRef = useRef(null);

    const watercolorBgs = [
        'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)', // Purple
        'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)', // Pink-Purple 
        'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)', // Blue
        'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)', // Green
    ];

    const downloadImage = () => {
        if (quoteRef.current === null) return;
        
        htmlToImage.toPng(quoteRef.current, { 
            quality: 1.0,
            pixelRatio: 3 // High quality for YT
        })
       .then((dataUrl) => {
            const link = document.createElement('a');
            link.download = `anu-within-${Date.now()}.png`;
            link.href = dataUrl;
            link.click();
        });
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-bold text-center mb-2 text-purple-700">Anu Within</h1>
                <p className="text-center text-gray-600 mb-8">Create healing quotes for your community</p>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Controls */}
                    <div className="bg-white p-6 rounded-lg shadow-lg">
                        <h2 className="text-2xl font-bold mb-4">Enter Your Text</h2>
                        
                        <label className="block mb-2 font-semibold">Bengali Text</label>
                        <textarea
                            value={bengaliText}
                            onChange={(e) => setBengaliText(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4 text-lg"
                            rows="3"
                            placeholder="তুমি একা নও"
                        />
                        
                        <label className="block mb-2 font-semibold">English Translation</label>
                        <input
                            type="text"
                            value={englishText}
                            onChange={(e) => setEnglishText(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg mb-4"
                            placeholder="You are not alone"
                        />
                        
                        <label className="block mb-2 font-semibold">Background Style</label>
                        <div className="grid grid-cols-4 gap-2 mb-6">
                            {watercolorBgs.map((bg, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setBgStyle(idx)}
                                    className={`h-16 rounded-lg border-4 ${bgStyle === idx? 'border-purple-600' : 'border-gray-200'}`}
                                    style={{ background: bg }}
                                />
                            ))}
                        </div>
                        
                        <button
                            onClick={downloadImage}
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 rounded-lg font-bold text-lg hover:opacity-90"
                        >
                            Download as Image
                        </button>
                    </div>

                    {/* Preview */}
                    <div className="flex items-center justify-center">
                        <div 
                            ref={quoteRef}
                            className="relative w-[500px] h-[650px] bg-white shadow-2xl"
                            style={{ 
                                background: watercolorBgs[bgStyle],
                                padding: '40px'
                            }}
                        >
                            {/* Watercolor texture overlay */}
                            <div className="absolute inset-0 opacity-30" style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.3'/%3E%3C/svg%3E")`
                            }} />
                            
                            {/* Content */}
                            <div className="relative h-full flex flex-col items-center justify-center text-center">
                                <div 
                                    className="text-6xl font-bold text-purple-900 mb-6 leading-tight"
                                    style={{ 
                                        fontFamily: "'Noto Serif Bengali', serif",
                                        textShadow: '2px 2px 4px rgba(0,0,0,0.1)'
                                    }}
                                >
                                    {bengaliText}
                                </div>
                                <div className="text-xl text-gray-700 italic">
                                    {englishText}
                                </div>
                                
                                {/* Watermark */}
                                <div className="absolute bottom-4 right-4 text-sm text-gray-600">
                                    @AnuWithin
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default QuoteGenerator;