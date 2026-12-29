import { lex } from './core/lexer.js';
import { parseConfig } from './core/config-parser.js';
import { parseBlocks } from './core/block-parser.js';
import { resolveData } from './core/data-resolver.js';
import { render } from './core/renderer.js';
import { resolveImports, clearImportCache } from './core/import-resolver.js';
import { DEFAULT_TOKENS } from './core/tokens.js';

export const LBScript = {
  parse(text, basePath = process.cwd()) {
    const fullText = resolveImports(text, basePath);
    const bloquesCrudos = lex(fullText, DEFAULT_TOKENS);
    const { tokens, config } = parseConfig(bloquesCrudos);
    const ast = parseBlocks(bloquesCrudos, tokens);
    const resolvedData = resolveData(ast, config);
    return { ast, resolvedData, config };
  },

  renderToHTML(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'html');
  },

  renderToWikitext(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'wikitext');
  },

  renderToXML(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'xml');
  },

  renderToSVG(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return render(ast, resolvedData, config, 'svg');
  },

  validate(text, basePath = process.cwd()) {
    try {
      this.parse(text, basePath);
      return { ok: true, errors: [] };
    } catch (error) {
      return { ok: false, errors: [error.message] };
    }
  },

  toJSON(text, basePath = process.cwd()) {
    const { ast, resolvedData, config } = this.parse(text, basePath);
    return { config, ast, resolvedData };
  },

  clearCache: clearImportCache
};

export { lex, parseConfig, parseBlocks, resolveData, render, resolveImports, clearImportCache };
export default LBScript;