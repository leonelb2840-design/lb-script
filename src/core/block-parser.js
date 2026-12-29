/**
 * block-parser.js - Convierte bloques crudos en AST
 * Fase 1: Núcleo del Parser
 */

/**
 * Helper para parsear contenido como objeto JSON.
 * Como el lexer ya quitó las llaves externas { }, las agregamos aquí.
 */
function parseJSON(content, blockType) {
  try {
    // ✅ CORRECCIÓN: Envolver en {} para que "clave": "valor" sea {"clave": "valor"}
    const jsonString = `{${content}}`;
    return JSON.parse(jsonString);
  } catch (error) {
    throw new Error(`[LB Script] Error en @${blockType}: JSON inválido. ${error.message}`);
  }
}

export function parseBlocks(blocks, tokens) {
  const ast = {
    meta: {},
    mate: {},
    dato: {},
    i18n: null,
    secciones: [],
    estilos: []
  };

  for (const block of blocks) {
    switch (block.type) {
      case 'meta':
        ast.meta = parseJSON(block.content, 'meta');
        break;

      case 'mate':
        // Fusionar múltiples bloques @mate si existen
        const mateData = parseJSON(block.content, 'mate');
        Object.assign(ast.mate, mateData);
        break;

      case 'dato':
        // Fusionar múltiples bloques @dato si existen
        const datoData = parseJSON(block.content, 'dato');
        Object.assign(ast.dato, datoData);
        break;

      case 'i18n':
        // Fusionar múltiples bloques @i18n (Bug #23)
        const i18nData = parseJSON(block.content, 'i18n');
        if (!ast.i18n) {
          ast.i18n = i18nData;
        } else {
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
      case 'section':
        // Regla 1.11: Nombre opcional y detección de duplicados (Bug #13)
        let seccionName = block.name || `seccion_${ast.secciones.length + 1}`;
        
        if (block.name) {
          const duplicado = ast.secciones.find(s => s.name === block.name);
          if (duplicado) {
            console.warn(`[LB Script] Warning: Sección duplicada "${block.name}". Renombrando a "${block.name}_2"`);
            seccionName = `${block.name}_2`;
          }
        }
        
        ast.secciones.push({
          name: seccionName,
          content: block.content
        });
        break;

      case 'estilo':
      case 'style':
        // Agregar estilos como strings (se procesarán en el renderer)
        ast.estilos.push(block.content);
        break;

      case 'config':
        // Ya fue procesado por config-parser.js, lo ignoramos aquí
        break;

      default:
        console.warn(`[LB Script] Bloque desconocido ignorado: @${block.type}`);
    }
  }

  return ast;
}