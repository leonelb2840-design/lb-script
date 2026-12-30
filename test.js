import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import LBScript from './src/index.js';
import { createLanServer } from './src/core/lan-server.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🛡️ TEST UNIFICADO v1.1.0 - LB Script (API + CLI + LAN)\n');
console.log('============================================================\n');

const checks = [];
function check(name, pass, expected) {
  checks.push({ name, pass, expected });
  console.log(`   ${pass ? '✅' : '❌'} ${name}: ${expected}`);
}

// ========================================
// 0. PREPARACIÓN: Generar archivos de prueba
// ========================================
const testFile = path.join(__dirname, 'test-v1.1.0.lbsc');
const currentYear = new Date().getFullYear().toString();

const contenidoPrueba = `// Comentario de una linea que debe desaparecer
/* Comentario de bloque
   que tambien debe desaparecer */

@config { "seguridad": "standard" }

@meta { "autor": "Leonel", "version": "1.1.0" }

@dato {
  "nombre": "Impostor",
  "color": "#ff0000",
  "habilidades": ["Programar", "Diseñar", "Debuggear"],
  "mensaje": "Contacta a @soporte para ayuda {urgente}",
  "url": "https://ejemplo.com/perfil",
  "valorNulo": null,
  "espacios": "  texto con espacios  ",
  "edad": 25,
  "activo": true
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

@seccion "python" {
print("Hola {{ dato.nombre }}")
edad = {{ dato.edad }}
activo = {{ dato.activo }}
habilidades = {{ dato.habilidades }}
}
`;

fs.writeFileSync(testFile, contenidoPrueba);

try {
  // ========================================
  // 1. API: LECTURA Y PARSEO
  // ========================================
  console.log('📖 1. API - LECTURA Y PARSEO:');
  const texto = fs.readFileSync(testFile, 'utf-8');
  const { ast, resolvedData, config } = LBScript.parse(texto, __dirname);
  
  check('Config parseada', config.seguridad === 'standard', 'seguridad = standard');
  check('Meta parseada', ast.meta.autor === 'Leonel', 'autor = Leonel');
  check('Dato con array', Array.isArray(resolvedData.dato.habilidades), 'habilidades es array');
  check('Mate calculado', resolvedData.mate.resistencia === 75, 'resistencia = 75');
  check('Mate encadenado', resolvedData.mate.vida_total === 375, 'vida_total = 375');
  check('Exponenciación derecha', resolvedData.mate.potencia === 512, '2^3^2 = 512');
  check('i18n fusionado', ast.i18n.es.saludo === 'Hola' && ast.i18n.en.saludo === 'Hello', 'Traducciones OK');
  console.log('');

  // ========================================
  // 2. API: RENDERIZADO HTML
  // ========================================
  console.log('🌐 2. API - RENDERIZADO HTML:');
  const html = LBScript.renderToHTML(texto, __dirname);
  
  check('HTML con placeholders', html.includes('Impostor') && html.includes('75'), 'Datos resueltos');
  check('HTML con arrays', html.includes('Programar') && html.includes('Debuggear'), 'Arrays accesibles');
  check('HTML con formato inline', html.includes('<strong>75</strong>'), 'Negrita convertida');
  check('HTML con enlace', html.includes('href="https://ejemplo.com/perfil"'), 'Enlace renderizado');
  check('HTML con traducción', html.includes('Hola'), 't("saludo") resuelto');
  check('HTML con año', html.includes(currentYear), 'anio() funciona');
  check('HTML con clase sanitizada', html.includes('lb-section-perfil'), 'Clase CSS válida');
  check('HTML con estilo variable', html.includes('color: #ff0000'), 'Estilo con variable');
  check('HTML sin comentarios', !html.includes('Comentario de una linea') && !html.includes('Comentario de bloque'), 'Comentarios eliminados');
  check('HTML strings seguros', html.includes('@soporte') && html.includes('{urgente}'), 'Strings JSON intactos');
  check('HTML fallback nulo', html.includes('valor_por_defecto'), 'Fallback ?? funciona');
  check('HTML espacios', html.includes('texto con espacios'), 'Espacios en placeholders respetados');
  console.log('');

  // ========================================
  // 3. API: RENDERIZADO WIKITEXT
  // ========================================
  console.log('📚 3. API - RENDERIZADO WIKITEXT:');
  const wikitext = LBScript.renderToWikitext(texto, __dirname);
  
  check('Wikitext con encabezados', wikitext.includes('=== Impostor ==='), 'H3 correcto (MediaWiki)');
  check('Wikitext con negrita', wikitext.includes("'''75'''"), 'Negrita en wikitext');
  check('Wikitext con array', wikitext.includes('Programar'), 'Array en wikitext');
  console.log('');

  // ========================================
  // 4. API: RENDERIZADO XML / SVG
  // ========================================
  console.log('📦 4. API - RENDERIZADO XML y SVG:');
  const xml = LBScript.renderToXML(texto, __dirname);
  const svg = LBScript.renderToSVG(texto, __dirname);
  
  check('XML con datos', xml.includes('<autor>Impostor</autor>'), 'XML con placeholder');
  check('XML con color', xml.includes('<color>#ff0000</color>'), 'XML con color');
  check('SVG con xmlns', svg.includes('xmlns="http://www.w3.org/2000/svg"'), 'SVG válido');
  check('SVG con color dinámico', svg.includes('fill="#ff0000"'), 'Color resuelto en SVG');
  console.log('');

  // ========================================
  // 5. API: RENDERIZADO PYTHON (A1)
  // ========================================
  console.log('🐍 5. API - RENDERIZADO PYTHON (A1):');
  const pythonCode = LBScript.renderToPython(texto, __dirname);
  
  check('Python A1 renderiza', pythonCode.includes('print("Hola Impostor")'), 'Código Python generado');
  check('Python A1 con número', pythonCode.includes('edad = 25'), 'Número resuelto');
  check('Python A1 con booleano', pythonCode.includes('activo = True'), 'Booleano Python (True)');
  check('Python A1 con array', pythonCode.includes('habilidades ='), 'Array renderizado');
  console.log('');

  // ========================================
  // 6. API: EXPORTAR DATOS PYTHON (A2)
  // ========================================
  console.log('🐍 6. API - EXPORTAR DATOS PYTHON (A2):');
  const pythonData = LBScript.toPython(texto, __dirname);
  
  check('Python A2 exporta', pythonData.includes("data = {"), 'Diccionario Python generado');
  check('Python A2 con string', pythonData.includes("'nombre': 'Impostor'"), 'String Python');
  check('Python A2 con número', pythonData.includes("'edad': 25"), 'Número Python');
  check('Python A2 con booleano', pythonData.includes("'activo': True"), 'Booleano Python');
  check('Python A2 con null', pythonData.includes("'valorNulo': None"), 'Null Python (None)');
  check('Python A2 con array', pythonData.includes("'habilidades':"), 'Array Python');
  console.log('');

  // ========================================
  // 7. API: VALIDACIÓN Y ERRORES
  // ========================================
  console.log('🔍 7. API - VALIDACIÓN Y ERRORES:');
  const validacion = LBScript.validate(texto, __dirname);
  check('Archivo válido', validacion.ok === true, 'validate() = true');
  
  const textoInvalido = '@dato { nombre: "test" }';
  const validacionMala = LBScript.validate(textoInvalido, __dirname);
  check('Detecta error real', validacionMala.ok === false, 'JSON inválido detectado');
  console.log('');

  // ========================================
  // 8. API: EXPORTACIÓN JSON
  // ========================================
  console.log('📋 8. API - EXPORTACIÓN JSON:');
  const json = LBScript.toJSON(texto, __dirname);
  check('JSON con config', json.config.seguridad === 'standard', 'config exportada');
  check('JSON con AST', json.ast.meta.autor === 'Leonel', 'AST exportado');
  check('JSON con datos', json.resolvedData.mate.resistencia === 75, 'Datos resueltos exportados');
  console.log('');

  // ========================================
  // 9. API: IMPORTS Y CACHÉ
  // ========================================
  console.log('📥 9. API - IMPORTS Y CACHÉ:');
  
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
  
  fs.unlinkSync(tempImport);
  fs.unlinkSync(tempA);
  fs.unlinkSync(tempB);
  console.log('');

  // ========================================
  // 10. CLI: COMANDOS BÁSICOS
  // ========================================
  console.log('🖥️  10. CLI - COMANDOS BÁSICOS:');
  
  try {
    const helpOutput = execSync('node cli.js help', { encoding: 'utf-8', cwd: __dirname });
    check('CLI help funciona', helpOutput.includes('render') && helpOutput.includes('serve'), 'Muestra ayuda con serve');
  } catch (e) {
    check('CLI help funciona', false, 'Falló: ' + e.message);
  }

  try {
    const htmlOutput = execSync(`node cli.js render ${testFile}`, { encoding: 'utf-8', cwd: __dirname });
    check('CLI render HTML', htmlOutput.includes('Impostor') && htmlOutput.includes('75'), 'Genera HTML correcto');
  } catch (e) {
    check('CLI render HTML', false, 'Falló: ' + e.message);
  }

  try {
    const pythonOutput = execSync(`node cli.js render ${testFile} --format python`, { encoding: 'utf-8', cwd: __dirname });
    check('CLI render Python', pythonOutput.includes('print("Hola Impostor")'), 'Genera Python correcto');
  } catch (e) {
    check('CLI render Python', false, 'Falló: ' + e.message);
  }

  try {
    const topythonOutput = execSync(`node cli.js topython ${testFile}`, { encoding: 'utf-8', cwd: __dirname });
    check('CLI topython', topythonOutput.includes("'nombre': 'Impostor'"), 'Exporta datos Python');
  } catch (e) {
    check('CLI topython', false, 'Falló: ' + e.message);
  }

  try {
    const validateOutput = execSync(`node cli.js validate ${testFile}`, { encoding: 'utf-8', cwd: __dirname });
    check('CLI validate válido', validateOutput.includes('válido'), 'Reconoce archivo válido');
  } catch (e) {
    check('CLI validate válido', false, 'Falló: ' + e.message);
  }
  console.log('');

  // ========================================
  // 11. CLI - SERVIDOR LAN
  // ========================================
  console.log('🌐 11. CLI - SERVIDOR LAN:');
  
  let server = null;
  try {
    server = await createLanServer(testFile, { 
      port: 3456, 
      host: '127.0.0.1', 
      watch: false 
    });

    // Pequeño delay para asegurar que el servidor esté listo
    await new Promise(resolve => setTimeout(resolve, 500));

    const makeRequest = (path) => new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:3456${path}`, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ status: res.statusCode, data }));
        res.on('error', reject);
      }).on('error', reject);
    });

    try {
      const home = await makeRequest('/');
      check('LAN GET /', home.status === 200 && home.data.includes('Impostor'), 'HTML servido');
    } catch (e) {
      check('LAN GET /', false, 'Error: ' + e.message);
    }

    try {
      const render = await makeRequest('/render?format=python');
      check('LAN GET /render?format=python', render.status === 200 && render.data.includes('print'), 'Python servido');
    } catch (e) {
      check('LAN GET /render?format=python', false, 'Error: ' + e.message);
    }

    try {
      const jsonEndpoint = await makeRequest('/api/json');
      check('LAN GET /api/json', jsonEndpoint.status === 200 && jsonEndpoint.data.includes('Impostor'), 'JSON API funciona');
    } catch (e) {
      check('LAN GET /api/json', false, 'Error: ' + e.message);
    }
  } catch (e) {
    check('LAN server', false, 'Error al iniciar: ' + e.message);
  } finally {
    if (server) {
      server.close();
    }
  }
  console.log('');
// ========================================
  // 12. HOOKS POST-RENDERIZADO
  // ========================================
  console.log('🔧 12. HOOKS POST-RENDERIZADO:');
  
  const testFileHooks = path.join(__dirname, 'test-hooks.lbsc');
  const hookOutput = path.join(__dirname, 'hook-output.txt');
  
  fs.writeFileSync(testFileHooks, `@config { "seguridad": "standard", "hooks": { "afterRender": "echo 'Hook ejecutado' > ${hookOutput}" } }\n@dato { "nombre": "Test" }\n@seccion { Hola {{ dato.nombre }} }`);
  
  try {
    // Renderizar con hooks
    const { execSync } = await import('node:child_process');
    execSync(`node cli.js render ${testFileHooks} --output ${hookOutput}`, { 
      encoding: 'utf-8', 
      cwd: __dirname 
    });
    
    // Verificar que el hook se ejecutó
    const hookExecuted = fs.existsSync(hookOutput) && fs.readFileSync(hookOutput, 'utf-8').includes('Hook ejecutado');
    check('Hook afterRender se ejecuta', hookExecuted, 'Hook ejecutado correctamente');
  } catch (e) {
    check('Hook afterRender se ejecuta', false, 'Error: ' + e.message);
  } finally {
    if (fs.existsSync(testFileHooks)) fs.unlinkSync(testFileHooks);
    if (fs.existsSync(hookOutput)) fs.unlinkSync(hookOutput);
  }
  console.log('');
// ========================================
  // 13. TEMAS CSS PRE-HECHOS
  // ========================================
  console.log('🎨 13. TEMAS CSS:');
  const testFileTheme = path.join(__dirname, 'test-theme.lbsc');
  fs.writeFileSync(testFileTheme, `@config { "tema": "dark" }\n@seccion { Hola Mundo }`);
  
  try {
    const htmlTheme = LBScript.renderToHTML(fs.readFileSync(testFileTheme, 'utf-8'), __dirname);
    check('Tema dark inyectado', htmlTheme.includes('background-color: #1e1e1e'), 'CSS dark mode presente');
    
    // Probar tema inexistente para asegurar que no rompe nada
    const testFileBadTheme = path.join(__dirname, 'test-bad-theme.lbsc');
    fs.writeFileSync(testFileBadTheme, `@config { "tema": "inexistente" }\n@seccion { Hola }`);
    const htmlBadTheme = LBScript.renderToHTML(fs.readFileSync(testFileBadTheme, 'utf-8'), __dirname);
    check('Tema inexistente ignorado', !htmlBadTheme.includes('undefined') && htmlBadTheme.includes('Hola'), 'No rompe con tema inválido');
    fs.unlinkSync(testFileBadTheme);
  } catch (e) {
    check('Temas CSS', false, 'Error: ' + e.message);
  } finally {
    if (fs.existsSync(testFileTheme)) fs.unlinkSync(testFileTheme);
  }
  console.log('');

  // ========================================
  // 14. CLI STATS
  // ========================================
  console.log('📊 14. CLI STATS:');
  try {
    // Reutilizamos el testFile principal que ya tiene datos, placeholders e imports
    const statsOutput = execSync(`node cli.js stats ${testFile}`, { encoding: 'utf-8', cwd: __dirname });
    check('CLI stats muestra líneas', statsOutput.includes('Líneas:'), 'Muestra métricas de líneas');
    check('CLI stats muestra bloques', statsOutput.includes('Bloques:'), 'Muestra métricas de bloques');
    check('CLI stats muestra placeholders', statsOutput.includes('Placeholders:'), 'Muestra métricas de placeholders');
    check('CLI stats muestra tiempo', statsOutput.includes('Tiempo de render:'), 'Muestra tiempo de renderizado');
  } catch (e) {
    check('CLI stats', false, 'Error: ' + e.message);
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
    console.log('🚀 LB Script v1.1.0 está COMPLETAMENTE PULIDO Y BLINDADO');
  } else {
    console.log(`⚠️  ${passed}/${total} pruebas pasaron.`);
    console.log('❌ Fallaron:');
    checks.filter(c => !c.pass).forEach(c => {
      console.log(`   - ${c.name}: ${c.expected}`);
    });
  }
  console.log('============================================================\n');

} catch (error) {
  console.error('\n❌ ERROR FATAL:', error.message);
  console.error(error.stack);
} finally {
  // Limpieza final
  if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
}