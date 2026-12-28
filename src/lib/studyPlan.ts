import type { StudyCard, TextbookMeta, TopicSection } from '../types/vade';

export interface StudyPlan {
  id: string;
  name: string;
  bookIds: string[];
  deadline: string;
  days: number[];
}

export function calendarDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
function advance(date: Date, offset: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()+offset, 12);
}
export function studyTopics(book: TextbookMeta) {
  return book.topics.filter((t) => !t.excluded && !t.isContainerNode);
}
export function weakTopics(cards: StudyCard[],minimum=4,threshold=.25) {
  const stats = new Map<string, { bookId: string; topicId: string; title: string; reps: number; lapses: number }>();
  for (const card of cards) {
    if (!card.topicId || !(card.reps > 0) || !Number.isFinite(card.lapses)) continue;
    const key = JSON.stringify([card.bookId,card.topicId]);
    const entry = stats.get(key) ?? { bookId: card.bookId, topicId: card.topicId, title: card.topicTitle, reps: 0, lapses: 0 };
    entry.reps += card.reps;
    entry.lapses += card.lapses;
    stats.set(key, entry);
  }
  return [...stats.values()].filter((t) => t.reps >= minimum && t.lapses / t.reps >= threshold)
    .sort((a,b) => b.lapses/b.reps - a.lapses/a.reps || b.reps - a.reps);
}

// Always schedule the unfinished work against the remaining local calendar days.
// A missed session never counts as a completed chapter.
export function schedulePlan(plan: StudyPlan, books: TextbookMeta[], today = new Date()) {
  const pending: TopicSection[] = [];
  const queues = plan.bookIds.map((id) => books.find((b) => b.id === id))
    .map((b) => b ? studyTopics(b).filter((t) => t.status !== 'completed') : []);
  for (let i=0; queues.some((q) => i < q.length); i++) {
    for (const q of queues) if (q[i]) pending.push(q[i]);
  }
  const dates: string[] = [];
  for (let i=0; i<=3660; i++) {
    const d = advance(today,i);
    if (calendarDay(d) > plan.deadline) break;
    if (plan.days.includes(d.getDay())) dates.push(calendarDay(d));
  }
  let cursor = 0;
  const sessions = dates.map((date,i) => {
    const count = Math.ceil((pending.length-cursor)/(dates.length-i));
    const topics = pending.slice(cursor,cursor+count);
    cursor += count;
    return { date, topics };
  }).filter((s) => s.topics.length);
  return { sessions, remaining: pending.length };
}

export function estimateFinish(topics: TopicSection[], today = new Date()) {
  const remaining = topics.filter((t) => t.status !== 'completed').length;
  if (!remaining) return topics.length ? 'Completed' : 'No chapters';
  const start = advance(today,-27);
  start.setHours(0);
  const recent = topics.filter((t) => t.status === 'completed' && t.lastReadAt &&
    t.lastReadAt >= start.getTime() && t.lastReadAt <= today.getTime());
  if (!recent.length) return 'No recent completions';
  const first = new Date(Math.min(...recent.map((t) => t.lastReadAt!)));
  const days = 1 + Math.round((advance(today,0).getTime()-advance(first,0).getTime()) / 86400000);
  return calendarDay(advance(today,Math.ceil(remaining*days/recent.length)));
}
