/**
 * renderer.js - API unificada de renderizado
 * Fase 3: Renderizador Dual + XML/SVG
 */

import { replacePlaceholders } from './placeholder-replacer.js';
import { parseMarkdown } from './md-parser.js';
import { exportToWikitext } from './wikitext-exporter.js';
import { renderToXML } from './xml-renderer.js';

/**
 * Renderiza el AST completo a un formato de salida.
 * @param {Object} ast - El AST generado por el parser
 * @param {Object} resolvedData - Los datos resueltos (Fase 2)
 * @param {Object} config - La configuración del archivo
 * @param {string} format - 'html', 'wikitext', 'xml' o 'svg'
 * @returns {string} - El contenido renderizado
 */
export function render(ast, resolvedData, config, format = 'html') {
  if (!ast || !ast.secciones) return '';

  let output = '';

  // 1. Inyectar estilos si existen y el formato es HTML
  if (format === 'html' && ast.estilos && ast.estilos.length > 0) {
    output += `<style>\n${ast.estilos.join('\n')}\n</style>\n\n`;
  }

  // 2. Procesar cada sección según el formato
  for (const seccion of ast.secciones) {
    if (format === 'html') {
      // HTML: Reemplazar placeholders y luego parsear Markdown
      const replaced = replacePlaceholders(seccion.content, resolvedData, ast, config);
      const html = parseMarkdown(replaced);
      
      if (seccion.name && seccion.name !== `seccion_${ast.secciones.indexOf(seccion) + 1}`) {
        const safeName = seccion.name.replace(/[^a-zA-Z0-9_-]/g, '-');
        output += `<div class="lb-section lb-section-${safeName}">\n${html}\n</div>\n\n`;
      } else {
        output += `${html}\n\n`;
      }
    } 
    else if (format === 'wikitext') {
      // Wikitext: Usar el exporter dedicado
      const wikitext = exportToWikitext(seccion.content, resolvedData, ast, config);
      
      if (seccion.name && seccion.name !== `seccion_${ast.secciones.indexOf(seccion) + 1}`) {
        output += `<!-- Sección: ${seccion.name} -->\n`;
      }
      output += `${wikitext}\n\n`;
    }
    else if (format === 'xml' || format === 'svg') {
      // XML/SVG: Renderizar como markup puro (sin conversión de Markdown)
      const xml = renderToXML(seccion.content, resolvedData, ast, config);
      output += `${xml}\n\n`;
    }
  }

  return output.trim();
}