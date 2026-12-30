/**
 * python-renderer.js - Renderiza contenido como código Python
 * Fase 5: Compatibilidad con Python (A1: código literal + A2: datos como dict)
 */

import { replacePlaceholders } from './placeholder-replacer.js';

/**
 * Serializa un valor JavaScript a sintaxis Python.
 * @param {*} value - Valor JS
 * @returns {string} - Representación Python
 */
function toPythonValue(value, indent = 0) {
  if (value === null || value === undefined) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (typeof value === 'number') return value.toString();
  if (typeof value === 'string') return `'${value.replace(/'/g, "\\'")}'`;
  
  if (Array.isArray(value)) {
    const items = value.map(v => toPythonValue(v, indent + 2));
    return `[\n${' '.repeat(indent + 2)}${items.join(',\n' + ' '.repeat(indent + 2))}\n${' '.repeat(indent)}]`;
  }
  
  if (typeof value === 'object') {
    const entries = Object.entries(value).map(([k, v]) => 
      `'${k}': ${toPythonValue(v, indent + 2)}`
    );
    return `{\n${' '.repeat(indent + 2)}${entries.join(',\n' + ' '.repeat(indent + 2))}\n${' '.repeat(indent)}}`;
  }
  
  return String(value);
}

/**
 * A1: Renderiza una sección como código Python puro.
 * Similar a xml-renderer.js: markup puro, sin Markdown, solo placeholders resueltos.
 * @param {string} content - Contenido crudo de la sección
 * @param {Object} resolvedData - Datos resueltos
 * @param {Object} ast - AST completo
 * @param {Object} config - Configuración
 * @returns {string} - Código Python con placeholders resueltos
 */
export function renderToPython(content, resolvedData, ast, config) {
  if (!content) return '';
  
  let python = replacePlaceholders(content, resolvedData, ast, config);
  python = python.replace(/\n\s*\n/g, '\n');
  
  return python.trim();
}

/**
 * A2: Exporta todos los datos resueltos como un diccionario Python.
 * @param {Object} resolvedData - Datos resueltos
 * @returns {string} - Código Python con el diccionario
 */
export function exportDataToPython(resolvedData) {
  const lines = ['# Datos exportados desde LB Script', '# Generado automáticamente', ''];
  lines.push(`data = ${toPythonValue(resolvedData)}`);
  return lines.join('\n');
}