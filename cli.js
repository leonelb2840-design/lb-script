#!/usr/bin/env node

/**
 * cli.js - Interfaz de línea de comandos para LB Script v1.1.0
 * Incluye: render, validate, tojson, topython, serve, stats
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import LBScript from './src/index.js';

// Detección: ¿instalado global o clonado local?
const __self = fileURLToPath(import.meta.url);
const CMD = __self.includes('node_modules') ? 'lb-script' : 'node cli.js';

// Colores para la terminal
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(color, message) {
  console.log(`${color}${message}${colors.reset}`);
}

function showHelp() {
  log(colors.cyan, '\n📖 LB Script CLI - Ayuda\n');
  log(colors.yellow, 'COMANDOS:');
  console.log('  render <archivo>           Renderiza el archivo a HTML, Wikitext, XML, SVG o Python');
  console.log('  validate <archivo>         Valida la sintaxis del archivo');
  console.log('  tojson <archivo>           Exporta el AST y datos resueltos a JSON');
  console.log('  topython <archivo>         Exporta los datos como diccionario Python');
  console.log('  serve <archivo>            Inicia servidor LAN con hot-reload');
  console.log('  stats <archivo>            Muestra estadísticas y métricas del archivo');
  console.log('  help                       Muestra esta ayuda\n');
  
  log(colors.yellow, 'OPCIONES DE RENDER:');
  console.log('  --format <html|wikitext|xml|svg|python>  Formato de salida (default: html)');
  console.log('  --output <archivo>                       Guarda el resultado en un archivo');
  console.log('  --pretty                                 Formatea el JSON con indentación\n');
  
  log(colors.yellow, 'OPCIONES DE SERVE:');
  console.log('  --port <número>            Puerto del servidor (default: 3000)');
  console.log('  --local                    Solo accesible desde localhost (127.0.0.1)');
  console.log('  --token <valor>            Requiere autenticación Bearer');
  console.log('  --no-reload                Desactiva hot-reload\n');
  
  log(colors.yellow, 'EJEMPLOS:');
  console.log(`  ${CMD} render ejemplo.lbsc`);
  console.log(`  ${CMD} render ejemplo.lbsc --format wikitext`);
  console.log(`  ${CMD} render ejemplo.lbsc --format svg --output icono.svg`);
  console.log(`  ${CMD} render ejemplo.lbsc --format python --output script.py`);
  console.log(`  ${CMD} validate ejemplo.lbsc`);
  console.log(`  ${CMD} tojson ejemplo.lbsc --output datos.json --pretty`);
  console.log(`  ${CMD} topython ejemplo.lbsc --output datos.py`);
  console.log(`  ${CMD} serve ejemplo.lbsc --port 3000`);
  console.log(`  ${CMD} serve ejemplo.lbsc --local --token mi_secreto`);
  console.log(`  ${CMD} stats ejemplo.lbsc\n`);
}

function parseArgs(args) {
  const result = {
    command: null,
    file: null,
    format: 'html',
    output: null,
    pretty: false,
    port: 3000,
    local: false,
    token: null,
    noReload: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--format' && args[i + 1]) {
      result.format = args[i + 1];
      i++;
    } else if (arg === '--output' && args[i + 1]) {
      result.output = args[i + 1];
      i++;
    } else if (arg === '--pretty') {
      result.pretty = true;
    } else if (arg === '--port' && args[i + 1]) {
      result.port = parseInt(args[i + 1], 10);
      i++;
    } else if (arg === '--local') {
      result.local = true;
    } else if (arg === '--token' && args[i + 1]) {
      result.token = args[i + 1];
      i++;
    } else if (arg === '--no-reload') {
      result.noReload = true;
    } else if (!result.command) {
      result.command = arg;
    } else if (!result.file) {
      result.file = arg;
    }
  }

  return result;
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args[0] === 'help' || args[0] === '--help') {
    showHelp();
    process.exit(0);
  }

  const options = parseArgs(args);

  if (!options.command) {
    log(colors.red, '❌ Error: No se especificó un comando');
    showHelp();
    process.exit(1);
  }

  if (!options.file && options.command !== 'help') {
    log(colors.red, '❌ Error: No se especificó un archivo');
    showHelp();
    process.exit(1);
  }

  // Verificar que el archivo existe (excepto para help)
  if (!fs.existsSync(options.file)) {
    log(colors.red, `❌ Error: El archivo "${options.file}" no existe`);
    process.exit(1);
  }

  // Leer el archivo
  let texto;
  try {
    texto = fs.readFileSync(options.file, 'utf-8');
  } catch (error) {
    log(colors.red, `❌ Error al leer el archivo: ${error.message}`);
    process.exit(1);
  }

  // Calcular basePath para resolver @import
  const basePath = path.dirname(path.resolve(options.file));

  // Ejecutar el comando
  try {
    switch (options.command) {
      case 'render':
        log(colors.blue, `\n📄 Renderizando ${options.file} a ${options.format.toUpperCase()}...\n`);
        
        let resultado;
        if (options.format === 'wikitext') {
          resultado = LBScript.renderToWikitext(texto, basePath);
        } else if (options.format === 'xml') {
          resultado = LBScript.renderToXML(texto, basePath);
        } else if (options.format === 'svg') {
          resultado = LBScript.renderToSVG(texto, basePath);
        } else if (options.format === 'python') {
          resultado = LBScript.renderToPython(texto, basePath);
        } else {
          resultado = LBScript.renderToHTML(texto, basePath);
        }

        if (options.output) {
          fs.writeFileSync(options.output, resultado);
          log(colors.green, `✅ Resultado guardado en ${options.output}`);
          
          // Ejecutar hooks post-renderizado
          const { config } = LBScript.parse(texto, basePath);
          
          if (config && config.hooks) {
            const { runHooks } = await import('./src/core/hooks.js');
            runHooks('afterRender', config, { 
              output: options.output,
              format: options.format,
              file: options.file
            });
          }
        } else {
          console.log(resultado);
        }
        break;

      case 'validate':
        log(colors.blue, `\n🔍 Validando ${options.file}...\n`);
        
        const validacion = LBScript.validate(texto, basePath);
        
        if (validacion.ok) {
          log(colors.green, '✅ El archivo es válido');
        } else {
          log(colors.red, '❌ Errores encontrados:');
          validacion.errors.forEach(error => {
            console.log(`   - ${error}`);
          });
          process.exit(1);
        }
        break;

      case 'tojson':
        log(colors.blue, `\n📦 Exportando ${options.file} a JSON...\n`);
        
        const json = LBScript.toJSON(texto, basePath);
        const jsonString = options.pretty 
          ? JSON.stringify(json, null, 2) 
          : JSON.stringify(json);

        if (options.output) {
          fs.writeFileSync(options.output, jsonString);
          log(colors.green, `✅ JSON guardado en ${options.output}`);
        } else {
          console.log(jsonString);
        }
        break;

      case 'topython':
        log(colors.blue, `\n🐍 Exportando ${options.file} a Python...\n`);
        
        const pythonData = LBScript.toPython(texto, basePath);

        if (options.output) {
          fs.writeFileSync(options.output, pythonData);
          log(colors.green, `✅ Python guardado en ${options.output}`);
        } else {
          console.log(pythonData);
        }
        break;

      case 'serve':
        log(colors.blue, `\n🌐 Iniciando servidor LAN...\n`);
        
        const { createLanServer } = await import('./src/core/lan-server.js');
        
        try {
          await createLanServer(options.file, {
            port: options.port,
            host: options.local ? '127.0.0.1' : '0.0.0.0',
            watch: !options.noReload,
            token: options.token
          });
        } catch (error) {
          log(colors.red, `❌ Error al iniciar servidor: ${error.message}`);
          process.exit(1);
        }
        break;

      case 'stats':
        log(colors.blue, `\n📊 Estadísticas de ${options.file}:\n`);

        const lines = texto.split('\n').length;
        const sizeBytes = Buffer.byteLength(texto, 'utf-8');
        const sizeKB = (sizeBytes / 1024).toFixed(2);

        // Contar bloques (líneas que empiezan con @)
        const blocks = (texto.match(/^@[a-zA-Z]+/gm) || []).length;

        // Contar placeholders {{ ... }}
        const placeholders = (texto.match(/\{\{.*?\}\}/g) || []).length;

        // Contar imports
        const imports = (texto.match(/^@import/gm) || []).length;

        // Medir tiempo de render
        const start = performance.now();
        LBScript.renderToHTML(texto, basePath);
        const end = performance.now();
        const renderTime = (end - start).toFixed(2);

        console.log(`   📏 Líneas: ${lines}`);
        console.log(`   📦 Bloques: ${blocks}`);
        console.log(`   📍 Placeholders: ${placeholders}`);
        console.log(`   📥 Imports: ${imports}`);
        console.log(`   💾 Tamaño: ${sizeKB} KB`);
        console.log(`   ⏱️  Tiempo de render: ${renderTime} ms\n`);
        break;

      default:
        log(colors.red, `❌ Comando desconocido: ${options.command}`);
        showHelp();
        process.exit(1);
    }
  } catch (error) {
    log(colors.red, `\n❌ Error: ${error.message}`);
    process.exit(1);
  }
}

main();