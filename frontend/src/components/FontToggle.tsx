/**
 * Font Toggle Component
 * Accessibility toggle for OpenDyslexic/Lexend fonts
 */

import { useSettingsStore } from '../store/settingsStore';
import type { FontPreference } from '../types';
import clsx from 'clsx';

export default function FontToggle() {
  const { fontPreference, setFontPreference } = useSettingsStore();

  const fonts: { id: FontPreference; name: string; sample: string }[] = [
    { id: 'default', name: 'Default', sample: 'Aa' },
    { id: 'OpenDyslexic', name: 'OpenDyslexic', sample: 'Aa' },
    { id: 'Lexend', name: 'Lexend', sample: 'Aa' },
  ];

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Font Style
      </label>
      <div className="grid grid-cols-3 gap-2">
        {fonts.map((font) => (
          <button
            key={font.id}
            onClick={() => setFontPreference(font.id)}
            className={clsx(
              'p-3 rounded-xl border-2 transition-all text-center',
              fontPreference === font.id
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            )}
          >
            <span
              className={clsx(
                'block text-2xl mb-1',
                font.id === 'OpenDyslexic' && 'font-dyslexic',
                font.id === 'Lexend' && 'font-lexend'
              )}
              style={{
                fontFamily:
                  font.id === 'OpenDyslexic'
                    ? "'OpenDyslexic', sans-serif"
                    : font.id === 'Lexend'
                    ? "'Lexend', sans-serif"
                    : 'inherit',
              }}
            >
              {font.sample}
            </span>
            <span className="text-xs text-gray-600">{font.name}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-500">
        OpenDyslexic and Lexend are designed to improve readability for people with dyslexia.
      </p>
    </div>
  );
}
