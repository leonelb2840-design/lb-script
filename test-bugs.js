import { evaluateMath } from './src/core/math-eval.js';
import { lex } from './src/core/lexer.js';
import { parseConfig } from './src/core/config-parser.js';
import { parseBlocks } from './src/core/block-parser.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

// Bug #18: Funciones sin argumentos
console.log("Bug #18:");
try {
  evaluateMath("sqrt()");
} catch (e) {
  console.log("  sqrt():", e.message);
}
try {
  evaluateMath("min(5)");
} catch (e) {
  console.log("  min(5):", e.message);
}

// Bug #11: Múltiples @config
console.log("\nBug #11:");
const texto1 = `
@config { "idioma": "es" }
@config { "seguridad": "strict" }
`;
const bloques1 = lex(texto1, DEFAULT_TOKENS);
const { config } = parseConfig(bloques1);
console.log("  Config fusionada:", config);

// Bug #23: Múltiples @i18n
console.log("\nBug #23:");
const texto2 = `
@i18n { "es": { "hola": "Hola" } }
@i18n { "en": { "hello": "Hello" } }
`;
const bloques2 = lex(texto2, DEFAULT_TOKENS);
const { tokens: t2 } = parseConfig(bloques2);
const ast2 = parseBlocks(bloques2, t2);
console.log("  i18n fusionado:", ast2.i18n);