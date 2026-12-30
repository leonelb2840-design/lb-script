/**
 * index.js - API pública unificada de LB Script v1.1.0
 * Incluye: renderToHTML, renderToWikitext, renderToXML, renderToSVG, renderToPython, toPython
 */

import { lex } from './core/lexer.js';
import { parseConfig } from './core/config-parser.js';
import { parseBlocks } from './core/block-parser.js';
import { resolveData } from './core/data-resolver.js';
import { render } from './core/renderer.js';
import { resolveImports, clearImportCache } from './core/import-resolver.js';
import { exportDataToPython } from './core/python-renderer.js';
import { DEFAULT_TOKENS } from './core/tokens.js';

/**
 * LBScript - API pública del lenguaje
 */
export const LBScript = {
  /**
   * Parsea un texto .lbsc y devuelve el AST + datos resueltos
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {Object} - { ast, resolvedData, config }
   */
  parse(text, basePath = process.cwd()) {
    const fullText = resolveImports(text, basePath);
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
   * Renderiza un texto .lbsc a XML
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {string} - XML renderizado
   */
  renderToXML(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'xml');
  },

  /**
   * Renderiza un texto .lbsc a SVG
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {string} - SVG renderizado
   */
  renderToSVG(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'svg');
  },

  /**
   * Renderiza un texto .lbsc a código Python (A1)
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {string} - Código Python renderizado
   */
  renderToPython(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'python');
  },

  /**
   * Exporta los datos resueltos como diccionario Python (A2)
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} basePath - Ruta base para resolver @import
   * @returns {string} - Código Python con el diccionario
   */
  toPython(text, basePath = process.cwd()) {
    const { resolvedData } = this.parse(text, basePath);
    return exportDataToPython(resolvedData);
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