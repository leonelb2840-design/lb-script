/**
 * data-resolver.js - Resuelve variables, referencias y matemáticas
 * Fase 2: Cerebro de Datos y Matemáticas
 */

import { evaluateMath } from './math-eval.js';

export function resolveData(ast) {
  const resolved = { dato: {}, mate: {} };
  const resolving = new Set(); // Para detectar referencias circulares
  const MAX_DEPTH = 10;

  /**
   * Obtiene el valor crudo de un bloque
   */
  function getRawValue(block, key) {
    if (block === 'dato' && ast.dato) return ast.dato[key];
    if (block === 'mate' && ast.mate) return ast.mate[key];
    return undefined;
  }

  /**
   * Resuelve una key específica de forma recursiva
   */
  function resolveKey(block, key, depth = 0) {
    // Regla 1.5: Límite de profundidad
    if (depth > MAX_DEPTH) {
      throw new Error(`[LB Script] Referencia demasiado profunda o circular en "${block}.${key}"`);
    }

    const cacheKey = `${block}.${key}`;
    
    // Si ya lo resolvimos, lo devolvemos del caché
    if (resolved[block][key] !== undefined) return resolved[block][key];
    
    // Si está en proceso de resolución, es un bucle (A=B, B=A)
    if (resolving.has(cacheKey)) {
      throw new Error(`[LB Script] Referencia circular detectada en "${cacheKey}"`);
    }

    resolving.add(cacheKey);

    let rawValue = getRawValue(block, key);
    if (rawValue === undefined) {
      throw new Error(`[LB Script] Referencia "${cacheKey}" no existe`);
    }

    // Si es una expresión matemática (empieza con "= ")
    if (typeof rawValue === 'string' && rawValue.startsWith('= ')) {
      let expr = rawValue.substring(2);

      // 1. Reemplazar placeholders explícitos {{ bloque.key }}
      expr = expr.replace(/\{\{\s*(mate|dato)\.([\p{L}\p{N}_π]+)\s*\}\}/gu, (match, b, k) => {
        const val = resolveKey(b, k, depth + 1);
        if (typeof val !== 'number') throw new Error(`[LB Script] Valor no numérico en "${b}.${k}"`);
        return val;
      });

      // 2. Reemplazar referencias directas (estilo Excel)
      expr = expr.replace(/\b([\p{L}_π][\p{L}\p{N}_π]*)\b/gu, (match, word) => {
        if (!isNaN(parseFloat(word))) return word;
        if (ast.mate && word in ast.mate && word !== key) {
          const val = resolveKey('mate', word, depth + 1);
          return typeof val === 'number' ? val : match;
        }
        if (ast.dato && word in ast.dato) {
          const val = resolveKey('dato', word, depth + 1);
          return typeof val === 'number' ? val : match;
        }
        return match;
      });

      try {
        const result = evaluateMath(expr);
        if (!isFinite(result)) {
          throw new Error(`Resultado inválido (overflow o NaN)`);
        }
        resolved[block][key] = result;
      } catch (e) {
        throw new Error(`[LB Script] Error matemático en "${cacheKey}": ${e.message}`);
      }
    } else {
      // Valor estático (número, string, boolean)
      resolved[block][key] = rawValue;
    }

    resolving.delete(cacheKey);
    return resolved[block][key];
  }

  // 1. Resolver primero los @dato (suelen ser la base)
  if (ast.dato) {
    for (const key of Object.keys(ast.dato)) {
      resolveKey('dato', key);
    }
  }

  // 2. Resolver los @mate (dependen de @dato o de otros @mate)
  if (ast.mate) {
    for (const key of Object.keys(ast.mate)) {
      resolveKey('mate', key);
    }
  }

  return resolved;
}