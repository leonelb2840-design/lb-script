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
  // 1. Buscar el bloque de configuración
  const configBlock = blocks.find(block => block.type === 'config');

  // 2. Si no hay @config, devolvemos los tokens por defecto
  if (!configBlock) {
    return {
      tokens: DEFAULT_TOKENS,
      config: {}
    };
  }

  // 3. Intentar parsear el contenido como JSON
  let userConfig = {};
  try {
    userConfig = JSON.parse(configBlock.content);
  } catch (error) {
    throw new Error(`[LB Script] Error en @config: JSON inválido. ${error.message}`);
  }

  // 4. Validar y fusionar con los tokens por defecto
  const finalTokens = mergeTokens(userConfig);

  return {
    tokens: finalTokens,
    config: userConfig
  };
}