import fs from 'node:fs';
import { lex } from './src/core/lexer.js';
import { parseConfig } from './src/core/config-parser.js';
import { parseBlocks } from './src/core/block-parser.js';
import { resolveData } from './src/core/data-resolver.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

const rawText = fs.readFileSync('./ejemplo.lbsc', 'utf-8');
console.log('📄 Leyendo ejemplo.lbsc...\n');

try {
  const bloquesCrudos = lex(rawText, DEFAULT_TOKENS);
  const { tokens, config } = parseConfig(bloquesCrudos);
  const ast = parseBlocks(bloquesCrudos, tokens);
  
  // 🧮 FASE 2: Resolver datos y matemáticas
  const resolvedData = resolveData(ast);

  console.log('⚙️  Configuración:', config);
  console.log('\n🎉 ¡FASE 2 COMPLETADA! Datos Resueltos:');
  console.log(JSON.stringify(resolvedData, null, 2));

  console.log('\n📝 AST Completo (con secciones y estilos):');
  console.log(JSON.stringify(ast, null, 2));

} catch (error) {
  console.error('\n❌ Error en el parser:', error.message);
}