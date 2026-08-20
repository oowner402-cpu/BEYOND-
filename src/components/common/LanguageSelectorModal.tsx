import React from 'react';
import { X, Globe, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SupportedLanguage } from '../../services/i18n';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { currentLanguage, setLanguage, supportedLanguages, t } = useLanguage();

  if (!isOpen) return null;

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-[#F5F5F5]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#1A1A1A] text-[#888] hover:text-white transition"
          aria-label="Close language selector"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              {t('selectLanguage', 'Select Language')}
            </h3>
            <p className="text-xs text-[#888]">{t('tagline', 'Dating without borders')}</p>
          </div>
        </div>

        {/* Language List */}
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {supportedLanguages.map(lang => {
            const isSelected = currentLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang.code)}
                className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition text-left ${
                  isSelected
                    ? 'bg-indigo-600/15 border border-indigo-500/40 text-white'
                    : 'bg-[#111] border border-[#1F1F1F] text-[#CCC] hover:border-[#333] hover:bg-[#161616]'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <span className="text-2xl" role="img" aria-label={lang.name}>
                    {lang.flag}
                  </span>
                  <div>
                    <div className="font-semibold text-sm text-white flex items-center gap-2">
                      <span>{lang.nativeName}</span>
                      <span className="text-[11px] text-[#777] font-normal">({lang.name})</span>
                    </div>
                    <div className="text-[10px] text-[#666] uppercase tracking-wider mt-0.5">
                      {lang.region}
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-[#1F1F1F] flex items-center justify-between text-xs text-[#666]">
          <span>9 Global Languages supported</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1A1A1A] hover:bg-[#222] text-white font-medium transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
