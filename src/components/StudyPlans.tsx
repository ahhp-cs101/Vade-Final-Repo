import { useSettings } from '../lib/settings';
import { useEffect, useMemo, useState } from 'react';
import { calendarDay, estimateFinish, schedulePlan, studyTopics, weakTopics, type StudyPlan } from '../lib/studyPlan';
import type { StudyCard, TextbookMeta, TopicSection } from '../types/vade';
import { ConfirmAction, WorkspaceSheet } from './WorkspaceSheet';

import { plansKey as key } from '../lib/portableStudy';
function readPlans(): StudyPlan[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]').filter((p: StudyPlan) =>
      typeof p?.name === 'string' && Array.isArray(p.days) && Array.isArray(p.bookIds) && typeof p.deadline === 'string');
  } catch { return []; }
}
export function StudyPlans({ books, cards, open, setOpen, onRead }: {
  books: TextbookMeta[]; cards: StudyCard[]; open: boolean; setOpen: (v: boolean) => void;
  onRead: (bookId: string, page: number, topicId: string) => void;
}) {
  const [plans, setPlans] = useState(readPlans);
  useEffect(()=>{
    const refresh=()=>setPlans(readPlans());
    window.addEventListener('vade-study-restored',refresh);
    return ()=>window.removeEventListener('vade-study-restored',refresh);
  },[]);
  const [edit,setEdit] = useState<StudyPlan>();
  const [remove,setRemove] = useState<string>();
  const [error,setError] = useState('');
  const [today,setToday] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setToday(new Date());
    refresh();
    const midnight = new Date();
    midnight.setHours(24,0,0,0);
    const timer = setTimeout(refresh, midnight.getTime() - Date.now() + 100);
    document.addEventListener('visibilitychange', refresh);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange',refresh); };
  }, [open, calendarDay(today)]);
  const {weekdays,values:prefs}=useSettings();
  const weak = useMemo(() => weakTopics(cards,prefs.reviews,prefs.weak/100),[cards,prefs.reviews,prefs.weak]);
  const scheduled = useMemo(() => plans.map((plan) => ({plan,...schedulePlan(plan,books,today)})),[plans,books,today]);
  const close = () => { setEdit(undefined); setOpen(false); setError(''); setRemove(undefined); };
  const jump = (t: TopicSection) => { close(); onRead(t.bookId,t.startPage,t.id); };
  function persist(next: StudyPlan[]) {
    try { localStorage.setItem(key,JSON.stringify(next)); }
    catch { setError('Could not save your plan. Check device storage.'); return; }
    setPlans(next); setEdit(undefined); setError('');
  }
  const latest = new Date(today);
  latest.setFullYear(today.getFullYear()+10);
  return <>
    {open && <WorkspaceSheet title={edit ? 'Plan your reading' : 'Study plans'} onClose={close}>
      {error && <p role="alert">{error}</p>}
      {edit ? <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        if (!edit.name.trim() || !edit.days.length || !edit.bookIds.length || !schedulePlan(edit,books,today).sessions.length) {
          setError('Choose a name, books with unfinished topics and at least one study day before the deadline.'); return;
        }
        persist([...plans.filter((p) => p.id !== edit.id),{...edit,name:edit.name.trim()}]);
      }}>
        <label className="block">Plan name<input dir="auto" maxLength={1024} className="vade-field" required value={edit.name} onChange={(e) => setEdit({...edit,name:e.target.value})}/></label>
        <label className="block">Finish by<input type="date" className="vade-field" required min={calendarDay(today)} max={calendarDay(latest)} value={edit.deadline} onChange={(e) => setEdit({...edit,deadline:e.target.value})}/></label>
        <fieldset><legend>Study days</legend><div className="flex flex-wrap gap-1 mt-2">
          {Array.from({length:7},(_,index)=>(index+({sunday:0,saturday:6,monday:1}[prefs.weekStart]))%7).map(i=> <button key={i} type="button" className="vade-choice" aria-pressed={edit.days.includes(i)}
            onClick={() => setEdit({...edit, days: edit.days.includes(i) ? edit.days.filter((d) => d !== i) : [...edit.days,i]})}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]}</button>)}
        </div></fieldset>
        <fieldset><legend>Textbooks</legend>{books.map((b) => <label className="flex gap-2 items-center min-h-11" key={b.id}>
          <input type="checkbox" checked={edit.bookIds.includes(b.id)} onChange={(e) => setEdit({...edit, bookIds: e.target.checked ? [...edit.bookIds,b.id] : edit.bookIds.filter((id) => id !== b.id)})}/>
          <bdi>{b.title}</bdi></label>)}</fieldset>
        <div className="flex gap-2"><button className="vade-btn-primary">Save plan</button>
          <button type="button" className="vade-btn-secondary" onClick={() => {setEdit(undefined);setError('');}}>Cancel</button></div>
      </form> : <>
        <p>Unfinished topics are spread across remaining study days. Mark a topic complete in the reader to remove it from the schedule. Missed work rolls forward. Full backups include plans.</p>
        <button className="vade-btn-primary" disabled={!books.length} onClick={() => setEdit({
          id: `plan-${Date.now()}`,name:'',deadline:'',days:weekdays,bookIds:[],
        })}>New study plan</button>
        {scheduled.map(({plan,sessions,remaining}) => <section className="vade-card space-y-2" key={plan.id}>
          <h3 className="font-semibold" dir="auto">{plan.name}</h3>
          <p className="text-xs">{remaining} remaining · Target {plan.deadline}</p>
          {plan.bookIds.some((id) => !books.some((b) => b.id === id)) && <p>Some textbooks are missing. Edit this plan.</p>}
          {!sessions.length && <p>{remaining ? 'No study days left. Extend your deadline.' : 'No unfinished topics available.'}</p>}
          {sessions.slice(0,prefs.horizon).map((s,i) => <details key={s.date} open={i === 0}>
            <summary className="cursor-pointer py-2">{s.date === calendarDay(today) ? 'Today' : s.date} · {s.topics.length} topics</summary>
            {s.topics.map((t) => <button key={`${t.bookId}:${t.id}`} className="block py-2 text-start underline" onClick={() => jump(t)}>
              <bdi>{books.find((b) => b.id === t.bookId)?.title} · {t.title}</bdi></button>)}
          </details>)}
          {sessions.length > prefs.horizon && <p className="text-xs">Showing the next {prefs.horizon} of {sessions.length} sessions.</p>}
          <button className="vade-btn-secondary" onClick={() => setEdit(plan)}>Edit</button>
          <button className="vade-btn-ghost" onClick={() => setRemove(plan.id)}>Remove</button>
        </section>)}
        <h3 className="font-semibold">Chapter completion</h3>
        <p className="text-xs">✓ Complete · ◐ Started · ○ Unread. Select a cell to read. Estimates use your recent pace over up to 28 days.</p>
        {books.map((book) => {
          const topics = studyTopics(book);
          return <details key={book.id} className="vade-card"><summary className="cursor-pointer">
            <bdi>{book.title}</bdi> · {topics.filter((t) => t.status === 'completed').length}/{topics.length}
            <span className="block mt-1 text-xs">Estimated finish: {estimateFinish(topics,today)}</span>
          </summary><div className="flex gap-1 flex-wrap mt-3">
            {topics.map((t) => {
              const done = t.status === 'completed';
              const started = book.visitedPages?.some((p) => p >= t.startPage && p <= t.endPage);
              const label = `${t.title}, page ${t.startPage}, ${done ? 'complete' : started ? 'started' : 'unread'}`;
              return <button key={t.id} className={`vade-choice min-w-10 ${
                done
                  ? 'bg-[var(--vade-accent)] text-[var(--vade-on-accent)] border-[var(--vade-accent)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                  : started
                  ? 'bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white'
                  : ''
              }`} aria-label={label} title={label} onClick={() => jump(t)}>{done ? '✓' : started ? '◐' : '○'}</button>;
            })}
          </div></details>;
        })}
        <h3 className="font-semibold">Weak topics</h3>
        <p className="text-xs">Flagged after at least {prefs.reviews} reviews with lapses on {prefs.weak}% or more.</p>
        {!weak.length && <p>No topics meet this threshold yet.</p>}
        {weak.map((w) => {
          const book = books.find((b) => b.id === w.bookId);
          const topic = book?.topics.find((t) => t.id === w.topicId);
          return <button key={`${w.bookId}:${w.topicId}`} className="block text-start vade-card w-full" disabled={!topic} onClick={() => topic && jump(topic)}>
            <bdi>{book?.title} · {w.title}</bdi> · {w.lapses}/{w.reps} lapses</button>;
        })}
      </>}
      {remove && <ConfirmAction title="Remove plan?" label="Remove" onClose={() => setRemove(undefined)} onConfirm={() => {
        persist(plans.filter((p) => p.id !== remove)); setRemove(undefined);
      }}>Your textbooks and reading progress will be kept.</ConfirmAction>}
    </WorkspaceSheet>}
  </>;
}
