/**
 * themes.js - Biblioteca de temas CSS pre-hechos para LB Script
 */

export const themes = {
  dark: `
    body { background-color: #1e1e1e; color: #d4d4d4; font-family: system-ui, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 2rem; }
    a { color: #58a6ff; text-decoration: none; }
    a:hover { text-decoration: underline; }
    code { background-color: #2d2d2d; padding: 2px 6px; border-radius: 4px; font-family: monospace; }
    pre { background-color: #2d2d2d; padding: 1rem; border-radius: 8px; overflow-x: auto; }
    h1, h2, h3 { color: #ffffff; }
  `,
  light: `
    body { background-color: #ffffff; color: #24292e; font-family: system-ui, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 2rem; }
    a { color: #0366d6; text-decoration: none; }
    a:hover { text-decoration: underline; }
    code { background-color: #f6f8fa; padding: 2px 6px; border-radius: 4px; font-family: monospace; }
    pre { background-color: #f6f8fa; padding: 1rem; border-radius: 8px; overflow-x: auto; }
    h1, h2, h3 { color: #24292e; }
  `,
  terminal: `
    body { background-color: #000000; color: #00ff00; font-family: 'Courier New', monospace; line-height: 1.5; max-width: 800px; margin: 0 auto; padding: 2rem; }
    a { color: #00ffff; text-decoration: underline; }
    code { background-color: #111111; color: #00ff00; padding: 2px 6px; border-radius: 0; border: 1px solid #00ff00; }
    pre { background-color: #111111; padding: 1rem; border: 1px solid #00ff00; overflow-x: auto; }
    h1, h2, h3 { color: #00ff00; text-transform: uppercase; border-bottom: 1px dashed #00ff00; }
  `,
  ssh: `
    body { background-color: #0d1117; color: #39ff14; font-family: 'Courier New', monospace; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 2rem; }
    a { color: #00ffff; text-decoration: underline; }
    code, pre { background-color: #161b22; border: 1px solid #39ff14; color: #39ff14; padding: 1rem; border-radius: 4px; }
    h1, h2, h3 { color: #39ff14; border-bottom: 1px dashed #39ff14; padding-bottom: 0.5rem; }
    .ssh-banner { border: 1px solid #39ff14; padding: 1rem; margin-bottom: 1.5rem; background: #010409; font-size: 0.9rem; }
  `
};

/**
 * Obtiene el CSS de un tema por su nombre.
 * @param {string} themeName - Nombre del tema (dark, light, terminal)
 * @returns {string} - Código CSS o vacío si no existe
 */
export function getThemeCSS(themeName) {
  if (!themeName) return '';
  return themes[themeName.toLowerCase()] || '';
}