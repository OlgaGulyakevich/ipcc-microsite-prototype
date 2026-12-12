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
  reportDocuments: "Report documents",
  video: "Video",
  chapters: "Chapters",
  chapter: "Chapter",
  contents: "On this page",
  readChapter: "Read chapter",
  openSection: "Open in the chapter",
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
  /** A colon after a label: French sets a narrow no-break space before it. */
  colon: ": ",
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
  allFaqs: "All questions of Chapter",
  allReportFaqs: "All questions of the report, by chapter",
  enlarge: "Enlarge",
  note: "Note",
  spm: "Summary for Policymakers",
  confidenceKey: "SPM: Summary for Policymakers. The dots repeat the confidence named beside them.",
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
  menuResources: "Resources",
  menu: "Menu",
  onThisPage: "On this page",
  fromReport: "From the report",
  resourceGroups: { read: "Read", explore: "Explore", media: "Media" },
  feedback: "Feedback",
  feedbackNewTab: "opens GitHub in a new tab",
  feedbackPrompt: "What is unclear or missing on this page?",
  feedbackSend: "Send",
  feedbackThanks: "Thank you for your feedback.",
};

export type Labels = typeof en;

const fr: Labels = {
  ...en,
  menuResources: "Ressources",
  menu: "Menu",
  onThisPage: "Sur cette page",
  fromReport: "Autour du rapport",
  resourceGroups: { read: "Lire", explore: "Explorer", media: "Médias" },
  feedback: "Avis",
  feedbackNewTab: "ouvre GitHub dans un nouvel onglet",
  feedbackPrompt: "Qu’est-ce qui manque ou n’est pas clair sur cette page ?",
  feedbackSend: "Envoyer",
  feedbackThanks: "Merci pour votre retour.",
  skip: "Aller au contenu",
  headline: "Messages clés",
  downloads: "Téléchargements",
  reportDocuments: "Documents du rapport",
  video: "Vidéo",
  chapters: "Chapitres",
  chapter: "Chapitre",
  contents: "Sur cette page",
  source: "Source",
  backToText: "Retour au texte",
  inEnglish: "en anglais",
  openSection: "Ouvrir dans le chapitre",
  markOpen: "[Ouvrir]",
  markDownload: "[Télécharger]",
  currentSection: "section en cours",
  topOfChapter: "Début du chapitre",
  sample: "Contenu d’exemple",
  playVideo: "Lire la vidéo",
  videoNote: "La vidéo est chargée depuis youtube-nocookie.com seulement après un clic.",
  watchOnYoutube: "Voir sur YouTube",
  languages: "Langues",
  colon: "\u202F: ",
  reportHome: "Accueil du rapport",
  readChapter: "Lire le chapitre",
  allChapters: "Tous les chapitres",
  faq: "Questions fréquentes",
  allFaqs: "Toutes les questions du chapitre",
  allReportFaqs: "Toutes les questions du rapport, par chapitre",
  fullAnswer: "Réponse complète",
  annexes: "Annexes et index",
  note: "Note",
  spm: "Résumé à l’intention des décideurs",
  confidenceKey: "SPM : Résumé à l’intention des décideurs. Les points reprennent le degré de confiance indiqué à côté.",
  videoFailed: "Le lecteur ne s’est pas chargé. YouTube est peut-être bloqué sur ce réseau.",
  tryAgain: "Réessayer",
  allReports: "Tous les rapports",
};

const ru: Labels = {
  ...en,
  menuResources: "Материалы",
  menu: "Меню",
  onThisPage: "На этой странице",
  fromReport: "Вокруг доклада",
  resourceGroups: { read: "Читать", explore: "Исследовать", media: "Медиа" },
  feedback: "Отзыв",
  feedbackNewTab: "откроет GitHub в новой вкладке",
  feedbackPrompt: "Что на этой странице непонятно или чего не хватает?",
  feedbackSend: "Отправить",
  feedbackThanks: "Спасибо за отзыв.",
  skip: "Перейти к содержанию",
  headline: "Главные выводы",
  downloads: "Файлы",
  reportDocuments: "Документы доклада",
  video: "Видео",
  chapters: "Главы",
  chapter: "Глава",
  contents: "На этой странице",
  source: "Источник",
  backToText: "Вернуться к тексту",
  inEnglish: "на английском",
  openSection: "Открыть в главе",
  markOpen: "[Открыть]",
  markDownload: "[Скачать]",
  currentSection: "текущий раздел",
  topOfChapter: "К началу главы",
  sample: "Пример содержания",
  playVideo: "Смотреть видео",
  videoNote: "Видео загружается с youtube-nocookie.com только после нажатия.",
  watchOnYoutube: "Смотреть на YouTube",
  languages: "Языки",
  colon: ": ",
  reportHome: "Главная доклада",
  readChapter: "Читать главу",
  allChapters: "Все главы",
  faq: "Часто задаваемые вопросы",
  allFaqs: "Все вопросы главы",
  allReportFaqs: "Все вопросы доклада по главам",
  fullAnswer: "Полный ответ",
  annexes: "Приложения и указатель",
  note: "Примечание",
  spm: "Резюме для политиков",
  confidenceKey: "SPM: Резюме для политиков. Точки повторяют степень достоверности, названную рядом.",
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
