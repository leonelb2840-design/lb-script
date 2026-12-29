/**
 * lexer.js - Divide el texto en bloques crudos
 * Fase 1: Núcleo del Parser (Soporte dinámico de símbolo + Strings seguros)
 */

import { DEFAULT_TOKENS } from './tokens.js';

export function lex(text, tokens = DEFAULT_TOKENS) {
  const blocks = [];
  const defaultSymbol = tokens?.simbolo || tokens?.symbols?.simbolo || '@';
  let currentSymbol = defaultSymbol;

  // 1. Pre-verificación: ¿El usuario cambia el símbolo en @config?
  const configMatch = text.match(new RegExp(`${defaultSymbol}config\\s*\\{([^}]+)\\}`));
  if (configMatch) {
    try {
      const config = JSON.parse(`{${configMatch[1]}}`);
      if (config.simbolo && typeof config.simbolo === 'string' && config.simbolo.length === 1) {
        currentSymbol = config.simbolo;
      }
    } catch (e) {
      // Si el JSON es inválido, se reportará más tarde. Seguimos con el default.
    }
  }

  // 2. Regex que acepta el símbolo por defecto O el nuevo símbolo.
  // Esto asegura que capturamos el @config inicial Y los siguientes bloques con el nuevo símbolo.
  const symbolRegex = currentSymbol === defaultSymbol 
    ? `${currentSymbol}` 
    : `[${defaultSymbol}${currentSymbol}]`;
    
  const blockStartRegex = new RegExp(`${symbolRegex}([\\p{L}]+)\\s*\\{`, 'u');
  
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

      // Ignorar llaves que estén dentro de strings ""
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