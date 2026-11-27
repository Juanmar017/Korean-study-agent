import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import {
  processKoreanChatMessage,
  processPronunciationReview,
  generateFlashcardsFromMistakes,
  type ChatHistoryMessage
} from './aiAgent.js';
import { INITIAL_FLASHCARDS, type FlashcardItem } from './data/initialCards.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Memoria en caché de flashcards
let currentFlashcards: FlashcardItem[] = [...INITIAL_FLASHCARDS];

// 1. Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'K-Study Agent API',
    timestamp: new Date().toISOString(),
    ai_provider: process.env.PAPAGO_CLIENT_ID && process.env.PAPAGO_CLIENT_SECRET
      ? 'Papago + motor lingüístico'
      : process.env.GEMINI_API_KEY
      ? 'Google Gemini'
      : process.env.OPENAI_API_KEY
      ? 'OpenAI'
      : 'Motor Lingüístico Local Activo'
  });
});

// 2. Chat conversacional con corrección gramatical y JSON Output
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [], scenario = 'general' } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'El campo "message" es obligatorio.' });
      return;
    }

    const aiResult = await processKoreanChatMessage(
      message,
      history as ChatHistoryMessage[],
      scenario
    );

    // Retorna estrictamente el objeto JSON con { correccion, respuesta_coreano, ... }
    res.json(aiResult);
  } catch (error) {
    console.error('Error en /api/chat:', error);
    res.status(500).json({
      error: 'Error procesando el diálogo con el tutor de IA',
      correccion: null,
      respuesta_coreano: '죄송합니다. 잠시 후 다시 시도해 주세요. (Disculpa, intenta nuevamente).'
    });
  }
});

// 3. Revisión de pronunciación a partir de la transcripción del micrófono
app.post('/api/pronunciation', async (req, res) => {
  try {
    const { expectedText, transcript, expectedRomanization } = req.body;

    if (!expectedText || typeof expectedText !== 'string' || !transcript || typeof transcript !== 'string') {
      res.status(400).json({ error: 'expectedText y transcript son obligatorios.' });
      return;
    }

    res.json(await processPronunciationReview(expectedText, transcript, expectedRomanization));
  } catch (error) {
    console.error('Error en /api/pronunciation:', error);
    res.status(500).json({ error: 'No se pudo revisar la pronunciación.' });
  }
});

// 4. Obtener todas las flashcards
app.get('/api/flashcards', (_req, res) => {
  res.json({
    count: currentFlashcards.length,
    flashcards: currentFlashcards
  });
});

// 5. Generar automáticamente flashcards según errores o temas
app.post('/api/flashcards/generate', (req, res) => {
  try {
    const { topic = 'conversación' } = req.body;
    const generated = generateFlashcardsFromMistakes(topic);
    
    // Evitar duplicados por id
    currentFlashcards = [...generated, ...currentFlashcards];

    res.json({
      success: true,
      message: 'Nuevas flashcards adaptativas generadas con éxito',
      newCards: generated,
      totalCount: currentFlashcards.length
    });
  } catch (error) {
    console.error('Error generando flashcards:', error);
    res.status(500).json({ error: 'Fallo al generar flashcards' });
  }
});

// 6. Lecturas adaptativas graduadas por nivel (TOPIK)
app.post('/api/readings/adaptive', (req, res) => {
  const { level = 'Principiante' } = req.body;

  const readingsDatabase = {
    Principiante: {
      id: 'read-beg-1',
      title: '나의 하루 (Mi día cotidiano)',
      level: 'Principiante (TOPIK I)',
      hangulText:
        '저는 보통 아침 7시에 일어나요. 아침밥으로 빵과 우유를 마셔요. 그리고 8시에 지하철을 타고 회사에 가요. 회사에서 열심히 일하고 저녁 6시에 퇴근해요. 저녁에는 한국어 공부를 해요.',
      romanization:
        'Jeoneun botong achim ilgop-sie ireonayo. Achimbabeuro ppang-gwa uyureul masyeoyo. Geurigo yeodeol-sie jihacheoreul tago hoesae gayo. Hoesaeseo yeolsimhi ilhago jeonyeok yeoseot-sie toegeunhaeyo. Jeonyeogeneun hangugeo gongbureul haeyo.',
      spanishTranslation:
        'Normalmente me despierto a las 7 de la mañana. De desayuno como pan y bebo leche. Luego a las 8 tomo el metro y voy al trabajo. En la oficina trabajo con empeño y salgo a las 6 de la tarde. Por la noche estudio coreano.',
      vocabulary: [
        { word: '일어나다', romanization: 'ireonada', meaning: 'despertarse / levantarse' },
        { word: '지하철', romanization: 'jihacheol', meaning: 'metro / subterráneo' },
        { word: '퇴근하다', romanization: 'toegeunhada', meaning: 'salir del trabajo' },
        { word: '열심히', romanization: 'yeolsimhi', meaning: 'con entusiasmo / duro' }
      ],
      questions: [
        {
          question: '몇 시에 일어나요? (¿A qué hora se despierta?)',
          options: ['6시', '7시', '8시', '9시'],
          correctIndex: 1,
          explanation: '"저는 보통 아침 7시에 일어나요" (Se levanta a las 7).'
        },
        {
          question: '무엇을 타고 회사에 가요? (¿En qué viaja a la oficina?)',
          options: ['버스 (Autobús)', '자전거 (Bicicleta)', '지하철 (Metro)', '택시 (Taxi)'],
          correctIndex: 2,
          explanation: '"지하철을 타고" (Tomando el metro).'
        }
      ]
    },
    Intermedio: {
      id: 'read-int-1',
      title: '한국의 사계절과 날씨 (Las 4 estaciones y el clima de Corea)',
      level: 'Intermedio (TOPIK II)',
      hangulText:
        '한국은 사계절이 뚜렷한 나라입니다. 봄에는 따뜻하고 벚꽃이 아름답게 핍니다. 여름에는 기온이 높고 장마가 시작되어 비가 자주 내립니다. 가을은 하늘이 맑고 단풍이 아름다워 여행하기 가장 좋은 계절입니다. 겨울은 매우 춥고 눈이 많이 내립니다.',
      romanization:
        'Hangugeun sagyejeori tturyeotan nara-imnida. Bomenae ttatteuthago beotkkochi areumdapge pimnida. Yeoreumeneun gioni nopgo jangmaga sijakdoeeo biga jaju naerimnida. Gaeureun haneuri malgko danpungi areumdawo yeohaenghagi gajang joeun gyejeorimnida. Gyeoureun maeu chupgo nuni mani naerimnida.',
      spanishTranslation:
        'Corea es un país con cuatro estaciones bien definidas. En primavera es cálido y florecen hermosamente los cerezos. En verano la temperatura es alta y comienza la temporada de lluvias (jangma), por lo que llueve a menudo. El otoño tiene cielos despejados y hermoso follaje rojizo, siendo la mejor estación para viajar. El invierno es muy frío y cae mucha nieve.',
      vocabulary: [
        { word: '사계절', romanization: 'sagyejeol', meaning: 'cuatro estaciones' },
        { word: '뚜렷하다', romanization: 'tturyeothada', meaning: 'claro / definido' },
        { word: '장마', romanization: 'jangma', meaning: 'temporada monzónica de lluvias' },
        { word: '단풍', romanization: 'danpung', meaning: 'hojas otoñales de colores' }
      ],
      questions: [
        {
          question: '여행하기 가장 좋은 계절은 언제예요? (¿Cuál es la mejor estación para viajar?)',
          options: ['봄 (Primavera)', '여름 (Verano)', '가을 (Otoño)', '겨울 (Invierno)'],
          correctIndex: 2,
          explanation: '"가을은 여행하기 가장 좋은 계절입니다" (El otoño es la mejor época).'
        }
      ]
    }
  };

  const selectedReading =
    readingsDatabase[level as keyof typeof readingsDatabase] || readingsDatabase.Principiante;

  res.json(selectedReading);
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor K-Study Agent API escuchando en http://localhost:${PORT}`);
});
