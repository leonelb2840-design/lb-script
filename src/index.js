/**
 * index.js - API pública unificada de LB Script
 * Fase 4: Empaquetado y Developer Experience
 */

import { lex } from './core/lexer.js';
import { parseConfig } from './core/config-parser.js';
import { parseBlocks } from './core/block-parser.js';
import { resolveData } from './core/data-resolver.js';
import { render } from './core/renderer.js';
import { resolveImports, clearImportCache } from './core/import-resolver.js';
import { DEFAULT_TOKENS } from './core/tokens.js';

/**
 * LBScript - API pública del lenguaje
 */
export const LBScript = {
  /**
   * Parsea un texto .lbsc y devuelve el AST + datos resueltos
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import (default: process.cwd())
   * @returns {Object} - { ast, resolvedData, config }
   */
  parse(text, basePath = process.cwd()) {
    // 1. Resolver imports primero
    const fullText = resolveImports(text, basePath);
    
    // 2. El resto del flujo normal
    const bloquesCrudos = lex(fullText, DEFAULT_TOKENS);
    const { tokens, config } = parseConfig(bloquesCrudos);
    const ast = parseBlocks(bloquesCrudos, tokens);
    const resolvedData = resolveData(ast, config);
    
    return { ast, resolvedData, config };
  },

  /**
   * Renderiza un texto .lbsc a HTML
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {string} - HTML renderizado
   */
  renderToHTML(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'html');
  },

  /**
   * Renderiza un texto .lbsc a Wikitext
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {string} - Wikitext renderizado
   */
  renderToWikitext(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'wikitext');
  },

  /**
   * Valida un texto .lbsc sin lanzar errores
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {Object} - { ok: boolean, errors: string[] }
   */
  validate(text, basePath = process.cwd()) {
    try {
      this.parse(text, basePath);
      return { ok: true, errors: [] };
    } catch (error) {
      return { ok: false, errors: [error.message] };
    }
  },

  /**
   * Convierte un texto .lbsc a JSON (AST + datos resueltos)
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {Object} - JSON con toda la información
   */
  toJSON(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return {
      config,
      ast,
      resolvedData
    };
  },

  /**
   * Limpia la caché de archivos importados
   */
  clearCache: clearImportCache
};

// Exportar también las funciones individuales para usuarios avanzados
export { lex, parseConfig, parseBlocks, resolveData, render, resolveImports, clearImportCache };
export default LBScript;