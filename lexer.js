/**
 * lexer.js - Divide el texto crudo en bloques lógicos
 * Fase 1: Núcleo del Parser
 */

/**
 * Analiza el texto crudo y extrae los bloques.
 * @param {string} rawText - El contenido completo del archivo .lbsc
 * @param {Object} tokens - Los tokens (símbolos y palabras clave)
 * @returns {Array} - Array de objetos con los bloques encontrados
 */
export function lex(rawText, tokens) {
  const blocks = [];
  const blockSymbol = tokens.symbols.bloque; // Por defecto '@'
  
  let currentIndex = 0;
  const textLength = rawText.length;

  while (currentIndex < textLength) {
    // 1. Buscar el símbolo de bloque
    const symbolIndex = rawText.indexOf(blockSymbol, currentIndex);

    if (symbolIndex === -1) break; // No hay más bloques

    // 2. Extraer la palabra clave después del símbolo
    let keywordStart = symbolIndex + blockSymbol.length;
    let keywordEnd = keywordStart;

    // Avanzar hasta encontrar un espacio, salto de línea, comilla o llave
    while (keywordEnd < textLength && !/[\s{"']/.test(rawText[keywordEnd])) {
      keywordEnd++;
    }

    const rawKeyword = rawText.substring(keywordStart, keywordEnd).toLowerCase();

    // 3. Identificar el tipo de bloque usando los tokens
    let blockType = null;
    for (const [type, variations] of Object.entries(tokens.keywords)) {
      if (variations.includes(rawKeyword)) {
        blockType = type;
        break;
      }
    }

    if (blockType) {
      // 4. Encontrar el contenido entre llaves { ... }
      // Manejamos llaves anidadas (crucial para JSON)
      const braceStart = rawText.indexOf('{', keywordEnd);

      if (braceStart !== -1) {
        let braceCount = 1;
        let braceEnd = braceStart + 1;

        while (braceEnd < textLength && braceCount > 0) {
          if (rawText[braceEnd] === '{') braceCount++;
          if (rawText[braceEnd] === '}') braceCount--;
          braceEnd++;
        }

        // El contenido es lo que está DENTRO de las llaves
        const content = rawText.substring(braceStart + 1, braceEnd - 1).trim();

        // 5. Extraer el nombre del bloque si existe (ej: @seccion "factura")
        let blockName = null;
        const nameMatch = rawText.substring(keywordEnd, braceStart).match(/"([^"]+)"/);
        if (nameMatch) {
          blockName = nameMatch[1];
        }

        // Guardar el bloque estructurado
        blocks.push({
          type: blockType,
          name: blockName,
          content: content,
          raw: rawText.substring(symbolIndex, braceEnd)
        });

        currentIndex = braceEnd; // Avanzar al final de este bloque
      } else {
        // Bloque sin llaves (lo saltamos)
        currentIndex = keywordEnd;
      }
    } else {
      // El símbolo estaba ahí pero no es una palabra clave (ej. un email)
      currentIndex = symbolIndex + 1;
    }
  }

  return blocks;
}