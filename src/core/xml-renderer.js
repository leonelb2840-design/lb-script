/**
 * xml-renderer.js - Renderiza contenido como XML/SVG
 * Fase 4: Soporte XML/SVG (Opción A)
 */

import { replacePlaceholders } from './placeholder-replacer.js';

/**
 * Renderiza una sección como XML/SVG puro.
 * A diferencia de HTML, no convierte Markdown, solo resuelve placeholders.
 * @param {string} content - Contenido crudo de la sección
 * @param {Object} resolvedData - Datos resueltos
 * @param {Object} ast - AST completo
 * @param {Object} config - Configuración
 * @returns {string} - XML/SVG con placeholders resueltos
 */
export function renderToXML(content, resolvedData, ast, config) {
  if (!content) return '';

  // 1. Resolver placeholders (igual que en HTML)
  let xml = replacePlaceholders(content, resolvedData, ast, config);

  // 2. Limpiar saltos de línea múltiples (opcional, para XML más compacto)
  xml = xml.replace(/\n\s*\n/g, '\n');

  return xml.trim();
}