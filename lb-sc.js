/**
 * lb-sc.js - Versión de navegador de LB Script v1.1.0
 * Incluye: fetch para @import, renderToDOM, autoRender, y todos los formatos
 */

import { lex } from './src/core/lexer.js';
import { parseConfig } from './src/core/config-parser.js';
import { parseBlocks } from './src/core/block-parser.js';
import { resolveData } from './src/core/data-resolver.js';
import { render } from './src/core/renderer.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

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
 * LBSC - API extendida para navegador
 */
const LBSC = {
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
    if (!response.ok) throw new Error(`[LBSC] No se pudo cargar ${url}: ${response.status}`);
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
   * Renderiza un texto .lbsc a Python
   * @param {string} text - El contenido del archivo .lbsc
   * @param {string} baseUrl - URL base para resolver @import
   * @returns {Promise<string>} - Python renderizado
   */
  async renderToPython(text, baseUrl = window.location.href) {
    const { ast, resolvedData, config } = await this.parse(text, baseUrl);
    return render(ast, resolvedData, config, 'python');
  },

  /**
   * Carga un archivo .lbsc desde URL y lo renderiza a HTML
   * @param {string} url - URL del archivo .lbsc
   * @returns {Promise<string>} - HTML renderizado
   */
  async loadAndRender(url) {
    const { ast, resolvedData, config } = await this.load(url);
    return render(ast, resolvedData, config, 'html');
  },

  /**
   * Renderiza un texto .lbsc y lo inyecta en un elemento del DOM
   * @param {string} selector - Selector CSS (ej: '#app', '.contenedor')
   * @param {string} text - Contenido .lbsc
   * @param {string} format - Formato de salida (default: 'html')
   * @returns {Promise<HTMLElement>} - El elemento actualizado
   */
  async renderToDOM(selector, text, format = 'html') {
    const element = document.querySelector(selector);
    if (!element) throw new Error(`[LBSC] Elemento no encontrado: ${selector}`);
    
    let content = '';
    switch (format) {
      case 'wikitext': content = await this.renderToWikitext(text); break;
      case 'xml': content = await this.renderToXML(text); break;
      case 'svg': content = await this.renderToSVG(text); break;
      case 'python': content = await this.renderToPython(text); break;
      default: content = await this.renderToHTML(text);
    }
    
    element.innerHTML = content;
    return element;
  },

  /**
   * Carga un archivo remoto y lo inyecta directamente en el DOM
   * @param {string} url - URL del archivo .lbsc
   * @param {string} selector - Selector CSS donde inyectar
   * @param {string} format - Formato de salida
   */
  async loadAndRenderToDOM(url, selector, format = 'html') {
    const { ast, resolvedData, config } = await this.load(url);
    const content = render(ast, resolvedData, config, format);
    const element = document.querySelector(selector);
    if (!element) throw new Error(`[LBSC] Elemento no encontrado: ${selector}`);
    element.innerHTML = content;
    return element;
  },

  /**
   * Auto-renderizado: Busca etiquetas <script type="text/lbsc"> y las renderiza
   * @param {string} targetSelector - Selector donde inyectar el resultado (default: 'body')
   */
  async autoRender(targetSelector = 'body') {
    const scripts = document.querySelectorAll('script[type="text/lbsc"]');
    const target = document.querySelector(targetSelector);
    
    if (!target) return;

    let fullContent = '';
    for (const script of scripts) {
      try {
        fullContent += await this.renderToHTML(script.textContent);
      } catch (e) {
        console.error('[LBSC] Error al renderizar bloque:', e);
      }
    }

    if (fullContent) {
      target.innerHTML += fullContent;
    }
  }
};

// Exportar para módulos ES
export default LBSC;

// Hacerlo disponible globalmente si no se usa como módulo
if (typeof window !== 'undefined') {
  window.LBSC = LBSC;
}