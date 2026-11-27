export interface GrammarPatternRule {
  id: string;
  name: string;
  pattern: RegExp;
  correctionExplanation: string;
  suggestedFix: (text: string) => string;
}

export const KOREAN_GRAMMAR_PATTERNS: GrammarPatternRule[] = [
  {
    id: 'unconjugated-dictionary-form',
    name: 'Uso de verbo en infinitivo/diccionario (~다) al hablar',
    pattern: /(먹다|가다|오다|보다|하다|마시다|자다|공부하다|배우다)\s*([.!?]|$)/,
    correctionExplanation: 'En una conversación no se suele usar la forma de diccionario terminada en "~다" directamente. Para hablar de forma cortés y natural en el día a día se conjuga al presente formal-educado "~아요/어요" (ej. 먹다 ➔ 먹어요, 가다 ➔ 가요, 하다 ➔ 해요).',
    suggestedFix: (text: string) =>
      text
        .replace(/먹다/g, '먹어요')
        .replace(/가다/g, '가요')
        .replace(/오다/g, '와요')
        .replace(/하다/g, '해요')
        .replace(/마시다/g, '마셔요')
        .replace(/보다/g, '봐요')
  },
  {
    id: 'missing-particle-subject',
    name: 'Omisión o uso indebido de partícula de tema/sujeto con 나 o 저',
    pattern: /^(나|저)\s+(밥|물|사과|커피|한국어)/,
    correctionExplanation: 'En coreano, al mencionar al sujeto ("yo" = 저 formal / 나 informal), es muy importante acompañarlo de la partícula de tema ("저는" / "나는") o de sujeto ("제가" / "내가") para dar claridad a la oración.',
    suggestedFix: (text: string) =>
      text.replace(/^저\s+/, '저는 ').replace(/^나\s+/, '나는 ')
  },
  {
    id: 'particle-eul-leul-batchim',
    name: 'Confusión de partícula de objeto 을 vs 를 según 받침 (Batchim)',
    pattern: /(사과|커피|차|우유)\s+을|(밥|물|김치|책)\s+를/,
    correctionExplanation: 'Recuerda la regla del 받침 (consonante final): si la palabra termina en vocal (sin 받침) como "사과" o "커피", se usa "를". Si termina en consonante (con 받침) como "밥" o "물", se usa "을". (Ej: 사과를 먹어요 / 밥을 먹어요).',
    suggestedFix: (text: string) =>
      text
        .replace(/사과\s+을/g, '사과를')
        .replace(/커피\s+을/g, '커피를')
        .replace(/우유\s+을/g, '우유를')
        .replace(/밥\s+를/g, '밥을')
        .replace(/물\s+를/g, '물을')
        .replace(/책\s+를/g, '책을')
  },
  {
    id: 'particle-e-vs-eseo',
    name: 'Diferencia entre partícula de destino/existencia 에 y de acción 에서',
    pattern: /(학교|카페|식당|집|도서관)\s+에\s+(공부해요|먹어요|마셔요|만나요)/,
    correctionExplanation: 'Cuando realizas una acción dinámica en un lugar (como estudiar, comer, beber o reunirse), debes usar la partícula de lugar de acción "에서" en vez de "에". "에" se reserva para destino (가다/오다) o existencia (있다/없다). (Ej: 카페에서 커피를 마셔요).',
    suggestedFix: (text: string) =>
      text
        .replace(/학교\s+에/g, '학교에서')
        .replace(/카페\s+에/g, '카페에서')
        .replace(/식당\s+에/g, '식당에서')
        .replace(/집\s+에/g, '집에서')
  }
];
