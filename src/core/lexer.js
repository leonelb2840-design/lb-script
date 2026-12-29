/**
 * lexer.js - Divide el texto en bloques crudos
 * Fase 1: Núcleo del Parser (Soporte de nombre en secciones + Strings seguros)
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
      // Si el JSON es inválido, seguimos con el default.
    }
  }

  // 2. Regex mejorado: permite un nombre opcional entre comillas antes de la llave
  // Ej: coincide con "@seccion {" Y TAMBIÉN con "@seccion \"perfil\" {"
  const symbolRegex = currentSymbol === defaultSymbol 
    ? `${currentSymbol}` 
    : `[${defaultSymbol}${currentSymbol}]`;
    
  const blockStartRegex = new RegExp(`${symbolRegex}([\\p{L}]+)(?:\\s+"[^"]*")?\\s*\\{`, 'u');
  
  let currentIndex = 0;

  while (currentIndex < text.length) {
    const searchArea = text.substring(currentIndex);
    const match = searchArea.match(blockStartRegex);

    if (!match) {
      break;
    }

    const blockType = match[1].toLowerCase();
    const startIndex = currentIndex + match.index;
    const contentStart = startIndex + match[0].length; // El contenido empieza DESPUÉS de la llave "{"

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
    
    // Extraer el nombre si existe (ya fue consumido por el regex, lo sacamos de match[0])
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
      raw: text.substring(startIndex, i)
    });

    currentIndex = i;
  }

  return blocks;
}