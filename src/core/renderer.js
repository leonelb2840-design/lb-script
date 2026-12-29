/**
 * renderer.js - API unificada de renderizado
 * Fase 3: Renderizador Dual
 */

import { replacePlaceholders } from './placeholder-replacer.js';
import { parseMarkdown } from './md-parser.js';
import { exportToWikitext } from './wikitext-exporter.js';

/**
 * Renderiza el AST completo a un formato de salida.
 * @param {Object} ast - El AST generado por el parser
 * @param {Object} resolvedData - Los datos resueltos (Fase 2)
 * @param {Object} config - La configuración del archivo
 * @param {string} format - 'html' (por defecto) o 'wikitext'
 * @returns {string} - El contenido renderizado
 */
export function render(ast, resolvedData, config, format = 'html') {
  if (!ast || !ast.secciones) return '';

  let output = '';

  // 1. Inyectar estilos si existen y el formato es HTML
  if (format === 'html' && ast.estilos && ast.estilos.length > 0) {
    // Resolver placeholders en los estilos
    const estilosResueltos = ast.estilos.map(estilo => 
      replacePlaceholders(estilo, resolvedData, ast, config)
    );
    output += `<style>\n${estilosResueltos.join('\n')}\n</style>\n\n`;
  }

  // 2. Procesar cada sección
  for (const seccion of ast.secciones) {
    if (format === 'html') {
      // HTML: Reemplazar placeholders y luego parsear Markdown
      const replaced = replacePlaceholders(seccion.content, resolvedData, ast, config);
      const html = parseMarkdown(replaced);
      
      // Si la sección tiene nombre, la envolvemos en un div con clase
      if (seccion.name && seccion.name !== `seccion_${ast.secciones.indexOf(seccion) + 1}`) {
        const safeName = seccion.name.replace(/[^a-zA-Z0-9_-]/g, '-');
        output += `<div class="lb-section lb-section-${safeName}">\n${html}\n</div>\n\n`;      } else {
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
  }

  return output.trim();
}