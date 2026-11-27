---
title: API Backend y Prompt Engineering JSON
tags:
  - api
  - json-schema
  - prompt-engineering
  - gemini
  - openai
  - express
  - k-study
date: 2026-09-18
---

# 📡 API Backend y Prompt Engineering JSON

Esta nota documenta la especificación de los endpoints del servidor Express en `server/index.ts`, la estructura estricta del esquema JSON de salida y las técnicas de Prompt Engineering aplicadas a Gemini y OpenAI.

Volver al [[00 - Indice K-Study Agent]] | Anterior: [[03 - Generacion de Flashcards y Evaluacion Adaptativa]] | Siguiente: [[05 - Guia de Instalacion, Variables de Entorno y Uso]]

---

## 📋 Endpoints de la API REST

| Método | Ruta | Descripción | Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Estado del servidor y proveedor de IA activo. | Ninguno |
| `POST` | `/api/chat` | Diálogo conversacional con corrección en vivo. | `{ message, history, scenario }` |
| `POST` | `/api/pronunciation` | Compara una frase objetivo con la transcripción del micrófono. | `{ expectedText, transcript }` |
| `GET` | `/api/flashcards` | Recupera las tarjetas de estudio activas. | Ninguno |
| `POST` | `/api/flashcards/generate` | Genera nuevas flashcards según temas o errores. | `{ topic }` |
| `POST` | `/api/readings/adaptive` | Devuelve lecturas graduadas y cuestionario TOPIK. | `{ level }` |

---

## 🎯 Prompt del Sistema para Salida Estructurada en JSON

El orquestador (`server/aiAgent.ts`) inyecta el siguiente meta-prompt a los modelos de lenguaje:

```text
Eres "K-Study Agent", un tutor nativo de coreano altamente pedagógico, amigable y paciente.
Tu objetivo es ayudar al usuario a practicar conversación del día a día en coreano y perfeccionar su gramática.

INSTRUCCIONES CLAVE:
1. Revisa detenidamente el mensaje del usuario en coreano o español.
2. Si el usuario cometió algún error gramatical (partículas como 은/는 vs 이/가, 을/를, conjugaciones, honoríficos o formalidad), debes proveer una corrección constructiva en español.
3. Si el mensaje es totalmente correcto o es un saludo básico sin errores, el campo "correccion" debe ser null.
4. Responde en coreano natural, educado (estilo 존댓말 ~아요/어요) y apropiado para el nivel del usuario.
5. Mantén la conversación fluida haciendo una pregunta de seguimiento en coreano para invitar a seguir practicando.
6. SIEMPRE debes responder ÚNICAMENTE con un objeto JSON válido con la siguiente estructura exacta:

{
  "correccion": "💡 Consejo gramatical: [explicación detallada del error y cómo corregirlo, o null si no hubo errores]",
  "respuesta_coreano": "[tu respuesta en coreano]",
  "romanizacion": "[pronunciación romanizada de tu respuesta en coreano]",
  "traduccion_espanol": "[traducción al español de tu respuesta]",
  "vocabulario_destacado": [
    { "palabra": "단어", "romanizacion": "daneo", "significado": "palabra" }
  ],
  "nivel_detectado": "Principiante | Intermedio | Avanzado"
}
```

---

## 🔒 Mecanismos de Forzado JSON en Modelos LLM

### Respuesta de pronunciación

`POST /api/pronunciation` devuelve:

```json
{
  "transcripcion": "안녕하세요",
  "evaluacion": "La transcripción coincide con la frase objetivo.",
  "pronunciacion_correcta": "Annyeonghaseyo",
  "frase_correcta": "안녕하세요"
}
```

Gemini u OpenAI revisan la comparación cuando hay una clave configurada. Sin clave, el motor local realiza una comparación normalizada y devuelve feedback pedagógico, manteniendo disponible el flujo de estudio.

### 1. Google Gemini API (`gemini-1.5-flash`)
Se utiliza el parámetro oficial `responseMimeType: "application/json"` en la configuración de generación:
```typescript
body: JSON.stringify({
  contents: [...],
  generationConfig: {
    responseMimeType: 'application/json',
    temperature: 0.7
  }
})
```

### 2. OpenAI API (`gpt-4o-mini`)
Se emplea el modo estructurado `response_format: { type: "json_object" }`:
```typescript
body: JSON.stringify({
  model: 'gpt-4o-mini',
  messages: [...],
  response_format: { type: 'json_object' },
  temperature: 0.7
})
```

### 3. Motor Lingüístico Local de Respaldo (Zero-Breakage)
Si no se suministran claves de API o la conexión a internet es inestable, el motor local en `server/aiAgent.ts` audita el mensaje con las expresiones regulares de `server/data/grammarRules.ts` y entrega un objeto con **la misma firma JSON**, garantizando que el frontend jamás experimente fallos 500.

---

## 🧪 Ejemplo Real de Intercambio JSON en `/api/chat`

### Petición (Request):
```json
{
  "message": "나 사과 먹다",
  "history": [],
  "scenario": "general"
}
```

### Respuesta del Servidor (Response):
```json
{
  "correccion": "💡 Consejo gramatical: En una conversación no se suele usar la forma de diccionario terminada en \"~다\" directamente. Para hablar de forma cortés y natural en el día a día se conjuga al presente formal-educado \"~아요/어요\" (ej. 먹다 ➔ 먹어요, 가다 ➔ 가요, 하다 ➔ 해요).",
  "respuesta_coreano": "아, 그렇군요! 사과를 맛있게 드셨어요? 어떤 사과를 좋아하세요?",
  "romanizacion": "A, geureokgunyo! Sagwareul masitge deusyeosseoyo? Eotteon sagwareul joahaseyo?",
  "traduccion_espanol": "¡Ah, ya veo! ¿Comiste una manzana rica? ¿Qué tipo de manzana te gusta?",
  "vocabulario_destacado": [
    { "palabra": "드시다", "romanizacion": "deusida", "significado": "comer (honorífico cortés)" },
    { "palabra": "사과", "romanizacion": "sagwa", "significado": "manzana" }
  ],
  "nivel_detectado": "Principiante"
}
```

---

## 🔗 Enlaces Relacionados
- Cómo configurar las claves en el archivo `.env`: [[05 - Guia de Instalacion, Variables de Entorno y Uso]]
- Cómo procesa el frontend este JSON: [[02 - Agente Conversacional y Correccion Gramatical]]
