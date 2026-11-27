---
title: Generación de Flashcards y Evaluación Adaptativa
tags:
  - flashcards
  - topik
  - adaptive-learning
  - 3d-cards
  - k-study
date: 2026-09-18
---

# 🗂️ Generación de Flashcards y Evaluación Adaptativa

Esta nota describe el sistema de tarjetas interactivas en 3D, el generador automático de vocabulario por IA y el módulo de lecturas graduadas con cuestionarios de comprensión.

Volver al [[00 - Indice K-Study Agent]] | Anterior: [[02 - Agente Conversacional y Correccion Gramatical]] | Siguiente: [[04 - API Backend y Prompt Engineering JSON]]

---

## 🗃️ Tarjetas 3D con Perspectiva y Giro Realista

El componente `FlashcardsView.tsx` implementa tarjetas tridimensionales que se voltean al hacer clic mediante transformaciones de CSS modernas sin dependencias pesadas:

```css
/* Utilidades de animación 3D */
.perspective-1000 {
  perspective: 1000px;
}
.preserve-3d {
  transform-style: preserve-3d;
}
.backface-hidden {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.rotate-y-180 {
  transform: rotateY(180deg);
}
```

### Anatomía de una Flashcard
```
┌────────────────────────────────────────────────────────┐
│ [FRENTE]                                               │
│  [Categoría: Verbos]                      [🔊 Audio]   │
│                                                        │
│                       먹다                             │
│                    (Meokda)                            │
│                                                        │
│           🔄 Toca para voltear y ver detalles          │
└────────────────────────────────────────────────────────┘
                           ⬇️ (Giro en 180°)
┌────────────────────────────────────────────────────────┐
│ [DORSO]                                                │
│  먹다 (Meokda)                             [🔊 Ejemplo]│
│  Comer                                                 │
│                                                        │
│  예: 저는 김치를 먹어요.                               │
│     (Yo como kimchi)                                   │
│  💡 Conjugación presente informal cortés: 먹어요.     │
│                                                        │
│  [Por aprender]     [Repasando]     [¡Dominada!]       │
└────────────────────────────────────────────────────────┘
```

---

## 🤖 Generación Automática de Flashcards Basada en Errores

A diferencia de las aplicaciones de tarjetas estáticas (como la versión previa en [[002-Proyectos/Coreano Flashcards]]), K-Study Agent cuenta con un **generador dinámico de refuerzo**:

1. Cuando el estudiante se equivoca repetidamente en el chat (por ejemplo, confunde `은/는` con `이/가`, o yerra la conjugación honorífica `~(으)시겠어요?`), el agente compila los temas deficitarios.
2. Al pulsar el botón **"✨ Generar Flashcards desde mis errores en el chat"**, el backend despacha el endpoint `POST /api/flashcards/generate`.
3. El agente de IA genera tarjetas con:
   - Palabra o partícula problemática en Hangul.
   - Romanización y traducción precisa al español.
   - Oración de ejemplo contrastada.
   - Nota nemotécnica para no volver a cometer el error.
4. Las tarjetas se insertan de inmediato en la colección del estudiante y se guardan en `localStorage`.

---

## 📖 Módulo de Lecturas Adaptativas (TOPIK I / II)

En `ReadingsView.tsx`, el usuario puede practicar comprensión lectora graduada según su nivel:

### Nivel 1: Principiante (TOPIK I)
- **Título**: `나의 하루` (Mi día cotidiano).
- **Enfoque**: Vocabulario de rutinas, horas (`7시에`), medios de transporte (`지하철을 타고`) y partículas básicas de tiempo/lugar (`에`, `에서`).
- **Ayudas Pedagógicas**: Botón de pronunciación completa en audio, y conmutadores colapsables para revelar u ocultar la romanización y la traducción al español.

### Nivel 2: Intermedio (TOPIK II)
- **Título**: `한국의 사계절과 날씨` (Las 4 estaciones y el clima de Corea).
- **Enfoque**: Conectores oracionales (`~고`, `~아서/어서`), vocabulario descriptivo de naturaleza (`단풍`, `장마`) y adjetivos descriptivos avanzados.

### ❓ Cuestionario de Comprensión con Validación Inmediata
Cada lectura cuenta con preguntas de opción múltiple con retroalimentación instantánea:
- Opción correcta: borde verde esmeralda y marca de verificación `CheckCircle2`.
- Opción incorrecta: borde rojo y marca `XCircle`.
- Explicación pedagógica citando el fragmento exacto del texto donde se encuentra la respuesta.

---

## 🔗 Enlaces Relacionados
- Cómo se define la API que alimenta este módulo: [[04 - API Backend y Prompt Engineering JSON]]
- Consultar las notas de vocabulario Hangul previas: [[003-Documentacion/Coreano_Hangul_Flashcards]]
