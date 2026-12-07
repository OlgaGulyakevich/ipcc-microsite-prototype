/**
 * Interface labels. IPCC content in French and Russian comes only from official translations
 * (see the statements collection). These labels are interface words, not report text; they are
 * marked for review by the IPCC translation service before any launch.
 */

export type Lang = "en" | "fr" | "ru";

export const LANG_NAMES: Record<Lang, string> = { en: "English", fr: "Français", ru: "Русский" };

const en = {
  skip: "Skip to content",
  disclaimer: "Unofficial prototype for a consultancy application. Not an IPCC product.",
  headline: "Headline statements",
  downloads: "Downloads",
  video: "Video",
  chapters: "Chapters",
  chapter: "Chapter",
  contents: "On this page",
  readChapter: "Read the chapter",
  openSection: "Read in the chapter",
  source: "Source",
  backToText: "Back to the text",
  inEnglish: "in English",
  currentSection: "current section",
  topOfChapter: "Top of the chapter",
  sample: "Sample content",
  pages: "pages",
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
  pdfOfChapter: "This chapter as PDF",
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
  currentSection: "section en cours",
  topOfChapter: "Début du chapitre",
  sample: "Contenu d’exemple",
  pages: "pages",
  playVideo: "Lire la vidéo",
  videoNote: "La vidéo est chargée depuis youtube-nocookie.com seulement après un clic.",
  watchOnYoutube: "Voir sur YouTube",
  languages: "Langues",
  reportHome: "Accueil du rapport",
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
  currentSection: "текущий раздел",
  topOfChapter: "К началу главы",
  sample: "Пример содержания",
  pages: "с.",
  playVideo: "Смотреть видео",
  videoNote: "Видео загружается с youtube-nocookie.com только после нажатия.",
  watchOnYoutube: "Смотреть на YouTube",
  languages: "Языки",
  reportHome: "Главная доклада",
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
