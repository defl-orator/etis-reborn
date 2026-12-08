import { triggerSilentCloudUpload } from '../../sync/cloud.js';
import { safeParseJSON } from '../../sync/crypto.ts';
import { deduplicateConsultations, saveSyncData } from '../../sync/data.js';

// Ключ хранения и дедуплицированный список файлов консультаций
const CONSULTATIONS_KEY = 'etis_consultation_files_v1';

let consultationsFilesRaw = safeParseJSON(localStorage.getItem(CONSULTATIONS_KEY), []);

export let consultationsFiles = deduplicateConsultations(consultationsFilesRaw);

const DAYS = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
const AUD_REGEX = /кабинет\s+декана\s*№?\s*\d+\s*корп\.?\s*\d+|ауд\.?\s*\d+[а-яa-z]*\s*[\/\\]\s*\d+[а-яa-z]*|ауд\.?\s*\d+[а-яa-z]*/i;
const AUD_REGEX_G = new RegExp(AUD_REGEX.source, 'ig');
const DAYS_REGEX_G = /понедельник|вторник|среда|четверг|пятница|суббота|воскресенье/ig;
const DAY_RANGE_REGEX = /(понедельник|вторник|среда|четверг|пятница|суббота|воскресенье)\s*(?:-|–|по)\s*(понедельник|вторник|среда|четверг|пятница|суббота|воскресенье)/i;
const TIME_REGEX_G = /(?:с\s+)?(\d{1,2}[:.]\d{2})(?:\s*(?:[-–]|до)\s*(\d{1,2}[:.]\d{2}))?/ig;
const LINK_REGEX = /(https?:\/\/\S+)/i;
const LINK_REGEX_G = /(https?:\/\/\S+)/ig;
const EMAIL_REGEX = /[\w.-]+@[\w.-]+\.\w+/;

const NOTES_CLEANUP_RULES = [
    [/электронная почта(?: преподавателя)?\s*:?/ig, ''],
    [/e-?mail\s*:?/ig, ''],
    [/ссылка для подключения\s*:?/ig, ''],
    [/онлайн\s*ссылка\s*/ig, ''],
    [/онлайн/ig, ''],
    [/Идентификатор конференции[:\s]*\d+([\s-]*\d+)*\s*Код доступа[:\s]*\S+/ig, ''],
    [/консультаци[яи]\s*строго\s*по\s+предварительной\s+записи\s*по\s+эл\.почте:?/ig, 'По предварительной записи'],
    [/консультаци[яи]\s+по\s+[а-я]+/ig, ''],
    [/в\s+университете\s+по\s+договоренности\s+в/ig, 'По договоренности'],
    [/или\s+по\s+[а-я]+/ig, ''],
    [/по\s+договоренности/ig, ''],
    [/тел\.?\s*[\d-]{7,}/ig, ''],
    [/\s*[-–]\s*(?=\s|$)/g, ' '],
    [/\(\s*\)/g, ''],
    [/^[.,:;–-]\s*/g, ''],
    [/\s*[.,:;–-]$/g, ''],
];

// Обновление списка файлов консультаций в памяти
export function setConsultationsFiles(value) {
    consultationsFiles = value;
}

// Сохранение состояния файлов консультаций и запуск облачной синхронизации
export function saveConsultationsState() {
    if (typeof saveSyncData === 'function') {
        saveSyncData(CONSULTATIONS_KEY, JSON.stringify(consultationsFiles));
    } else {
        localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(consultationsFiles));
        if (typeof triggerSilentCloudUpload === 'function') triggerSilentCloudUpload();
    }
}

// Извлечение почты, времени, аудиторий, ссылок и примечаний из текста консультации
export function parseConsultationInfo(rawText, rawHtml) {
    const info = { email: '', events: [], notes: '' };

    const emailMatch = rawText.match(EMAIL_REGEX);
    if (emailMatch) info.email = emailMatch[0];

    const lowerRaw = rawText.toLowerCase();
    const blockIsStrictAgreement = lowerRaw.includes('договоренност');
    const blockIsRecording = lowerRaw.includes('запис');

    // Превращаем HTML в текст, заменяя переносы на спецсимвол "|", чтобы не терять контекст
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = rawHtml.replace(/<br\s*\/?>|<\/p>/gi, ' | ');
    const cleanText = tempDiv.textContent.replace(/\s+/g, ' ').trim();

    // Разбиваем на независимые смысловые блоки
    const chunks = cleanText.split(/(?:[,;]|\bили\b|\|)/i);

    chunks.forEach(chunk => {
        let chunkText = chunk.trim();
        if (!chunkText) return;

        const chunkAudMatch = chunkText.match(AUD_REGEX);
        const chunkAud = chunkAudMatch ? chunkAudMatch[0].replace(/\s+/g, ' ').trim() : '';

        const chunkLinkMatch = chunkText.match(LINK_REGEX);
        const chunkLink = chunkLinkMatch ? chunkLinkMatch[1] : '';

        let chunkDays = [];

        // Ищем диапазоны дней
        const rangeMatch = chunkText.match(DAY_RANGE_REGEX);
        if (rangeMatch) {
            const startIdx = DAYS.indexOf(rangeMatch[1].toLowerCase());
            const endIdx = DAYS.indexOf(rangeMatch[2].toLowerCase());
            if (startIdx !== -1 && endIdx !== -1 && startIdx <= endIdx) {
                for (let i = startIdx; i <= endIdx; i++) chunkDays.push(DAYS[i]);
            }
            chunkText = chunkText.replace(rangeMatch[0], '');
        }

        // Ищем одиночные дни
        DAYS_REGEX_G.lastIndex = 0;
        for (const d of chunkText.matchAll(DAYS_REGEX_G)) chunkDays.push(d[0].toLowerCase());
        chunkDays = [...new Set(chunkDays)];

        TIME_REGEX_G.lastIndex = 0;
        const times = [...chunkText.matchAll(TIME_REGEX_G)];

        const lowerChunk = chunkText.toLowerCase();
        const weekType = (lowerChunk.includes('по нечетным') || lowerChunk.includes('по нечётным'))
            ? 'odd'
            : ((lowerChunk.includes('по четным') || lowerChunk.includes('по чётным')) ? 'even' : 'all');

        // Создание событий
        if (chunkDays.length > 0 && times.length > 0) {
            const t = times[0];
            chunkDays.forEach(day => {
                info.events.push({
                    dayName: day.charAt(0).toUpperCase() + day.slice(1),
                    startTime: t[1].replace('.', ':'),
                    endTime: t[2] ? t[2].replace('.', ':') : '',
                    weekType,
                    aud: chunkAud,
                    link: chunkLink
                });
            });
        } else if (chunkDays.length > 0) {
            chunkDays.forEach(day => {
                info.events.push({
                    dayName: day.charAt(0).toUpperCase() + day.slice(1),
                    startTime: 'По дог.',
                    endTime: '',
                    weekType,
                    aud: chunkAud,
                    link: chunkLink
                });
            });
        } else if (times.length > 0) {
            const t = times[0];
            info.events.push({
                dayName: 'По договоренности',
                startTime: t[1].replace('.', ':'),
                endTime: t[2] ? t[2].replace('.', ':') : '',
                weekType,
                aud: chunkAud,
                link: chunkLink
            });
        }
    });

    // Если не найдено конкретных событий, но есть договоренность/запись/аудитория/ссылка
    if (info.events.length === 0) {
        if (blockIsStrictAgreement || blockIsRecording || AUD_REGEX.test(rawText) || LINK_REGEX.test(rawText)) {
            AUD_REGEX_G.lastIndex = 0;
            LINK_REGEX_G.lastIndex = 0;
            const allAuds = [...rawText.matchAll(AUD_REGEX_G)].map(m => m[0].replace(/\s+/g, ' ').trim());
            const allLinks = [...rawText.matchAll(LINK_REGEX_G)].map(m => m[1]);

            info.events.push({
                dayName: 'По договоренности',
                startTime: '',
                endTime: '',
                weekType: 'all',
                aud: allAuds[0] || '',
                link: allLinks[0] || ''
            });
        }
    } else {
        // Фоллбек ссылок/аудиторий (только если ни в одном дне они не были найдены локально)
        const globalAudMatch = rawText.match(AUD_REGEX);
        const globalAud = globalAudMatch ? globalAudMatch[0].replace(/\s+/g, ' ').trim() : '';

        const globalLinkMatch = rawHtml.match(/href=["'](https?:\/\/[^"']+)["']/i) || rawText.match(LINK_REGEX);
        const globalLink = globalLinkMatch ? globalLinkMatch[1] : '';

        const hasAnyLink = info.events.some(e => e.link);
        const hasAnyAud = info.events.some(e => e.aud);

        info.events.forEach(ev => {
            if (!hasAnyLink && !ev.link) ev.link = globalLink;
            if (!hasAnyAud && !ev.aud) ev.aud = globalAud;
        });
    }

    // Очистка примечаний (заметок)
    let notesText = rawText
        .replace(DAYS_REGEX_G, '')
        .replace(TIME_REGEX_G, '')
        .replace(LINK_REGEX_G, '')
        .replace(AUD_REGEX_G, '');
    if (info.email) notesText = notesText.replaceAll(info.email, '');

    for (const [pattern, replacement] of NOTES_CLEANUP_RULES) {
        notesText = notesText.replace(pattern, replacement);
    }
    notesText = notesText.trim();

    if (notesText.length > 2 && !/^\W+$/.test(notesText)) {
        info.notes = notesText.replace(/\s+/g, ' ').trim();
    }

    // Дедупликация
    const seen = new Set();
    info.events = info.events.filter(ev => {
        const str = `${ev.dayName}_${ev.startTime}_${ev.aud}_${ev.link}_${ev.weekType}`;
        if (seen.has(str)) return false;
        seen.add(str);
        return true;
    });

    return info;
}

// Очистка дубликатов файлов консультаций при инициализации
export function stateBoot() {
    // Если локально были обнаружены и убраны дубликаты, сразу перезаписываем и синхронизируем чистую версию
    if (consultationsFiles.length !== consultationsFilesRaw.length) {
        saveConsultationsState();
    }
}
