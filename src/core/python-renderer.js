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
 * Convierte un valor JS a su representación Python (para A1).
 * true → True, false → False, null → None
 */
function jsToPython(value) {
  if (value === true) return 'True';
  if (value === false) return 'False';
  if (value === null || value === undefined) return 'None';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/**
 * Reemplaza placeholders convirtiendo valores JS a Python.
 * @param {string} content - Contenido con placeholders
 * @param {Object} resolvedData - Datos resueltos
 * @param {Object} ast - AST completo
 * @param {Object} config - Configuración
 * @returns {string} - Contenido con valores en sintaxis Python
 */
function replacePlaceholdersPython(content, resolvedData, ast, config) {
  if (!content) return '';

  // Proteger placeholders escapados {{{ }}}
  const ESCAPE_START = '__LBSC_ESC_START__';
  const ESCAPE_END = '__LBSC_ESC_END__';
  content = content.replace(/\{\{\{\s*(.*?)\s*\}\}\}/g, ESCAPE_START + '$1' + ESCAPE_END);

  content = content.replace(/\{\{\s*(.*?)\s*\}\}/g, (match, inner) => {
    if (!inner.trim()) return match;
    
    let keyPath = inner;
    let fallback = null;

    if (inner.includes('??')) {
      const parts = inner.split('??');
      keyPath = parts[0].trim();
      fallback = parts[1].trim().replace(/^["']|["']$/g, '');
    }

    // Funciones de traducción
    if (keyPath.startsWith('t(') && keyPath.endsWith(')')) {
      const tKey = keyPath.slice(2, -1).replace(/^["']|["']$/g, '');
      const lang = config?.idioma || 'es';
      const translation = ast?.i18n?.[lang]?.[tKey];
      return translation !== undefined ? translation : tKey;
    }

    // Funciones de fecha/hora
    const now = new Date();
    if (keyPath === 'fecha()') return now.toLocaleDateString();
    if (keyPath === 'hora()') return now.toLocaleTimeString();
    if (keyPath === 'anio()') return now.getFullYear().toString();

    // Regla del Punto y Arrays
    if (keyPath.includes('.') || keyPath.includes('[')) {
      const firstDotIndex = keyPath.indexOf('.');
      const block = keyPath.substring(0, firstDotIndex);
      const rest = keyPath.substring(firstDotIndex + 1);
      
      const arrayMatch = rest.match(/^([^\[]+)\[(\d+)\]$/);
      
      let value = undefined;
      if (arrayMatch && resolvedData[block]) {
        const arrayKey = arrayMatch[1];
        const index = parseInt(arrayMatch[2], 10);
        if (Array.isArray(resolvedData[block][arrayKey])) {
          value = resolvedData[block][arrayKey][index];
        }
      } else if (resolvedData[block] && resolvedData[block][rest] !== undefined && resolvedData[block][rest] !== null) {
        value = resolvedData[block][rest];
      }
      
      if (value !== undefined) {
        return jsToPython(value);
      }
      
      return fallback !== null ? fallback : match;
    }

    // Sin punto: dejar intacto
    return match;
  });

  // Restaurar placeholders escapados
  content = content.replace(new RegExp(ESCAPE_START, 'g'), '{{ ');
  content = content.replace(new RegExp(ESCAPE_END, 'g'), ' }}');

  return content;
}

/**
 * A1: Renderiza una sección como código Python puro.
 * @param {string} content - Contenido crudo de la sección
 * @param {Object} resolvedData - Datos resueltos
 * @param {Object} ast - AST completo
 * @param {Object} config - Configuración
 * @returns {string} - Código Python con placeholders resueltos
 */
export function renderToPython(content, resolvedData, ast, config) {
  if (!content) return '';
  
  let python = replacePlaceholdersPython(content, resolvedData, ast, config);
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