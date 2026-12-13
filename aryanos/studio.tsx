import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  guitar,
  note,
  piano,
  pitch,
  drums,
  fluteKeys,
  fluteNotes,
  resolveFluteFingering,
  harmonicaMidi,
} from "../music";
import { hit, stop, unlock } from "../audio";
import { useOS } from "./session";
import { focus } from "./wm";
import type { InstrumentIndex } from "./studio-stage";
import type { RecordedNoteEvent, StudioTake } from "./studio-recorder";

const Stage = lazy(() => import("./studio-stage"));

const INSTRUMENTS: Array<{ id: InstrumentIndex; name: string; subtitle: string }> = [
  { id: 0, name: "Guitar", subtitle: "Standard EADGBE · 22 frets" },
  { id: 1, name: "Piano", subtitle: "88 keys · A0–C8" },
  { id: 2, name: "Drums", subtitle: "12 kit articulations" },
  { id: 3, name: "Flute", subtitle: "Concert flute in C · C4–C7" },
  { id: 4, name: "Harmonica", subtitle: "10-hole C Richter diatonic" },
];

export default function Studio() {
  const active = useOS((s) => focus(s.desk) === "studio");
  const [inst, setInst] = useState<InstrumentIndex>(0);
  const [strum, setStrum] = useState(false);
  const [closeup, zoom] = useState(false);
  const [inspect, setInspect] = useState(false);
  const [center, range] = useState(60);
  const [sustain, pedal] = useState(false);
  const [fluteFingering, setFluteFingering] = useState(false);
  const [fluteReg, setFluteReg] = useState<0 | 1 | 2>(0);
  const [fluteClosed, setFluteClosed] = useState<number[]>([0, 1, 2, 3, 5, 6, 7, 10]);
  const [breathHold, setBreathHold] = useState(false);
  const [harpBreath, setHarpBreath] = useState<"blow" | "draw">("blow");

  const [label, status] = useState("Sound disabled");
  const [enabled, enable] = useState(false);
  const [cursor, select] = useState(0);
  const [recording, setRecording] = useState(false);
  const [take, setTake] = useState<StudioTake | null>(null);
  const recStart = useRef(0);
  const recEvents = useRef<RecordedNoteEvent[]>([]);
  const playTimers = useRef<number[]>([]);
  const vfs = useOS((s) => s.vfs);
  const bumpVfs = useOS((s) => s.bumpVfs);
  const notify = useOS((s) => s.notify);
  const voices = useRef(new Map<string, string>());
  const deferred = useRef<string[]>([]);
  const serial = useRef(0);
  const root = useRef<HTMLDivElement>(null);

  function panic() {
    for (const t of playTimers.current) clearTimeout(t);
    playTimers.current = [];
    stop();
    voices.current.clear();
    deferred.current = [];
  }

  useEffect(() => {
    if (!active) panic();
    window.addEventListener("blur", panic);
    document.addEventListener("visibilitychange", panic);
    return () => {
      panic();
      window.removeEventListener("blur", panic);
      document.removeEventListener("visibilitychange", panic);
    };
  }, [active, inst, closeup, center, strum, fluteFingering, inspect]);

  function release(id: string) {
    if (recording) {
      recEvents.current.push({
        type: "off",
        tMs: Math.round(performance.now() - recStart.current),
        instrument: inst,
        noteId: id,
        n: 0,
      });
    }
    const voice = voices.current.get(id);
    if (!voice) return;
    voices.current.delete(id);
    if (inst === 1 && sustain) {
      deferred.current.push(voice);
      if (deferred.current.length > 64) stop(deferred.current.shift()!);
    } else if (inst === 1 || inst === 3 || inst === 4) {
      stop(voice);
    }
  }

  function play(id: string, n: number) {
    if (!active) return;
    if (recording) {
      recEvents.current.push({
        type: "on",
        tMs: Math.round(performance.now() - recStart.current),
        instrument: inst,
        noteId: id,
        n,
      });
    }
    release(id);

    if (inst === 2) {
      // Drums: choke open hi-hat (4) on closed (3) or pedal (5)
      if (n === 3 || n === 5) {
        stop("drum-open-hat");
      }
      status(drums[n] ?? `Drum ${n}`);
      if (enabled) {
        const voice = n === 4 ? "drum-open-hat" : "studio-" + ++serial.current;
        voices.current.set(id, voice);
        hit(2, n, voice, 10);
      }
      return;
    }

    let midi = n;
    if (inst === 0) {
      midi = guitar(Math.floor(n / 23), n % 23);
    } else if (inst === 4) {
      const hole = (n % 10) + 1;
      const breath = n >= 10 ? "draw" : "blow";
      midi = harmonicaMidi(hole, breath);
      status(`Hole ${hole} ${breath} · ${note(midi)} · ${pitch(midi).toFixed(1)} Hz`);
      if (enabled) {
        const voice = "studio-" + ++serial.current;
        voices.current.set(id, voice);
        hit(4, midi, voice, 12);
      }
      return;
    }

    status(note(midi) + " · " + pitch(midi).toFixed(1) + " Hz");
    if (enabled) {
      const voice = "studio-" + ++serial.current;
      voices.current.set(id, voice);
      const channel = inst === 0 ? Math.floor(n / 23) : inst === 1 ? 8 : 11;
      hit(inst, midi, voice, channel);
    }
  }

  function toggleFluteKey(k: number) {
    setFluteClosed((prev) => {
      const next = prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k];
      if (breathHold) {
        const resolved = resolveFluteFingering(new Set(next), fluteReg);
        if (resolved !== null) play("flute-breath", resolved);
        else {
          release("flute-breath");
          status("Unsupported fingering (silent)");
        }
      }
      return next;
    });
  }

  function handleBreath(down: boolean) {
    setBreathHold(down);
    if (!down) {
      release("flute-breath");
      return;
    }
    const resolved = resolveFluteFingering(new Set(fluteClosed), fluteReg);
    if (resolved !== null) {
      play("flute-breath", resolved);
    } else {
      status("Unsupported fingering (silent)");
    }
  }

  const bank =
    inst === 0
      ? Array.from({ length: 138 }, (_, i) => i)
      : inst === 1
        ? piano
        : inst === 2
          ? Array.from({ length: 12 }, (_, i) => i)
          : inst === 3
            ? fluteNotes
            : Array.from({ length: 20 }, (_, i) => i);

  return (
    <div
      className="studio"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) panic();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") panic();
        if (inst === 4 && !e.repeat && /^[0-9]$/.test(e.key)) {
          const hole = e.key === "0" ? 10 : Number(e.key);
          const breath = e.shiftKey ? "draw" : harpBreath;
          play("kbd-" + e.key, (breath === "draw" ? 10 : 0) + (hole - 1));
        }
      }}
      onKeyUp={(e) => {
        if (inst === 4 && /^[0-9]$/.test(e.key)) {
          release("kbd-" + e.key);
        }
      }}
    >
      <div className="studio-tools">
        {INSTRUMENTS.map((item) => (
          <button
            key={item.id}
            aria-pressed={inst === item.id}
            onClick={() => {
              panic();
              setInst(item.id);
              setInspect(false);
              select(item.id === 1 ? 39 : 0);
            }}
          >
            {item.name}
          </button>
        ))}

        <button aria-pressed={closeup} onClick={() => zoom(!closeup)}>
          Close view
        </button>
        <button aria-pressed={inspect} onClick={() => { panic(); setInspect(!inspect); }}>
          {inspect ? "Play mode" : "Inspect 3D"}
        </button>

        <button
          onClick={async () => {
            if (enabled) {
              panic();
              enable(false);
              status("Sound disabled");
              return;
            }
            try {
              await unlock();
              enable(true);
              status("Sound enabled");
            } catch {
              status("Audio unavailable");
            }
          }}
        >
          {enabled ? "Mute" : "Enable sound"}
        </button>

        {inst === 0 && (
          <button aria-pressed={strum} onClick={() => setStrum(!strum)}>
            Fret &amp; strum
          </button>
        )}

        {inst === 1 && (
          <>
            <button disabled={center <= 24} onClick={() => range(center - 12)}>
              Lower octave
            </button>
            <button disabled={center >= 96} onClick={() => range(center + 12)}>
              Higher octave
            </button>
            <button
              aria-pressed={sustain}
              onClick={() => {
                if (sustain) {
                  deferred.current.forEach((id) => stop(id));
                  deferred.current = [];
                }
                pedal(!sustain);
              }}
            >
              Sustain
            </button>
          </>
        )}

        {inst === 3 && (
          <>
            <button
              aria-pressed={fluteFingering}
              onClick={() => {
                panic();
                setFluteFingering(!fluteFingering);
              }}
            >
              {fluteFingering ? "Direct-note rail" : "Fingering mode"}
            </button>
            {fluteFingering && (
              <>
                <select
                  aria-label="Flute register"
                  value={fluteReg}
                  onChange={(e) => setFluteReg(Number(e.target.value) as 0 | 1 | 2)}
                >
                  <option value={0}>Low register</option>
                  <option value={1}>Middle register</option>
                  <option value={2}>High register</option>
                </select>
                <button
                  aria-pressed={breathHold}
                  onPointerDown={() => handleBreath(true)}
                  onPointerUp={() => handleBreath(false)}
                  onPointerCancel={() => handleBreath(false)}
                  onKeyDown={(e) => {
                    if (e.key === " " && !e.repeat) {
                      e.preventDefault();
                      handleBreath(true);
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === " ") handleBreath(false);
                  }}
                >
                  Hold Breath (Space)
                </button>
              </>
            )}
          </>
        )}

        {inst === 4 && (
          <button
            onClick={() => setHarpBreath((b) => (b === "blow" ? "draw" : "blow"))}
          >
            Keys 1–0: {harpBreath.toUpperCase()} (Shift=Draw)
          </button>
        )}

        <button
          aria-pressed={recording}
          onClick={() => {
            if (!recording) {
              recEvents.current = [];
              recStart.current = performance.now();
              setRecording(true);
              status("Recording notes...");
            } else {
              setRecording(false);
              const durationMs = Math.max(100, Math.round(performance.now() - recStart.current));
              setTake({
                version: 1,
                createdAt: Date.now(),
                durationMs,
                events: [...recEvents.current],
              });
              status(`Recorded ${recEvents.current.length} events`);
            }
          }}
        >
          {recording ? "Stop Rec" : "Record"}
        </button>

        {take && take.events.length > 0 && (
          <>
            <button
              onClick={() => {
                panic();
                for (const ev of take.events) {
                  const t = window.setTimeout(() => {
                    if (ev.type === "on") play(`take-${ev.noteId}`, ev.n);
                    else release(`take-${ev.noteId}`);
                  }, ev.tMs);
                  playTimers.current.push(t);
                }
              }}
            >
              Play Take ({take.events.length})
            </button>
            <button
              onClick={() => {
                const musicDir = vfs.resolvePath("/home/guest/Music");
                if (!musicDir) return;
                const name = `take-${Date.now().toString().slice(-4)}.arysong.json`;
                vfs.create(musicDir.id, name, "file", JSON.stringify(take, null, 2), "application/json");
                bumpVfs();
                notify("Studio Take Saved", `${name} saved to /home/guest/Music`, "studio");
              }}
            >
              Save Take
            </button>
          </>
        )}
      </div>

      {active && (
        <Suspense fallback={<p>Loading instrument…</p>}>
          <Stage
            instrument={inst}
            closeup={closeup}
            center={center}
            strum={strum}
            fluteFingering={fluteFingering}
            fluteClosed={fluteClosed}
            inspect={inspect}
            play={play}
            release={release}
            panic={panic}
            onToggleFluteKey={toggleFluteKey}
          />
        </Suspense>
      )}

      <output aria-live="off">{label}</output>
      {strum && inst === 0 && (
        <p>Touch a fret to set it, then sweep across the bridge strings.</p>
      )}
      {inst === 3 && fluteFingering && (
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          {fluteKeys.map((kName, idx) => (
            <button
              key={kName}
              aria-pressed={fluteClosed.includes(idx)}
              onClick={() => toggleFluteKey(idx)}
              style={{ fontSize: "12px", padding: "3px 6px" }}
            >
              {kName}
            </button>
          ))}
        </div>
      )}
      <p>Synthesized sound · {INSTRUMENTS[inst].subtitle}</p>

      <details>
        <summary>Playable note grid</summary>
        <p>Use arrow keys to move, and Enter or Space to play.</p>
        <div
          className="studio-notes"
          aria-label={`${INSTRUMENTS[inst].name} note grid`}
          role="group"
        >
          {bank.map((n, i) => {
            let title = "";
            let short = "";
            if (inst === 0) {
              const s = Math.floor(n / 23);
              const f = n % 23;
              const nm = note(guitar(s, f));
              title = `String ${6 - s}, fret ${f}, ${nm}`;
              short = `${f} · ${nm}`;
            } else if (inst === 1 || inst === 3) {
              title = note(n);
              short = title;
            } else if (inst === 2) {
              title = drums[n];
              short = drums[n];
            } else {
              const hole = (n % 10) + 1;
              const breath = n >= 10 ? "draw" : "blow";
              const nm = note(harmonicaMidi(hole, breath));
              title = `Hole ${hole} ${breath} (${nm})`;
              short = `H${hole} ${breath === "blow" ? "↑" : "↓"} ${nm}`;
            }
            const id = "note-" + n;
            return (
              <button
                key={n}
                aria-label={title}
                tabIndex={cursor === i ? 0 : -1}
                data-studio-note={i}
                onFocus={() => select(i)}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  play(id, n);
                }}
                onPointerUp={() => release(id)}
                onLostPointerCapture={() => release(id)}
                onClick={(e) => {
                  if (!e.detail) {
                    play(id, n);
                    setTimeout(() => release(id), 180);
                  }
                }}
                onKeyDown={(e) => {
                  if (["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    if (!e.repeat) play(id, n);
                    return;
                  }
                  const d = {
                    ArrowLeft: -1,
                    ArrowRight: 1,
                    ArrowUp: inst === 0 ? -23 : inst === 1 ? -12 : -10,
                    ArrowDown: inst === 0 ? 23 : inst === 1 ? 12 : 10,
                  }[e.key];
                  if (d === undefined) return;
                  e.preventDefault();
                  root.current
                    ?.querySelector<HTMLElement>(
                      '[data-studio-note="' +
                        Math.max(0, Math.min(bank.length - 1, i + d)) +
                        '"]',
                    )
                    ?.focus();
                }}
                onKeyUp={(e) => {
                  if (["Enter", " "].includes(e.key)) release(id);
                }}
              >
                {short}
              </button>
            );
          })}
        </div>
      </details>
    </div>
  );
}
