import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import LBScript from './src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 TEST UNIFICADO - LB Script V1.0.0\n');
console.log('========================================\n');

const checks = [];

function check(name, pass, expected) {
  checks.push({ name, pass, expected });
  const status = pass ? '✅' : '❌';
  console.log(`   ${status} ${name}: ${expected}`);
}

try {
  // ========================================
  // 1. LECTURA Y PARSEO BÁSICO
  // ========================================
  console.log('📖 1. LECTURA Y PARSEO:');
  const texto = fs.readFileSync('./ejemplo-completo.lbsc', 'utf-8');
  const { ast, resolvedData, config } = LBScript.parse(texto, __dirname);
  
  check('Archivo leído', texto.length > 0, 'Contenido cargado');
  check('Config parseada', config.seguridad === 'standard', 'seguridad = standard');
  check('Meta parseada', ast.meta.autor === 'Leonel', 'autor = Leonel');
  check('Dato con array', Array.isArray(resolvedData.dato.habilidades), 'habilidades es array');
  check('Mate calculado', resolvedData.mate.resistencia === 75, 'resistencia = 75 (100 - 25)');
  check('Mate encadenado', resolvedData.mate.vida_total === 375, 'vida_total = 375 (75 * 5)');
  check('Exponenciación derecha', resolvedData.mate.potencia === 512, '2^3^2 = 512 (asoc. derecha)');
  check('i18n fusionado', ast.i18n.es.saludo === 'Hola' && ast.i18n.en.saludo === 'Hello', 'Traducciones OK');
  console.log('');

  // ========================================
  // 2. RENDERIZADO HTML
  // ========================================
  console.log('🌐 2. RENDERIZADO HTML:');
  const html = LBScript.renderToHTML(texto, __dirname);
  
  check('HTML con placeholders', html.includes('Impostor') && html.includes('75'), 'Datos resueltos');
  check('HTML con arrays', html.includes('Programar') && html.includes('Debuggear'), 'Arrays accesibles');
  check('HTML con formato inline', html.includes('<strong>75</strong>'), 'Negrita convertida');
  check('HTML con enlace', html.includes('href="https://ejemplo.com/perfil"'), 'Enlace renderizado');
  check('HTML con traducción', html.includes('Hola'), 't("saludo") resuelto');
  check('HTML con año', html.includes(new Date().getFullYear().toString()), 'anio() funciona');
  check('HTML con clase sanitizada', html.includes('lb-section-perfil'), 'Clase CSS válida');
  check('HTML con estilo variable', html.includes('color: #ff0000'), 'Estilo con variable');
  check('HTML sin comentarios', !html.includes('//') && !html.includes('/*'), 'Comentarios eliminados');
  check('HTML strings seguros', html.includes('@soporte') && html.includes('{urgente}'), 'Strings JSON intactos');
  console.log('');

  // ========================================
  // 3. RENDERIZADO WIKITEXT
  // ========================================
  console.log('📚 3. RENDERIZADO WIKITEXT:');
  const wikitext = LBScript.renderToWikitext(texto, __dirname);
  
  check('Wikitext con encabezados', wikitext.includes('=== Impostor ==='), 'H3 correcto (MediaWiki)');
  check('Wikitext con negrita', wikitext.includes("'''75'''"), 'Negrita en wikitext');
  check('Wikitext con placeholder', wikitext.includes('Impostor'), 'Placeholder resuelto');
  check('Wikitext con array', wikitext.includes('Programar'), 'Array en wikitext');
  console.log('');

  // ========================================
  // 4. RENDERIZADO XML
  // ========================================
  console.log('📦 4. RENDERIZADO XML:');
  const xml = LBScript.renderToXML(texto, __dirname);
  
  check('XML con datos', xml.includes('<nombre>Impostor</nombre>'), 'XML con placeholder');
  check('XML con color', xml.includes('<color>#ff0000</color>'), 'XML con color');
  check('XML con número', xml.includes('<vida>100</vida>'), 'XML con número');
  console.log('');

  // ========================================
  // 5. RENDERIZADO SVG
  // ========================================
  console.log('🎨 5. RENDERIZADO SVG:');
  const svg = LBScript.renderToSVG(texto, __dirname);
  
  check('SVG con xmlns', svg.includes('xmlns="http://www.w3.org/2000/svg"'), 'SVG válido');
  check('SVG con color dinámico', svg.includes('fill="#ff0000"'), 'Color resuelto');
  check('SVG con texto dinámico', svg.includes('>Impostor<'), 'Texto resuelto');
  console.log('');

  // ========================================
  // 6. VALIDACIÓN
  // ========================================
  console.log('🔍 6. VALIDACIÓN:');
  const validacion = LBScript.validate(texto, __dirname);
  check('Archivo válido', validacion.ok === true, 'validate() = true');
  
  const textoInvalido = '@dato { "nombre": "test" ';
  const validacionMala = LBScript.validate(textoInvalido, __dirname);
  check('Detecta error', validacionMala.ok === false, 'JSON incompleto detectado');
  console.log('');

  // ========================================
  // 7. EXPORTACIÓN JSON
  // ========================================
  console.log('📋 7. EXPORTACIÓN JSON:');
  const json = LBScript.toJSON(texto, __dirname);
  check('JSON con config', json.config.seguridad === 'standard', 'config exportada');
  check('JSON con AST', json.ast.meta.autor === 'Leonel', 'AST exportado');
  check('JSON con datos', json.resolvedData.mate.resistencia === 75, 'Datos resueltos exportados');
  console.log('');

  // ========================================
  // 8. IMPORTS (prueba con archivos temporales)
  // ========================================
  console.log('📥 8. IMPORTS:');
  
  // Crear archivo temporal a importar
  fs.writeFileSync('./temp-import.lbsc', '@dato { "importado": "valor_importado" }');
  
  const textoConImport = `
@import "temp-import.lbsc"
@seccion { Valor: {{ dato.importado }} }
`;
  const htmlImport = LBScript.renderToHTML(textoConImport, __dirname);
  check('Import resuelto', htmlImport.includes('valor_importado'), '@import funciona');
  
  // Probar caché (importar dos veces)
  const textoDobleImport = `
@import "temp-import.lbsc"
@import "temp-import.lbsc"
@seccion { Doble }
`;
  try {
    LBScript.parse(textoDobleImport, __dirname);
    check('Caché funcionando', true, 'No error al importar dos veces');
  } catch (e) {
    check('Caché funcionando', false, 'Error inesperado: ' + e.message);
  }
  
  // Probar import circular
  fs.writeFileSync('./temp-circular-a.lbsc', '@import "temp-circular-b.lbsc"\n@dato { "a": 1 }');
  fs.writeFileSync('./temp-circular-b.lbsc', '@import "temp-circular-a.lbsc"\n@dato { "b": 2 }');
  
  try {
    LBScript.parse('@import "temp-circular-a.lbsc"', __dirname);
    check('Import circular detectado', false, 'No detectó el bucle');
  } catch (e) {
    check('Import circular detectado', e.message.includes('circular'), 'Error de circular lanzado');
  }
  
  // Limpiar archivos temporales
  fs.unlinkSync('./temp-import.lbsc');
  fs.unlinkSync('./temp-circular-a.lbsc');
  fs.unlinkSync('./temp-circular-b.lbsc');
  console.log('');

  // ========================================
  // 9. MODO STRICT
  // ========================================
  console.log('🔒 9. MODO STRICT:');
  const textoStrict = `
@config { "seguridad": "strict" }
@mate { "valor": "= sqrt(16)" }
`;
  try {
    LBScript.parse(textoStrict, __dirname);
    check('Modo strict bloquea funciones', false, 'No bloqueó sqrt()');
  } catch (e) {
    check('Modo strict bloquea funciones', e.message.includes('strict'), 'sqrt() bloqueada');
  }
  console.log('');

  // ========================================
  // 10. VALIDACIÓN DE ARGUMENTOS
  // ========================================
  console.log('🛡️  10. VALIDACIÓN DE FUNCIONES:');
  try {
    LBScript.parse('@mate { "x": "= sqrt()" }', __dirname);
    check('sqrt() sin args rechazado', false, 'No detectó falta de args');
  } catch (e) {
    check('sqrt() sin args rechazado', e.message.includes('1 argumento'), 'Error correcto');
  }
  
  try {
    LBScript.parse('@mate { "x": "= min(5)" }', __dirname);
    check('min() con 1 arg rechazado', false, 'No detectó falta de args');
  } catch (e) {
    check('min() con 1 arg rechazado', e.message.includes('2 argumentos'), 'Error correcto');
  }
  console.log('');

  // ========================================
  // RESUMEN FINAL
  // ========================================
  console.log('========================================');
  const passed = checks.filter(c => c.pass).length;
  const total = checks.length;
  
  if (passed === total) {
    console.log(`🎉 ¡TODAS LAS PRUEBAS PASARON! (${passed}/${total})`);
    console.log('🚀 LB Script V1.0.0 está COMPLETAMENTE PULIDO');
  } else {
    console.log(`⚠️  ${passed}/${total} pruebas pasaron.`);
    console.log('❌ Fallaron:');
    checks.filter(c => !c.pass).forEach(c => {
      console.log(`   - ${c.name}: ${c.expected}`);
    });
  }
  console.log('========================================\n');

} catch (error) {
  console.error('\n❌ ERROR FATAL:', error.message);
  console.error(error.stack);
}