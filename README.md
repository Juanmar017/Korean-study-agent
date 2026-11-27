# 🇰🇷 K-Study Agent — Plataforma Autónoma de Coreano con IA

Plataforma web interactiva para el aprendizaje acelerado y autónomo del idioma coreano impulsada por agentes de IA (Google Gemini, OpenAI y motor lingüístico contextual).

---

## ✨ Características Principales

1. **Agente Conversacional con Corrección Gramatical en Vivo**:
   - Chat con burbujas diferenciadas y caja destacada `💡 Consejo gramatical: [explicación]` en color amarillo/verde colocada sobre la respuesta en coreano.
   - Pronunciación de voz nativa en coreano (`ko-KR` TTS) con un solo clic.
   - Desglose de vocabulario, romanización y traducción al español.
   - Escenarios situacionales guiados (*Cafetería en Seúl, Presentación Personal, Compras en Myeongdong, Diálogo Libre*).
   - Conversación hablada en español, dictado por micrófono, reproducción del modelo coreano y revisión de pronunciación.
2. **Generador Automático de Flashcards por IA**:
   - Tarjetas 3D con giro interactivo de 180°.
   - Botón *"Generar Flashcards con IA"* que analiza las fallas del chat para crear tarjetas de refuerzo personalizadas.
   - Categorías y seguimiento de dominio (*Por aprender, En repaso, Dominada*).
3. **Lecturas y Cuestionarios Adaptativos (TOPIK I / II)**:
   - Textos adaptados al nivel del usuario con vocabulario y preguntas de comprensión interactiva.
4. **Backend Express con Salida Forzada en JSON**:
   - Endpoint `POST /api/chat` que procesa historial conversacional y devuelve estructura estricta `{ correccion, respuesta_coreano, romanizacion, traduccion_espanol, vocabulario_destacado }`.
   - Soporte para claves de Gemini y OpenAI, con motor lingüístico local de respaldo para funcionamiento inmediato.

---

## 📚 Documentación para Obsidian

Toda la documentación técnica se encuentra sincronizada con la bóveda de Obsidian en `C:\wbfs\Proyectos`:

- Ficha del proyecto: **`C:\wbfs\Proyectos\002-Proyectos\k-study-agent.md`**
- Suite de documentación detallada: **`C:\wbfs\Proyectos\003-Documentacion\K-Study-Agent\`**
  - `00 - Indice K-Study Agent.md` (MOC)
  - `01 - Arquitectura y Flujo de Agentes.md`
  - `02 - Agente Conversacional y Correccion Gramatical.md`
  - `03 - Generacion de Flashcards y Evaluacion Adaptativa.md`
  - `04 - API Backend y Prompt Engineering JSON.md`
  - `05 - Guia de Instalacion, Variables de Entorno y Uso.md`
   - `06 - Evolucion Tecnica Voz y Conversacion.md`

---

## 🚀 Inicio Rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar Backend (3001) y Frontend (5174) concurrentemente
npm run dev

# 3. Compilar para producción
npm run build
```

Abre en tu navegador: **http://localhost:5174**
