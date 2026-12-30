/**
 * hooks.js - Sistema de hooks post-renderizado para LB Script
 * Fase 6: Automatización segura
 */

import { execSync } from 'node:child_process';

/**
 * Valida que un hook sea seguro de ejecutar.
 * Solo permite hooks definidos en @config, nunca en datos de usuario.
 * @param {string} hook - Comando a ejecutar
 * @param {Object} config - Configuración del archivo
 * @returns {boolean} - True si es seguro
 */
function validateHook(hook, config) {
  // Solo permitir si está en config.hooks
  if (!config || !config.hooks) return false;
  
  // Verificar que el hook esté en la lista blanca de config
  const allowedHooks = Object.values(config.hooks);
  return allowedHooks.includes(hook);
}

/**
 * Ejecuta un hook post-renderizado.
 * @param {string} hookName - Nombre del hook (ej: 'afterRender')
 * @param {Object} config - Configuración del archivo
 * @param {Object} context - Contexto de ejecución (output, format, etc.)
 * @returns {string} - Salida del comando
 */
export function executeHook(hookName, config, context = {}) {
  if (!config || !config.hooks || !config.hooks[hookName]) {
    return null;
  }

  const hook = config.hooks[hookName];
  
  // Validar seguridad
  if (!validateHook(hook, config)) {
    throw new Error(`[LB Script] Hook no autorizado: ${hook}`);
  }

  // Reemplazar placeholders en el comando
  let command = hook;
  for (const [key, value] of Object.entries(context)) {
    command = command.replace(new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g'), value);
  }

  console.log(`[LB Script] 🔧 Ejecutando hook "${hookName}": ${command}`);

  try {
    const output = execSync(command, { 
      encoding: 'utf-8',
      timeout: 30000, // 30 segundos máximo
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    console.log(`[LB Script] ✅ Hook "${hookName}" ejecutado correctamente`);
    return output;
  } catch (error) {
    console.error(`[LB Script] ❌ Error en hook "${hookName}":`, error.message);
    throw new Error(`Hook "${hookName}" falló: ${error.message}`);
  }
}

/**
 * Ejecuta todos los hooks disponibles para un evento.
 * @param {string} eventName - Nombre del evento
 * @param {Object} config - Configuración
 * @param {Object} context - Contexto
 */
export function runHooks(eventName, config, context = {}) {
  if (!config || !config.hooks) return;

  const hooks = config.hooks;
  
  for (const [hookName, hook] of Object.entries(hooks)) {
    if (hookName.startsWith(eventName)) {
      try {
        executeHook(hookName, config, context);
      } catch (error) {
        // No detener la ejecución si un hook falla
        console.warn(`[LB Script] ⚠️ Hook "${hookName}" falló, continuando...`);
      }
    }
  }
}