/**
 * config-parser.js - Parsea el bloque @config y fusiona múltiples instancias
 */

import { DEFAULT_TOKENS } from './tokens.js';

export function parseConfig(blocks) {
  // 1. Buscar TODOS los bloques de configuración
  const configBlocks = blocks.filter(block => block.type === 'config');

  // 2. Si no hay @config, devolvemos los tokens por defecto
  if (configBlocks.length === 0) {
    return {
      tokens: { ...DEFAULT_TOKENS },
      config: {}
    };
  }

  // 3. Fusionar todos los bloques @config
  let userConfig = {};
  for (const configBlock of configBlocks) {
    try {
      // ✅ CORRECCIÓN: Envolver el contenido en {} para que sea un objeto JSON válido
      // El lexer ya quitó las llaves externas, así que "clave": "valor" se convierte en {"clave": "valor"}
      const jsonString = `{${configBlock.content}}`;
      const blockConfig = JSON.parse(jsonString);
      
      Object.assign(userConfig, blockConfig); // El último bloque sobrescribe valores del anterior
    } catch (error) {
      throw new Error(`[LB Script] Error en @config: JSON inválido. ${error.message}`);
    }
  }

  // 4. Si el usuario personalizó el símbolo, actualizar los tokens para el resto del parser
  let finalTokens = { ...DEFAULT_TOKENS };
  if (userConfig.simbolo && typeof userConfig.simbolo === 'string' && userConfig.simbolo.length === 1) {
    finalTokens.simbolo = userConfig.simbolo;
  }

  return {
    tokens: finalTokens,
    config: userConfig
  };
}