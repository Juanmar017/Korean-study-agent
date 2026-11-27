export interface FlashcardItem {
  id: string;
  hangul: string;
  romanization: string;
  spanish: string;
  category: 'Saludos' | 'Restaurante' | 'Verbos' | 'Cotidiano' | 'Gramática' | 'Emergencia';
  level: 'Principiante' | 'Intermedio' | 'Avanzado';
  exampleKorean: string;
  exampleSpanish: string;
  notes?: string;
  mastery?: 'learning' | 'reviewing' | 'mastered';
}

export const INITIAL_FLASHCARDS: FlashcardItem[] = [
  {
    id: "card-1",
    hangul: "안녕하세요",
    romanization: "Annyeonghaseyo",
    spanish: "Hola / Buenos días (formal-educado)",
    category: "Saludos",
    level: "Principiante",
    exampleKorean: "안녕하세요! 처음 뵙겠습니다.",
    exampleSpanish: "¡Hola! Mucho gusto en conocerle.",
    notes: "Uso estándar para personas que no conoces o mayores.",
    mastery: "learning"
  },
  {
    id: "card-2",
    hangul: "감사합니다",
    romanization: "Gamsahamnida",
    spanish: "Muchas gracias (formal)",
    category: "Saludos",
    level: "Principiante",
    exampleKorean: "도와주셔서 감사합니다.",
    exampleSpanish: "Muchas gracias por ayudarme.",
    notes: "Proveniente de raíz hanja 感謝 (gratitud).",
    mastery: "learning"
  },
  {
    id: "card-3",
    hangul: "이거 얼마예요?",
    romanization: "Igeo eolmayeyo?",
    spanish: "¿Cuánto cuesta esto?",
    category: "Restaurante",
    level: "Principiante",
    exampleKorean: "이 사과 얼마예요?",
    exampleSpanish: "¿Cuánto cuesta esta manzana?",
    notes: "Esencial para compras en mercados y tiendas.",
    mastery: "learning"
  },
  {
    id: "card-4",
    hangul: "물 좀 주세요",
    romanization: "Mul jom juseyo",
    spanish: "Agua, por favor",
    category: "Restaurante",
    level: "Principiante",
    exampleKorean: "여기요, 물 좀 더 주세요.",
    exampleSpanish: "Disculpe, más agua por favor.",
    notes: "좀 (jom) suaviza la petición haciéndola más cortés.",
    mastery: "learning"
  },
  {
    id: "card-5",
    hangul: "먹다",
    romanization: "Meokda",
    spanish: "Comer",
    category: "Verbos",
    level: "Principiante",
    exampleKorean: "저는 김치를 먹어요.",
    exampleSpanish: "Yo como kimchi.",
    notes: "Conjugación presente informal cortés: 먹어요 (meogeoyo).",
    mastery: "learning"
  },
  {
    id: "card-6",
    hangul: "마시다",
    romanization: "Masida",
    spanish: "Beber",
    category: "Verbos",
    level: "Principiante",
    exampleKorean: "따뜻한 차를 마셔요.",
    exampleSpanish: "Bebo té caliente.",
    notes: "Conjugación presente: 마셔요 (masyeoyo).",
    mastery: "learning"
  },
  {
    id: "card-7",
    hangul: "어디에 있어요?",
    romanization: "Eodie isseoyo?",
    spanish: "¿Dónde está / queda...?",
    category: "Cotidiano",
    level: "Principiante",
    exampleKorean: "화장실이 어디에 있어요?",
    exampleSpanish: "¿Dónde está el baño?",
    notes: "Usa la partícula de sujeto 이/가 con el sustantivo.",
    mastery: "learning"
  },
  {
    id: "card-8",
    hangul: "맛있어요",
    romanization: "Masisseoyo",
    spanish: "Está delicioso / sabe rico",
    category: "Restaurante",
    level: "Principiante",
    exampleKorean: "이 비빔밥 정말 맛있어요!",
    exampleSpanish: "¡Este bibimbap está realmente delicioso!",
    notes: "Lo opuesto es 맛없어요 (madeopseoyo - no sabe bien).",
    mastery: "learning"
  },
  {
    id: "card-9",
    hangul: "한국어 공부해요",
    romanization: "Hangugeo gongbuhaeyo",
    spanish: "Estudio coreano",
    category: "Cotidiano",
    level: "Principiante",
    exampleKorean: "매일 한 시간씩 한국어 공부해요.",
    exampleSpanish: "Estudio coreano una hora todos los días.",
    notes: "공부하다 = verbo estudiar; 한국어 = idioma coreano.",
    mastery: "learning"
  },
  {
    id: "card-10",
    hangul: "죄송합니다",
    romanization: "Joesonghamnida",
    spanish: "Lo siento / Disculpe (formal)",
    category: "Saludos",
    level: "Principiante",
    exampleKorean: "늦어서 죄송합니다.",
    exampleSpanish: "Siento llegar tarde.",
    notes: "Más formal y sentido que 미안해요 (mianhaeyo).",
    mastery: "learning"
  },
  {
    id: "card-11",
    hangul: "가다",
    romanization: "Gada",
    spanish: "Ir",
    category: "Verbos",
    level: "Principiante",
    exampleKorean: "지금 학교에 가요.",
    exampleSpanish: "Ahora voy a la escuela.",
    notes: "Conjugación: 가요 (gayo). Con destino usa la partícula 에.",
    mastery: "learning"
  },
  {
    id: "card-12",
    hangul: "오다",
    romanization: "Oda",
    spanish: "Venir",
    category: "Verbos",
    level: "Principiante",
    exampleKorean: "친구가 집에 와요.",
    exampleSpanish: "Un amigo viene a casa.",
    notes: "Conjugación: 와요 (wayo).",
    mastery: "learning"
  }
];
