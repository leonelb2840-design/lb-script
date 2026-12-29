/**
 * tokens.js - Diccionario base y gestor de personalización de LB Script Compact
 * Fase 1: Núcleo del Parser
 */

// 1. Diccionario base interlingüe (Raíces latinas/griegas y variantes comunes)
export const BASE_KEYWORDS = {
  config: ['config', 'konfig', 'cfg', 'ajustes', 'setting', 'configuracion'],
  mate: ['mat', 'math', 'mate', 'calc', 'calculo', 'number', 'calculos'],
  seccion: ['sek', 'sec', 'seccion', 'section', 'content', 'contenido'],
  estilo: ['stil', 'style', 'estilo', 'css', 'design', 'diseno'],
  dato: ['dat', 'data', 'dato', 'var', 'variable', 'value', 'valores'],
  meta: ['meta', 'metadata', 'metadatos', 'info', 'informacion'],
  i18n: ['i18n', 'lang', 'language', 'idioma', 'traduccion', 'translations']
};

// 2. Símbolos por defecto
export const BASE_SYMBOLS = {
  bloque: '@',
  expresion: '= ',
  placeholderInicio: '{{',
  placeholderFin: '}}'
};

// 3. Objeto de tokens por defecto (se exporta para uso inmediato)
export const DEFAULT_TOKENS = {
  keywords: BASE_KEYWORDS,
  symbols: BASE_SYMBOLS
};

/**
 * Valida que los símbolos personalizados cumplan la Regla de Legibilidad
 * @param {Object} symbols - Objeto de símbolos del usuario
 * @returns {boolean} - True si es válido
 */
function validateSymbols(symbols) {
  // Regla 1: Símbolo de bloque (1 carácter no alfanumérico)
  if (symbols.bloque) {
    if (symbols.bloque.length !== 1 || /[a-zA-Z0-9]/.test(symbols.bloque)) {
      throw new Error(`[LB Script] Símbolo de bloque inválido: "${symbols.bloque}". Debe ser 1 carácter no alfanumérico (ej: @, #, !).`);
    }
  }

  // Regla 2: Placeholders (1 o 2 caracteres)
  if (symbols.placeholderInicio && symbols.placeholderInicio.length > 2) {
    throw new Error(`[LB Script] "placeholderInicio" inválido: "${symbols.placeholderInicio}". Máximo 2 caracteres.`);
  }
  if (symbols.placeholderFin && symbols.placeholderFin.length > 2) {
    throw new Error(`[LB Script] "placeholderFin" inválido: "${symbols.placeholderFin}". Máximo 2 caracteres.`);
  }

  // Regla 3: Operador de expresión (debe terminar en espacio)
  if (symbols.expresion && !symbols.expresion.endsWith(' ')) {
    throw new Error(`[LB Script] Operador de expresión inválido: "${symbols.expresion}". Debe terminar con un espacio (ej: "= ", "calc ").`);
  }

  return true;
}

/**
 * Fusiona la configuración del usuario con los tokens por defecto.
 * @param {Object} userConfig - El JSON extraído del bloque @config
 * @returns {Object} - Los tokens finales actualizados
 */
export function mergeTokens(userConfig) {
  // Clonamos los tokens por defecto para no mutar el original
  const finalTokens = {
    keywords: { ...BASE_KEYWORDS },
    symbols: { ...BASE_SYMBOLS }
  };

  if (!userConfig || !userConfig.simbolos) {
    return finalTokens;
  }

  // Validar antes de aplicar
  validateSymbols(userConfig.simbolos);

  // Sobrescribir símbolos si el usuario los definió
  Object.assign(finalTokens.symbols, userConfig.simbolos);

  // Opcional: Aquí podríamos permitir sobrescribir keywords en el futuro
  // if (userConfig.keywords) { ... }

  return finalTokens;
}