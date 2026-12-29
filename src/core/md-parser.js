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

    // 1. Primero aplicar formato inline (negrita, cursiva, enlaces)
    l = l.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
    l = l.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    l = l.replace(/\*(.+?)\*/g, '<em>$1</em>');
    l = l.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    // 2. Luego verificar si es encabezado (ya con formato aplicado)
    if (l.match(/^###\s+(.+)$/)) return `<h3>${l.replace(/^###\s+/, '')}</h3>`;
    if (l.match(/^##\s+(.+)$/)) return `<h2>${l.replace(/^##\s+/, '')}</h2>`;
    if (l.match(/^#\s+(.+)$/)) return `<h1>${l.replace(/^#\s+/, '')}</h1>`;
    if (l.trim() === '') return '';

    return l + '<br>';
  });

  // Unimos las líneas y limpiamos espacios extra al inicio/final
  return processedLines.join('\n').trim();
}