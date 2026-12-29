#!/usr/bin/env node

/**
 * cli.js - Interfaz de línea de comandos para LB Script
 * Fase 4: Empaquetado y Developer Experience
 * 
 * Uso:
 *   node cli.js render ejemplo.lbsc
 *   node cli.js render ejemplo.lbsc --format wikitext
 *   node cli.js render ejemplo.lbsc --format xml
 *   node cli.js render ejemplo.lbsc --format svg
 *   node cli.js validate ejemplo.lbsc
 *   node cli.js tojson ejemplo.lbsc
 *   node cli.js tojson ejemplo.lbsc --output datos.json
 */

import fs from 'node:fs';
import path from 'node:path';
import LBScript from './src/index.js';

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
  console.log('  render <archivo>           Renderiza el archivo a HTML, Wikitext, XML o SVG');
  console.log('  validate <archivo>         Valida la sintaxis del archivo');
  console.log('  tojson <archivo>           Exporta el AST y datos resueltos a JSON');
  console.log('  help                       Muestra esta ayuda\n');
  
  log(colors.yellow, 'OPCIONES:');
  console.log('  --format <html|wikitext|xml|svg>  Formato de salida (default: html)');
  console.log('  --output <archivo>                Guarda el resultado en un archivo');
  console.log('  --pretty                          Formatea el JSON con indentación\n');
  
  log(colors.yellow, 'EJEMPLOS:');
  console.log('  node cli.js render ejemplo.lbsc');
  console.log('  node cli.js render ejemplo.lbsc --format wikitext');
  console.log('  node cli.js render ejemplo.lbsc --format svg --output icono.svg');
  console.log('  node cli.js render ejemplo.lbsc --output pagina.html');
  console.log('  node cli.js validate ejemplo.lbsc');
  console.log('  node cli.js tojson ejemplo.lbsc --output datos.json --pretty\n');
}

function parseArgs(args) {
  const result = {
    command: null,
    file: null,
    format: 'html',
    output: null,
    pretty: false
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
    } else if (!result.command) {
      result.command = arg;
    } else if (!result.file) {
      result.file = arg;
    }
  }

  return result;
}

function main() {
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

  // Verificar que el archivo existe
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
        } else {
          resultado = LBScript.renderToHTML(texto, basePath);
        }

        if (options.output) {
          fs.writeFileSync(options.output, resultado);
          log(colors.green, `✅ Resultado guardado en ${options.output}`);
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