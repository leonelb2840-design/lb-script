/**
 * data-resolver.js - Resuelve variables, referencias y matemáticas
 * Fase 2: Cerebro de Datos y Matemáticas
 */

import { evaluateMath } from './math-eval.js';

// ✅ BUG #5: Aceptar config como parámetro
export function resolveData(ast, config = {}) {
  const resolved = { dato: {}, mate: {} };
  const resolving = new Set();
  const MAX_DEPTH = 10;

  function getRawValue(block, key) {
    if (block === 'dato' && ast.dato) return ast.dato[key];
    if (block === 'mate' && ast.mate) return ast.mate[key];
    return undefined;
  }

  function resolveKey(block, key, depth = 0) {
    if (depth > MAX_DEPTH) {
      throw new Error(`[LB Script] Referencia demasiado profunda o circular en "${block}.${key}"`);
    }

    const cacheKey = `${block}.${key}`;
    
    if (resolved[block][key] !== undefined) return resolved[block][key];
    
    if (resolving.has(cacheKey)) {
      throw new Error(`[LB Script] Referencia circular detectada en "${cacheKey}"`);
    }

    resolving.add(cacheKey);

    let rawValue = getRawValue(block, key);
    if (rawValue === undefined) {
      throw new Error(`[LB Script] Referencia "${cacheKey}" no existe`);
    }

    if (typeof rawValue === 'string' && rawValue.startsWith('= ')) {
      let expr = rawValue.substring(2);

      expr = expr.replace(/\{\{\s*(mate|dato)\.([\p{L}\p{N}_π]+)\s*\}\}/gu, (match, b, k) => {
        const val = resolveKey(b, k, depth + 1);
        if (typeof val !== 'number') throw new Error(`[LB Script] Valor no numérico en "${b}.${k}"`);
        return val;
      });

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
        // ✅ BUG #5: Pasar el nivel de seguridad a evaluateMath
        // ✅ BUG #19: Validar overflow/NaN
        const result = evaluateMath(expr, config.seguridad || 'standard');
        if (!isFinite(result)) {
          throw new Error(`Resultado inválido (overflow o NaN)`);
        }
        resolved[block][key] = result;
      } catch (e) {
        throw new Error(`[LB Script] Error matemático en "${cacheKey}": ${e.message}`);
      }
    } else {
      resolved[block][key] = rawValue;
    }

    resolving.delete(cacheKey);
    return resolved[block][key];
  }

  if (ast.dato) {
    for (const key of Object.keys(ast.dato)) {
      resolveKey('dato', key);
    }
  }

  if (ast.mate) {
    for (const key of Object.keys(ast.mate)) {
      resolveKey('mate', key);
    }
  }

  return resolved;
}