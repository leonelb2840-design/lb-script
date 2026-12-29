import { parseMarkdown } from './src/core/md-parser.js';

const texto = `
# Personaje Principal
Este es el **Impostor** de color *rojo*.
Tiene una habilidad especial: [Ver detalles](https://ejemplo.com)

### Estadísticas
- Vida: 100
- Daño: 25
`;

console.log(parseMarkdown(texto));