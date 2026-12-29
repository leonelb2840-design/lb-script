/**
 * import-resolver.js - Resuelve @import con caché de archivos
 * Fase 4: Empaquetado y Optimización
 */

import fs from 'node:fs';
import path from 'node:path';

// Caché para evitar lecturas de disco duplicadas
const fileCache = new Map();

/**
 * Resuelve todos los @import en un texto, fusionando los contenidos.
 * @param {string} text - Contenido del archivo principal
 * @param {string} basePath - Ruta base para resolver imports relativos
 * @param {Set} importStack - Pila para detectar imports circulares
 * @returns {string} - Texto completo con todos los imports inyectados
 */
export function resolveImports(text, basePath = process.cwd(), importStack = new Set()) {
  // Regex para encontrar @import "ruta.lbsc"
  const importRegex = /@import\s+"([^"]+)"/g;
  
  return text.replace(importRegex, (match, importPath) => {
    // Resolver ruta absoluta
    const absolutePath = path.resolve(basePath, importPath);
    
    // 1. Detectar import circular
    if (importStack.has(absolutePath)) {
      throw new Error(`[LB Script] Import circular detectado: ${importPath}`);
    }
    
    // 2. Usar caché si ya fue leído
    if (fileCache.has(absolutePath)) {
      return fileCache.get(absolutePath);
    }
    
    // 3. Leer archivo
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`[LB Script] Archivo importado no encontrado: ${absolutePath}`);
    }
    
    let importedText = fs.readFileSync(absolutePath, 'utf-8');
    
    // 4. Resolver imports anidados (recursivamente)
    importStack.add(absolutePath);
    importedText = resolveImports(importedText, path.dirname(absolutePath), importStack);
    importStack.delete(absolutePath);
    
    // 5. Guardar en caché y retornar
    fileCache.set(absolutePath, importedText);
    return importedText;
  });
}

/**
 * Limpia la caché de archivos importados.
 * Útil en entornos de desarrollo/watch mode.
 */
export function clearImportCache() {
  fileCache.clear();
}