/**
 * lan-server.js - Servidor HTTP con hot-reload para LB Script
 * Fase 5: Servidor LAN + Puertos
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { render } from './renderer.js';

// Import dinámico de LBScript (evita circular dependency)
let LBScriptModule = null;
async function getLBScript() {
  if (!LBScriptModule) {
    const mod = await import('../index.js');
    LBScriptModule = mod.LBScript || mod.default;
  }
  return LBScriptModule;
}

/**
 * Crea y arranca un servidor LAN para servir archivos .lbsc renderizados.
 */
export async function createLanServer(filePath, options = {}) {
  const {
    port = 3000,
    host = '0.0.0.0',
    watch = true,
    token = null
  } = options;

  const absolutePath = path.resolve(filePath);
  
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`[LB Script] Archivo no encontrado: ${absolutePath}`);
  }

  // Cache del último renderizado
  let cachedHtml = null;
  let cachedMtime = null;
  let clients = [];

  /**
   * Renderiza el archivo (con caché si no cambió)
   */
  async function renderFile(format = 'html') {
    const stat = fs.statSync(absolutePath);
    
    if (watch && cachedHtml && cachedMtime && stat.mtimeMs === cachedMtime && format === 'html') {
      return cachedHtml;
    }

    const texto = fs.readFileSync(absolutePath, 'utf-8');
    const basePath = path.dirname(absolutePath);
    
    const LBScript = await getLBScript();
    const { ast, resolvedData, config } = LBScript.parse(texto, basePath);
    const result = render(ast, resolvedData, config, format);
    
    if (format === 'html' && watch) {
      cachedHtml = result;
      cachedMtime = stat.mtimeMs;
    }
    
    return result;
  }

  /**
   * Verifica autenticación si hay token
   */
  function checkAuth(req, res) {
    if (!token) return true;
    
    const authHeader = req.headers.authorization;
    if (!authHeader || authHeader !== `Bearer ${token}`) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return false;
    }
    return true;
  }

  /**
   * Inyecta script de hot-reload en el HTML
   */
  function injectHotReloadScript(html) {
    if (!watch) return html;
    
    const script = `
<script>
  const evtSource = new EventSource('/events');
  evtSource.onmessage = (event) => {
    if (event.data === 'reload') {
      console.log('[LB Script] Archivo modificado, recargando...');
      window.location.reload();
    }
  };
  evtSource.onerror = () => {
    console.log('[LB Script] Reconectando en 3s...');
    setTimeout(() => window.location.reload(), 3000);
  };
</script>`;
    
    return html.replace('</body>', `${script}\n</body>`);
  }

  const server = http.createServer((req, res) => {
    // Manejar errores no capturados en el handler
    const handleRequest = async () => {
      try {
        const url = new URL(req.url, `http://${req.headers.host}`);
        
        // SSE para hot-reload
        if (url.pathname === '/events') {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
          });
          res.write('data: connected\n\n');
          clients.push(res);
          req.on('close', () => {
            clients = clients.filter(c => c !== res);
          });
          return;
        }

        // Auth check
        if (!checkAuth(req, res)) return;

        // GET / → HTML renderizado
        if (url.pathname === '/') {
          let html = await renderFile('html');
          html = injectHotReloadScript(html);
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(html);
          return;
        }

        // GET /render?format=... → otros formatos
        if (url.pathname === '/render') {
          const format = url.searchParams.get('format') || 'html';
          const validFormats = ['html', 'wikitext', 'xml', 'svg', 'python'];
          
          if (!validFormats.includes(format)) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end(`Formato inválido. Usa: ${validFormats.join(', ')}`);
            return;
          }
          
          const content = await renderFile(format);
          const contentType = format === 'html' ? 'text/html' : 
                              format === 'xml' || format === 'svg' ? 'application/xml' :
                              format === 'python' ? 'text/x-python' : 'text/plain';
          
          res.writeHead(200, { 'Content-Type': `${contentType}; charset=utf-8` });
          res.end(content);
          return;
        }

        // GET /api/json → AST + datos resueltos
        if (url.pathname === '/api/json') {
          const texto = fs.readFileSync(absolutePath, 'utf-8');
          const basePath = path.dirname(absolutePath);
          const LBScript = await getLBScript();
          const json = LBScript.toJSON(texto, basePath);
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(json, null, 2));
          return;
        }

        // 404
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
      } catch (error) {
        console.error('[LB Script] Error en handler:', error);
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
        }
        res.end(`Error interno: ${error.message}`);
      }
    };

    handleRequest();
  });

  // Hot-reload: polling cada 1 segundo
  let watchInterval = null;
  if (watch) {
    watchInterval = setInterval(() => {
      try {
        const stat = fs.statSync(absolutePath);
        if (cachedMtime && stat.mtimeMs !== cachedMtime) {
          cachedMtime = stat.mtimeMs;
          cachedHtml = null;
          
          clients.forEach(client => {
            try { client.write('data: reload\n\n'); } catch (e) {}
          });
          
          console.log('[LB Script] 🔄 Archivo modificado, clientes notificados');
        }
      } catch (e) {}
    }, 1000);
  }

  return new Promise((resolve, reject) => {
    server.listen(port, host, () => {
      const interfaces = os.networkInterfaces();
      const localIPs = [];
      
      for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
          if (iface.family === 'IPv4' && !iface.internal) {
            localIPs.push(iface.address);
          }
        }
      }

      console.log(`\n🌐 LB Script Server iniciado`);
      console.log(`   📄 Archivo: ${absolutePath}`);
      console.log(`   🔗 Local: http://localhost:${port}`);
      
      if (host === '0.0.0.0' && localIPs.length > 0) {
        console.log(`   📡 LAN: http://${localIPs[0]}:${port}`);
      }
      
      if (token) {
        console.log(`   🔒 Auth: Bearer token activo`);
      }
      
      if (watch) {
        console.log(`   👁️  Hot-reload: activo (polling 1s)`);
      }
      
      console.log(`\n   Presiona Ctrl+C para detener\n`);
      
      resolve(server);
    });

    server.on('error', (err) => {
      console.error('[LB Script] Error del servidor:', err);
      reject(err);
    });
  });
}