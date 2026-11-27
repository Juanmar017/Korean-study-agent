import dotenv from 'dotenv';
import { KOREAN_GRAMMAR_PATTERNS } from './data/grammarRules.js';
import type { FlashcardItem } from './data/initialCards.js';
import { KOREAN_PHRASES, KOREAN_VOCABULARY } from './data/koreanVocabulary.js';

dotenv.config();

export interface ChatHistoryMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIChatResponse {
  correccion: string | null;
  respuesta_coreano: string;
  romanizacion?: string;
  traduccion_espanol?: string;
  vocabulario_destacado?: Array<{
    palabra: string;
    romanizacion: string;
    significado: string;
  }>;
  nivel_detectado?: string;
}

export interface PronunciationReview {
  transcripcion: string;
  evaluacion: string;
  pronunciacion_correcta: string;
  frase_correcta: string;
}

/**
 * Prompt del sistema para forzar salida JSON estructurada con corrección gramatical y respuesta en coreano
 */
const SYSTEM_PROMPT = `
Eres "K-Study Agent", un tutor nativo de coreano altamente pedagógico, amigable y paciente.
Tu objetivo es ayudar al usuario a practicar conversación del día a día en coreano y perfeccionar su gramática.

INSTRUCCIONES CLAVE:
1. Revisa detenidamente el mensaje del usuario en coreano o español.
2. Si el usuario cometió algún error gramatical (partículas como 은/는 vs 이/가, 을/를, conjugaciones, honoríficos, vocabulario o formalidad), debes proveer una corrección constructiva en español.
3. Si el mensaje es totalmente correcto o es un saludo básico sin errores, el campo "correccion" debe ser null.
4. Responde las explicaciones y la conversación en español claro, salvo que el usuario pida explícitamente cambiar a otro idioma dentro del chat. Conserva el coreano como ejemplo de estudio.
5. Mantén la conversación fluida haciendo una pregunta de seguimiento en español.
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
`;

/**
 * Procesa el mensaje del usuario y devuelve la respuesta JSON
 */
export async function processKoreanChatMessage(
  userMessage: string,
  history: ChatHistoryMessage[] = [],
  scenario: string = 'general'
): Promise<AIChatResponse> {
  const papagoResponse = await translateWithPapagoIfRequested(userMessage);
  if (papagoResponse) return papagoResponse;

  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  // 1. Intentar llamar a Gemini API si la clave está disponible
  if (geminiKey) {
    try {
      const response = await callGeminiAPI(userMessage, history, scenario, geminiKey);
      if (response) return response;
    } catch (err) {
      console.warn('Fallo al consultar Gemini API, recurriendo a agente local:', err);
    }
  }

  // 2. Intentar llamar a OpenAI API si la clave está disponible
  if (openaiKey) {
    try {
      const response = await callOpenAIAPI(userMessage, history, scenario, openaiKey);
      if (response) return response;
    } catch (err) {
      console.warn('Fallo al consultar OpenAI API, recurriendo a agente local:', err);
    }
  }

  // 3. Motor de agente lingüístico inteligente local (Fallback de alta fidelidad)
  return generateLocalIntelligentResponse(userMessage, history, scenario);
}

function extractTranslationTerm(message: string): string | null {
  const normalized = message
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  const match = normalized.match(
    /(?:como se dice|como digo|traduce|traduccion de|dime como se dice)\s+(.+?)(?:\s+en coreano)?[?!.]*$/i
  );
  return match?.[1].trim().replace(/[?!.]+$/, '') || null;
}

function extractMeaningTerm(message: string): string | null {
  const normalized = message
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  const match = normalized.match(/(?:que significa|significado de|que quiere decir)\s+(.+?)(?:\s+en coreano)?[?!.]*$/i);
  return match?.[1].trim().replace(/[?!.]+$/, '') || null;
}

async function translateWithPapagoIfRequested(message: string): Promise<AIChatResponse | null> {
  const clientId = process.env.PAPAGO_CLIENT_ID;
  const clientSecret = process.env.PAPAGO_CLIENT_SECRET;
  const translationTerm = extractTranslationTerm(message);
  const meaningTerm = extractMeaningTerm(message);
  const requestedTerm = translationTerm || meaningTerm;
  const isMeaningQuestion = !translationTerm && !!meaningTerm;

  if (!clientId || !clientSecret || !requestedTerm) return null;

  const source = /[가-힣]/.test(requestedTerm) ? 'ko' : 'es';
  const target = source === 'ko' ? 'es' : 'ko';

  try {
    const response = await fetch('https://papago.apigw.ntruss.com/nmt/v1/translation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-NCP-APIGW-API-KEY-ID': clientId,
        'X-NCP-APIGW-API-KEY': clientSecret,
      },
      body: new URLSearchParams({ source, target, text: requestedTerm }),
    });

    if (!response.ok) {
      throw new Error(`Papago NMT error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as {
      message?: { result?: { translatedText?: string } };
    };
    const translatedText = data.message?.result?.translatedText?.trim();
    if (!translatedText) return null;

    return {
      correccion: null,
      respuesta_coreano: source === 'es' ? translatedText : requestedTerm,
      romanizacion: 'Pulsa “Modelo” para escuchar la pronunciación correcta.',
      traduccion_espanol: isMeaningQuestion && source === 'ko'
        ? `“${requestedTerm}” significa “${translatedText}”. Esta traducción fue consultada en Papago.`
        : `“${requestedTerm}” en coreano es “${translatedText}”. Esta traducción fue consultada en Papago.`,
      vocabulario_destacado: [
        {
          palabra: source === 'es' ? translatedText : requestedTerm,
          romanizacion: 'Escucha el modelo',
          significado: source === 'es' ? requestedTerm : translatedText,
        },
      ],
      nivel_detectado: 'Principiante',
    };
  } catch (error) {
    console.warn('Papago no disponible; se usará Gemini, OpenAI o el motor local:', error);
    return null;
  }
}

/**
 * Llamada a la API de Gemini con JSON output
 */
async function callGeminiAPI(
  userMessage: string,
  history: ChatHistoryMessage[],
  scenario: string,
  apiKey: string
): Promise<AIChatResponse | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const contents = [
    {
      role: 'user',
      parts: [
        {
          text: `${SYSTEM_PROMPT}\n\nEscenario de diálogo: ${scenario}.\nHistorial previo:\n${history
            .map((h) => `${h.role}: ${h.content}`)
            .join('\n')}\n\nNuevo mensaje del usuario: "${userMessage}"`
        }
      ]
    }
  ];

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  return JSON.parse(text) as AIChatResponse;
}

/**
 * Llamada a la API de OpenAI con JSON output
 */
async function callOpenAIAPI(
  userMessage: string,
  history: ChatHistoryMessage[],
  scenario: string,
  apiKey: string
): Promise<AIChatResponse | null> {
  const messages = [
    { role: 'system', content: `${SYSTEM_PROMPT}\nEscenario activo: ${scenario}` },
    ...history.map((h) => ({ role: h.role, content: h.content })),
    { role: 'user', content: userMessage }
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.7
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) return null;

  return JSON.parse(text) as AIChatResponse;
}

const PRONUNCIATION_PROMPT = `
Eres un tutor de pronunciación coreana. Compara la frase objetivo en coreano con la transcripción aproximada obtenida del micrófono.
Explica en español, con amabilidad y sin inventar detalles acústicos que la transcripción no permita comprobar, si parece correcta y qué debe practicar.
Devuelve únicamente JSON válido con esta forma:
{
  "transcripcion": "lo que detectó el micrófono",
  "evaluacion": "feedback breve en español",
  "pronunciacion_correcta": "romanización revisada de la frase objetivo",
  "frase_correcta": "frase objetivo en coreano"
}`;

export async function processPronunciationReview(
  expectedText: string,
  transcript: string,
  expectedRomanization?: string
): Promise<PronunciationReview> {
  const prompt = `${PRONUNCIATION_PROMPT}\nFrase objetivo: "${expectedText}"\nRomanización disponible: "${expectedRomanization || 'no disponible'}"\nTranscripción: "${transcript}"`;
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (geminiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
          }),
        }
      );
      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return JSON.parse(text) as PronunciationReview;
      }
    } catch (error) {
      console.warn('Fallo en revisión de pronunciación con Gemini:', error);
    }
  }

  if (openaiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'system', content: PRONUNCIATION_PROMPT }, { role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.2,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return JSON.parse(text) as PronunciationReview;
      }
    } catch (error) {
      console.warn('Fallo en revisión de pronunciación con OpenAI:', error);
    }
  }

  const normalizedExpected = expectedText.replace(/[\s.,!?]/g, '');
  const normalizedTranscript = transcript.replace(/[\s.,!?]/g, '');
  const seemsClose = normalizedExpected === normalizedTranscript || normalizedTranscript.includes(normalizedExpected);
  return {
    transcripcion: transcript,
    evaluacion: seemsClose
      ? 'La transcripción coincide con la frase objetivo. Escucha el modelo y repítela manteniendo el ritmo.'
      : 'La transcripción parece diferente de la frase objetivo. Repite más despacio y escucha el modelo como referencia.',
    pronunciacion_correcta: expectedRomanization || 'Escucha el modelo para comparar la romanización y el ritmo.',
    frase_correcta: expectedText,
  };
}

/**
 * Motor lingüístico local inteligente
 * Detecta patrones de error reales en coreano y genera respuestas contextualizadas
 */
function generateLocalIntelligentResponse(
  userMessage: string,
  history: ChatHistoryMessage[],
  scenario: string
): AIChatResponse {
  const cleanInput = userMessage.trim();
  let detectedCorrection: string | null = null;

  const translationResponse = buildTranslationResponse(cleanInput);
  if (translationResponse) return translationResponse;

  // Analizar patrones de error gramatical comunes en coreano
  for (const rule of KOREAN_GRAMMAR_PATTERNS) {
    if (rule.pattern.test(cleanInput)) {
      detectedCorrection = `💡 Consejo gramatical: ${rule.correctionExplanation}`;
      break;
    }
  }

  // Detección contextual y diálogos situacionales
  const lower = cleanInput.toLowerCase();
  const normalizedInput = normalizeSpanish(cleanInput);

  if (lower.includes('clima') || lower.includes('tiempo') || lower.includes('llueve')) {
    return createLocalResponse(
      detectedCorrection,
      '오늘 날씨가 어때요?',
      'Oneul nalssiga eottaeyo?',
      'Hoy el clima está agradable. En coreano puedes preguntar: “¿Qué tiempo hace hoy?”. ¿Quieres aprender también cómo responder que hace frío o calor?',
      [{ palabra: '날씨', romanizacion: 'nalssi', significado: 'clima / tiempo' }]
    );
  }

  if (lower.includes('nombre') || lower.includes('llamas')) {
    return createLocalResponse(
      detectedCorrection,
      '이름이 뭐예요?',
      'Ireumi mwoyeyo?',
      'Para preguntar “¿Cómo te llamas?” en coreano se dice “이름이 뭐예요?”. Puedes responder: “저는 [tu nombre]예요”.',
      [{ palabra: '이름', romanizacion: 'ireum', significado: 'nombre' }]
    );
  }

  if (lower.includes('gracias') || lower.includes('agradecer')) {
    return createLocalResponse(
      detectedCorrection,
      '감사합니다',
      'Gamsahamnida',
      '“Gracias” en coreano es “감사합니다”. Es una forma educada y formal, ideal para empezar a hablar con respeto.',
      [{ palabra: '감사합니다', romanizacion: 'gamsahamnida', significado: 'gracias (formal)' }]
    );
  }

  if (lower.includes('cómo estás') || lower.includes('como estas') || lower.includes('bien')) {
    return createLocalResponse(
      detectedCorrection,
      '잘 지내요?',
      'Jal jinaeyo?',
      '“¿Cómo estás?” en coreano se dice “잘 지내요?”. Una respuesta natural es “네, 잘 지내요” (“Sí, estoy bien”).',
      [{ palabra: '잘 지내요', romanizacion: 'jal jinaeyo', significado: 'estar bien / llevarse bien' }]
    );
  }

  if (normalizedInput.includes('que significa') || normalizedInput.includes('significado')) {
    const meaningMatch = normalizedInput.match(/(?:que significa|significado de|que quiere decir)\s+(.+)/);
    const requestedMeaning = meaningMatch?.[1].trim().replace(/[?!.]+$/, '');
    const knownMeaning: Record<string, { korean: string; romanization: string; meaning: string }> = {
      saranghaeyo: { korean: '사랑해요', romanization: 'Saranghaeyo', meaning: 'te quiero / te amo' },
      annyeonghaseyo: { korean: '안녕하세요', romanization: 'Annyeonghaseyo', meaning: 'hola (formal y educado)' },
      gamsahamnida: { korean: '감사합니다', romanization: 'Gamsahamnida', meaning: 'gracias (formal)' },
      annyeonghi: { korean: '안녕히', romanization: 'Annyeonghi', meaning: 'en paz / cómodamente, usado en despedidas' },
      hangugeo: { korean: '한국어', romanization: 'Hangugeo', meaning: 'idioma coreano' },
      novia: { korean: '여자친구', romanization: 'Yeojachingu', meaning: 'novia' },
      여자친구: { korean: '여자친구', romanization: 'Yeojachingu', meaning: 'novia' },
      novio: { korean: '남자친구', romanization: 'Namjachingu', meaning: 'novio' },
      남자친구: { korean: '남자친구', romanization: 'Namjachingu', meaning: 'novio' },
    };
    const meaning = requestedMeaning ? knownMeaning[requestedMeaning] : undefined;
    if (meaning) {
      return createLocalResponse(
        detectedCorrection,
        meaning.korean,
        meaning.romanization,
        `“${meaning.romanization}” significa “${meaning.meaning}”. En Hangul se escribe “${meaning.korean}”. ¿Quieres que te dé un ejemplo de uso?`,
        [{ palabra: meaning.korean, romanizacion: meaning.romanization, significado: meaning.meaning }]
      );
    }
    return createLocalResponse(
      detectedCorrection,
      '무슨 뜻이에요?',
      'Museun tteusieyo?',
      'Para preguntar “¿Qué significa?” en coreano puedes decir “무슨 뜻이에요?”. Escríbeme la palabra concreta y te la explico con un ejemplo.',
      [{ palabra: '뜻', romanizacion: 'tteut', significado: 'significado / sentido' }]
    );
  }

  // Escenario o intención: Saludos / Presentación
  if (cleanInput.includes('안녕') || lower.includes('hola') || cleanInput.includes('처음')) {
    return {
      correccion: detectedCorrection,
      respuesta_coreano: '안녕하세요! 반갑습니다. 저는 K-Study 한국어 튜터예요. 오늘 기분이 어떠세요?',
      romanizacion: 'Annyeonghaseyo! Bangapseumnida. Jeoneun K-Study hangugeo tyuteoyeyo. Oneul gibuni eotteoseyo?',
      traduccion_espanol: '¡Hola! Mucho gusto. Soy tu tutor de coreano de K-Study. ¿Cómo te sientes hoy?',
      vocabulario_destacado: [
        { palabra: '반갑습니다', romanizacion: 'bangapseumnida', significado: 'mucho gusto' },
        { palabra: '기분', romanizacion: 'gibun', significado: 'ánimo / estado de ánimo' },
        { palabra: '어떠세요?', romanizacion: 'eotteoseyo?', significado: '¿cómo está / qué tal?' }
      ],
      nivel_detectado: 'Principiante'
    };

  }

  // Escenario: Cafetería o Restaurante
  if (
    cleanInput.includes('커피') ||
    cleanInput.includes('카페') ||
    cleanInput.includes('주세요') ||
    cleanInput.includes('메뉴') ||
    scenario === 'cafe'
  ) {
    return {
      correccion: detectedCorrection,
      respuesta_coreano: '어서 오세요! 카페 아로마입니다. 어떤 음료를 주문하시겠어요? 따뜻한 아메리카노와 달콤한 라떼가 인기 있어요.',
      romanizacion: 'Eoseo oseyo! Kape aromaimnida. Eotteon eumryoreul jumunhasigesseoyo? Ttatteutan amerikano-wa dalkomhan rattega ingi isseoyo.',
      traduccion_espanol: '¡Bienvenido! Es el Café Aroma. ¿Qué bebida desea ordenar? El americano caliente y el latte dulce son muy populares.',
      vocabulario_destacado: [
        { palabra: '어서 오세요', romanizacion: 'eoseo oseyo', significado: 'bienvenido' },
        { palabra: '주문하다', romanizacion: 'jumunhada', significado: 'ordenar / pedir' },
        { palabra: '음료', romanizacion: 'eumryo', significado: 'bebida' }
      ],
      nivel_detectado: 'Principiante'
    };
  }

  // Escenario: Compras o Precios
  if (cleanInput.includes('얼마') || cleanInput.includes('사고') || cleanInput.includes('원') || scenario === 'compras') {
    return {
      correccion: detectedCorrection,
      respuesta_coreano: '네, 손님! 이 티셔츠는 이만 오천 원(25,000원)이에요. 입어 보시겠어요?',
      romanizacion: 'Ne, sonnim! I tisyeocheuneun iman ocheon won(25,000won)ieyo. Ibeo bosigesseoyo?',
      traduccion_espanol: '¡Sí, cliente! Esta camiseta cuesta 25.000 wones. ¿Le gustaría probársela?',
      vocabulario_destacado: [
        { palabra: '손님', romanizacion: 'sonnim', significado: 'cliente / invitado' },
        { palabra: '입어 보다', romanizacion: 'ibeo boda', significado: 'probarse (ropa)' }
      ],
      nivel_detectado: 'Principiante'
    };
  }

  // Si el usuario escribió en español pidiendo ayuda
  if (/[a-záéíóúñ]/i.test(cleanInput) && !/[가-힣]/.test(cleanInput)) {
    const recentTopics = history.filter((message) => message.role === 'user').length;
    return createLocalResponse(
      detectedCorrection,
      recentTopics % 2 === 0 ? '오늘은 무엇을 이야기하고 싶어요?' : '한국어 공부는 재미있어요?',
      recentTopics % 2 === 0 ? 'Oneureun mueoseul iyagihago sipeoyo?' : 'Hangugeo gongbuneun jaemiisseoyo?',
      `Te entiendo. Sobre “${cleanInput}”, puedo ayudarte con vocabulario, traducción, gramática o conversación. ¿Quieres que traduzca una palabra, que corrija una frase o que conversemos sobre ese tema?`,
      [{ palabra: '도와주다', romanizacion: 'dowajuda', significado: 'ayudar' }]
    );
  }

  // Respuesta conversacional natural predeterminada
  return {
    correccion: detectedCorrection,
    respuesta_coreano: `아, 그렇군요! "${cleanInput}"에 대해 더 이야기해 주세요. 오늘 한국어 연습 정말 잘하고 계세요!`,
    romanizacion: `A, geureokgunyo! "${cleanInput}"-e daehae deo iyagihae juseyo. Oneul hangugeo yeonseup jeongmal jalhago gyeseyo!`,
    traduccion_espanol: `¡Ah, ya veo! Cuéntame más sobre eso. ¡Hoy estás practicando coreano muy bien!`,
    vocabulario_destacado: [
      { palabra: '이야기하다', romanizacion: 'iyagihada', significado: 'conversar / hablar' },
      { palabra: '연습', romanizacion: 'yeonseup', significado: 'práctica / entrenamiento' }
    ],
    nivel_detectado: 'Intermedio'
  };
}

function normalizeSpanish(text: string): string {
  return text
    .toLowerCase()
    .replace(/[áàäâ]/g, 'a')
    .replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i')
    .replace(/[óòöô]/g, 'o')
    .replace(/[úùüû]/g, 'u')
    .replace(/ñ/g, 'n')
    .trim();
}

function buildTranslationResponse(message: string): AIChatResponse | null {
  const normalized = normalizeSpanish(message);
  const translationQuestion = normalized.match(
    /(?:como se dice|como digo|traduce|traduccion de|dime como se dice)\s+(.+?)(?:\s+en coreano)?[?!.]*$/i
  );

  if (!translationQuestion) return null;

  const requestedText = translationQuestion[1].trim().replace(/[?!.]+$/, '');
  const translations: Record<string, { korean: string; romanization: string; meaning: string }> = {
    ...KOREAN_VOCABULARY,
    ...KOREAN_PHRASES,
    adios: { korean: '안녕히 가세요', romanization: 'Annyeonghi gaseyo', meaning: 'adiós (a la persona que se va)' },
    hola: { korean: '안녕하세요', romanization: 'Annyeonghaseyo', meaning: 'hola (formal y educado)' },
    gracias: { korean: '감사합니다', romanization: 'Gamsahamnida', meaning: 'gracias (formal)' },
    'por favor': { korean: '부탁합니다', romanization: 'Butakhamnida', meaning: 'por favor / se lo encargo' },
    perdon: { korean: '죄송합니다', romanization: 'Joesonghamnida', meaning: 'perdón / disculpe (formal)' },
    disculpa: { korean: '미안해요', romanization: 'Mianhaeyo', meaning: 'lo siento / disculpa' },
    'te quiero': { korean: '사랑해요', romanization: 'Saranghaeyo', meaning: 'te quiero / te amo' },
    agua: { korean: '물', romanization: 'Mul', meaning: 'agua' },
    comida: { korean: '음식', romanization: 'Eumsik', meaning: 'comida' },
    casa: { korean: '집', romanization: 'Jip', meaning: 'casa' },
    amigo: { korean: '친구', romanization: 'Chingu', meaning: 'amigo' },
    novia: { korean: '여자친구', romanization: 'Yeojachingu', meaning: 'novia' },
    novio: { korean: '남자친구', romanization: 'Namjachingu', meaning: 'novio' },
    mujer: { korean: '여자', romanization: 'Yeoja', meaning: 'mujer' },
    hombre: { korean: '남자', romanization: 'Namja', meaning: 'hombre' },
    amor: { korean: '사랑', romanization: 'Sarang', meaning: 'amor' },
    coreano: { korean: '한국어', romanization: 'Hangugeo', meaning: 'idioma coreano' },
    'buenos dias': { korean: '좋은 아침이에요', romanization: 'Joeun achimieyo', meaning: 'buenos días' },
    noche: { korean: '밤', romanization: 'Bam', meaning: 'noche' },
    mañana: { korean: '내일', romanization: 'Naeil', meaning: 'mañana (día siguiente)' },
  };
  const translation = translations[normalizeSpanish(requestedText)];

  if (!translation) {
    return createLocalResponse(
      null,
      '어떻게 말해요?',
      'Eotteoke malhaeyo?',
      `Todavía no tengo una ficha local para “${requestedText}”. Puedo buscarla con el agente de IA si configuras una clave de Gemini u OpenAI, o puedes preguntarme por otra palabra del vocabulario inicial.`,
      [{ palabra: '말하다', romanizacion: 'malhada', significado: 'decir / hablar' }]
    );
  }

  return createLocalResponse(
    null,
    translation.korean,
    translation.romanization,
    `“${requestedText}” en coreano es “${translation.korean}”. Significa ${translation.meaning}. También puedes escuchar el modelo y practicar tu pronunciación con los botones de esta respuesta.`,
    [{ palabra: translation.korean, romanizacion: translation.romanization, significado: translation.meaning }]
  );
}

function createLocalResponse(
  correction: string | null,
  korean: string,
  romanization: string,
  spanish: string,
  vocabulary: Array<{ palabra: string; romanizacion: string; significado: string }>
): AIChatResponse {
  return {
    correccion: correction,
    respuesta_coreano: korean,
    romanizacion: romanization,
    traduccion_espanol: spanish,
    vocabulario_destacado: vocabulary,
    nivel_detectado: 'Principiante',
  };
}

/**
 * Genera nuevas flashcards a partir de los errores o tema
 */
export function generateFlashcardsFromMistakes(
  topicOrContext: string = 'diálogo reciente'
): FlashcardItem[] {
  const timestamp = Date.now();

  return [
    {
      id: `ai-card-${timestamp}-1`,
      hangul: "은 / 는 vs 이 / 가",
      romanization: "Eun/Neun vs I/Ga",
      spanish: "Partículas de Tema vs Sujeto",
      category: "Gramática",
      level: "Principiante",
      exampleKorean: "저는 학생이에요 (Tema) / 비가 와요 (Sujeto nuevo)",
      exampleSpanish: "En cuanto a mí, soy estudiante / Llueve (cae lluvia)",
      notes: "은/는 enfatiza contraste o tema general; 이/가 resalta quién realiza la acción.",
      mastery: "learning"
    },
    {
      id: `ai-card-${timestamp}-2`,
      hangul: "~(으)시겠어요?",
      romanization: "~(eu)sigesseoyo?",
      spanish: "¿Le gustaría... / Desearía...? (honorífico cortés)",
      category: "Cotidiano",
      level: "Intermedio",
      exampleKorean: "무엇을 주문하시겠어요?",
      exampleSpanish: "¿Qué desearía ordenar?",
      notes: "Muy común en el servicio al cliente y restaurantes en Corea.",
      mastery: "learning"
    },
    {
      id: `ai-card-${timestamp}-3`,
      hangul: "을 / 를",
      romanization: "Eul / Reul",
      spanish: "Partícula de objeto directo",
      category: "Gramática",
      level: "Principiante",
      exampleKorean: "사과를 먹어요 / 밥을 먹어요",
      exampleSpanish: "Como manzana / Como arroz",
      notes: "Con vocal final usa 를; con consonante final (batchim) usa 을.",
      mastery: "learning"
    },
    {
      id: `ai-card-${timestamp}-4`,
      hangul: "천천히 말씀해 주세요",
      romanization: "Cheoncheonhi malsseumhae juseyo",
      spanish: "Por favor hable despacio",
      category: "Cotidiano",
      level: "Principiante",
      exampleKorean: "죄송하지만 천천히 말씀해 주세요.",
      exampleSpanish: "Disculpe, pero por favor hable más despacio.",
      notes: "Frase de oro para estudiantes que viajan a Corea del Sur.",
      mastery: "learning"
    }
  ];
}
