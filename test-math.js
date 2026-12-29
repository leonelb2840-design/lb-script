import { evaluateMath } from './src/core/math-eval.js';

console.log("π * 2 =", evaluateMath("π * 2"));
console.log("100 - 25 * 2 =", evaluateMath("100 - 25 * 2")); // Debe dar 50
console.log("sqrt(16) + PI =", evaluateMath("sqrt(16) + PI")); // Debe dar ~7.14
console.log("min(10, 20, 5) =", evaluateMath("min(10, 20, 5)")); // Debe dar 5

try {
  evaluateMath("10 / 0");
} catch (e) {
  console.log("✅ Error capturado:", e.message);
}