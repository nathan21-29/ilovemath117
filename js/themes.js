import { createStore } from './storage.js';

export const themes = [
  { id: 'notes', name: 'Course Notes' },
  { id: 'studio', name: 'Studio' },
  { id: 'blueprint', name: 'Blueprint' },
  { id: 'chalk', name: 'Chalkboard' },
  { id: 'swiss', name: 'Swiss' },
  { id: 'bliss', name: 'bliss' },
];

export function setupThemes(picker, onChange) {
  const store = createStore('study-site');
  const saved = store.get('style', 'bliss');
  const current = themes.some(theme => theme.id === saved) ? saved : 'bliss';
  document.documentElement.dataset.style = current;
  picker.replaceChildren(...themes.map(theme => new Option(theme.name, theme.id)));
  picker.value = current;
  picker.addEventListener('change', () => {
    document.documentElement.dataset.style = picker.value;
    store.set('style', picker.value);
    onChange?.();
  });
}
