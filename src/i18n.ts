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

/** Words of the blog itself. A post keeps its own words in its own folder. */
const en = {
  blog: 'Mighty Blog',
  tagline: 'Things I built, taken apart so you can see how they work.',
  language: 'Language',
  open: 'Explore it',
  home: 'All posts',
  source: 'Source code',
}

export const SITE: Record<Locale, typeof en> = {
  en,
  ar: {
    blog: 'مدوّنة مايتي',
    tagline: 'أشياء بنيتُها، أفكّكها أمامك لترى كيف تعمل.',
    language: 'اللغة',
    open: 'استكشفها',
    home: 'كل التدوينات',
    source: 'الشيفرة المصدرية',
  },
  ja: {
    blog: 'マイティブログ',
    tagline: '作ったものを分解して、仕組みが見えるようにしています。',
    language: '言語',
    open: '見てみる',
    home: '記事一覧',
    source: 'ソースコード',
  },
}
