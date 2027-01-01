import { useEffect, useState } from 'react';
import { kokoroPack, type KokoroStatus } from '../lib/nativeTtsBridge';
import { KOKORO_SPEAKERS } from '../lib/speechPreferences';

export function KokoroSettings({ active, speaker, select, useDevice, fast, setFast }: {
  fast: boolean;
  setFast: (fast: boolean) => void;
  active: boolean;
  speaker: number;
  select: (speaker: number) => void;
  useDevice: () => void;
}) {
  const [status, setStatus] = useState<KokoroStatus>();
  const [confirm, setConfirm] = useState(false);
  const [revision, refresh] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => {
    let disposed = false;
    let timer: number;
    const check = async () => {
      try {
        const next = await kokoroPack('status');
        if (disposed) return;
        setStatus(next);
        if (next.busy) timer = window.setTimeout(check, 600);
      } catch {
        if (!disposed) setError('Unable to check Kokoro. Reopen speech settings to retry.');
      }
    };
    void check();
    return () => { disposed = true; window.clearTimeout(timer); };
  }, [revision]);

  const change = async (action: 'install' | 'cancel' | 'remove') => {
    setError('');
    try {
      const next = await kokoroPack(action);
      setStatus(next);
      refresh(n => n + 1);
      if (action === 'remove' && !next.installed && !next.error) useDevice();
    } catch {
      setError('Unable to update the voice pack. Please retry.');
    }
  };

  return <section className="space-y-3 rounded-xl border border-[var(--vade-border)] p-4 text-xs">
    <h4 className="font-semibold">Kokoro · English</h4>
    <p>Vade generates speech on this device with Sherpa-ONNX. Your Android voice stays unchanged.</p>
    {(error || status?.error) && <p role="alert">{error || status?.error}</p>}
    {!status ? <p role="status">Checking voice pack…</p> : status.busy ? <>
      <p role="status">{status.progress < 100 ? `Downloading… ${status.progress}%` : `Unpacking voices… ${status.unpackProgress}%. This may take several minutes.`}</p>
      <progress aria-label="Voice pack installation" className="w-full" value={status.progress < 100 ? status.progress : status.unpackProgress} max={100}/>
      <button type="button" className="vade-btn-secondary" onClick={() => void change('cancel')}>Cancel</button>
    </> : !status.installed ? <>
      <p>Download once from GitHub to enable playback. Keep Vade open and allow 400 MB of free space. You can remove the pack here later.</p>
      <button type="button" className="vade-btn-primary" data-testid="kokoro-install"
        onClick={() => void change('install')}>Download voices · 132 MB</button>
    </> : <>
      {!active && <button type="button" className="vade-btn-primary" onClick={() => select(speaker)}>Use Kokoro</button>}
      <label className="block">Narrator
        <select value={speaker} data-testid="kokoro-speaker" className="mt-1 w-full rounded-lg border bg-[var(--vade-surface-card)] p-3"
          onChange={e => select(Number(e.target.value))}>
          {KOKORO_SPEAKERS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 font-medium">
        <input type="checkbox" checked={fast} onChange={e => setFast(e.target.checked)}/>
        Faster synthesis
      </label>
      <p>Generates speech faster and adjusts playback to your chosen pace. Turn this off if the voice sounds stretched.</p>
      <p>Ready offline. {active ? 'Tap Test Voice above to listen.' : 'Choose a narrator or tap Use Kokoro to switch.'} Kokoro prepares upcoming passages during playback. Word highlighting follows estimated timings.</p>
      {confirm ? <div className="flex flex-wrap gap-2">
        <button type="button" className="vade-btn-secondary" onClick={() => setConfirm(false)}>Keep voices</button>
        <button type="button" className="vade-btn-secondary" onClick={() => void change('remove')}>Remove and use Android voice</button>
      </div> : <button type="button" className="vade-btn-secondary" onClick={() => setConfirm(true)}>Remove voice pack</button>}
    </>}
  </section>;
}
