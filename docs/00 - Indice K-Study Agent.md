---
title: Índice Principal K-Study Agent
tags:
  - coreano
  - hangul
  - ai-agents
  - webdev
  - obsidian-hub
  - k-study
date: 2026-09-18
status: implementado y documentado
---

# 🇰🇷 K-Study Agent — Plataforma Autónoma de Coreano con IA

Bienvenido a la documentación oficial de **K-Study Agent**, una plataforma interactiva web para el aprendizaje autónomo y acelerado del idioma coreano impulsada por agentes de Inteligencia Artificial (Google Gemini, OpenAI y motor lingüístico contextual).

Esta suite de documentación ha sido diseñada como un **Map of Content (MOC)** para tu bóveda de Obsidian, permitiéndote navegar mediante enlaces bidireccionales (`[[...]]`) y asociarla con tus proyectos previos de estudio de coreano en este mismo vault.

---

## 🗺️ Mapa de Contenidos (MOC)

| Nota | Tema Principal | Descripción |
| :--- | :--- | :--- |
| [[01 - Arquitectura y Flujo de Agentes]] | Arquitectura Fullstack & Flujo | Estructura del cliente React, servidor Express, proxy y canal de comunicación. |
| [[02 - Agente Conversacional y Correccion Gramatical]] | Tutor IA & Corrección en Vivo | Mecanismo de detección de errores, caja destacada `💡 Consejo gramatical` y voz TTS `ko-KR`. |
| [[03 - Generacion de Flashcards y Evaluacion Adaptativa]] | Tarjetas 3D & Dificultad Dinámica | Generación automática a partir de errores del chat, repaso 3D y lecturas TOPIK. |
| [[04 - API Backend y Prompt Engineering JSON]] | Backend & Formato Estricto JSON | Especificación de los endpoints `/api/chat`, `/api/flashcards`, `/api/readings` y esquema JSON. |
| [[05 - Guia de Instalacion, Variables de Entorno y Uso]] | Instalación y Despliegue | Configuración con Gemini/OpenAI, scripts concurrentes y guía de uso paso a paso. |
| [[06 - Evolucion Tecnica Voz y Conversacion]] | Evolución técnica | Decisiones de arquitectura, voz en español, dictado, pronunciación coreana, interfaz tipo WhatsApp, límites y validación. |

---

## 🔗 Proyectos Relacionados en este Vault

Esta plataforma representa la evolución natural de tus proyectos y apuntes anteriores de idioma coreano:

- 🗂️ **[[002-Proyectos/Coreano Flashcards]]**: Primera aplicación de tarjetas de vocabulario en Express.
- 📖 **[[003-Documentacion/Coreano_Hangul_Flashcards]]**: Documentación sobre las 24 tarjetas iniciales de Hangul.
- 📝 **[[003-Documentacion/Aplicacion_Flashcards_Vocabulario_Coreano]]**: Especificación de estructura y endpoints anteriores.
- 🎯 **[[002-Proyectos/k-study-agent]]**: Ficha resumen del proyecto actual en la carpeta de proyectos.

---

## 💡 ¿Qué resuelve K-Study Agent?

1. **Práctica sin miedo al error**: El agente simula diálogos de la vida diaria en Corea (cafeterías, tiendas, saludos) y corrige con pedagogía constructiva.
2. **Retroalimentación visual instantánea**: Si existe un error en partículas o conjugación, se muestra una tarjeta amarilla/verde destacada **justo encima** de la respuesta en coreano para que el estudiante aprenda en el acto.
3. **Refuerzo personalizado automático**: Con 1 clic, el agente lee el historial de fallas y crea flashcards a medida para memorización espaciada.
4. **Graduación por niveles TOPIK**: Textos y preguntas de comprensión que se adaptan al progreso del alumno.
5. **Conversación hablada**: El tutor responde por voz en español, permite dictar mensajes y conserva el coreano como referencia de práctica.

---

## ➡️ Siguiente lectura recomendada:
Pasa a revisar la arquitectura general del sistema: [[01 - Arquitectura y Flujo de Agentes]]

Para revisar la evolución más reciente y sus decisiones técnicas: [[06 - Evolucion Tecnica Voz y Conversacion]]
