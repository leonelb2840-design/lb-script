function parseJSON(content, blockType) {
  try {
    return JSON.parse(`{${content}}`);
  } catch (error) {
    throw new Error(`[LB Script] Error en @${blockType}: JSON inválido. ${error.message}`);
  }
}

export function parseBlocks(blocks, tokens) {
  const ast = { meta: {}, mate: {}, dato: {}, i18n: null, secciones: [], estilos: [] };

  for (const block of blocks) {
    switch (block.type) {
      case 'meta':
        ast.meta = parseJSON(block.content, 'meta');
        break;
      case 'mate':
        Object.assign(ast.mate, parseJSON(block.content, 'mate'));
        break;
      case 'dato':
        Object.assign(ast.dato, parseJSON(block.content, 'dato'));
        break;
      case 'i18n':
        const i18nData = parseJSON(block.content, 'i18n');
        if (!ast.i18n) ast.i18n = i18nData;
        else {
          for (const lang in i18nData) {
            if (!ast.i18n[lang]) ast.i18n[lang] = i18nData[lang];
            else Object.assign(ast.i18n[lang], i18nData[lang]);
          }
        }
        break;
      case 'seccion':
      case 'section':
        let seccionName = block.name || `seccion_${ast.secciones.length + 1}`;
        if (block.name) {
          const duplicado = ast.secciones.find(s => s.name === block.name);
          if (duplicado) {
            console.warn(`[LB Script] Warning: Sección duplicada "${block.name}". Renombrando.`);
            seccionName = `${block.name}_2`;
          }
        }
        ast.secciones.push({ name: seccionName, content: block.content });
        break;
      case 'estilo':
      case 'style':
        ast.estilos.push(block.content);
        break;
      case 'config':
        break;
      default:
        console.warn(`[LB Script] Bloque desconocido ignorado: @${block.type}`);
    }
  }
  return ast;
}