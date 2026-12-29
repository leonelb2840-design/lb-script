/**
 * block-parser.js - Organiza los bloques en un AST estructurado
 * Fase 1: Núcleo del Parser
 */

/**
 * Procesa todos los bloques (excepto @config) y genera el AST final.
 * @param {Array} blocks - Array de bloques generados por el lexer
 * @param {Object} tokens - Tokens finales (con personalización aplicada)
 * @returns {Object} - AST con todos los bloques organizados
 */
export function parseBlocks(blocks, tokens) {
  const ast = {
    meta: null,
    mate: {},
    dato: {},
    i18n: null,
    secciones: [],
    estilos: []
  };

  for (const block of blocks) {
    // Saltar el bloque @config (ya fue procesado por config-parser.js)
    if (block.type === 'config') continue;

    switch (block.type) {
      case 'meta':
        ast.meta = parseJSON(block.content, block.type);
        break;

      case 'mate':
        // Regla 1.1: Bloques duplicados se fusionan
        const mateData = parseJSON(block.content, block.type);
        Object.assign(ast.mate, mateData);
        break;

      case 'dato':
        // Regla 1.1: Bloques duplicados se fusionan
        const datoData = parseJSON(block.content, block.type);
        Object.assign(ast.dato, datoData);
        break;

      case 'i18n':
        // Fusionar múltiples bloques @i18n
        const i18nData = parseJSON(block.content, block.type);
        if (!ast.i18n) {
          ast.i18n = i18nData;
        } else {
          // Fusionar idiomas
          for (const lang in i18nData) {
            if (!ast.i18n[lang]) {
              ast.i18n[lang] = i18nData[lang];
            } else {
              Object.assign(ast.i18n[lang], i18nData[lang]);
            }
          }
        }
        break;

      case 'seccion':
        // Regla 1.11: Nombre opcional
        const seccionContent = block.content.replace(/^\{\s*/, '').replace(/\s*\}$/, '');
        let seccionName = block.name || `seccion_${ast.secciones.length + 1}`;
        
        // Detectar nombres duplicados
        if (block.name) {
          const duplicado = ast.secciones.find(s => s.name === block.name);
          if (duplicado) {
            console.warn(`[LB Script] Warning: Sección duplicada "${block.name}". Renombrando a "${block.name}_2"`);
            seccionName = `${block.name}_2`;
          }
        }
        
        ast.secciones.push({
          name: seccionName,
          content: seccionContent
        });
        break;

      case 'estilo':
        const estiloContent = block.content.replace(/^\{\s*/, '').replace(/\s*\}$/, '');
        ast.estilos.push(estiloContent);
        break;

      default:
        console.warn(`[LB Script] Bloque de tipo desconocido ignorado: ${block.type}`);
    }
  }

  return ast;
}

/**
 * Helper para parsear contenido JSON con manejo de errores.
 * @param {string} content - Contenido del bloque
 * @param {string} blockType - Tipo de bloque (para mensajes de error)
 * @returns {Object} - Objeto parseado
 */
function parseJSON(content, blockType) {
  try {
    return JSON.parse(content);
  } catch (error) {
    throw new Error(`[LB Script] Error en @${blockType}: JSON inválido. ${error.message}`);
  }
}