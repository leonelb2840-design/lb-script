/**
 * lexer.js - Divide el texto en bloques crudos
 * Fase 1: Núcleo del Parser (Blindado contra cualquier estructura de tokens)
 */

import { DEFAULT_TOKENS } from './tokens.js';

/**
 * Extrae la configuración personalizada (si existe) para saber qué símbolo usar.
 * (Primera pasada: siempre asume '@' para encontrar el bloque de configuración)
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
      // Si el JSON es inválido, se manejará más tarde. Usamos el default.
    }
  }
  // Fallback seguro
  return DEFAULT_TOKENS?.simbolo || DEFAULT_TOKENS?.symbols?.simbolo || '@';
}

/**
 * Lexer robusto que ignora llaves y símbolos dentro de strings JSON.
 */
export function lex(text, tokens = DEFAULT_TOKENS) {
  const blocks = [];
  
  // ✅ BLINDAJE TOTAL: Busca el símbolo en cualquier nivel o usa '@' por defecto
  const symbol = tokens?.simbolo || tokens?.symbols?.simbolo || '@';
  
  // Regex para encontrar el inicio de un bloque: @palabra {
  const blockStartRegex = new RegExp(`\\${symbol}([\\p{L}]+)\\s*\\{`, 'u');
  
  let currentIndex = 0;

  while (currentIndex < text.length) {
    const searchArea = text.substring(currentIndex);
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

    const contentEnd = i - 1;
    const content = text.substring(contentStart, contentEnd).trim();

    let name = null;
    let finalContent = content;
    
    if (blockType === 'seccion' || blockType === 'section') {
      const nameMatch = content.match(/^"([^"]+)"\s*\{(.*)\}$/s);
      if (nameMatch) {
        name = nameMatch[1];
        finalContent = nameMatch[2].trim();
      } else {
        finalContent = content;
      }
    }

    blocks.push({
      type: blockType,
      name: name,
      content: finalContent,
      raw: text.substring(startIndex, i)
    });

    currentIndex = i;
  }

  return blocks;
}