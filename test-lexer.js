import { lex } from './src/core/lexer.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

console.log("🛡️ Probando el Lexer Blindado (Versión Final)...\n");

// Bug #1: Personalización de símbolo
// NOTA: La primera línea DEBE usar '@' para declarar el cambio. 
// Luego, el resto del archivo puede usar '#'.
console.log("Bug #1 (Cambio de símbolo a #):");
const texto1 = `
@config { "simbolo": "#" }
#dato { "nombre": "Test" }
#mate { "vida": 100 }
`;
const bloques1 = lex(texto1, DEFAULT_TOKENS);
console.log("  Bloques encontrados:", bloques1.map(b => b.type));

// Bug #8: Llaves dentro de strings JSON
console.log("\nBug #8 (Llaves en string):");
const texto8 = `
@dato { "mensaje": "Hola {mundo} con llaves" }
`;
const bloques8 = lex(texto8, DEFAULT_TOKENS);
console.log("  Contenido:", bloques8[0].content);

// Bug #16: Símbolo de bloque dentro de strings JSON
console.log("\nBug #16 (Símbolo @ en string):");
const texto16 = `
@dato { "contacto": "Escribe a @soporte para ayuda" }
`;
const bloques16 = lex(texto16, DEFAULT_TOKENS);
console.log("  Contenido:", bloques16[0].content);