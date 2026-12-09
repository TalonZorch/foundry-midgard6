// Darstellung der Bögen und Chatkarten: Hell, Nacht oder Auto (folgt Foundrys Farbschema für Anwendungen).
// Pro Spieler als Client-Einstellung. Umgesetzt über Klassen am <body>, damit alle offenen Bögen
// und Chatkarten ohne Neuzeichnen wechseln. „Auto“ wertet Foundrys body.theme-dark per CSS aus.
export const SHEET_THEMES = Object.freeze({light:'Hell', night:'Nacht', auto:'Auto'});

export function registerThemeSetting() {
  game.settings.register('midgard6', 'sheetTheme', {
    name:'Darstellung der Bögen', hint:'Hell, Nacht oder Auto (folgt dem Farbschema für Anwendungen in den Foundry-Einstellungen).',
    scope:'client', config:true, type:String, default:'light', choices:{...SHEET_THEMES},
    onChange:() => {applyTheme(); refreshSheets();}
  });
}

export const currentTheme = () => {
  const value = game.settings?.get?.('midgard6', 'sheetTheme');
  return Object.hasOwn(SHEET_THEMES, value) ? value : 'light';
};

export function applyTheme(theme = currentTheme(), body = globalThis.document?.body) {
  if (!body) return;
  body.classList.toggle('m6-night', theme === 'night');
  body.classList.toggle('m6-auto', theme === 'auto');
}

/** Kontext für den Umschalter im Bogenkopf. */
export function themeChoices(theme = currentTheme()) {
  return Object.entries(SHEET_THEMES).map(([key, label]) => ({key, label, active:key === theme}));
}

export async function setTheme(theme) {
  if (!Object.hasOwn(SHEET_THEMES, theme) || theme === currentTheme()) return;
  await game.settings.set('midgard6', 'sheetTheme', theme);
}

/** Nur die Umschalter aktualisieren – kein Neuzeichnen, damit offene Editoren (ProseMirror) offen bleiben. */
function refreshSheets(theme = currentTheme()) {
  for (const button of document.querySelectorAll('.m6-theme-toggle button[data-theme]')) {
    const active = button.dataset.theme === theme;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
}
