---
title: Evolución Técnica - Voz y Conversación de K-Study Agent
tags:
  - k-study
  - arquitectura
  - voz
  - web-speech-api
  - react
  - api
  - decisiones-tecnicas
date: 2026-09-19
status: implementado
---

# Evolución Técnica: Voz y Conversación

Esta nota documenta los cambios realizados para convertir K-Study Agent de un chat principalmente escrito en un tutor conversacional con voz, dictado, práctica de pronunciación y presentación tipo WhatsApp.

Volver al [[00 - Indice K-Study Agent]] | Arquitectura: [[01 - Arquitectura y Flujo de Agentes]] | Tutor: [[02 - Agente Conversacional y Correccion Gramatical]] | API: [[04 - API Backend y Prompt Engineering JSON]]

## 1. Objetivo de producto

El sistema debía permitir una conversación natural con el tutor. El usuario puede escribir o dictar un mensaje, recibir una respuesta en español visible y audible, escuchar el equivalente coreano y practicar su propia pronunciación.

La decisión principal fue separar tres acciones que antes estaban mezcladas:

1. **Conversar**: mensaje visible y voz del tutor en español.
2. **Escuchar modelo**: reproducción de la frase coreana correcta.
3. **Practicar pronunciación**: reconocimiento de la voz del estudiante y revisión por el agente.

Esta separación evita que una respuesta educativa en coreano sustituya a la conversación que el usuario está escuchando en español.

## 2. Cambios por capa

### 2.1 Frontend y estado

`src/App.tsx` conserva el estado global del chat y ahora también controla `voiceEnabled`.

Responsabilidades nuevas:

- `speakSpanish(text)`: reproduce la respuesta conversacional con `SpeechSynthesisUtterance` en `es-ES`.
- `speakKorean(text)`: reproduce el material coreano con `ko-KR`.
- Reproduce automáticamente `traduccion_espanol` cuando llega una respuesta nueva y el tutor está habilitado.
- Cancela la locución actual al silenciar el tutor o al iniciar otra voz.
- Pasa a `ChatView` los controles de voz, dictado y revisión.

La entidad `ChatMessage` mantiene ambas representaciones:

- `text` y `traduccion_espanol`: conversación visible en español.
- `respuesta_coreano`: frase de estudio.
- `romanizacion`, `correccion` y `vocabulario_destacado`: soporte pedagógico.

Las respuestas nuevas asignan el español a `text`, por lo que el contenido escrito coincide con el contenido hablado.

### 2.2 Interfaz tipo WhatsApp

`src/components/ChatView.tsx` presenta:

- Mensaje del estudiante alineado a la derecha.
- Burbuja principal del tutor alineada a la izquierda, con la traducción en español.
- Frase coreana en un bloque secundario titulado “Frase en coreano para practicar”.
- Botón **Hablar** para repetir la respuesta en español.
- Botón **Modelo** para reproducir coreano.
- Botón **Practicar** para revisar pronunciación.
- Botón **Tutor habla / Tutor silenciado** para activar o desactivar la locución automática.
- Micrófono del formulario para dictar el siguiente mensaje en español.

La conversación hablada y la conversación escrita usan el mismo campo semántico: `traduccion_espanol`. Esto evita inconsistencias entre lo que el usuario oye y lo que ve.

### 2.3 Reconocimiento de voz

Se usa la Web Speech API del navegador sin dependencia externa:

- Dictado del chat: `SpeechRecognition` con `es-ES`.
- Práctica de pronunciación: `SpeechRecognition` con `ko-KR`.
- Síntesis de voz: `speechSynthesis` con `es-ES` o `ko-KR`.

Como TypeScript no expone de forma uniforme los tipos propietarios `SpeechRecognition` y `webkitSpeechRecognition`, el componente define tipos mínimos locales para la instancia, constructor y evento de resultado.

### 2.4 Backend

`server/index.ts` añade:

```text
POST /api/pronunciation
```

Payload:

```json
{
  "expectedText": "안녕하세요",
  "transcript": "안녕하세요",
  "expectedRomanization": "Annyeonghaseyo"
}
```

`server/aiAgent.ts` añade `processPronunciationReview`.

Orden de resolución:

1. Gemini con salida JSON.
2. OpenAI con `json_object`.
3. Comparador local normalizado si no hay proveedor disponible.

Respuesta:

```json
{
  "transcripcion": "안녕하세요",
  "evaluacion": "La transcripción coincide con la frase objetivo.",
  "pronunciacion_correcta": "Annyeonghaseyo",
  "frase_correcta": "안녕하세요"
}
```

El campo `expectedRomanization` permite que el modo local siga ofreciendo una referencia real aunque no existan claves de IA.

### 2.5 Prompt del tutor

El prompt de conversación fue ajustado para que:

- Las explicaciones sean en español por defecto.
- La conversación sea en español por defecto.
- El coreano siga apareciendo como contenido de estudio.
- El usuario pueda solicitar otro idioma dentro del chat.
- La estructura JSON existente se conserve para no romper el cliente.

## 3. Flujo completo

```mermaid
sequenceDiagram
    participant U as Usuario
    participant C as ChatView / App
    participant B as Browser Web Speech
    participant S as Express API
    participant AI as Gemini/OpenAI/Local

    U->>C: Escribe o dicta mensaje en español
    C->>B: SpeechRecognition es-ES (si usa micrófono)
    C->>S: POST /api/chat
    S->>AI: Prompt con historial y escenario
    AI-->>S: JSON conversación
    S-->>C: traduccion_espanol + respuesta_coreano
    C->>C: Dibuja burbuja tipo WhatsApp
    C->>B: speechSynthesis es-ES automático

    U->>C: Pulsa Modelo
    C->>B: speechSynthesis ko-KR

    U->>C: Pulsa Practicar y habla coreano
    C->>B: SpeechRecognition ko-KR
    C->>S: POST /api/pronunciation
    S->>AI: Compara objetivo y transcripción
    AI-->>S: evaluación y romanización
    S-->>C: feedback visible en la tarjeta
```

## 4. Decisiones de ingeniería

### Reutilizar Web Speech API

Se eligió la API nativa porque ya cubre síntesis y reconocimiento básicos, evita costes de infraestructura de audio y funciona directamente en el navegador. También permite mantener el backend sin recibir archivos de audio.

### No mezclar conversación y pronunciación

El endpoint `/api/chat` resuelve diálogo y gramática. El endpoint `/api/pronunciation` resuelve una tarea puntual de comparación. Esta separación mantiene contratos pequeños y permite sustituir el comparador por un servicio fonético especializado en el futuro.

### Mantener JSON compatible

No se reemplazó `respuesta_coreano`; se añadió el contrato de pronunciación y se aprovechó `traduccion_espanol` como fuente de la conversación hablada. Así las vistas existentes de flashcards y lecturas conservan sus APIs.

### Fallback local

La aplicación sigue funcionando sin `GEMINI_API_KEY` ni `OPENAI_API_KEY`. El fallback no pretende medir fonemas: compara texto normalizado y entrega una recomendación pedagógica honesta.

## 5. Límites conocidos

- `SpeechRecognition` depende del navegador, permisos y disponibilidad del sistema operativo.
- El reconocimiento de voz no garantiza la misma calidad en todos los equipos.
- El comparador actual valida coincidencia de transcripción; no mide tono, duración, intensidad ni precisión acústica de cada fonema.
- Las voces disponibles dependen de las voces instaladas en el sistema.
- El historial se conserva en `localStorage`; no existe todavía una sesión multiusuario persistente.

## 6. Motor local de conversación contextual

Cuando no hay claves de proveedor, el fallback local clasifica la intención antes de usar respuestas generales. Reconoce traducciones como “¿cómo se dice adiós en coreano?”, significados de romanizaciones como `saranghaeyo`, y preguntas sobre clima, nombre, agradecimientos y estado de ánimo. Si no reconoce la intención, ofrece opciones de traducción, corrección o conversación en vez de repetir un saludo fijo.

El diccionario local cubre vocabulario frecuente y garantiza utilidad básica sin API. Con Gemini u OpenAI configurados, el prompt permite que el modelo interprete preguntas nuevas y genere la respuesta JSON correspondiente.

## 7. Validación realizada

- `npm run build`: compilación TypeScript y Vite correcta.
- `npm run lint`: sin warnings nuevos relacionados con la integración de voz; permanecen avisos previos sobre un parámetro sin uso y un efecto de React.
- `GET /api/health`: respuesta `200`.
- `POST /api/pronunciation`: respuesta JSON correcta usando el fallback local.
- Navegador: chat real en español, respuesta nueva tipo WhatsApp, controles **Tutor habla**, **Hablar**, **Modelo**, **Practicar** y dictado.
- Navegador: el reconocimiento pasó por los estados `Escuchando...` y volvió a estado disponible.

## 8. Próxima evolución recomendada

Si se necesita una evaluación fonética más rigurosa, el siguiente paso sería enviar audio capturado con `MediaRecorder` a un servicio especializado o a un modelo de análisis fonético. Ese cambio requeriría almacenamiento temporal, control de privacidad, límites de tamaño y un contrato de audio distinto al actual.

## 9. Catálogo local ligero de vocabulario y frases

Para evitar incorporar el dataset completo de Wiktionary/Kaikki, se añadió un catálogo curado en `server/data/koreanVocabulary.ts`.

Contenido actual:

- **106 palabras** de personas, lugares, comida, tiempo, adjetivos, verbos y conceptos cotidianos.
- **20 frases** listas para consultar, como “¿Cómo estás?”, “¿Dónde está el baño?”, “No entiendo” y “Estoy aprendiendo coreano”.

Cada entrada conserva:

```ts
{
  korean: string;
  romanization: string;
  meaning: string;
}
```

El buscador de `server/aiAgent.ts` combina este catálogo con las entradas históricas. Las frases y palabras se resuelven antes del fallback general; Papago continúa disponible para ampliar consultas cuando se configuren sus credenciales. Esta decisión mantiene el proyecto rápido, versionable y sin descargar archivos lingüísticos pesados.
