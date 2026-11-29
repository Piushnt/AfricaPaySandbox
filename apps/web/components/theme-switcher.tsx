'use client';

import { useTheme, type ThemeId } from './theme-provider';

const options: { id: ThemeId; name: string; description: string; letter: string }[] = [
  { id: 'warm-sage', name: 'Warm Sage', description: 'Crème · sauge · corail', letter: 'A' },
  { id: 'skeuo-fintech', name: 'Fintech Skeuo', description: 'Relief · forêt · jade', letter: 'B' },
  { id: 'vertix', name: 'Vertix', description: 'Minimal · graphite · corail', letter: 'C' },
];

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return <section className="theme-picker" aria-label="Apparence de l’interface">
    <p className="theme-picker-label">APPARENCE</p>
    <div className="theme-options" role="group" aria-label="Choisir un thème">
      {options.map(option => <button
        className={`theme-option ${theme === option.id ? 'is-selected' : ''}`}
        key={option.id}
        type="button"
        aria-label={`Thème ${option.name} : ${option.description}`}
        aria-pressed={theme === option.id}
        title={`${option.name} — ${option.description}`}
        onClick={() => setTheme(option.id)}
      >
        <span className={`theme-swatch theme-swatch-${option.id}`} aria-hidden="true">{option.letter}</span>
        <span className="theme-option-copy"><strong>{option.name}</strong><small>{option.description}</small></span>
        {theme === option.id && <span className="theme-check" aria-hidden="true">✓</span>}
      </button>)}
    </div>
  </section>;
}
