import { evaluateMath } from './src/core/math-eval.js';

try {
  const result = evaluateMath("999999999999999999999 * 999999999999999999999");
  console.log("Resultado:", result);
  console.log("Es finito?", isFinite(result));
} catch (e) {
  console.log("Error capturado:", e.message);
}