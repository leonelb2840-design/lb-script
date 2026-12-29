/**
 * md-parser.js - Convierte Markdown básico a HTML limpio
 * Fase 3: Renderizador Dual
 */

export function parseMarkdown(text) {
  if (!text) return '';
  
  // 1. Dividimos el texto en líneas para procesar bloque por bloque
  const lines = text.split('\n');
  
  const processedLines = lines.map(line => {
    let l = line;

    // Encabezados (bloque completo, no llevan <br> al final)
    if (l.match(/^###\s+(.+)$/)) return `<h3>${l.replace(/^###\s+/, '')}</h3>`;
    if (l.match(/^##\s+(.+)$/)) return `<h2>${l.replace(/^##\s+/, '')}</h2>`;
    if (l.match(/^#\s+(.+)$/)) return `<h1>${l.replace(/^#\s+/, '')}</h1>`;

    // Ignorar líneas vacías
    if (l.trim() === '') return '';

    // 2. Negrita y Cursiva
    l = l.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
    l = l.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    l = l.replace(/\*(.+?)\*/g, '<em>$1</em>');

    // 3. Enlaces [texto](url)
    l = l.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    // 4. Añadir <br> al final de líneas de texto normal
    return l + '<br>';
  });

  // Unimos las líneas y limpiamos espacios extra al inicio/final
  return processedLines.join('\n').trim();
}