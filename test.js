import fs from 'node:fs';
import { lex } from './src/core/lexer.js';
import { parseConfig } from './src/core/config-parser.js';
import { parseBlocks } from './src/core/block-parser.js';
import { resolveData } from './src/core/data-resolver.js';
import { render } from './src/core/renderer.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

console.log('🧪 TEST UNIVERSAL - LB Script V1.0.0\n');
console.log('========================================\n');

try {
  // 1. Leer archivo de ejemplo
  const rawText = fs.readFileSync('./ejemplo.lbsc', 'utf-8');
  console.log('✅ Archivo ejemplo.lbsc leído correctamente\n');

  // 2. Lexer (con soporte de strings seguros)
  const bloquesCrudos = lex(rawText, DEFAULT_TOKENS);
  console.log(`✅ Lexer: ${bloquesCrudos.length} bloques encontrados`);
  console.log(`   Tipos: ${bloquesCrudos.map(b => b.type).join(', ')}\n`);

  // 3. Parser de configuración
  const { tokens, config } = parseConfig(bloquesCrudos);
  console.log('✅ Config parseada:', JSON.stringify(config));
  console.log(`   Nivel de seguridad: ${config.seguridad || 'standard'}\n`);

  // 4. Parser de bloques
  const ast = parseBlocks(bloquesCrudos, tokens);
  console.log('✅ AST generado:');
  console.log(`   - Meta: ${Object.keys(ast.meta || {}).length} campos`);
  console.log(`   - Dato: ${Object.keys(ast.dato || {}).length} campos`);
  console.log(`   - Mate: ${Object.keys(ast.mate || {}).length} campos`);
  console.log(`   - Secciones: ${ast.secciones?.length || 0}`);
  console.log(`   - Estilos: ${ast.estilos?.length || 0}\n`);

  // 5. Resolver datos (con modo strict si está configurado)
  const resolvedData = resolveData(ast, config);
  console.log('✅ Datos resueltos:');
  console.log(`   - dato.nombre: ${resolvedData.dato.nombre}`);
  console.log(`   - mate.resistencia: ${resolvedData.mate.resistencia} (esperado: 75)`);
  console.log(`   - mate.vida_total: ${resolvedData.mate.vida_total} (esperado: 375)\n`);

  // 6. Renderizar HTML
  console.log('📄 RENDERIZADO HTML:');
  console.log('----------------------------------------');
  const html = render(ast, resolvedData, config, 'html');
  console.log(html);
  console.log('----------------------------------------\n');

  // 7. Renderizar Wikitext
  console.log('📄 RENDERIZADO WIKITEXT:');
  console.log('----------------------------------------');
  const wikitext = render(ast, resolvedData, config, 'wikitext');
  console.log(wikitext);
  console.log('----------------------------------------\n');

  // 8. Verificaciones finales
  console.log('🔍 VERIFICACIONES:');
  
  const checks = [
    {
      name: 'Placeholder resuelto en HTML',
      pass: html.includes('Impostor') && html.includes('75'),
      expected: 'Contiene "Impostor" y "75"'
    },
    {
      name: 'Estilo con variable resuelta',
      pass: html.includes('color: red'),
      expected: 'El CSS tiene "color: red"'
    },
    {
      name: 'Matemáticas calculadas',
      pass: resolvedData.mate.resistencia === 75 && resolvedData.mate.vida_total === 375,
      expected: 'resistencia=75, vida_total=375'
    },
    {
      name: 'Wikitext con encabezados correctos',
      pass: wikitext.includes('===') && !wikitext.includes('== Impostor =='),
      expected: 'Usa === (H3) en lugar de =='
    },
    {
      name: 'Clase CSS sanitizada',
      pass: html.includes('lb-section-perfil'),
      expected: 'Clase CSS válida sin espacios'
    }
  ];

  checks.forEach((check, i) => {
    const status = check.pass ? '✅' : '❌';
    console.log(`   ${status} ${check.name}: ${check.expected}`);
  });

  const allPassed = checks.every(c => c.pass);
  console.log('\n========================================');
  if (allPassed) {
    console.log('🎉 ¡TODAS LAS VERIFICACIONES PASARON!');
    console.log('🚀 LB Script está listo para la Fase 4');
  } else {
    console.log('⚠️  Algunas verificaciones fallaron. Revisar arriba.');
  }
  console.log('========================================\n');

} catch (error) {
  console.error('\n❌ ERROR EN EL TEST:');
  console.error(error.message);
  console.error('\nStack trace:');
  console.error(error.stack);
}