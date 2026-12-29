import { replacePlaceholders } from './placeholder-replacer.js';
import { parseMarkdown } from './md-parser.js';
import { exportToWikitext } from './wikitext-exporter.js';
import { renderToXML } from './xml-renderer.js';

export function render(ast, resolvedData, config, format = 'html') {
  if (!ast || !ast.secciones) return '';
  let output = '';

  if (format === 'html' && ast.estilos && ast.estilos.length > 0) {
    const estilosResueltos = ast.estilos.map(estilo => 
      replacePlaceholders(estilo, resolvedData, ast, config)
    );
    output += `<style>\n${estilosResueltos.join('\n')}\n</style>\n\n`;
  }

  for (const seccion of ast.secciones) {
    if (format === 'html') {
      const replaced = replacePlaceholders(seccion.content, resolvedData, ast, config);
      const html = parseMarkdown(replaced);
      if (seccion.name && seccion.name !== `seccion_${ast.secciones.indexOf(seccion) + 1}`) {
        const safeName = seccion.name.replace(/[^a-zA-Z0-9_-]/g, '-');
        output += `<div class="lb-section lb-section-${safeName}">\n${html}\n</div>\n\n`;
      } else {
        output += `${html}\n\n`;
      }
    } else if (format === 'wikitext') {
      const wikitext = exportToWikitext(seccion.content, resolvedData, ast, config);
      if (seccion.name && seccion.name !== `seccion_${ast.secciones.indexOf(seccion) + 1}`) {
        output += `<!-- Sección: ${seccion.name} -->\n`;
      }
      output += `${wikitext}\n\n`;
    } else if (format === 'xml' || format === 'svg') {
      const xml = renderToXML(seccion.content, resolvedData, ast, config);
      output += `${xml}\n\n`;
    }
  }
  return output.trim();
}