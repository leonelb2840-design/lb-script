import { mergeTokens, DEFAULT_TOKENS } from './src/core/tokens.js';

console.log("--- Tokens por defecto ---");
console.log(DEFAULT_TOKENS);

console.log("\n--- Probando personalización válida ---");
const configValida = {
  simbolos: {
    bloque: '#',
    placeholderInicio: '<<',
    placeholderFin: '>>',
    expresion: 'calc '
  }
};
console.log(mergeTokens(configValida));

console.log("\n--- Probando personalización INVÁLIDA (debe fallar) ---");
try {
  const configInvalida = {
    simbolos: {
      bloque: 'abc', // Error: más de 1 char y alfanumérico
      expresion: '='  // Error: no termina en espacio
    }
  };
  mergeTokens(configInvalida);
} catch (error) {
  console.log("✅ Error capturado correctamente:", error.message);
}