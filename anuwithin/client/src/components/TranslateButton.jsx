import { useEffect, useState } from 'react';

export default function TranslateButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'bn', name: 'বাংলা', flag: '🇧🇩' },
    { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
    { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
    { code: 'gu', name: 'ગુજરાતી', flag: '🇮🇳' },
    { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
    { code: 'ml', name: 'മലയാളം', flag: '🇮🇳' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
    { code: 'ur', name: 'اردو', flag: '🇵🇰' },
  ];

  useEffect(() => {
    // Load Google Translate
    if (window.google && window.google.translate) return;

    const script = document.createElement('script');
    script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);

    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: 'en,hi,bn,ta,te,mr,gu,kn,ml,pa,ur',
        autoDisplay: false
      }, 'google_translate_hidden');
    };

    // Hide Google UI completely
    const style = document.createElement('style');
    style.innerHTML = `
      .goog-te-banner-frame { display: none !important; }
      body { top: 0 !important; }
      #google_translate_hidden { display: none !important; }
      .goog-te-gadget { display: none !important; }
      .skiptranslate { display: none !important; }
    `;
    document.head.appendChild(style);

    return () => {
      const existingScript = document.querySelector('script[src*="translate.google.com"]');
      if (existingScript) existingScript.remove();
    };
  }, []);

  const changeLanguage = (langCode, langName) => {
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = langCode;
      select.dispatchEvent(new Event('change'));
      setCurrentLang(langCode.toUpperCase());
      setIsOpen(false);
    }
  };

  return (
    <>
      <div id="google_translate_hidden" style={{ display: 'none' }} />
      
      <div style={{
        position: 'fixed',
        top: '80px',
        right: '20px',
        zIndex: 9998
      }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            padding: '10px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            fontWeight: '600',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}
        >
          🌍 {currentLang}
        </button>

        {isOpen && (
          <div style={{
            position: 'absolute',
            top: '50px',
            right: '0',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '8px',
            minWidth: '180px',
            maxHeight: '400px',
            overflowY: 'auto',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
          }}>
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => changeLanguage(lang.code, lang.name)}
                style={{
                  width: '100%',
                  background: currentLang === lang.code.toUpperCase() 
                    ? 'rgba(29, 155, 240, 0.1)' 
                    : 'transparent',
                  border: 'none',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '4px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = 'rgba(29, 155, 240, 0.1)'}
                onMouseLeave={(e) => e.target.style.background = currentLang === lang.code.toUpperCase() 
                  ? 'rgba(29, 155, 240, 0.1)' 
                  : 'transparent'}
              >
                <span style={{ fontSize: '18px' }}>{lang.flag}</span>
                <span>{lang.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}