/**
 * lexer.js - Divide el texto en bloques crudos
 * Fase 1: Núcleo del Parser (Actualizado para Bugs #1, #8, #16)
 */

import { DEFAULT_TOKENS } from './tokens.js';

/**
 * Extrae la configuración personalizada (si existe) para saber qué símbolo usar.
 */
function getCustomSymbol(text) {
  const match = text.match(/@config\s*\{([^}]+)\}/);
  if (match) {
    try {
      const config = JSON.parse(`{${match[1]}}`);
      if (config.simbolo && typeof config.simbolo === 'string' && config.simbolo.length === 1) {
        return config.simbolo;
      }
    } catch (e) {
      // Si el JSON es inválido, se manejará más tarde. Usamos el default por ahora.
    }
  }
  return DEFAULT_TOKENS.simbolo;
}

/**
 * Lexer robusto que ignora llaves y símbolos dentro de strings JSON.
 */
export function lex(text, tokens = DEFAULT_TOKENS) {
  const blocks = [];
  const symbol = tokens.simbolo;
  
  // Regex para encontrar el inicio de un bloque: @palabra {
  // Usamos \p{L} para soportar tildes y ñ en las keywords si el usuario las personaliza
  const blockStartRegex = new RegExp(`\\${symbol}([\\p{L}]+)\\s*\\{`, 'u');
  
  let currentIndex = 0;

  while (currentIndex < text.length) {
    // Buscamos el siguiente bloque desde la posición actual
    const searchArea = text.substring(currentIndex);
    const match = searchArea.match(blockStartRegex);

    if (!match) {
      // No hay más bloques, terminamos
      break;
    }

    const blockType = match[1].toLowerCase();
    const startIndex = currentIndex + match.index;
    const contentStart = startIndex + match[0].length;

    // Ahora debemos encontrar la llave de cierre '}' que corresponda,
    // ignorando las que estén dentro de strings "".
    let braceCount = 1;
    let i = contentStart;
    let inString = false;

    while (i < text.length && braceCount > 0) {
      const char = text[i];
      const prevChar = i > 0 ? text[i - 1] : '';

      // Detectar inicio/fin de string (ignorando comillas escapadas \")
      if (char === '"' && prevChar !== '\\') {
        inString = !inString;
      }

      if (!inString) {
        if (char === '{') braceCount++;
        if (char === '}') braceCount--;
      }
      i++;
    }

    const contentEnd = i - 1; // La posición de la llave de cierre
    const content = text.substring(contentStart, contentEnd).trim();

    // Extraer nombre opcional para @seccion (ej: @seccion "nombre" { ... })
    let name = null;
    let finalContent = content;
    
    if (blockType === 'seccion' || blockType === 'section') {
      const nameMatch = content.match(/^"([^"]+)"\s*\{(.*)\}$/s);
      if (nameMatch) {
        name = nameMatch[1];
        finalContent = nameMatch[2].trim();
      } else {
        // Si no tiene nombre, el contenido es todo
        finalContent = content;
      }
    }

    blocks.push({
      type: blockType,
      name: name,
      content: finalContent,
      raw: text.substring(startIndex, i)
    });

    // Avanzar el índice para buscar el siguiente bloque
    currentIndex = i;
  }

  return blocks;
}