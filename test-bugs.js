import { parseMarkdown } from './src/core/md-parser.js';
import { lex } from './src/core/lexer.js';
import { parseConfig } from './src/core/config-parser.js';
import { parseBlocks } from './src/core/block-parser.js';
import { resolveData } from './src/core/data-resolver.js';
import { render } from './src/core/renderer.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

// Bug #3: Formato inline en encabezados
console.log("Bug #3:");
console.log(parseMarkdown("# Título con **negrita**"));

// Bug #9: Placeholders en @estilo
console.log("\nBug #9:");
const texto9 = `
@dato { "color": "red" }
@estilo { .perfil { color: {{ dato.color }}; } }
@seccion { Hola }
`;
const bloques9 = lex(texto9, DEFAULT_TOKENS);
const { tokens: t9, config: c9 } = parseConfig(bloques9);
const ast9 = parseBlocks(bloques9, t9);
const data9 = resolveData(ast9, c9);
console.log(render(ast9, data9, c9, 'html'));

// Bug #5: Modo strict
console.log("\nBug #5:");
const texto5 = `
@config { "seguridad": "strict" }
@mate { "valor": "= sqrt(16)" }
`;
try {
  const bloques5 = lex(texto5, DEFAULT_TOKENS);
  const { tokens: t5, config: c5 } = parseConfig(bloques5);
  const ast5 = parseBlocks(bloques5, t5);
  resolveData(ast5, c5);
} catch (e) {
  console.log("  Error:", e.message);
}