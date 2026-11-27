---
title: Guía de Instalación, Variables de Entorno y Uso
tags:
  - installation
  - environment-variables
  - user-guide
  - quickstart
  - k-study
date: 2026-09-18
---

# 🚀 Guía de Instalación, Variables de Entorno y Uso

Esta nota proporciona las instrucciones completas para instalar, configurar claves de API opcionales, ejecutar concurrentemente y utilizar cada módulo de **K-Study Agent**.

Volver al [[00 - Indice K-Study Agent]] | Anterior: [[04 - API Backend y Prompt Engineering JSON]]

---

## 📋 Prerrequisitos

- **Node.js**: Versión `18.0.0` o superior (probado en Node `v24.18.0`).
- **NPM**: `v10` o `v11` (probado en npm `11.6.4`).
- **Navegador Web**: Chrome, Edge, Safari o Firefox con soporte para la Web Speech API.

---

## 📥 1. Instalación Rápida

Abre PowerShell y navega a la carpeta del proyecto:

```powershell
Set-Location "C:\Users\57301\.gemini\antigravity\scratch\k-study-agent"
npm install
```

---

## ⚙️ 2. Configuración del Archivo `.env`

El proyecto incluye un archivo `.env` en la raíz. Puedes editarlo para suministrar tus claves de inteligencia artificial preferidas:

```env
# Puerto del servidor backend Express
PORT=3001

# Opcional: Clave de Google Gemini (recomendado para gemini-1.5-flash)
GEMINI_API_KEY=

# Opcional: Clave de OpenAI (para gpt-4o-mini con json_object)
OPENAI_API_KEY=
```

> [!TIP]
> **Modo Autónomo sin Claves**: Si dejas las claves vacías, el sistema no fallará ni mostrará errores; activará automáticamente el motor lingüístico local incorporado que detecta partículas y conjugaciones reales en coreano.

---

## 🚀 3. Comandos de Ejecución

### Iniciar Frontend y Backend Juntos (Recomendado)
```powershell
npm run dev
```
Este comando utiliza `concurrently` para lanzar simultáneamente:
- 🔵 **Backend Express**: `http://localhost:3001`
- 🟣 **Frontend Vite**: `http://localhost:5174`

Abre tu navegador en:
👉 **[http://localhost:5174](http://localhost:5174)**

### Otros Scripts Útiles
- `npm run dev:server`: Inicia únicamente el servidor Express con reinicio automático (`tsx watch`).
- `npm run dev:client`: Inicia únicamente el cliente Vite.
- `npm run build`: Compila y valida los tipos de TypeScript con `tsc -b` y genera el paquete de producción en `dist/`.
- `npm run preview`: Previsualiza la versión compilada de producción.

---

## 📖 4. Guía de Uso de la Plataforma

### A. Conversación hablada y corrección en vivo (Pestaña "Chat")
1. Selecciona un escenario situacional en la barra superior (ej. *Cafetería en Seúl*, *Compras* o *Diálogo Libre*).
2. Escribe una oración en español o coreano en el campo inferior, usa el micrófono para dictar en español o utiliza uno de los botones de prueba rápida:
   - Haz clic en `⚡ Probar error: "나 사과 먹다"` para ver la corrección en acción.
3. Observa cómo la IA responde como una conversación tipo WhatsApp:
  - La burbuja principal del tutor aparece en español y coincide con el texto que puede leer la voz.
   - Si hubo un error, aparecerá la **caja destacada en amarillo/verde** con:
     `💡 Consejo gramatical: [explicación didáctica]`
  - Debajo verás la frase coreana como material de práctica.
4. Mantén activado **Tutor habla** para que cada respuesta nueva se reproduzca en español. Usa **Hablar** para repetir una respuesta concreta.
5. Pulsa **Modelo** para oír la frase coreana y **Practicar** para hablarla al micrófono y recibir evaluación.
6. Si el navegador solicita permiso de micrófono, acéptalo. Chrome y Edge suelen ofrecer la compatibilidad más completa.

### B. Mazo de Flashcards Inteligentes (Pestaña "Flashcards")
1. Puedes estudiar las tarjetas interactivas de una en una (*Modo Estudio*) o verlas en cuadrícula (*Modo Todas*).
2. **Haz clic sobre la tarjeta para voltearla** en 3D y descubrir el significado, oraciones de ejemplo y notas gramaticales.
3. Califica tu dominio con los botones: *Por aprender*, *Repasando* o *¡Dominada!*.
4. Si has estado chateando y cometiendo errores, pulsa el botón **"✨ Generar Flashcards con IA"**: el sistema creará nuevas tarjetas adaptadas a tus fallas y las sumará a tu mazo.

### C. Lecturas Adaptativas (Pestaña "Lecturas")
1. Selecciona tu nivel TOPIK en la barra superior (*Principiante* o *Intermedio*).
2. Lee el texto coreano y escucha la narración con el botón **"Escuchar Lectura"**.
3. Consulta el desglose del vocabulario clave.
4. Responde las preguntas del cuestionario interactivo para poner a prueba tu comprensión y recibir explicaciones pedagógicas inmediatas.

---

## 🔗 Volver al Inicio
Volver al mapa general de notas: [[00 - Indice K-Study Agent]]
