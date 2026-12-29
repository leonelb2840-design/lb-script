import fs from 'node:fs';
import { lex } from './src/core/lexer.js';
import { parseConfig } from './src/core/config-parser.js';
import { parseBlocks } from './src/core/block-parser.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

// 1. Leer el archivo de ejemplo
const rawText = fs.readFileSync('./ejemplo.lbsc', 'utf-8');
console.log('📄 Leyendo ejemplo.lbsc...\n');

try {
  // 2. Lexer (Cortar el texto)
  const bloquesCrudos = lex(rawText, DEFAULT_TOKENS);
  console.log(`🔪 Lexer encontró ${bloquesCrudos.length} bloques crudos.`);

  // 3. Config Parser (Obtener tokens personalizados)
  const { tokens, config } = parseConfig(bloquesCrudos);
  console.log('⚙️  Configuración cargada:', config);

  // 4. Block Parser (Generar el AST final)
  const ast = parseBlocks(bloquesCrudos, tokens);

  // 5. Mostrar el resultado final
  console.log('\n🎉 ¡FASE 1 COMPLETADA! AST Final:');
  console.log(JSON.stringify(ast, null, 2));

} catch (error) {
  console.error('\n❌ Error en el parser:', error.message);
}