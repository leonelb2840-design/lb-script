import LBScript from './src/index.js';
import fs from 'node:fs';

console.log('🧪 Probando la API pública de LBScript\n');

const texto = fs.readFileSync('./ejemplo.lbsc', 'utf-8');

// 1. parse()
console.log('1. LBScript.parse():');
const { ast, resolvedData, config } = LBScript.parse(texto);
console.log('   ✅ AST generado con', ast.secciones.length, 'secciones');
console.log('   ✅ Datos resueltos:', resolvedData.mate.vida_total);

// 2. renderToHTML()
console.log('\n2. LBScript.renderToHTML():');
const html = LBScript.renderToHTML(texto);
console.log('   ✅ HTML generado:', html.substring(0, 50) + '...');

// 3. renderToWikitext()
console.log('\n3. LBScript.renderToWikitext():');
const wikitext = LBScript.renderToWikitext(texto);
console.log('   ✅ Wikitext generado:', wikitext.substring(0, 50) + '...');

// 4. validate()
console.log('\n4. LBScript.validate():');
const validacion = LBScript.validate(texto);
console.log('   ✅ Validación:', validacion.ok ? 'OK' : 'ERROR');

// 5. toJSON()
console.log('\n5. LBScript.toJSON():');
const json = LBScript.toJSON(texto);
console.log('   ✅ JSON generado con', Object.keys(json).length, 'campos');

console.log('\n🎉 ¡API pública funcionando!');