---
title: Agente Conversacional y Corrección Gramatical
tags:
  - ai-tutor
  - korean-grammar
  - tts
  - chat-ui
  - k-study
date: 2026-09-18
---

# 💬 Agente Conversacional y Corrección Gramatical

Esta nota profundiza en el diseño pedagógico del tutor conversacional de **K-Study Agent**, el formato de la tarjeta de retroalimentación gramatical y la integración de audio nativo coreano.

Volver al [[00 - Indice K-Study Agent]] | Anterior: [[01 - Arquitectura y Flujo de Agentes]] | Siguiente: [[03 - Generacion de Flashcards y Evaluacion Adaptativa]]

---

## 💡 La Tarjeta de Corrección Gramatical (`💡 Consejo gramatical`)

Uno de los principales requisitos del proyecto es que la corrección no se pierda entre párrafos ni resulte abrumadora. Se implementó una **caja destacada de color amarillo/verde** con resplandor sutil, ubicada **estratégicamente arriba de la respuesta en coreano**.

```
┌────────────────────────────────────────────────────────────────────────┐
│  💡 Consejo gramatical: En una conversación cotidiana no se usa la     │
│  forma de diccionario terminada en "~다" (먹다). Para hablar con       │
│  cortesía natural se conjuga al presente formal-educado "~아요/어요"   │
│  (ej. 사과를 먹어요).                                                  │
└────────────────────────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────────────────┐
│  K-Study Tutor                                        [🔊 Escuchar]    │
│                                                                        │
│  아, 그렇군요! 사과를 맛있게 드셨어요? 어떤 사과를 좋아하세요?         │
│                                                                        │
│  [드시다 : comer (honorífico)] [사과 : manzana] [좋아하다 : gustar]    │
│  ▾ Ver pronunciación y traducción en español                           │
└────────────────────────────────────────────────────────────────────────┘
```

### Reglas de Estilo UI
- **Fondo**: `bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-emerald-500/10`
- **Borde**: `border-2 border-amber-500/50`
- **Texto**: `text-amber-200 text-xs sm:text-sm font-medium`
- **Icono**: Bombilla dorada (`Lightbulb`) para denotar un consejo constructivo, no un castigo.

---

## 🎯 Patrones Lingüísticos de Error Detectados

El sistema cuenta con un catálogo de reglas gramaticales coreanas en `server/data/grammarRules.ts` que se auditan en cada interacción:

### 1. Uso de Forma de Diccionario (`~다`) en Conversación
- ❌ *Error típico del alumno*: "나 사과 먹다" o "내일 학교 가다"
- ✅ *Explicación del Agente*: "En una conversación no se suele usar la forma de diccionario terminada en ~다 directamente. Para hablar de forma cortés se conjuga al presente educado ~아요/어요 (먹다 ➔ 먹어요, 가다 ➔ 가요)."

### 2. Omisión de Partículas de Sujeto o Tema con `나` / `저`
- ❌ *Error*: "저 커피 좋아해요"
- ✅ *Explicación*: "En coreano es crucial acompañar el pronombre con la partícula de tema (저는) o sujeto (제가) para dar claridad a la oración."

### 3. Confusión de Partícula de Objeto (`을` vs `를`) según 받침 (Batchim)
- ❌ *Error*: "사과을 먹어요" / "밥를 먹어요"
- ✅ *Explicación*: "Si el sustantivo termina en vocal (sin 받침) como '사과', se usa '를'. Si termina en consonante (con 받침) como '밥', se usa '을'."

### 4. Partícula de Lugar de Acción (`에서`) vs Destino/Existencia (`에`)
- ❌ *Error*: "카페에 커피를 마셔요"
- ✅ *Explicación*: "Cuando realizas una acción activa en un lugar (beber, estudiar, comer), se usa '에서'. La partícula '에' se reserva para destino (가다) o existencia (있다)."

---

## 🔊 Síntesis de Voz Nativa (`ko-KR` TTS)

La aplicación integra la **Web Speech API** de forma nativa en el navegador, permitiendo al estudiante escuchar la pronunciación correcta sin costo de APIs externas:

```typescript
const speakKorean = (text: string) => {
  window.speechSynthesis.cancel();
  // Limpia cualquier prefijo de consejo y deja solo el texto coreano
  const cleanText = text.replace(/💡.*?Consejo.*?:/gi, '').trim();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'ko-KR';
  utterance.rate = 0.9; // Velocidad ligeramente pausada para estudiantes
  
  // Selección automática de voz coreana disponible en el sistema operativo
  const voices = window.speechSynthesis.getVoices();
  const koreanVoice = voices.find((v) => v.lang.startsWith('ko'));
  if (koreanVoice) utterance.voice = koreanVoice;

  window.speechSynthesis.speak(utterance);
};
```

---

## 🎭 Escenarios Situacionales Guiados

Para evitar el síndrome de la pantalla en blanco, el estudiante puede alternar entre 4 escenarios temáticos:
1. **☕ Cafetería en Seúl (`cafe`)**: Pedidos de bebidas frías/calientes, vocabulario de tamaños y azúcar.
2. **👋 Presentación Personal (`presentacion`)**: Nombre, nacionalidad, ocupación y fórmulas de cortesía (`처음 뵙겠습니다`).
3. **🛍️ Compras en Myeongdong (`compras`)**: Consulta de precios (`얼마예요?`), tallas y colores.
4. **💬 Diálogo Libre (`general`)**: Charla libre sobre aficiones, K-Dramas, música y rutina.

## 🎙️ Práctica de Pronunciación

Cada respuesta del tutor ofrece dos acciones:

- **Modelo**: reproduce la frase coreana con `SpeechSynthesisUtterance` y una voz `ko-KR` disponible en el sistema.
- **Practicar**: inicia `SpeechRecognition` con idioma `ko-KR`, transcribe lo que dice el estudiante y envía `{ expectedText, transcript }` a `POST /api/pronunciation`.

El agente devuelve la transcripción, una evaluación en español, la frase correcta y una guía de romanización. Esta función evalúa la coincidencia de la transcripción; no reemplaza un análisis acústico de tono, intensidad o fonemas. Chrome y Edge suelen ofrecer la compatibilidad más completa y el permiso del micrófono es necesario.

## 🌍 Idioma del Chat

El tutor muestra explicaciones y conversación en español por defecto. El coreano, su romanización y la traducción se conservan como material de estudio. Si el estudiante pide cambiar de idioma dentro del chat, el prompt del agente permite seguir esa preferencia sin añadir un selector separado.

## 🗣️ Conversación Hablada

El chat puede comportarse como un tutor hablado: **Tutor habla** activa o silencia la lectura automática de cada respuesta nueva en español mediante `speechSynthesis` con idioma `es-ES`. El botón **Hablar** repite manualmente la respuesta visible y **Modelo** reproduce la frase coreana.

El micrófono junto al campo de entrada activa dictado en español (`SpeechRecognition`, `es-ES`), coloca la transcripción en el campo y permite enviarla como una conversación normal. La práctica de pronunciación coreana permanece separada y usa `ko-KR` para revisar una frase objetivo.

## 💬 Presentación Tipo WhatsApp

La traducción en español es la burbuja principal del tutor y coincide con el texto que se reproduce mediante voz. La frase coreana aparece debajo como referencia de práctica, evitando que la conversación hablada y la conversación escrita presenten mensajes diferentes.

---

## 🔗 Enlaces Relacionados
- Cómo se generan flashcards a partir de estos errores: [[03 - Generacion de Flashcards y Evaluacion Adaptativa]]
- Cómo se gestionan los mensajes en el servidor: [[04 - API Backend y Prompt Engineering JSON]]
