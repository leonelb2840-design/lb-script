/**
 * placeholder-replacer.js - Reemplaza placeholders con valores reales
 * Fase 3: Renderizador Dual
 */

/**
 * Reemplaza todos los placeholders en un string de contenido.
 * @param {string} content - El contenido crudo de la sección
 * @param {Object} resolvedData - Datos resueltos de la Fase 2 ({ dato, mate })
 * @param {Object} ast - El AST completo (para acceder a i18n)
 * @param {Object} config - Configuración del archivo (para saber el idioma)
 * @returns {string} - El contenido con los valores inyectados
 */
export function replacePlaceholders(content, resolvedData, ast, config) {
  if (!content) return '';

  // 1. Proteger placeholders escapados {{{ }}} con un marcador único
  const ESCAPE_START = '__LBSC_ESC_START__';
  const ESCAPE_END = '__LBSC_ESC_END__';
  content = content.replace(/\{\{\{\s*(.*?)\s*\}\}\}/g, ESCAPE_START + '$1' + ESCAPE_END);

  // 2. Reemplazo principal de placeholders {{ ... }}
  content = content.replace(/\{\{\s*(.*?)\s*\}\}/g, (match, inner) => {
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

    // C. Regla del Punto: Solo resolver si hay un punto (ej: mate.vida)
    if (keyPath.includes('.')) {
      const [block, key] = keyPath.split('.');
      
      if (resolvedData[block] && resolvedData[block][key] !== undefined && resolvedData[block][key] !== null) {
return resolvedData[block][key];
      }
      
      // Si no existe, usar fallback o dejar el placeholder original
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