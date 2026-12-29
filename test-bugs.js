import { replacePlaceholders } from './src/core/placeholder-replacer.js';

const resolvedData = {
  dato: { nombre: "Impostor", vacio: null }
};

console.log("Vacío:", replacePlaceholders("{{ }}", {}, {}, {}));
console.log("Espacios:", replacePlaceholders("{{  dato.nombre  }}", resolvedData, {}, {}));
console.log("Null:", replacePlaceholders("{{ dato.vacio }}", resolvedData, {}, {}));