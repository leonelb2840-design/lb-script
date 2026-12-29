/**
 * lexer.js - Divide el texto en bloques crudos
 * Fase 1: Núcleo del Parser (Corregido para soportar números en nombres de bloque, ej: @i18n)
 */

import { DEFAULT_TOKENS } from './tokens.js';

/**
 * Elimina comentarios de una sola línea (//) y de bloque (/* * /)
 * Protege los strings JSON para no eliminar // o /* que estén dentro de ellos.
 */
function stripComments(text) {
  let result = '';
  let i = 0;
  let inString = false;
  
  while (i < text.length) {
    const char = text[i];
    const nextChar = text[i + 1];
    const prevChar = i > 0 ? text[i - 1] : '';
    
    // Detectar inicio/fin de string (ignora comillas escapadas)
    if (char === '"' && prevChar !== '\\') {
      inString = !inString;
      result += char;
      i++;
      continue;
    }
    
    // Si estamos dentro de un string, copiar tal cual
    if (inString) {
      result += char;
      i++;
      continue;
    }
    
    // Fuera de string: detectar comentarios
    if (char === '/' && nextChar === '/') {
      // Comentario de una línea: saltar hasta el final de la línea
      while (i < text.length && text[i] !== '\n') i++;
      continue;
    }
    
    if (char === '/' && nextChar === '*') {
      // Comentario de bloque: saltar hasta */
      i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++;
      i += 2; // Saltar el */
      continue;
    }
    
    result += char;
    i++;
  }
  
  return result;
}

export function lex(text, tokens = DEFAULT_TOKENS) {
  // 1. Limpiar comentarios primero (protegiendo strings)
  const cleanText = stripComments(text);
  
  const blocks = [];
  const defaultSymbol = tokens?.simbolo || tokens?.symbols?.simbolo || '@';
  let currentSymbol = defaultSymbol;

  // 2. Pre-verificación: ¿El usuario cambia el símbolo en @config?
  const configMatch = cleanText.match(new RegExp(`${defaultSymbol}config\\s*\\{([^}]+)\\}`));
  if (configMatch) {
    try {
      const config = JSON.parse(`{${configMatch[1]}}`);
      if (config.simbolo && typeof config.simbolo === 'string' && config.simbolo.length === 1) {
        currentSymbol = config.simbolo;
      }
    } catch (e) {
      // Si el JSON es inválido, seguimos con el default.
    }
  }

  // 3. Regex mejorado: 
  // - [\p{L}\p{N}_]+ permite letras, números y guiones bajos (ej: i18n, mi_bloque_2)
  // - (?:\s+"[^"]*")? permite un nombre opcional entre comillas antes de la llave
  const symbolRegex = currentSymbol === defaultSymbol 
    ? `${currentSymbol}` 
    : `[${defaultSymbol}${currentSymbol}]`;
    
  const blockStartRegex = new RegExp(`${symbolRegex}([\\p{L}\\p{N}_]+)(?:\\s+"[^"]*")?\\s*\\{`, 'u');
  
  let currentIndex = 0;

  while (currentIndex < cleanText.length) {
    const searchArea = cleanText.substring(currentIndex);
    const match = searchArea.match(blockStartRegex);

    if (!match) {
      break;
    }

    const blockType = match[1].toLowerCase();
    const startIndex = currentIndex + match.index;
    const contentStart = startIndex + match[0].length;

    let braceCount = 1;
    let i = contentStart;
    let inString = false;

    while (i < cleanText.length && braceCount > 0) {
      const char = cleanText[i];
      const prevChar = i > 0 ? cleanText[i - 1] : '';

      if (char === '"' && prevChar !== '\\') {
        inString = !inString;
      }

      if (!inString) {
        if (char === '{') braceCount++;
        if (char === '}') braceCount--;
      }
      i++;
    }

    const contentEnd = i - 1;
    const content = cleanText.substring(contentStart, contentEnd).trim();

    let name = null;
    
    if (blockType === 'seccion' || blockType === 'section') {
      const nameMatch = match[0].match(/"([^"]+)"/);
      if (nameMatch) {
        name = nameMatch[1];
      }
    }

    blocks.push({
      type: blockType,
      name: name,
      content: content,
      raw: cleanText.substring(startIndex, i)
    });

    currentIndex = i;
  }

  return blocks;
}