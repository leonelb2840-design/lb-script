/**
 * wikitext-exporter.js - Prepara el contenido para MediaWiki
 * Fase 3: Renderizador Dual
 */

import { replacePlaceholders } from './placeholder-replacer.js';

/**
 * Exporta una sección a formato Wikitext limpio.
 * @param {string} content - Contenido crudo de la sección
 * @param {Object} resolvedData - Datos resueltos
 * @param {Object} ast - AST completo
 * @param {Object} config - Configuración
 * @returns {string} - Wikitext listo para pegar en MediaWiki
 */
export function exportToWikitext(content, resolvedData, ast, config) {
  if (!content) return '';

  // 1. Reemplazar placeholders (la Regla del Punto ya protege las plantillas {{ Infobox }})
  let wikitext = replacePlaceholders(content, resolvedData, ast, config);

  // 2. Limpiezas específicas para Wikitext (opcional, pero útil)
  // Por ejemplo, asegurar que los encabezados de LB Script (#) se conviertan a Wikitext (=)
  // Si el usuario escribió "# Título", lo pasamos a "== Título ==" para que MediaWiki lo entienda como H2
  wikitext = wikitext.replace(/^#\s+(.+)$/gm, '== $1 ==');
  wikitext = wikitext.replace(/^##\s+(.+)$/gm, '=== $1 ===');
  wikitext = wikitext.replace(/^###\s+(.+)$/gm, '==== $1 ====');

  // 3. Convertir negrita/cursiva de Markdown a Wikitext
  wikitext = wikitext.replace(/\*\*\*(.+?)\*\*\*/g, "'''''$1'''''");
  wikitext = wikitext.replace(/\*\*(.+?)\*\*/g, "'''$1'''");
  wikitext = wikitext.replace(/\*(.+?)\*/g, "''$1''");

  return wikitext.trim();
}