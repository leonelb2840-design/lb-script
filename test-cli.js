import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🖥️  TEST DEL CLI - LB Script V1.0.0\n');
console.log('========================================\n');

const checks = [];
function check(name, pass, expected) {
  checks.push({ name, pass, expected });
  console.log(`   ${pass ? '✅' : '❌'} ${name}: ${expected}`);
}

// 1. Preparar archivo de prueba
const testFile = path.join(__dirname, 'cli-test.lbsc');
fs.writeFileSync(testFile, `@dato { "nombre": "CLI-Test", "valor": 42 }\n@seccion { Hola {{ dato.nombre }}, valor: {{ dato.valor }} }`);

try {
  // ========================================
  // TEST 1: Comando HELP
  // ========================================
  console.log('📖 1. COMANDO HELP:');
  try {
    const helpOutput = execSync('node cli.js help', { encoding: 'utf-8', cwd: __dirname });
    check('Help muestra comandos', helpOutput.includes('render') && helpOutput.includes('validate'), 'Muestra ayuda correctamente');
  } catch (e) {
    check('Help funciona', false, 'Falló: ' + e.message);
  }
  console.log('');

  // ========================================
  // TEST 2: Comando RENDER (HTML por defecto)
  // ========================================
  console.log('🌐 2. COMANDO RENDER (HTML):');
  try {
    const htmlOutput = execSync(`node cli.js render ${testFile}`, { encoding: 'utf-8', cwd: __dirname });
    check('Render HTML funciona', htmlOutput.includes('Hola CLI-Test') && htmlOutput.includes('42'), 'Genera HTML correcto');
  } catch (e) {
    check('Render HTML funciona', false, 'Falló: ' + e.message);
  }
  console.log('');

  // ========================================
  // TEST 3: Comando RENDER con --format y --output
  // ========================================
  console.log('📦 3. COMANDO RENDER (SVG con output):');
  const svgOutputFile = path.join(__dirname, 'cli-test-output.svg');
  try {
    execSync(`node cli.js render ${testFile} --format svg --output ${svgOutputFile}`, { encoding: 'utf-8', cwd: __dirname });
    const fileExists = fs.existsSync(svgOutputFile);
    const fileContent = fileExists ? fs.readFileSync(svgOutputFile, 'utf-8') : '';
    check('Render SVG a archivo funciona', fileExists && fileContent.includes('CLI-Test'), 'Crea archivo SVG con datos');
    
    // Limpiar archivo de prueba
    if (fileExists) fs.unlinkSync(svgOutputFile);
  } catch (e) {
    check('Render SVG a archivo funciona', false, 'Falló: ' + e.message);
  }
  console.log('');

  // ========================================
  // TEST 4: Comando VALIDATE (Archivo válido)
  // ========================================
  console.log('🔍 4. COMANDO VALIDATE (Válido):');
  try {
    const validateOutput = execSync(`node cli.js validate ${testFile}`, { encoding: 'utf-8', cwd: __dirname });
    check('Validate archivo válido', validateOutput.includes('válido'), 'Reconoce archivo válido');
  } catch (e) {
    check('Validate archivo válido', false, 'Falló: ' + e.message);
  }
  console.log('');

  // ========================================
  // TEST 5: Comando VALIDATE (Archivo inválido)
  // ========================================
  console.log('🚫 5. COMANDO VALIDATE (Inválido):');
  const invalidFile = path.join(__dirname, 'cli-invalid.lbsc');
  fs.writeFileSync(invalidFile, '@dato { nombre: "sin_comillas" }'); // JSON inválido
  try {
    execSync(`node cli.js validate ${invalidFile}`, { encoding: 'utf-8', cwd: __dirname });
    check('Validate detecta error', false, 'Debería haber fallado pero no lo hizo');
  } catch (e) {
    // execSync lanza error si el proceso sale con código != 0 (que es lo que queremos)
    check('Validate detecta error', e.stderr.includes('Error') || e.stdout.includes('❌'), 'Rechaza archivo inválido y sale con error');
  } finally {
    if (fs.existsSync(invalidFile)) fs.unlinkSync(invalidFile);
  }
  console.log('');

  // ========================================
  // TEST 6: Comando TOJSON con --pretty
  // ========================================
  console.log('📋 6. COMANDO TOJSON (--pretty):');
  const jsonOutputFile = path.join(__dirname, 'cli-test-output.json');
  try {
    execSync(`node cli.js tojson ${testFile} --output ${jsonOutputFile} --pretty`, { encoding: 'utf-8', cwd: __dirname });
    const fileExists = fs.existsSync(jsonOutputFile);
    let isValidJson = false;
    if (fileExists) {
      try {
        const parsed = JSON.parse(fs.readFileSync(jsonOutputFile, 'utf-8'));
        isValidJson = parsed.resolvedData.dato.valor === 42;
      } catch (e) {
        isValidJson = false;
      }
    }
    check('ToJSON pretty funciona', fileExists && isValidJson, 'Genera JSON válido y formateado');
    
    // Limpiar
    if (fileExists) fs.unlinkSync(jsonOutputFile);
  } catch (e) {
    check('ToJSON pretty funciona', false, 'Falló: ' + e.message);
  }
  console.log('');

  // ========================================
  // TEST 7: Manejo de archivos inexistentes
  // ========================================
  console.log('❓ 7. MANEJO DE ERRORES (Archivo inexistente):');
  try {
    execSync('node cli.js render no-existe.lbsc', { encoding: 'utf-8', cwd: __dirname });
    check('Detecta archivo inexistente', false, 'Debería haber fallado');
  } catch (e) {
    check('Detecta archivo inexistente', e.stderr.includes('no existe') || e.stdout.includes('no existe'), 'Muestra error claro');
  }
  console.log('');

} catch (error) {
  console.error('\n❌ ERROR FATAL EN EL TEST:', error.message);
} finally {
  // Limpieza final
  if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
}

// ========================================
// RESUMEN FINAL
// ========================================
console.log('========================================');
const passed = checks.filter(c => c.pass).length;
const total = checks.length;

if (passed === total) {
  console.log(`🎉 ¡TODAS LAS PRUEBAS DEL CLI PASARON! (${passed}/${total})`);
  console.log('🚀 El CLI de LB Script V1.0.0 es 100% funcional');
} else {
  console.log(`⚠️  ${passed}/${total} pruebas del CLI pasaron.`);
  console.log('❌ Fallaron:');
  checks.filter(c => !c.pass).forEach(c => {
    console.log(`   - ${c.name}: ${c.expected}`);
  });
}
console.log('========================================\n');