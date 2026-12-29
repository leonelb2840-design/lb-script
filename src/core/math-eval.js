/**
 * math-eval.js - Evaluador matemático seguro (sin eval)
 * Fase 2: Cerebro de Datos y Matemáticas
 */

const FUNCIONES = {
  sqrt: Math.sqrt, pow: Math.pow, min: Math.min, max: Math.max,
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  round: Math.round, floor: Math.floor, ceil: Math.ceil, abs: Math.abs
};

const CONSTANTES = {
  PI: Math.PI, pi: Math.PI, 'π': Math.PI, E: Math.E, e: Math.E
};

/**
 * Evalúa una expresión matemática de forma segura usando Recursive Descent.
 * @param {string} expr - La expresión (ej: "100 - 25 * 2")
 * @param {string} seguridad - Nivel de seguridad ('strict', 'standard', 'extended')
 * @returns {number} - El resultado
 */
export function evaluateMath(expr, seguridad = 'standard') {
  if (typeof expr !== 'string') throw new Error("La expresión debe ser un string");
  
  expr = expr.replace(/\s+/g, '');
  if (expr === '') throw new Error("Expresión vacía");

  const tokens = expr.match(/(\d+\.?\d*|[\p{L}_π][\p{L}\p{N}_π]*|[+\-*/^(),])/gu) || [];
  let pos = 0;
  
  function parseExpression() {
    let result = parseTerm();
    while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
      const op = tokens[pos++];
      const right = parseTerm();
      if (op === '+') result += right;
      else result -= right;
    }
    return result;
  }

  function parseTerm() {
    let result = parseFactor();
    while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
      const op = tokens[pos++];
      const right = parseFactor();
      if (op === '*') result *= right;
      else {
        if (right === 0) throw new Error("División por cero");
        result /= right;
      }
    }
    return result;
  }

  function parseFactor() {
    if (pos < tokens.length && tokens[pos] === '-') {
      pos++;
      return -parsePower();
    }
    if (pos < tokens.length && tokens[pos] === '+') pos++;
    return parsePower();
  }

  function parsePower() {
    let result = parsePrimary();
    if (pos < tokens.length && tokens[pos] === '^') {
      pos++;
      const exponent = parsePower(); // ✅ Asociatividad derecha (Bug #4)
      result = Math.pow(result, exponent);
    }
    return result;
  }

  function parsePrimary() {
    const token = tokens[pos];
    
    if (!isNaN(parseFloat(token)) && isFinite(token)) {
      pos++;
      return parseFloat(token);
    }
    
    if (token === '(') {
      pos++; 
      const result = parseExpression();
      if (tokens[pos] !== ')') throw new Error("Falta paréntesis de cierre ')'");
      pos++; 
      return result;
    }

    // Función
    if (FUNCIONES[token.toLowerCase()]) {
      // ✅ BUG #5: Modo strict
      if (seguridad === 'strict') {
        throw new Error(`Función "${token}" no permitida en modo strict`);
      }

      pos++; 
      if (tokens[pos] !== '(') throw new Error(`Falta '(' después de ${token}`);
      pos++; 
      const args = [];
      if (tokens[pos] !== ')') {
        args.push(parseExpression());
        while (tokens[pos] === ',') {
          pos++; 
          args.push(parseExpression());
        }
      }
      if (tokens[pos] !== ')') throw new Error("Falta ')' en función");
      pos++; 

      // ✅ BUG #18: Validar argumentos
      const funcName = token.toLowerCase();
      if (funcName === 'sqrt' && args.length !== 1) throw new Error(`sqrt() requiere 1 argumento, recibió ${args.length}`);
      if ((funcName === 'min' || funcName === 'max') && args.length < 2) throw new Error(`${funcName}() requiere al menos 2 argumentos, recibió ${args.length}`);
      if (funcName === 'pow' && args.length !== 2) throw new Error(`pow() requiere 2 argumentos, recibió ${args.length}`);

      return FUNCIONES[funcName](...args);
    }

    const valorConstante = CONSTANTES[token] || CONSTANTES[token.toUpperCase()];
    if (valorConstante !== undefined) {
      pos++;
      return valorConstante;
    }

    throw new Error(`Token desconocido o inválido: "${token}"`);
  }

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error(`Expresión inválida cerca de "${tokens[pos]}"`);
  }
  return result;
}