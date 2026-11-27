---
title: Arquitectura y Flujo de Agentes
tags:
  - arquitectura
  - fullstack
  - react
  - express
  - k-study
date: 2026-09-18
---

# 🏛️ Arquitectura y Flujo de Agentes

Esta nota detalla la estructura modular de **K-Study Agent**, el desacoplamiento cliente-servidor y el ciclo de vida de los mensajes procesados por los agentes de IA.

Volver al [[00 - Indice K-Study Agent]] | Siguiente: [[02 - Agente Conversacional y Correccion Gramatical]]

---

## 🗺️ Diagrama de Arquitectura del Sistema

```mermaid
graph TD
    User([Estudiante / Usuario]) <-->|Interacción Web| Client[Frontend React + Tailwind]
    
    subgraph Frontend [Puerto 5174 - Vite Client]
        Client --> ChatUI[ChatView: Burbujas tipo WhatsApp + Corrección]
        Client --> FlashcardUI[FlashcardsView: Giro 3D + Generador IA]
        Client --> ReadingUI[ReadingsView: Textos TOPIK + Quiz]
        Client --> Voice[Web Speech API: es-ES / ko-KR]
        Voice --> Dictation[Dictado es-ES y práctica ko-KR]
    end
    
    Client <-->|Proxy HTTP /api| Server[Backend Express - Puerto 3001]
    
    subgraph Backend [Node.js + TypeScript]
        Server --> Router[/api/chat, /api/pronunciation, /api/flashcards, /api/readings]
        Router --> Orchestrator[aiAgent.ts - Orquestador IA]
        
        Orchestrator -->|1. Si hay clave GEMINI_API_KEY| Gemini[Google Gemini 1.5 Flash JSON Output]
        Orchestrator -->|2. Si hay clave OPENAI_API_KEY| OpenAI[OpenAI GPT-4o-mini JSON Mode]
        Orchestrator -->|3. Respaldo Autónomo| LocalEngine[Motor Lingüístico Coreano: grammarRules.ts]
    end
    
    Server --> Storage[(Memoria / Persistencia LocalStorage)]
```

---

## 📂 Organización de Archivos del Proyecto

Ubicación del código fuente: `C:\Users\57301\.gemini\antigravity\scratch\k-study-agent`

```
k-study-agent/
├── server/                               # 🖥️ Servidor Backend
│   ├── data/
│   │   ├── initialCards.ts               # Colección de flashcards base
│   │   └── grammarRules.ts               # Reglas gramaticales de partículas y verbos
│   ├── aiAgent.ts                        # Integración Gemini/OpenAI y motor lingüístico
│   └── index.ts                          # Endpoints Express (/api/chat, /api/pronunciation...)
├── src/                                  # 💻 Cliente Frontend
│   ├── components/
│   │   ├── Navbar.tsx                    # Barra de navegación y selector de nivel
│   │   ├── ChatView.tsx                  # Chat WhatsApp, voz, dictado y corrección
│   │   ├── FlashcardsView.tsx            # Tarjetas 3D con giro interactivo
│   │   └── ReadingsView.tsx              # Lecturas graduadas por nivel y cuestionarios
│   ├── services/
│   │   └── api.ts                        # Cliente de consumo fetch al backend
│   ├── types.ts                          # Tipos e interfaces TypeScript
│   ├── App.tsx                           # Estado global, conversación hablada y orquestación
│   └── index.css                         # Estilos Tailwind v4 y perspectiva 3D
├── index.html                            # Plantilla con fuentes Noto Sans KR y Outfit
├── package.json                          # Scripts concurrentes y dependencias
├── tsconfig.json                         # Configuración de compilación TS
└── vite.config.ts                        # Configuración con proxy hacia Express (3001)
```

---

## 🔁 Ciclo de Vida de una Petición de Chat

1. **Captura del Mensaje**: El usuario escribe un texto en coreano o español en `ChatView.tsx`.
2. **Contextualización**: El cliente recopila los últimos 8 mensajes del historial para no perder el hilo de la conversación.
3. **Llamada a la API**: Se despacha una petición `POST /api/chat` con `{ message, history, scenario }`.
4. **Evaluación Gramatical en el Agente**:
   - Se analiza si existen errores de partículas (`은/는`, `이/가`, `을/를`), conjugación (forma de diccionario `~다` vs `~아요/어요`) o niveles de cortesía.
5. **Generación de JSON Estricto**: El agente responde obligatoriamente con el esquema:
   ```json
   {
     "correccion": "💡 Consejo gramatical: [explicación del error o null]",
     "respuesta_coreano": "[respuesta en coreano]",
     "romanizacion": "[romanización]",
     "traduccion_espanol": "[traducción]",
     "vocabulario_destacado": [...]
   }
   ```
6. **Conversación hablada**:
  - `traduccion_espanol` se convierte en la burbuja principal del tutor.
  - `speechSynthesis` reproduce esa misma respuesta con idioma `es-ES` si `voiceEnabled` está activo.
  - `respuesta_coreano` se muestra debajo como frase de práctica y se reproduce con el botón **Modelo**.
7. **Renderizado Reactivo**:
   - Si `correccion !== null`, se dibuja la **caja destacada en amarillo/verde** justo encima de la respuesta en coreano.
   - Se renderiza el texto en coreano con tipografía limpia y botón de pronunciación por voz nativa.

---

## 🔗 Enlaces Relacionados
- Cómo funciona el motor de corrección gramatical: [[02 - Agente Conversacional y Correccion Gramatical]]
- Cómo se implementa el backend y el prompt JSON: [[04 - API Backend y Prompt Engineering JSON]]
- Decisiones y evolución de voz: [[06 - Evolucion Tecnica Voz y Conversacion]]
