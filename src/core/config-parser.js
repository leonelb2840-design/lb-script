/**
 * config-parser.js - Extrae y valida la configuración del archivo .lbsc
 * Fase 1: Núcleo del Parser
 */

import { mergeTokens, DEFAULT_TOKENS } from './tokens.js';

/**
 * Procesa el bloque @config y genera los tokens finales.
 * @param {Array} blocks - Array de bloques generados por el lexer
 * @returns {Object} - { tokens: Object, config: Object }
 */
export function parseConfig(blocks) {
  
  const configBlocks = blocks.filter(block => block.type === 'config');
  if (configBlocks.length === 0) {
    return {
      tokens: DEFAULT_TOKENS,
      config: {}
    };
  }

  // 3. Fusionar todos los bloques @config
  let userConfig = {};
  for (const configBlock of configBlocks) {
    try {
      const blockConfig = JSON.parse(configBlock.content);
      Object.assign(userConfig, blockConfig); // El último sobrescribe al anterior
    } catch (error) {
      throw new Error(`[LB Script] Error en @config: JSON inválido. ${error.message}`);
    }
  }

  // 4. Validar y fusionar con los tokens por defecto
  const finalTokens = mergeTokens(userConfig);

  return {
    tokens: finalTokens,
    config: userConfig
  };
}