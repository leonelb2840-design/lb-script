import { lex } from './src/core/lexer.js';
import { DEFAULT_TOKENS } from './src/core/tokens.js';

console.log("🛡️ Probando el nuevo Lexer Blindado...\n");

// Bug #1: Personalización de símbolo
console.log("Bug #1 (Símbolo #):");
const texto1 = `
#config { "simbolo": "#" }
#dato { "nombre": "Test" }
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