import { useTranslation } from 'react-i18next';
import './LanguageSelector.css';

const languages = [
  { code: 'ru', name: 'RU', flag: 'ru' },
  { code: 'en', name: 'EN', flag: 'gb' }
];

export default function LanguageSelector({ variant = 'dropdown' }) {
  const { i18n } = useTranslation();

  const handleChange = (langCode) => {
    i18n.changeLanguage(langCode);
  };

  const getFlagUrl = (flagCode) => `https://flagcdn.com/w40/${flagCode}.png`;

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  if (variant === 'buttons') {
    return (
      <div className="lang-buttons">
        {languages.map(lang => (
          <button
            key={lang.code}
            className={`lang-btn ${i18n.language === lang.code ? 'active' : ''}`}
            onClick={() => handleChange(lang.code)}
            title={lang.name}
          >
            <img src={getFlagUrl(lang.flag)} alt={lang.name} className="lang-flag-img" />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="lang-selector">
      <button className="lang-current">
        <span className="lang-flag">
          <img src={getFlagUrl(currentLang.flag)} alt={currentLang.name} className="lang-flag-img" />
        </span>
        <span className="lang-name">{currentLang.name}</span>
        <span className="lang-arrow">▾</span>
      </button>
      <div className="lang-dropdown">
        {languages.map(lang => (
          <button
            key={lang.code}
            className={`lang-option ${i18n.language === lang.code ? 'active' : ''}`}
            onClick={() => handleChange(lang.code)}
          >
            <span className="lang-flag">
              <img src={getFlagUrl(lang.flag)} alt={lang.name} className="lang-flag-img" />
            </span>
            <span className="lang-name">{lang.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

