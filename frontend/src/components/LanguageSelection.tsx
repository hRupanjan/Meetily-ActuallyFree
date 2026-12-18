import React, { useState, useEffect } from 'react';
import { AlertTriangle, Globe, Info, Languages } from 'lucide-react';
import Analytics from '@/lib/analytics';
import { toast } from 'sonner';
import { useConfig } from '@/contexts/ConfigContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface Language {
  code: string;
  name: string;
}

import { LANGUAGES } from '@/constants/languages';

import type { TranscriptModelProps } from './TranscriptSettings';

interface LanguageSelectionProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
  disabled?: boolean;
  provider?: TranscriptModelProps['provider'];
}

export function LanguageSelection({
  selectedLanguage,
  onLanguageChange,
  disabled = false,
  provider = 'localWhisper'
}: LanguageSelectionProps) {
  const [saving, setSaving] = useState(false);
  const { setSelectedLanguage } = useConfig();

  // Parakeet only supports auto-detection (doesn't support manual language selection)
  const isParakeet = provider === 'parakeet';
  const availableLanguages = isParakeet
    ? LANGUAGES.filter(lang => lang.code === 'auto' || lang.code === 'auto-translate')
    : LANGUAGES;

  const handleLanguageChange = async (languageCode: string) => {
    setSaving(true);
    try {
      // Save language preference to localStorage and sync to backend
      setSelectedLanguage(languageCode);
      onLanguageChange(languageCode);
      console.log('Language preference saved:', languageCode);

      // Track language selection analytics
      const selectedLang = LANGUAGES.find(lang => lang.code === languageCode);
      await Analytics.track('language_selected', {
        language_code: languageCode,
        language_name: selectedLang?.name || 'Unknown',
        is_auto_detect: (languageCode === 'auto').toString(),
        is_auto_translate: (languageCode === 'auto-translate').toString()
      });

      // Show success toast
      const languageName = selectedLang?.name || languageCode;
      toast.success("Language preference saved", {
        description: `Transcription language set to ${languageName}`
      });
    } catch (error) {
      console.error('Failed to save language preference:', error);
      toast.error("Failed to save language preference", {
        description: error instanceof Error ? error.message : String(error)
      });
    } finally {
      setSaving(false);
    }
  };

  // Find the selected language name for display
  const selectedLanguageName = LANGUAGES.find(
    lang => lang.code === selectedLanguage
  )?.name || 'Auto Detect (Original Language)';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-af-text-2" />
          <h4 className="text-sm font-medium text-af-text">Transcription Language</h4>
        </div>
      </div>

      <div className="space-y-2">
        <Select value={selectedLanguage} onValueChange={handleLanguageChange} disabled={disabled || saving}>
          <SelectTrigger aria-label="Transcription language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableLanguages.map((language) => (
              <SelectItem key={language.code} value={language.code}>
                {language.name}
                {language.code !== 'auto' && language.code !== 'auto-translate' && (
                  <span className="ml-1.5 text-af-text-4">{language.code}</span>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Parakeet language limitation warning */}
        {isParakeet && (
          <div className="flex gap-2.5 rounded-lg border border-af-border bg-af-panel-2 px-3 py-2.5 text-xs text-af-text-2">
            <Info className="mt-px h-4 w-4 shrink-0 text-af-text-3" />
            <div>
              <p className="font-medium text-af-text">Parakeet detects the language itself</p>
              <p className="mt-0.5">It can't be set to a particular language. Use Whisper if you need to choose one.</p>
            </div>
          </div>
        )}

        {/* Info text */}
        <div className="text-xs space-y-2 pt-2">
          <p className="text-af-text-2">
            <strong>Current:</strong> {selectedLanguageName}
          </p>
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
                <p className="font-medium text-af-text">Transcripts are translated to English</p>
                <p className="mt-0.5">Useful for meetings in several languages when you want English notes.</p>
              </div>
            </div>
          )}
          {selectedLanguage !== 'auto' && selectedLanguage !== 'auto-translate' && (
            <p className="text-af-text-2">
              Transcription will be optimized for <strong>{selectedLanguageName}</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
