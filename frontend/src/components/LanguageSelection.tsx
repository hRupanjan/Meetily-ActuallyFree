import React from 'react';
import { AlertTriangle, Globe, Languages } from 'lucide-react';
import Analytics from '@/lib/analytics';
import { toast } from 'sonner';
import { useConfig } from '@/contexts/ConfigContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface Language {
  code: string;
  name: string;
}

import { LANGUAGES } from '@/constants/languages';

export function LanguageSelection() {
  const { selectedLanguage, setSelectedLanguage, languageLocked, languageSyncing, transcriptModelConfig } = useConfig();

  const handleLanguageChange = async (languageCode: string) => {
    if (languageLocked || languageSyncing || languageCode === selectedLanguage) return;
    try {
      await setSelectedLanguage(languageCode);

      // Track language selection analytics
      const selectedLang = LANGUAGES.find(lang => lang.code === languageCode);
      void Analytics.track('language_selected', {
        language_code: languageCode,
        language_name: selectedLang?.name || 'Unknown',
        is_auto_detect: (languageCode === 'auto').toString(),
        is_auto_translate: (languageCode === 'auto-translate').toString()
      }).catch(console.error);

      // Show success toast
      const languageName = selectedLang?.name || languageCode;
      toast.success("Whisper language saved", {
        description: languageName
      });
    } catch (error) {
      console.error('Failed to save language preference:', error);
      toast.error("Failed to save language preference", {
        description: error instanceof Error ? error.message : String(error)
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-af-text-2" />
          <h4 className="text-sm font-medium text-af-text">Whisper transcription language</h4>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-af-text-2">
          Applies to live and post-call transcription when using Whisper. Summary language is separate.
          {transcriptModelConfig.provider === 'parakeet' && ' Live Parakeet does not use this setting.'}
        </p>
        <Select value={selectedLanguage} onValueChange={handleLanguageChange} disabled={languageLocked || languageSyncing}>
          <SelectTrigger aria-label="Transcription language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((language) => (
              <SelectItem key={language.code} value={language.code}>
                {language.name}
                {language.code !== 'auto' && language.code !== 'auto-translate' && (
                  <span className="ml-1.5 text-af-text-4">{language.code}</span>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {languageLocked && (
          <p className="text-xs text-af-text-2">You can change this after recording and transcription finish.</p>
        )}

        {/* Info text */}
        <div className="text-xs space-y-2 pt-2">
          {selectedLanguage === 'auto' && (
            <div className="flex gap-2.5 rounded-lg border border-af-warning/35 bg-af-warning/10 px-3 py-2.5 text-af-text-2">
              <AlertTriangle className="mt-px h-4 w-4 shrink-0 text-af-warning" />
              <div>
                <p className="font-medium text-af-text">Auto detect can pick the wrong language</p>
                <p className="mt-0.5">For the best accuracy, choose the language people speak.</p>
              </div>
            </div>
          )}
          {selectedLanguage === 'auto-translate' && (
            <div className="flex gap-2.5 rounded-lg border border-af-accent/35 bg-af-accent/10 px-3 py-2.5 text-af-text-2">
              <Languages className="mt-px h-4 w-4 shrink-0 text-af-accent" />
              <div>
                <p className="font-medium text-af-text">Asks Whisper to translate speech into English.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
