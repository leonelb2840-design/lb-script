/**
 * LBSC.js - Versión para navegador de LB Script
 * Usa fetch() en lugar de fs para cargar archivos
 */

import { lex } from '../core/lexer.js';
import { parseConfig } from '../core/config-parser.js';
import { parseBlocks } from '../core/block-parser.js';
import { resolveData } from '../core/data-resolver.js';
import { render } from '../core/renderer.js';
import { DEFAULT_TOKENS } from '../core/tokens.js';

/**
 * Resolver de imports para navegador (usa fetch en lugar de fs)
 */
async function resolveImportsBrowser(text, baseUrl = window.location.href, importStack = new Set()) {
  const importRegex = /@import\s+"([^"]+)"/g;
  const matches = [...text.matchAll(importRegex)];
  
  for (const match of matches) {
    const importPath = match[1];
    const absoluteUrl = new URL(importPath, baseUrl).href;
    
    if (importStack.has(absoluteUrl)) {
      throw new Error(`[LB Script] Import circular detectado: ${importPath}`);
    }
    
    importStack.add(absoluteUrl);
    
    try {
      const response = await fetch(absoluteUrl);
      if (!response.ok) throw new Error(`No se pudo cargar ${absoluteUrl}`);
      
      let importedText = await response.text();
      importedText = await resolveImportsBrowser(importedText, absoluteUrl, importStack);
      
      text = text.replace(match[0], importedText);
    } catch (error) {
      throw new Error(`[LB Script] Error al importar ${importPath}: ${error.message}`);
    }
    
    importStack.delete(absoluteUrl);
  }
  
  return text;
}

/**
 * LBSC - API pública para navegador
 */
export const LBSC = {
  /**
   * Parsea un texto .lbsc y devuelve el AST + datos resueltos
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} baseUrl - URL base para resolver @import (default: window.location.href)
   * @returns {Promise<Object>} - { ast, resolvedData, config }
   */
  async parse(text, baseUrl = window.location.href) {
    const fullText = await resolveImportsBrowser(text, baseUrl);
    const bloquesCrudos = lex(fullText, DEFAULT_TOKENS);
    const { tokens, config } = parseConfig(bloquesCrudos);
    const ast = parseBlocks(bloquesCrudos, tokens);
    const resolvedData = resolveData(ast, config);
    
    return { ast, resolvedData, config };
  },

  /**
   * Carga y parsea un archivo .lbsc desde una URL
   * @param {string} url - URL del archivo .lbsc
   * @returns {Promise<Object>} - { ast, resolvedData, config }
   */
  async load(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`No se pudo cargar ${url}`);
    const text = await response.text();
    return this.parse(text, url);
  },

  /**
   * Renderiza un texto .lbsc a HTML
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} baseUrl - URL base para resolver @import
   * @returns {Promise<string>} - HTML renderizado
   */
  async renderToHTML(text, baseUrl = window.location.href) {
    const { ast, resolvedData, config } = await this.parse(text, baseUrl);
    return render(ast, resolvedData, config, 'html');
  },

  /**
   * Renderiza un texto .lbsc a Wikitext
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} baseUrl - URL base para resolver @import
   * @returns {Promise<string>} - Wikitext renderizado
   */
  async renderToWikitext(text, baseUrl = window.location.href) {
    const { ast, resolvedData, config } = await this.parse(text, baseUrl);
    return render(ast, resolvedData, config, 'wikitext');
  },

  /**
   * Renderiza un texto .lbsc a XML
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} baseUrl - URL base para resolver @import
   * @returns {Promise<string>} - XML renderizado
   */
  async renderToXML(text, baseUrl = window.location.href) {
    const { ast, resolvedData, config } = await this.parse(text, baseUrl);
    return render(ast, resolvedData, config, 'xml');
  },

  /**
   * Renderiza un texto .lbsc a SVG
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} baseUrl - URL base para resolver @import
   * @returns {Promise<string>} - SVG renderizado
   */
  async renderToSVG(text, baseUrl = window.location.href) {
    const { ast, resolvedData, config } = await this.parse(text, baseUrl);
    return render(ast, resolvedData, config, 'svg');
  },

  /**
   * Carga un archivo .lbsc desde URL y lo renderiza a HTML
   * @param {string} url - URL del archivo .lbsc
   * @returns {Promise<string>} - HTML renderizado
   */
  async loadAndRender(url) {
    const { ast, resolvedData, config } = await this.load(url);
    return render(ast, resolvedData, config, 'html');
  }
};

export default LBSC;