import { lex } from './src/core/lexer.js';
import { parseConfig } from './src/core/config-parser.js';
import { parseBlocks } from './src/core/block-parser.js';
import { resolveData } from './src/core/data-resolver.js';
import { render } from './src/core/renderer.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

// Bug #6: Nombre con espacios
const texto1 = `@seccion "mi sección" { Hola }`;
const bloques1 = lex(texto1, DEFAULT_TOKENS);
const { tokens: t1 } = parseConfig(bloques1);
const ast1 = parseBlocks(bloques1, t1);
const data1 = resolveData(ast1);
console.log("Bug #6 (clase CSS):", render(ast1, data1, {}, 'html'));

// Bug #19: Overflow
const texto2 = `@mate { "grande": "= 999999999999999999999 * 999999999999999999999" }`;
try {
  const bloques2 = lex(texto2, DEFAULT_TOKENS);
  const { tokens: t2 } = parseConfig(bloques2);
  const ast2 = parseBlocks(bloques2, t2);
  resolveData(ast2);
} catch (e) {
  console.log("Bug #19 (overflow):", e.message);
}

// Bug #13: Secciones duplicadas
const texto3 = `
@seccion "perfil" { Hola }
@seccion "perfil" { Mundo }
`;
const bloques3 = lex(texto3, DEFAULT_TOKENS);
const { tokens: t3 } = parseConfig(bloques3);
parseBlocks(bloques3, t3);