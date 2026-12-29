/**
 * md-parser.js - Convierte Markdown básico a HTML limpio
 * Fase 3: Renderizador Dual
 */

export function parseMarkdown(text) {
  if (!text) return '';
  
  let html = text;

  // 1. Encabezados (deben estar al inicio de la línea)
  html = html.replace(/^###\s+(.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^##\s+(.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^#\s+(.+)$/gm, '<h1>$1</h1>');

  // 2. Negrita y Cursiva
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // 3. Enlaces [texto](url)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  // 4. Saltos de línea: convertir \n en <br>, pero limpiar los que quedan pegados a los encabezados
  html = html.replace(/\n/g, '<br>\n');
  html = html.replace(/(<\/h[1-6]>)<br>\n/g, '$1\n');
  
  // 5. Limpiar cualquier <br> inicial o final sobrante
  html = html.replace(/^<br>\n/, '').replace(/<br>\n$/, '');

  return html.trim();
}