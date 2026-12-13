/* The Homework Inbox without AI: reads a teacher's message line by line and keeps the lines that ask the student to do
   something. Dates are read in the student's own calendar ("today" is theirs, sent by the page), day before month, as
   Seven shows them. It guesses; the student checks every task on the review screen before anything is saved. */

const DAY = 86400_000;
const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAY_WORD = '(mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?';
const MONTH_WORD = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const ORDINAL = '(\\d{1,2})(?:st|nd|rd|th)?';

const iso = (time) => new Date(time).toISOString().slice(0, 10);
const timeOf = (date) => Date.parse(`${date}T00:00:00Z`);
const valid = (y, m, d) => {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? iso(+date) : null;
};

// a date without a year is the next one on or after today, so "3 Jan" written in December is next year's
function upcoming(today, month, day) {
  const year = Number(today.slice(0, 4));
  const date = valid(year, month, day);
  if (!date) return null;
  return date >= today ? date : valid(year + 1, month, day);
}

// "Friday" is the next Friday after today; "next Friday" is the one in next week, Monday to Sunday
function weekdayDate(today, index, next) {
  const now = (new Date(timeOf(today)).getUTCDay() + 6) % 7;
  if (next) return iso(timeOf(today) + (7 - now + index) * DAY);
  return iso(timeOf(today) + (((index - now + 7) % 7) || 7) * DAY);
}

const PATTERNS = [
  [/\b(\d{4})-(\d{2})-(\d{2})\b/i, (m) => valid(+m[1], +m[2], +m[3])],
  [/\b(\d{1,2})[/.](\d{1,2})[/.](\d{2}|\d{4})\b/, (m) => valid(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1])],
  [/\b(\d{1,2})\/(\d{1,2})\b/, (m, today) => upcoming(today, +m[2], +m[1])],
  [new RegExp(`\\b${ORDINAL}(?:\\s+of)?\\s+${MONTH_WORD}\\b(?:,?\\s+(\\d{4}))?`, 'i'),
    (m, today) => (m[3] ? valid(+m[3], monthIndex(m[2]), +m[1]) : upcoming(today, monthIndex(m[2]), +m[1]))],
  [new RegExp(`\\b${MONTH_WORD}\\.?\\s+${ORDINAL}\\b(?:,?\\s+(\\d{4}))?`, 'i'),
    (m, today) => (m[3] ? valid(+m[3], monthIndex(m[1]), +m[2]) : upcoming(today, monthIndex(m[1]), +m[2]))],
  [/\b(?:today|tonight|this evening)\b/i, (m, today) => today],
  [/\b(?:tomorrow|tmrw)\b/i, (m, today) => iso(timeOf(today) + DAY)],
  [/\bday after tomorrow\b/i, (m, today) => iso(timeOf(today) + 2 * DAY)],
  [new RegExp(`\\b(next|this|on|by|for|before|due)?\\s*${DAY_WORD}\\b`, 'i'), (m, today) => {
    const index = WEEKDAYS.findIndex((name) => name.startsWith(m[2].toLowerCase().slice(0, 3)));
    return index < 0 ? null : weekdayDate(today, index, m[1]?.toLowerCase() === 'next');
  }],
  [/\b(?:end of (?:the |this )?week)\b/i, (m, today) => weekdayDate(today, 4, false)],
  [/\bnext week\b/i, (m, today) => weekdayDate(today, 0, true)],
];
const monthIndex = (word) => MONTHS.indexOf(word.toLowerCase().slice(0, 3)) + 1;

// the first date in a piece of text, and the words that said it
export function findDate(text, today) {
  let best = null;
  for (const [pattern, read] of PATTERNS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const date = read(match, today);
    // section numbers such as 3.4.12 read like dates; a due date is close to today
    if (!date || date < iso(timeOf(today) - 2 * DAY) || date > iso(timeOf(today) + 400 * DAY)) continue;
    if (!best || match.index < best.index) best = { date, index: match.index, words: match[0].trim() };
  }
  return best;
}

const VERBS = 'read|re-?read|write|rewrite|complete|finish|do|answer|study|revise|review|prepare|submit|hand in|turn in|upload|send|email|bring|watch|listen to|practi[sc]e|learn|memori[sz]e|research|solve|draw|print|sign|return|translate|summari[sz]e|make|create|fill in|look over|go over|work on|try|attempt|correct|annotate|present|record|plan|find|choose|collect|check';
const ASK = new RegExp(`^(?:(?:please|pls|kindly|also|and|then|remember to|don'?t forget to|make sure (?:you|to)|you (?:will )?(?:need|have) to|you must|you should|students (?:should|must|need to|will)|everyone (?:should|must|needs to)|your (?:task|job) is to|i'?d like you to|i want you to|can you|could you)\\s+)*(?:${VERBS})\\b`, 'i');
const WORK = /\b(homework|hw|assignment|worksheet|exercises?|ex\.|questions?|q\d|problems?|pages?|pp?\.|p\.\s*\d|chapter|essay|project|report|poster|presentation|lab|reading|vocab(?:ulary)?|quiz|test|exam|due|deadline|hand(?:ed)? in|submit)\b/i;
const NOT_A_TASK = /^(?:dear|hi|hello|hey|good (?:morning|afternoon|evening)|thanks?|thank you|best|regards|kind regards|warm regards|cheers|sincerely|see you|have a (?:good|great|nice)|any questions|if you have|let me know|i hope|hope you|well done|great work|reminder:?$|homework:?$|this week'?s homework:?$)/i;
const LEAD = /^(?:(?:homework|hw|assignment|task|to ?do|reminder|for (?:homework|next (?:class|lesson|time))|this week'?s homework|tonight'?s homework)\s*[:\-–—]\s*|please\s+|pls\s+|kindly\s+|also\s+|remember to\s+|don'?t forget to\s+|make sure (?:you|to)\s+|you (?:will )?(?:need|have) to\s+|you must\s+|you should\s+|students (?:should|must|need to|will)\s+|everyone (?:should|must|needs to)\s+|i'?d like you to\s+|i want you to\s+)+/i;
const MINUTES = /\(?\b(?:about |around |roughly |~)?(\d{1,3})\s*(?:-\s*\d{1,3}\s*)?(min(?:ute)?s?|h(?:ou)?rs?|hours?)\b\)?|\b(?:an|one) hour\b|\bhalf an hour\b/i;

function minutesIn(text) {
  const m = MINUTES.exec(text);
  if (!m) return null;
  if (/half an hour/i.test(m[0])) return 30;
  if (/(?:an|one) hour/i.test(m[0])) return 60;
  const n = Number(m[1]) * (/^h/i.test(m[2]) ? 60 : 1);
  return n >= 5 && n <= 240 ? Math.round(n / 5) * 5 : null;
}

// the subject a piece of text names, by its full or short name
function subjectIn(text, subjects) {
  const lower = text.toLowerCase();
  const hit = subjects.find((s) => [s.name, s.short].filter(Boolean).some((name) => {
    const word = name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^\\p{L}])${word}(?:$|[^\\p{L}])`, 'u').test(lower);
  }));
  return hit?.id ?? null;
}

// a teacher's message in pieces: lines, then bullets, then sentences
function pieces(message) {
  return message
    .replace(/\r/g, '')
    .split(/\n+|\s(?=[•●▪◦]\s|\(?\d{1,2}\)\s|\(?[a-h]\)\s)/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+(?=[A-Z(])/))
    .map((line) => line.replace(/^\s*(?:[-–—•●▪◦*·]|\(?\d{1,2}[.)]|\(?[a-h]\))\s*/, '').trim())
    .filter((line) => line.length > 2);
}

// what's left of a line once the date, the time it takes and the polite words are gone
function titleOf(line, dateWords) {
  let title = line;
  if (dateWords) {
    const at = title.toLowerCase().indexOf(dateWords.toLowerCase());
    const before = title.slice(0, at).replace(/\s*(?:,|—|–|-)?\s*(?:(?:it'?s|it is|this is|which is|that'?s|all|is|are|will be|must be|should be|needs to be|has to be)\s+)?(?:due|by|for|before|until|on|no later than|ready for|done by|handed in by|in by)?\s*(?:the\s+)?$/i, '');
    title = `${before} ${title.slice(at + dateWords.length)}`;
  }
  title = title
    .replace(MINUTES, '')
    .replace(LEAD, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,;:–—-]+|[\s,;:–—-]+$/g, '')
    .replace(/[.!]+$/, '')
    .trim();
  if (!title) return '';
  title = title[0].toUpperCase() + title.slice(1);
  return title.length > 120 ? `${title.slice(0, 117).replace(/\s+\S*$/, '')}…` : title;
}

/* message: what the student pasted. today: their date, YYYY-MM-DD. subjects: [{ id, name, short }].
   Returns { tasks: [{ title, subject, due, minutes, quote }], due } where due is the date the message gives for everything. */
export function readHomework(message, { today, subjects = [] }) {
  const lines = pieces(message);
  const everything = subjectIn(message, subjects);
  // a date said on its own ("All due Friday.") or in a line that isn't a task holds for every task without one
  let shared = null;
  const tasks = [];
  for (const line of lines) {
    const date = findDate(line, today);
    const asks = ASK.test(line) || (WORK.test(line) && !/\?$/.test(line));
    if (NOT_A_TASK.test(line) || !asks) {
      if (date && !shared && /\b(due|by|deadline|for|before|hand(?:ed)? in|submit)\b/i.test(line)) shared = date.date;
      continue;
    }
    const title = titleOf(line, date?.words);
    if (title.length < 3 || /^(?:due|by|for)\b/i.test(title) && !/\s/.test(title.slice(4))) {
      if (date && !shared) shared = date.date;
      continue;
    }
    tasks.push({
      title,
      subject: subjectIn(line, subjects) ?? everything,
      due: date?.date ?? null,
      minutes: minutesIn(line),
      quote: line.slice(0, 200),
    });
  }
  if (!shared) shared = findDate(message, today)?.date ?? null;
  for (const task of tasks) task.due ??= shared;
  return { tasks: tasks.slice(0, 20), due: shared };
}
