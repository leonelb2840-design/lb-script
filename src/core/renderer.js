/**
 * renderer.js - API unificada de renderizado v1.1.0
 * Soporta: html, wikitext, xml, svg, python + Temas CSS
 */

import { replacePlaceholders } from './placeholder-replacer.js';
import { parseMarkdown } from './md-parser.js';
import { exportToWikitext } from './wikitext-exporter.js';
import { renderToXML } from './xml-renderer.js';
import { renderToPython } from './python-renderer.js';
import { getThemeCSS } from './themes.js';

/**
 * Renderiza el AST completo a un formato de salida.
 * @param {Object} ast - El AST generado por el parser
 * @param {Object} resolvedData - Los datos resueltos
 * @param {Object} config - La configuración del archivo
 * @param {string} format - 'html', 'wikitext', 'xml', 'svg' o 'python'
 * @returns {string} - El contenido renderizado
 */
export function render(ast, resolvedData, config, format = 'html') {
  if (!ast || !ast.secciones) return '';
  let output = '';

  // 1. Inyectar estilos y temas si el formato es HTML
  if (format === 'html') {
    let styleContent = '';

    // Inyectar tema pre-hecho si existe en config
    if (config.tema) {
      const themeCSS = getThemeCSS(config.tema);
      if (themeCSS) {
        styleContent += themeCSS + '\n';
      }
    }

    // Inyectar estilos personalizados del usuario
    if (ast.estilos && ast.estilos.length > 0) {
      const estilosResueltos = ast.estilos.map(estilo => 
        replacePlaceholders(estilo, resolvedData, ast, config)
      );
      styleContent += estilosResueltos.join('\n');
    }

    // Escribir la etiqueta <style> solo si hay contenido
    if (styleContent.trim()) {
      output += `<style>\n${styleContent}\n</style>\n\n`;
    }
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
    else if (format === 'python') {
      // Python: Renderizar como código puro (sin conversión de Markdown)
      const python = renderToPython(seccion.content, resolvedData, ast, config);
      output += `${python}\n\n`;
    }
  }

  return output.trim();
}