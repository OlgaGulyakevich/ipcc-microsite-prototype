/**
 * Interface labels. IPCC content in French and Russian comes only from official translations
 * (see the statements collection). These labels are interface words, not report text; they are
 * marked for review by the IPCC translation service before any launch.
 */

export type Lang = "en" | "fr" | "ru";

export const LANG_NAMES: Record<Lang, string> = { en: "English", fr: "Français", ru: "Русский" };

const en = {
  skip: "Skip to content",
  disclaimer: "Unofficial prototype. Not an IPCC product.",
  headline: "Headline statements",
  downloads: "Downloads",
  video: "Video",
  chapters: "Chapters",
  chapter: "Chapter",
  contents: "On this page",
  readChapter: "Read chapter",
  openSection: "Read in the chapter",
  markOpen: "[Open]",
  markDownload: "[Download]",
  source: "Source",
  backToText: "Back to the text",
  inEnglish: "in English",
  currentSection: "current section",
  topOfChapter: "Top of the chapter",
  sample: "Sample content",
  slides: "slides",
  figuresCount: "figures",
  playVideo: "Play video",
  videoNote: "Plays from youtube-nocookie.com after you press play. Nothing loads from YouTube before that.",
  watchOnYoutube: "Watch on YouTube",
  languages: "Languages",
  direction: "Direction",
  typePair: "Type pair",
  recommended: "Recommended",
  glossary: "Terms on this page",
  figure: "Figure",
  openFigure: "Open full screen",
  downloadPng: "Download PNG",
  downloadSvg: "Download SVG",
  close: "Close",
  chapterSource: "Source document",
  allChapters: "All chapters",
  annexes: "Annexes and index",
  faq: "Frequently asked questions",
  fullAnswer: "Full answer",
  allFaqs: "All questions of this chapter",
  enlarge: "Enlarge",
  note: "Note",
  spm: "Summary for Policymakers",
  confidenceKey: "SPM: Summary for Policymakers. The dots repeat the IPCC confidence or likelihood in the words beside them: five for very high confidence or virtually certain, four for high confidence or very likely, three for medium confidence or likely.",
  videoFailed: "The player did not load. YouTube may be blocked on this network.",
  tryAgain: "Try again",
  notTranslated: "Not available in this language yet: only official IPCC translations are shown.",
  dataTable: "Data table",
  showNumbers: "Show the numbers",
  observed: "Observed",
  emissions: "Emissions",
  reportHome: "Report home",
  allReports: "All reports",
  previewNote: "Theme preview",
};

export type Labels = typeof en;

const fr: Labels = {
  ...en,
  skip: "Aller au contenu",
  headline: "Messages clés",
  downloads: "Téléchargements",
  video: "Vidéo",
  chapters: "Chapitres",
  chapter: "Chapitre",
  contents: "Sur cette page",
  source: "Source",
  backToText: "Retour au texte",
  inEnglish: "en anglais",
  openSection: "Lire dans le chapitre",
  markOpen: "[Ouvrir]",
  markDownload: "[Télécharger]",
  currentSection: "section en cours",
  topOfChapter: "Début du chapitre",
  sample: "Contenu d’exemple",
  playVideo: "Lire la vidéo",
  videoNote: "La vidéo est chargée depuis youtube-nocookie.com seulement après un clic.",
  watchOnYoutube: "Voir sur YouTube",
  languages: "Langues",
  reportHome: "Accueil du rapport",
  readChapter: "Lire le chapitre",
  allChapters: "Tous les chapitres",
  faq: "Questions fréquentes",
  allFaqs: "Toutes les questions de ce chapitre",
  fullAnswer: "Réponse complète",
  annexes: "Annexes et index",
  note: "Note",
  spm: "Résumé à l’intention des décideurs",
  confidenceKey: "SPM : Résumé à l’intention des décideurs. Les points reprennent le degré de confiance ou la probabilité indiqués par le GIEC : cinq pour un degré de confiance très élevé ou quasiment certain, quatre pour élevé ou très probable, trois pour moyen ou probable.",
  videoFailed: "Le lecteur ne s’est pas chargé. YouTube est peut-être bloqué sur ce réseau.",
  tryAgain: "Réessayer",
  allReports: "Tous les rapports",
};

const ru: Labels = {
  ...en,
  skip: "Перейти к содержанию",
  headline: "Главные выводы",
  downloads: "Файлы",
  video: "Видео",
  chapters: "Главы",
  chapter: "Глава",
  contents: "На этой странице",
  source: "Источник",
  backToText: "Вернуться к тексту",
  inEnglish: "на английском",
  openSection: "Читать в главе",
  markOpen: "[Открыть]",
  markDownload: "[Скачать]",
  currentSection: "текущий раздел",
  topOfChapter: "К началу главы",
  sample: "Пример содержания",
  playVideo: "Смотреть видео",
  videoNote: "Видео загружается с youtube-nocookie.com только после нажатия.",
  watchOnYoutube: "Смотреть на YouTube",
  languages: "Языки",
  reportHome: "Главная доклада",
  readChapter: "Читать главу",
  allChapters: "Все главы",
  faq: "Часто задаваемые вопросы",
  allFaqs: "Все вопросы этой главы",
  fullAnswer: "Полный ответ",
  annexes: "Приложения и указатель",
  note: "Примечание",
  spm: "Резюме для политиков",
  confidenceKey: "SPM: Резюме для политиков. Точки повторяют степень достоверности или вероятность по шкале МГЭИК: пять — очень высокая достоверность или практически определённо, четыре — высокая или весьма вероятно, три — средняя или вероятно.",
  videoFailed: "Плеер не загрузился. Возможно, YouTube заблокирован в этой сети.",
  tryAgain: "Повторить",
  allReports: "Все доклады",
};

export const LABELS: Record<Lang, Labels> = { en, fr, ru };

export const t = (lang: Lang): Labels => LABELS[lang];

const NUMBER_LOCALE: Record<Lang, string> = { en: "en-GB", fr: "fr-FR", ru: "ru-RU" };

/** "3.4 MB" in English, "3,4 Mo" in French, "3,4 МБ" in Russian. */
export const formatBytes = (bytes: number, lang: Lang): string => {
  const units: Record<Lang, [string, string]> = { en: ["KB", "MB"], fr: ["Ko", "Mo"], ru: ["КБ", "МБ"] };
  const [kb, mb] = units[lang];
  const nf = new Intl.NumberFormat(NUMBER_LOCALE[lang], { maximumFractionDigits: 1 });
  return bytes >= 1_000_000 ? `${nf.format(bytes / 1_000_000)}\u00A0${mb}` : `${nf.format(Math.round(bytes / 1000))}\u00A0${kb}`;
};

/** A page count in words the reader knows: "48 pages", "48 pages", "48 страниц" (Olga, 10.12.2026: "48 с."
 *  read as nothing). Russian takes three forms, so the form comes from the language's plural rules. */
const PAGE_WORDS: Record<Lang, Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }> = {
  en: { one: "page", other: "pages" },
  fr: { one: "page", other: "pages" },
  ru: { one: "страница", few: "страницы", many: "страниц", other: "страницы" },
};
export const formatPages = (count: number, lang: Lang): string => {
  const form = new Intl.PluralRules(NUMBER_LOCALE[lang]).select(count);
  return `${count}\u00A0${PAGE_WORDS[lang][form] ?? PAGE_WORDS[lang].other}`;
};

/** A file count in words: "12 files", "12 fichiers", "12 файлов". */
const FILE_WORDS: Record<Lang, Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }> = {
  en: { one: "file", other: "files" },
  fr: { one: "fichier", other: "fichiers" },
  ru: { one: "файл", few: "файла", many: "файлов", other: "файла" },
};
export const formatFiles = (count: number, lang: Lang): string => {
  const form = new Intl.PluralRules(NUMBER_LOCALE[lang]).select(count);
  return `${count}\u00A0${FILE_WORDS[lang][form] ?? FILE_WORDS[lang].other}`;
};
