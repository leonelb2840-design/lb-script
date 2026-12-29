/**
 * placeholder-replacer.js - Reemplaza placeholders con valores reales
 * Fase 3: Renderizador Dual (Con soporte de arrays)
 */

export function replacePlaceholders(content, resolvedData, ast, config) {
  if (!content) return '';

  // 1. Proteger placeholders escapados {{{ }}} con un marcador único
  const ESCAPE_START = '__LBSC_ESC_START__';
  const ESCAPE_END = '__LBSC_ESC_END__';
  content = content.replace(/\{\{\{\s*(.*?)\s*\}\}\}/g, ESCAPE_START + '$1' + ESCAPE_END);

  // 2. Reemplazo principal de placeholders {{ ... }}
  content = content.replace(/\{\{\s*(.*?)\s*\}\}/g, (match, inner) => {
    // Si está vacío, dejar intacto
    if (!inner.trim()) return match;
    
    let keyPath = inner;
    let fallback = null;

    // Soporte para fallback: {{ bloque.key ?? "valor" }}
    if (inner.includes('??')) {
      const parts = inner.split('??');
      keyPath = parts[0].trim();
      fallback = parts[1].trim().replace(/^["']|["']$/g, '');
    }

    // A. Funciones de traducción: {{ t("clave") }}
    if (keyPath.startsWith('t(') && keyPath.endsWith(')')) {
      const tKey = keyPath.slice(2, -1).replace(/^["']|["']$/g, '');
      const lang = config?.idioma || 'es';
      const translation = ast?.i18n?.[lang]?.[tKey];
      return translation !== undefined ? translation : tKey;
    }

    // B. Funciones de fecha/hora
    const now = new Date();
    if (keyPath === 'fecha()') return now.toLocaleDateString();
    if (keyPath === 'hora()') return now.toLocaleTimeString();
    if (keyPath === 'anio()') return now.getFullYear().toString();

    // C. Regla del Punto y Arrays: Soporta "bloque.clave" o "bloque.clave[0]"
    if (keyPath.includes('.') || keyPath.includes('[')) {
      const firstDotIndex = keyPath.indexOf('.');
      const block = keyPath.substring(0, firstDotIndex);
      const rest = keyPath.substring(firstDotIndex + 1);
      
      // Verificar si hay un índice de array
      const arrayMatch = rest.match(/^([^\[]+)\[(\d+)\]$/);
      
      let value = undefined;
      if (arrayMatch && resolvedData[block]) {
        const arrayKey = arrayMatch[1];
        const index = parseInt(arrayMatch[2], 10);
        if (Array.isArray(resolvedData[block][arrayKey])) {
          value = resolvedData[block][arrayKey][index];
        }
      } else if (resolvedData[block] && resolvedData[block][rest] !== undefined && resolvedData[block][rest] !== null) {
        value = resolvedData[block][rest];
      }
      
      if (value !== undefined) {
        return value;
      }
      
      return fallback !== null ? fallback : match;
    }

    // D. Sin punto: No es un dato de LB Script, dejar intacto (MediaWiki)
    return match;
  });

  // 3. Restaurar placeholders escapados
  content = content.replace(new RegExp(ESCAPE_START, 'g'), '{{ ');
  content = content.replace(new RegExp(ESCAPE_END, 'g'), ' }}');

  return content;
}