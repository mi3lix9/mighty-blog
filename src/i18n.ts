export const LOCALES = ['en', 'ar', 'ja'] as const
export type Locale = (typeof LOCALES)[number]

export const isLocale = (value: string): value is Locale =>
  (LOCALES as readonly string[]).includes(value)

export const LANGUAGE: Record<
  Locale,
  { name: string; short: string; dir: 'ltr' | 'rtl'; intl: string; og: string }
> = {
  en: { name: 'English', short: 'EN', dir: 'ltr', intl: 'en', og: 'en_US' },
  // Western digits, so numbers match the ones inside terminals and charts.
  ar: {
    name: 'العربية',
    short: 'ع',
    dir: 'rtl',
    intl: 'ar-u-nu-latn-ca-gregory',
    og: 'ar_SA',
  },
  ja: { name: '日本語', short: '日', dir: 'ltr', intl: 'ja', og: 'ja_JP' },
}

export const formatNumber = (n: number, locale: Locale) =>
  new Intl.NumberFormat(LANGUAGE[locale].intl).format(n)

export const formatDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(LANGUAGE[locale].intl, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(iso))

/** Words of the site itself. Posts and projects keep theirs in their own files. */
const en = {
  name: 'Ali Alshaikh',
  intro: 'I build software in Saudi Arabia: checkouts, tax, AI agents, and the server they run on.',
  /** For search results, after the name. */
  role: 'Software for checkouts, tax and AI agents',
  language: 'Language',
  filter: 'Show',
  filters: { all: 'All', library: 'Libraries', app: 'Apps', writing: 'Writing' },
  project: 'View project',
  read: 'Read the story',
  next: 'Next',
  simulated: 'Simulation',
  home: 'All work',
}

export const SITE: Record<Locale, typeof en> = {
  en,
  ar: {
    name: 'علي الشيخ',
    intro: 'أبني برمجيات في السعودية: الدفع، والضريبة، ووكلاء الذكاء الاصطناعي، والخادم الذي يشغّلها.',
    role: 'برمجيات للدفع والضريبة ووكلاء الذكاء الاصطناعي',
    language: 'اللغة',
    filter: 'اعرض',
    filters: { all: 'الكل', library: 'مكتبات', app: 'تطبيقات', writing: 'كتابات' },
    project: 'شاهد المشروع',
    read: 'اقرأ القصة',
    next: 'التالي',
    simulated: 'محاكاة',
    home: 'كل الأعمال',
  },
  ja: {
    name: 'Ali Alshaikh',
    intro: 'サウジアラビアでソフトウェアを作っています。決済、税、AIエージェント、そしてそれを動かすサーバーまで。',
    role: '決済・税・AIエージェントのソフトウェア',
    language: '言語',
    filter: '表示',
    filters: { all: 'すべて', library: 'ライブラリ', app: 'アプリ', writing: '記事' },
    project: 'プロジェクトを見る',
    read: '記事を読む',
    next: '次へ',
    simulated: 'デモ',
    home: '作品一覧',
  },
}
