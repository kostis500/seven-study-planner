import { emptyDashboard, initialStudyProfile } from './dashboard-store.mjs';

const DAY = 86_400_000;

export function demoDashboard(today) {
  const date = (offset) => new Date(+today + offset * DAY).toISOString().slice(0, 10);
  const weekday = (offset) => (today.getUTCDay() + 6 + offset + 7) % 7;
  const state = {
    ...emptyDashboard(),
    legacyImported: true,
    profile: { ...initialStudyProfile(), step: null, name: 'Alex', level: 'High school', look: 'glasses' },
    subjects: [
      { id: 'math', name: 'Mathematics', short: 'Maths', scale: 'ib', target: 6, topics: [['Algebra', 'weak'], ['Functions', 'improving']] },
      { id: 'biology', name: 'Biology', short: 'Bio', scale: 'ib', target: 6, topics: [['Cell structure', 'solid'], ['Genetics', 'improving']] },
      { id: 'english', name: 'English', short: 'English', scale: 'ib', target: 6, topics: [['Close reading', 'solid']] },
    ],
    grades: [
      { id: 'g1', subject: 'math', what: 'Algebra quiz', date: date(-7), grade: 4, topics: ['Algebra'] },
      { id: 'g2', subject: 'math', what: 'Functions worksheet', date: date(-3), grade: 5, topics: ['Functions'] },
      { id: 'g3', subject: 'biology', what: 'Cell structure quiz', date: date(-5), grade: 6, topics: ['Cell structure'] },
      { id: 'g4', subject: 'english', what: 'Poetry response', date: date(-2), grade: 6, topics: ['Close reading'] },
    ],
    tests: [
      { id: 't1', subject: 'math', what: 'Algebra unit test', date: date(3), time: '10:00' },
      { id: 't2', subject: 'biology', what: 'Genetics quiz', date: date(6), time: '11:00' },
    ],
    tasks: [
      { id: 'h1', subject: 'math', title: 'Finish the quadratic equations worksheet', date: date(2), done: false },
      { id: 'h2', subject: 'english', title: 'Annotate the next poem', date: date(4), done: false },
    ],
  };
  const week = (offset) => (state.weeks[date(offset - weekday(offset))] ??= {
    added: [], events: [], done: [], moves: {}, rest: {}, timer: null,
  });
  for (const [offset, subject, title, start, minutes, topic] of [
    [-1, 'english', 'Poetry close reading', '17:00', 25, 'solid'],
    [0, 'math', 'Algebra practice', '17:00', 35, 'weak'],
    [0, 'biology', 'Genetics recall', '18:30', 25, 'improving'],
    [1, 'math', 'Quadratic equations worksheet', '16:00', 35, 'weak'],
    [2, 'math', 'Algebra test prep', '17:00', 35, 'weak'],
    [3, 'english', 'Annotate a poem', '16:30', 25, 'solid'],
  ]) {
    const id = `study-${subject}-${offset}`;
    week(offset).added.push({ id, subject, title, day: weekday(offset), start, minutes, topic });
    if (offset < 0) week(offset).done.push(id);
  }
  for (const [offset, title, start] of [
    [0, 'Mathematics class', '10:00'],
    [1, 'Biology class', '11:00'],
    [2, 'English class', '13:00'],
  ]) {
    week(offset).events.push({ id: `class-${offset}`, title, day: weekday(offset), start, minutes: 50 });
  }
  return state;
}
