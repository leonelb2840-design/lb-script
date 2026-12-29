import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import LBScript from './src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🛡️ TEST DEFINITIVO - LB Script V1.0.0 (Sin Falsos Positivos)\n');
console.log('============================================================\n');

const checks = [];
function check(name, pass, expected) {
  checks.push({ name, pass, expected });
  console.log(`   ${pass ? '✅' : '❌'} ${name}: ${expected}`);
}

try {
  // ========================================
  // 0. PREPARACIÓN: Generar archivo de prueba dinámico
  // ========================================
  const testFile = path.join(__dirname, 'ejemplo-definitivo.lbsc');
  const currentYear = new Date().getFullYear().toString();
  
  const contenidoPrueba = `// Comentario de una linea que debe desaparecer
/* Comentario de bloque
   que tambien debe desaparecer */

@config { "seguridad": "standard" }

@meta { "autor": "Leonel", "version": "1.0.0" }

@dato {
  "nombre": "Impostor",
  "color": "#ff0000",
  "habilidades": ["Programar", "Diseñar", "Debuggear"],
  "mensaje": "Contacta a @soporte para ayuda {urgente}",
  "url": "https://ejemplo.com/perfil",
  "valorNulo": null,
  "espacios": "  texto con espacios  "
}

@mate {
  "vida": 100,
  "daño": 25,
  "resistencia": "= vida - daño",
  "multiplicador": 5,
  "vida_total": "= resistencia * multiplicador",
  "potencia": "= 2 ^ 3 ^ 2"
}

@i18n { 
  "es": { "saludo": "Hola" }, 
  "en": { "saludo": "Hello" } 
}

@estilo { .perfil { color: {{ dato.color }}; font-weight: bold; } }

@seccion "perfil" {
  ## {{ dato.nombre }}
  
  {{ t("saludo") }}! Este personaje tiene una resistencia de **{{ mate.resistencia }}**.
  
  ### Habilidades
  - {{ dato.habilidades[0] }}, {{ dato.habilidades[1] }}, {{ dato.habilidades[2] }}
  
  [Ver perfil]({{ dato.url }})
  Año: {{ anio() }}
  Mensaje seguro: {{ dato.mensaje }}
  Fallback nulo: {{ dato.valorNulo ?? "valor_por_defecto" }}
  Espacios: {{ dato.espacios }}
}

@seccion "perfil" {
  Esta es una seccion duplicada para probar el warning.
}

@seccion "icono" {
<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
  <rect width="100%" height="100%" fill="{{ dato.color }}" />
  <text x="50" y="50">{{ dato.nombre }}</text>
</svg>
}

@seccion "xml" {
<?xml version="1.0"?>
<config>
  <autor>{{ dato.nombre }}</autor>
  <color>{{ dato.color }}</color>
</config>
}
`;

  fs.writeFileSync(testFile, contenidoPrueba);

  // ========================================
  // 1. LECTURA Y PARSEO
  // ========================================
  console.log('📖 1. LECTURA Y PARSEO:');
  const texto = fs.readFileSync(testFile, 'utf-8');
  const { ast, resolvedData, config } = LBScript.parse(texto, __dirname);
  
  check('Config parseada', config.seguridad === 'standard', 'seguridad = standard');
  check('Meta parseada', ast.meta.autor === 'Leonel', 'autor = Leonel');
  check('Dato con array', Array.isArray(resolvedData.dato.habilidades), 'habilidades es array');
  check('Mate calculado', resolvedData.mate.resistencia === 75, 'resistencia = 75');
  check('Mate encadenado', resolvedData.mate.vida_total === 375, 'vida_total = 375');
  check('Exponenciación derecha', resolvedData.mate.potencia === 512, '2^3^2 = 512');
  check('i18n fusionado', ast.i18n.es.saludo === 'Hola' && ast.i18n.en.saludo === 'Hello', 'Traducciones OK');
  check('Sección duplicada renombrada', ast.secciones[4].name === 'perfil_2', 'perfil_2 detectado');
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
  check('HTML con año', html.includes(currentYear), 'anio() funciona');
  check('HTML con clase sanitizada', html.includes('lb-section-perfil'), 'Clase CSS válida');
  check('HTML con estilo variable', html.includes('color: #ff0000'), 'Estilo con variable');
  
  // Corrección de falsos positivos: buscamos el texto específico del comentario, no '//' (por las URLs)
  check('HTML sin comentarios', !html.includes('Comentario de una linea') && !html.includes('Comentario de bloque'), 'Comentarios eliminados');
  
  // Corrección de falso positivo: ahora SÍ incluimos {{ dato.mensaje }} en la plantilla
  check('HTML strings seguros', html.includes('@soporte') && html.includes('{urgente}'), 'Strings JSON intactos');
  
  check('HTML fallback nulo', html.includes('valor_por_defecto'), 'Fallback ?? funciona');
  check('HTML espacios', html.includes('texto con espacios'), 'Espacios en placeholders respetados');
  console.log('');

  // ========================================
  // 3. RENDERIZADO WIKITEXT
  // ========================================
  console.log('📚 3. RENDERIZADO WIKITEXT:');
  const wikitext = LBScript.renderToWikitext(texto, __dirname);
  
  check('Wikitext con encabezados', wikitext.includes('=== Impostor ==='), 'H3 correcto (MediaWiki)');
  check('Wikitext con negrita', wikitext.includes("'''75'''"), 'Negrita en wikitext');
  check('Wikitext con array', wikitext.includes('Programar'), 'Array en wikitext');
  console.log('');

  // ========================================
  // 4. RENDERIZADO XML / SVG
  // ========================================
  console.log('📦 4. RENDERIZADO XML y SVG:');
  const xml = LBScript.renderToXML(texto, __dirname);
  const svg = LBScript.renderToSVG(texto, __dirname);
  
  check('XML con datos', xml.includes('<autor>Impostor</autor>'), 'XML con placeholder');
  check('XML con color', xml.includes('<color>#ff0000</color>'), 'XML con color');
  check('SVG con xmlns', svg.includes('xmlns="http://www.w3.org/2000/svg"'), 'SVG válido');
  check('SVG con color dinámico', svg.includes('fill="#ff0000"'), 'Color resuelto en SVG');
  console.log('');

  // ========================================
  // 5. VALIDACIÓN Y ERRORES
  // ========================================
  console.log('🔍 5. VALIDACIÓN Y ERRORES:');
  const validacion = LBScript.validate(texto, __dirname);
  check('Archivo válido', validacion.ok === true, 'validate() = true');
  
  // Corrección de falso positivo: usar JSON realmente inválido (clave sin comillas)
  const textoInvalido = '@dato { nombre: "test" }';
  const validacionMala = LBScript.validate(textoInvalido, __dirname);
  check('Detecta error real', validacionMala.ok === false, 'JSON inválido detectado');
  console.log('');

  // ========================================
  // 6. EXPORTACIÓN JSON
  // ========================================
  console.log('📋 6. EXPORTACIÓN JSON:');
  const json = LBScript.toJSON(texto, __dirname);
  check('JSON con config', json.config.seguridad === 'standard', 'config exportada');
  check('JSON con AST', json.ast.meta.autor === 'Leonel', 'AST exportado');
  check('JSON con datos', json.resolvedData.mate.resistencia === 75, 'Datos resueltos exportados');
  console.log('');

  // ========================================
  // 7. IMPORTS Y CACHÉ
  // ========================================
  console.log('📥 7. IMPORTS Y CACHÉ:');
  
  const tempImport = path.join(__dirname, 'temp-import.lbsc');
  fs.writeFileSync(tempImport, '@dato { "importado": "valor_importado" }');
  
  const textoConImport = `@import "temp-import.lbsc"\n@seccion { Valor: {{ dato.importado }} }`;
  const htmlImport = LBScript.renderToHTML(textoConImport, __dirname);
  check('Import resuelto', htmlImport.includes('valor_importado'), '@import funciona');
  
  const textoDobleImport = `@import "temp-import.lbsc"\n@import "temp-import.lbsc"\n@seccion { Doble }`;
  try {
    LBScript.parse(textoDobleImport, __dirname);
    check('Caché funcionando', true, 'No error al importar dos veces');
  } catch (e) {
    check('Caché funcionando', false, 'Error: ' + e.message);
  }
  
  const tempA = path.join(__dirname, 'temp-circular-a.lbsc');
  const tempB = path.join(__dirname, 'temp-circular-b.lbsc');
  fs.writeFileSync(tempA, '@import "temp-circular-b.lbsc"\n@dato { "a": 1 }');
  fs.writeFileSync(tempB, '@import "temp-circular-a.lbsc"\n@dato { "b": 2 }');
  
  try {
    LBScript.parse('@import "temp-circular-a.lbsc"', __dirname);
    check('Import circular detectado', false, 'No detectó el bucle');
  } catch (e) {
    check('Import circular detectado', e.message.includes('circular'), 'Error de circular lanzado');
  }
  
  // Limpieza
  fs.unlinkSync(tempImport);
  fs.unlinkSync(tempA);
  fs.unlinkSync(tempB);
  console.log('');

  // ========================================
  // 8. MODO STRICT Y VALIDACIÓN DE FUNCIONES
  // ========================================
  console.log('🔒 8. MODO STRICT Y FUNCIONES:');
  const textoStrict = '@config { "seguridad": "strict" }\n@mate { "valor": "= sqrt(16)" }';
  try {
    LBScript.parse(textoStrict, __dirname);
    check('Modo strict bloquea funciones', false, 'No bloqueó sqrt()');
  } catch (e) {
    check('Modo strict bloquea funciones', e.message.includes('strict'), 'sqrt() bloqueada');
  }
  
  try {
    LBScript.parse('@mate { "x": "= sqrt()" }', __dirname);
    check('sqrt() sin args rechazado', false, 'No detectó falta de args');
  } catch (e) {
    check('sqrt() sin args rechazado', e.message.includes('1 argumento'), 'Error correcto');
  }
  console.log('');

  // ========================================
  // RESUMEN FINAL
  // ========================================
  console.log('============================================================');
  const passed = checks.filter(c => c.pass).length;
  const total = checks.length;
  
  if (passed === total) {
    console.log(`🎉 ¡TODAS LAS PRUEBAS PASARON! (${passed}/${total})`);
    console.log('🚀 LB Script V1.0.0 está COMPLETAMENTE PULIDO Y BLINDADO');
  } else {
    console.log(`⚠️  ${passed}/${total} pruebas pasaron.`);
    console.log('❌ Fallaron:');
    checks.filter(c => !c.pass).forEach(c => {
      console.log(`   - ${c.name}: ${c.expected}`);
    });
  }
  console.log('============================================================\n');

  // Limpieza final del archivo de prueba
  fs.unlinkSync(testFile);

} catch (error) {
  console.error('\n❌ ERROR FATAL:', error.message);
  console.error(error.stack);
}