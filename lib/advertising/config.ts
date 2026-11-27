import type { Locale } from '@/lib/i18n/config';

export type AdPlacementId =
  | 'home-mid'
  | 'tools-catalog-top'
  | 'tool-below-output'
  | 'ai-below-studio'
  | 'blog-in-article'
  | 'blog-footer';

export interface AdPlacementConfig {
  id: AdPlacementId;
  enabled: boolean;
  slotId: string;
  desktop: boolean;
  mobile: boolean;
  format: 'auto' | 'horizontal' | 'rectangle';
  minHeightPx: number;
}

export interface AdvertisingConfig {
  enabled: boolean;
  publisherId: string;
  autoAds: boolean;
  requireConsent: boolean;
  excludedPaths: string[];
  excludedTools: string[];
  placements: Record<AdPlacementId, AdPlacementConfig>;
}

export const AD_PLACEMENT_META: Record<
  AdPlacementId,
  {
    label: Record<Locale, string>;
    description: Record<Locale, string>;
    recommendedSize: string;
  }
> = {
  'home-mid': {
    label: {
      en: 'Homepage Editorial Break',
      ru: 'Разделитель на главной',
      hy: 'Գլխավոր էջի միջանկյալ բլոկ',
      es: 'Separador Editorial en Inicio',
      'zh-CN': '首页板块分隔位',
      hi: 'होमपेज संपादकीय अंतराल',
      ar: 'فاصل تحريري في الصفحة الرئيسية',
      fr: 'Pause Éditoriale Accueil',
      de: 'Redaktioneller Umbruch Startseite',
      pt: 'Quebra Editorial na Página Inicial',
      ja: 'ホームページ記事区切り枠',
      ko: '홈페이지 에디토리얼 구분 영역',
      it: 'Separatore Editoriale Home',
    },
    description: {
      en: 'Placed between non-interactive discipline sections away from navigation and hero buttons.',
      ru: 'Размещается между неинтерактивными разделами главной страницы вдали от кнопок и навигации.',
      hy: 'Տեղադրվում է ոչ ինտերակտիվ բաժինների միջև՝ նավիգացիայից և կոճակներից հեռու։',
      es: 'Ubicado entre secciones informativas lejos de la navegación y los botones principales.',
      'zh-CN': '放置在非交互式学科板块之间，远离顶部导航栏与主按钮区域。',
      hi: 'नेविगेशन और मुख्य बटनों से दूर गैर-इंटरैक्टिव अनुभागों के बीच स्थित।',
      ar: 'يوضع بين الأقسام غير التفاعلية بعيداً عن شريط التنقل وأزرار البداية.',
      fr: 'Placé entre les sections éditoriales, à l’écart de la navigation et des boutons.',
      de: 'Zwischen nicht-interaktiven Fachbereichen platziert, entfernt von Navigation und Hauptschaltflächen.',
      pt: 'Posicionado entre seções editoriais não interativas, longe da navegação e dos botões principais.',
      ja: 'ナビゲーションや主要ボタンから離れた非対話型セクション間に配置されます。',
      ko: '내비게이션과 주요 버튼에서 떨어진 비대화형 섹션 사이에 배치됩니다.',
      it: 'Posizionato tra sezioni editoriali non interattive, lontano dalla navigazione e dai pulsanti principali.',
    },
    recommendedSize: '728×90 / Responsive',
  },
  'tools-catalog-top': {
    label: {
      en: 'Instrument Catalog Banner',
      ru: 'Баннер каталога инструментов',
      hy: 'Գործիքների կատալոգի բաններ',
      es: 'Banner del Catálogo de Herramientas',
      'zh-CN': '工具目录顶部横幅',
      hi: 'उपकरण सूची बैनर',
      ar: 'لافتة أعلى فهرس الأدوات',
      fr: 'Bannière Catalogue d’Outils',
      de: 'Banner über dem Werkzeugkatalog',
      pt: 'Banner do Catálogo de Ferramentas',
      ja: 'ツールカタログ上部バナー',
      ko: '도구 카탈로그 상단 배너',
      it: 'Banner Catalogo Strumenti',
    },
    description: {
      en: 'Positioned above the catalog grid below filters with clear whitespace separation.',
      ru: 'Над сеткой каталога под фильтрами с достаточным отступом.',
      hy: 'Գործիքների ցանկի վերևում՝ զտիչներից հստակ հեռավորությամբ։',
      es: 'Situado sobre la cuadrícula del catálogo y debajo de los filtros con amplio margen.',
      'zh-CN': '位于筛选栏下方、工具网格上方，保持清晰的留白间距。',
      hi: 'फ़िल्टर के नीचे और उपकरण ग्रिड के ऊपर स्पष्ट रिक्त स्थान के साथ स्थित।',
      ar: 'يوضع فوق شبكة الأدوات وتحت الفلاتر مع مسافة فصل واضحة.',
      fr: 'Positionné au-dessus de la grille catalogue sous les filtres avec marge dédiée.',
      de: 'Über dem Katalograster unterhalb der Filter mit deutlichem Weißraum platziert.',
      pt: 'Posicionado acima da grade do catálogo e abaixo dos filtros com amplo espaçamento.',
      ja: 'フィルターの下・カタロググリッドの上に十分な余白を確保して配置されます。',
      ko: '필터 아래이자 도구 목록 그리드 위에 충분한 여백을 두고 배치됩니다.',
      it: 'Posizionato sopra la griglia del catalogo e sotto i filtri con chiara separazione visiva.',
    },
    recommendedSize: '728×90 / Responsive',
  },
  'tool-below-output': {
    label: {
      en: 'Below Instrument Output',
      ru: 'Под областью результата инструмента',
      hy: 'Գործիքի արդյունքի ներքևում',
      es: 'Debajo del Resultado de la Herramienta',
      'zh-CN': '工具结果区下方',
      hi: 'उपकरण आउटपुट के नीचे',
      ar: 'أسفل مخرجات الأداة',
      fr: 'Sous la Sortie de l’Instrument',
      de: 'Unter dem Werkzeug-Ergebnis',
      pt: 'Abaixo do Resultado da Ferramenta',
      ja: 'ツール出力エリアの下部',
      ko: '도구 출력 영역 하단',
      it: 'Sotto l’Output dello Strumento',
    },
    description: {
      en: 'Displayed strictly beneath the workbench and privacy notice, separated from copy/download controls.',
      ru: 'Строго под рабочей областью и уведомлением о приватности, вдали от кнопок копирования и скачивания.',
      hy: 'Ցուցադրվում է գործիքի աշխատանքային գոտուց և գաղտնիության նշումից ներքև՝ կոճակներից հեռու։',
      es: 'Mostrado bajo el banco de trabajo y el aviso de privacidad, separado de los controles de copia.',
      'zh-CN': '严格显示在工作台和隐私提示下方，远离复制与下载控件。',
      hi: 'कार्यक्षेत्र और गोपनीयता सूचना के नीचे, कॉपी/डाउनलोड बटनों से अलग प्रदर्शित।',
      ar: 'يُعرض حصراً أسفل منصة العمل وإشعار الخصوصية بعيداً عن أزرار النسخ والتنزيل.',
      fr: 'Affiché strictement sous l’établi et la note de confidentialité, loin des boutons d’action.',
      de: 'Streng unterhalb von Arbeitsbereich und Datenschutzhinweis, getrennt von Kopier- und Download-Buttons.',
      pt: 'Exibido estritamente abaixo da área de trabalho e do aviso de privacidade, separado dos botões de ação.',
      ja: 'ワークベンチとプライバシー表示の下に、コピー／ダウンロード操作から離して配置されます。',
      ko: '작업 공간과 개인정보 안내 하단에 복사 및 다운로드 버튼과 분리되어 표시됩니다.',
      it: 'Visualizzato sotto l’area di lavoro e l’informativa sulla privacy, separato dai controlli di copia.',
    },
    recommendedSize: 'Responsive Horizontal',
  },
  'ai-below-studio': {
    label: {
      en: 'Below AI Studio Workspace',
      ru: 'Под рабочей областью AI Studio',
      hy: 'AI Studio-ի աշխատանքային գոտու ներքևում',
      es: 'Debajo de AI Studio',
      'zh-CN': 'AI 工作室下方',
      hi: 'AI स्टूडियो कार्यक्षेत्र के नीचे',
      ar: 'أسفل مساحة عمل استوديو AI',
      fr: 'Sous l’Espace AI Studio',
      de: 'Unter dem AI-Studio-Arbeitsbereich',
      pt: 'Abaixo do Espaço AI Studio',
      ja: 'AIスタジオ作業エリア下部',
      ko: 'AI 스튜디오 작업 공간 하단',
      it: 'Sotto l’Area AI Studio',
    },
    description: {
      en: 'Placed underneath the AI Studio prompt & output container, above related modules.',
      ru: 'Под контейнером ввода и результата AI Studio, над списком похожих модулей.',
      hy: 'AI Studio-ի ներածման և արդյունքի բլոկից ներքև։',
      es: 'Ubicado bajo el contenedor de entrada/salida de AI Studio y sobre los módulos relacionados.',
      'zh-CN': '放置在 AI Studio 输入输出容器下方、相关模块列表上方。',
      hi: 'AI स्टूडियो इनपुट और आउटपुट बॉक्स के नीचे, संबंधित मॉड्यूल के ऊपर स्थित।',
      ar: 'يوضع تحت حاوية الإدخال والمخرجات في استوديو AI وفوق الوحدات ذات الصلة.',
      fr: 'Placé sous le conteneur d’entrée/sortie d’AI Studio, au-dessus des modules associés.',
      de: 'Unterhalb des Prompt- und Ausgabecontainers im AI Studio und über verwandten Modulen.',
      pt: 'Posicionado abaixo do contêiner de entrada e saída do AI Studio, acima dos módulos relacionados.',
      ja: 'AIスタジオの入力・出力コンテナの下、関連モジュール一覧の上に配置されます。',
      ko: 'AI 스튜디오 입력 및 출력 영역 아래이자 관련 모듈 목록 위에 배치됩니다.',
      it: 'Posizionato sotto il contenitore di prompt e output di AI Studio, sopra i moduli correlati.',
    },
    recommendedSize: 'Responsive Horizontal',
  },
  'blog-in-article': {
    label: {
      en: 'Journal In-Article Slot',
      ru: 'Внутри статьи журнала',
      hy: 'Հոդվածի ներսում',
      es: 'Bloque Dentro del Artículo',
      'zh-CN': '专栏文章内嵌位',
      hi: 'लेख के मध्य विज्ञापन स्लॉट',
      ar: 'موضع داخل مقال المجلة',
      fr: 'Emplacement Intra-Article',
      de: 'Journal-In-Artikel-Slot',
      pt: 'Espaço no Meio do Artigo',
      ja: '記事内ミッドセクション枠',
      ko: '저널 본문 중간 슬롯',
      it: 'Spazio Interno all’Articolo',
    },
    description: {
      en: 'Inserted mid-article between editorial paragraphs in Resources & Journal posts.',
      ru: 'Между абзацами статьи в разделе публикаций и руководств.',
      hy: 'Հոդվածի պարբերությունների միջև՝ ընթերցման հոսքում։',
      es: 'Insertado entre párrafos editoriales dentro de los artículos y guías técnicas.',
      'zh-CN': '插入技术指南与专栏文章段落之间的阅读流中。',
      hi: 'तकनीकी लेखों और गाइड्स के पैराग्राफ के बीच स्थित।',
      ar: 'يُدرج في منتصف المقال بين الفقرات التحريرية في قسم المجلة والأدلة.',
      fr: 'Inséré à mi-article entre les paragraphes éditoriaux des guides.',
      de: 'Zwischen redaktionellen Absätzen in den Fachartikeln und Leitfäden eingefügt.',
      pt: 'Inserido no meio do artigo entre parágrafos editoriais em guias e publicações.',
      ja: 'リソースおよび記事内の段落間に自然に配置されます。',
      ko: '리소스 및 저널 글의 편집 문단 사이에 삽입됩니다.',
      it: 'Inserito a metà articolo tra i paragrafi editoriali nelle guide e nel journal.',
    },
    recommendedSize: '336×280 / Responsive',
  },
  'blog-footer': {
    label: {
      en: 'Journal Article Footer',
      ru: 'Под статьёй журнала',
      hy: 'Հոդվածի ավարտից հետո',
      es: 'Pie del Artículo',
      'zh-CN': '专栏文章底部位',
      hi: 'लेख के अंत में स्लॉट',
      ar: 'أسفل مقال المجلة',
      fr: 'Pied d’Article du Journal',
      de: 'Fußbereich des Artikels',
      pt: 'Rodapé do Artigo do Jornal',
      ja: '記事末尾フッター枠',
      ko: '저널 글 하단 슬롯',
      it: 'Piè di Pagina Articolo',
    },
    description: {
      en: 'Positioned below the article body before related instrument links.',
      ru: 'Под текстом статьи перед ссылками на связанные инструменты.',
      hy: 'Հոդվածի տեքստից հետո՝ հարակից գործիքների հղումներից առաջ։',
      es: 'Posicionado tras el cuerpo del artículo antes de los enlaces relacionados.',
      'zh-CN': '位于文章正文末尾、相关工具链接之前。',
      hi: 'लेख के मुख्य भाग के नीचे और संबंधित उपकरण लिंक से पहले स्थित।',
      ar: 'يوضع أسفل متن المقال قبل روابط الأدوات ذات الصلة.',
      fr: 'Positionné sous le corps de l’article avant les liens d’instruments associés.',
      de: 'Unter dem Artikeltext und vor den Links zu verwandten Werkzeugen platziert.',
      pt: 'Posicionado abaixo do corpo do artigo, antes dos links para ferramentas relacionadas.',
      ja: '記事本文の下、関連ツールリンクの前に配置されます。',
      ko: '글 본문 아래와 관련 도구 링크 위에 배치됩니다.',
      it: 'Posizionato sotto il corpo dell’articolo e prima dei collegamenti agli strumenti correlati.',
    },
    recommendedSize: 'Responsive Horizontal',
  },
};

export const ALWAYS_EXCLUDED_SEGMENTS = [
  '/login',
  '/register',
  '/reset-password',
  '/dashboard',
  '/settings',
  '/admin',
  '/contact',
  '/privacy-policy',
  '/privacy',
  '/terms-of-service',
  '/terms',
  '/cookie-policy',
  '/cookie-settings',
  '/disclaimer',
];

export const DEFAULT_ADVERTISING_CONFIG: AdvertisingConfig = {
  enabled: false,
  publisherId: '',
  autoAds: false,
  requireConsent: true,
  excludedPaths: ['/pricing'],
  excludedTools: [],
  placements: {
    'home-mid': {
      id: 'home-mid',
      enabled: true,
      slotId: '',
      desktop: true,
      mobile: true,
      format: 'horizontal',
      minHeightPx: 90,
    },
    'tools-catalog-top': {
      id: 'tools-catalog-top',
      enabled: true,
      slotId: '',
      desktop: true,
      mobile: false,
      format: 'horizontal',
      minHeightPx: 90,
    },
    'tool-below-output': {
      id: 'tool-below-output',
      enabled: true,
      slotId: '',
      desktop: true,
      mobile: true,
      format: 'auto',
      minHeightPx: 100,
    },
    'ai-below-studio': {
      id: 'ai-below-studio',
      enabled: false,
      slotId: '',
      desktop: true,
      mobile: false,
      format: 'horizontal',
      minHeightPx: 90,
    },
    'blog-in-article': {
      id: 'blog-in-article',
      enabled: true,
      slotId: '',
      desktop: true,
      mobile: true,
      format: 'rectangle',
      minHeightPx: 250,
    },
    'blog-footer': {
      id: 'blog-footer',
      enabled: true,
      slotId: '',
      desktop: true,
      mobile: true,
      format: 'horizontal',
      minHeightPx: 90,
    },
  },
};

export function isValidPublisherId(value: string): boolean {
  return /^ca-pub-\d{16}$/.test(value.trim());
}

export function isValidAdSlotId(value: string): boolean {
  return value.trim() === '' || /^\d{6,16}$/.test(value.trim());
}

export function isValidCmpScriptUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isValidGaMeasurementId(value: string): boolean {
  return /^G-[A-Z0-9]{6,}$/i.test(value.trim());
}

export function isValidGtmId(value: string): boolean {
  return /^GTM-[A-Z0-9]{4,}$/i.test(value.trim());
}

export function normalizePathWithoutLocale(pathname: string): string {
  const clean = pathname.split('?')[0] || '/';
  const withoutLocale = clean.replace(
    /^\/(en|ru|hy|es|zh-CN|hi|ar|fr|de|pt|ja|ko|it)(?=\/|$)/,
    ''
  );
  return withoutLocale === '' ? '/' : withoutLocale;
}

export function isPathExcludedFromAds(pathname: string, config: AdvertisingConfig): boolean {
  const normalized = normalizePathWithoutLocale(pathname);

  if (
    ALWAYS_EXCLUDED_SEGMENTS.some(
      (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
    )
  ) {
    return true;
  }

  for (const excluded of config.excludedPaths) {
    const clean = excluded.trim();
    if (!clean) continue;
    const normExcluded = clean.startsWith('/') ? clean : `/${clean}`;
    if (normalized === normExcluded || normalized.startsWith(`${normExcluded}/`)) {
      return true;
    }
  }

  if (normalized.startsWith('/tools/')) {
    const slug = normalized.slice('/tools/'.length).split('/')[0];
    if (slug && config.excludedTools.includes(slug)) {
      return true;
    }
  }

  return false;
}

export function resolveEffectiveAdvertisingConfig(stored?: Partial<AdvertisingConfig>): AdvertisingConfig {
  const envEnabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === 'true';
  const envPubId = (process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || '').trim();
  const envAutoAds = process.env.NEXT_PUBLIC_ADSENSE_AUTO_ADS === 'true';

  const base = DEFAULT_ADVERTISING_CONFIG;
  const mergedPlacements: Record<AdPlacementId, AdPlacementConfig> = {
    'home-mid': { ...base.placements['home-mid'], ...(stored?.placements?.['home-mid'] ?? {}) },
    'tools-catalog-top': {
      ...base.placements['tools-catalog-top'],
      ...(stored?.placements?.['tools-catalog-top'] ?? {}),
    },
    'tool-below-output': {
      ...base.placements['tool-below-output'],
      ...(stored?.placements?.['tool-below-output'] ?? {}),
    },
    'ai-below-studio': {
      ...base.placements['ai-below-studio'],
      ...(stored?.placements?.['ai-below-studio'] ?? {}),
    },
    'blog-in-article': {
      ...base.placements['blog-in-article'],
      ...(stored?.placements?.['blog-in-article'] ?? {}),
    },
    'blog-footer': { ...base.placements['blog-footer'], ...(stored?.placements?.['blog-footer'] ?? {}) },
  };

  const publisherId =
    (stored?.publisherId || '').trim() || (isValidPublisherId(envPubId) ? envPubId : '');
  const enabled = typeof stored?.enabled === 'boolean' ? stored.enabled : envEnabled;
  const autoAds = typeof stored?.autoAds === 'boolean' ? stored.autoAds : envAutoAds;

  return {
    enabled,
    publisherId,
    autoAds,
    requireConsent: stored?.requireConsent ?? base.requireConsent,
    excludedPaths: stored?.excludedPaths ?? base.excludedPaths,
    excludedTools: stored?.excludedTools ?? base.excludedTools,
    placements: mergedPlacements,
  };
}
