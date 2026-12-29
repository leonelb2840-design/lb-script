import fs from 'node:fs';
import { lex } from './src/core/lexer.js';
import { parseConfig } from './src/core/config-parser.js';
import { parseBlocks } from './src/core/block-parser.js';
import { resolveData } from './src/core/data-resolver.js';
import { render } from './src/core/renderer.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

const rawText = fs.readFileSync('./ejemplo.lbsc', 'utf-8');
console.log('📄 Leyendo ejemplo.lbsc...\n');

try {
  const bloquesCrudos = lex(rawText, DEFAULT_TOKENS);
  const { tokens, config } = parseConfig(bloquesCrudos);
  const ast = parseBlocks(bloquesCrudos, tokens);
  const resolvedData = resolveData(ast);

  console.log('⚙️  Configuración:', config);
  console.log('\n🎉 ¡FASE 3 COMPLETADA! Renderizado HTML:');
  console.log('----------------------------------------');
  console.log(render(ast, resolvedData, config, 'html'));
  
  console.log('\n🎉 Renderizado Wikitext:');
  console.log('----------------------------------------');
  console.log(render(ast, resolvedData, config, 'wikitext'));

} catch (error) {
  console.error('\n❌ Error en el parser:', error.message);
}