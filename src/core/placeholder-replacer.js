/**
 * placeholder-replacer.js - Motor de resolución de placeholders v1.1.0
 * Soporta: datos, arrays, fallbacks, traducciones, fechas, funciones integradas
 */

/**
 * Diccionario de funciones integradas del lenguaje.
 * Todas reciben valores ya resueltos y devuelven un valor transformado.
 */
const builtInFunctions = {
  upper: (text) => String(text).toUpperCase(),
  lower: (text) => String(text).toLowerCase(),
  trim: (text) => String(text).trim(),
  length: (value) => {
    if (Array.isArray(value)) return value.length;
    if (typeof value === 'string') return value.length;
    if (typeof value === 'object' && value !== null) return Object.keys(value).length;
    return 0;
  },
  join: (array, separator = ', ') => {
    if (!Array.isArray(array)) return String(array);
    return array.join(separator);
  },
  slice: (array, start, end) => {
    if (!Array.isArray(array)) return array;
    return array.slice(start, end);
  }
};

/**
 * Convierte un valor JS a su representación Python (para formato python).
 */
function jsToPython(value) {
  if (value === true) return 'True';
  if (value === false) return 'False';
  if (value === null || value === undefined) return 'None';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/**
 * Resuelve un path de datos (ej: "dato.nombre", "mate.resistencia", "dato.habilidades[0]")
 * @param {string} keyPath - Path a resolver
 * @param {Object} resolvedData - Datos resueltos
 * @param {Object} ast - AST completo
 * @param {Object} config - Configuración
 * @returns {*} - El valor resuelto o undefined
 */
function resolveValue(keyPath, resolvedData, ast, config) {
  if (!keyPath) return undefined;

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

  // Funciones integradas (upper, lower, trim, etc.)
  const funcMatch = keyPath.match(/^(\w+)\((.+)\)$/);
  if (funcMatch) {
    const funcName = funcMatch[1];
    if (builtInFunctions[funcName]) {
      const rawArgs = splitArgs(funcMatch[2]);
      const resolvedArgs = rawArgs.map(arg => {
        const trimmed = arg.trim();
        // String literal
        if ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
            (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
          return trimmed.slice(1, -1);
        }
        // Número
        if (!isNaN(trimmed) && trimmed !== '') return Number(trimmed);
        // Booleano
        if (trimmed === 'true') return true;
        if (trimmed === 'false') return false;
        // Resolver como dato (puede ser otra función anidada)
        return resolveValue(trimmed, resolvedData, ast, config);
      });
      return builtInFunctions[funcName](...resolvedArgs);
    }
  }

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
    
    return value;
  }

  return undefined;
}

/**
 * Divide argumentos respetando comillas y paréntesis anidados.
 * Ej: '"hola", dato.nombre, upper("mundo")' → ['"hola"', 'dato.nombre', 'upper("mundo")']
 */
function splitArgs(argsString) {
  const args = [];
  let current = '';
  let inString = false;
  let stringChar = '';
  let depth = 0;

  for (let i = 0; i < argsString.length; i++) {
    const char = argsString[i];
    const prevChar = i > 0 ? argsString[i - 1] : '';

    if (inString) {
      current += char;
      if (char === stringChar && prevChar !== '\\') {
        inString = false;
      }
      continue;
    }

    if (char === '"' || char === "'") {
      inString = true;
      stringChar = char;
      current += char;
      continue;
    }

    if (char === '(') {
      depth++;
      current += char;
      continue;
    }

    if (char === ')') {
      depth--;
      current += char;
      continue;
    }

    if (char === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  if (current.trim() !== '') {
    args.push(current.trim());
  }

  return args;
}

/**
 * Reemplaza todos los placeholders en un contenido.
 * @param {string} content - Contenido con placeholders {{ }}
 * @param {Object} resolvedData - Datos resueltos
 * @param {Object} ast - AST completo
 * @param {Object} config - Configuración
 * @param {boolean} pythonMode - Si true, convierte valores JS a sintaxis Python
 * @returns {string} - Contenido con placeholders resueltos
 */
export function replacePlaceholders(content, resolvedData, ast, config, pythonMode = false) {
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

    const value = resolveValue(keyPath, resolvedData, ast, config);
    
    if (value !== undefined && value !== null) {
      return pythonMode ? jsToPython(value) : String(value);
    }
    
    return fallback !== null ? fallback : match;
  });

  // Restaurar placeholders escapados
  content = content.replace(new RegExp(ESCAPE_START, 'g'), '{{ ');
  content = content.replace(new RegExp(ESCAPE_END, 'g'), ' }}');

  return content;
}