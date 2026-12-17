"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { places, type PlaceId } from "@/data/places";
import { languages, profile } from "@/data/portfolio";
import { createEngine, type Engine, type Mode } from "@/game/engine";
import { playSound, type SoundName } from "@/game/sound";

/* The open panel lives in the URL hash, so links can be shared and the phone's
   back button closes the panel instead of leaving the site. */
const HASH_EVENT = "panelchange";

function subscribeHash(cb: () => void) {
  for (const e of ["popstate", "hashchange", HASH_EVENT]) window.addEventListener(e, cb);
  return () => {
    for (const e of ["popstate", "hashchange", HASH_EVENT]) window.removeEventListener(e, cb);
  };
}

function readHash(): PlaceId | null {
  const id = window.location.hash.slice(1);
  return places.find((p) => p.id === id)?.id ?? null;
}

function setHash(id: PlaceId | null, how: "pushState" | "replaceState") {
  const { pathname, search } = window.location;
  window.history[how](null, "", pathname + search + (id ? `#${id}` : ""));
  window.dispatchEvent(new Event(HASH_EVENT));
}

function WalkButton({
  dir,
  onHold,
}: {
  dir: "left" | "right";
  onHold: (dir: "left" | "right", down: boolean) => void;
}) {
  const release = () => onHold(dir, false);
  return (
    <button
      type="button"
      aria-label={`Walk ${dir}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onHold(dir, true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <i className={`arrow ${dir}`} />
    </button>
  );
}

export default function Game({ panels }: { panels: Record<PlaceId, ReactNode> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const menuRef = useRef<HTMLElement>(null);
  const dialogs = useRef(new Map<PlaceId, HTMLDialogElement>());
  const pushed = useRef(false);
  const soundRef = useRef(false);

  const open = useSyncExternalStore(subscribeHash, readHash, () => null);
  const [mode, setMode] = useState<Mode>("title");
  const [near, setNear] = useState<PlaceId | null>(null);
  const [sound, setSound] = useState(false);
  const [visited, setVisited] = useState<ReadonlySet<PlaceId>>(new Set());
  const [found, setFound] = useState<ReadonlySet<number>>(new Set());
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null);

  const blip = useCallback((name: SoundName) => {
    if (soundRef.current) playSound(name);
  }, []);

  const openPanel = useCallback(
    (id: PlaceId) => {
      if (readHash()) setHash(id, "replaceState");
      else {
        pushed.current = true;
        setHash(id, "pushState");
      }
      blip("open");
    },
    [blip],
  );

  const closePanel = useCallback(() => {
    blip("close");
    if (pushed.current) window.history.back();
    else setHash(null, "replaceState");
    pushed.current = false;
  }, [blip]);

  const changeMode = useCallback(
    (next: Mode) => {
      setMode(next);
      engineRef.current?.setMode(next);
      blip("open");
      if (next === "play") canvasRef.current?.focus();
      else requestAnimationFrame(() => menuRef.current?.querySelector("button")?.focus());
    },
    [blip],
  );

  useEffect(() => {
    const engine = createEngine(canvasRef.current!, {
      onNear: setNear,
      onOpen: openPanel,
      onPickup(i) {
        blip("pickup");
        setFound((f) => new Set(f).add(i));
        setToast({ text: `Found ${languages[i].name}!`, key: i });
      },
      onJump: () => blip("jump"),
      onBark: () => blip("bark"),
    });
    engineRef.current = engine;
    return () => engine.destroy();
  }, [openPanel, blip]);

  useEffect(() => {
    for (const [id, el] of dialogs.current) {
      if (id === open && !el.open) {
        el.showModal();
        el.scrollTop = 0;
      } else if (id !== open && el.open) el.close();
    }
    engineRef.current?.setPaused(open !== null);
    if (open) engineRef.current?.markVisited(open);
    else pushed.current = false;
  }, [open]);

  // Adjusting state while rendering, as React recommends for derived history.
  if (open && !visited.has(open)) setVisited(new Set(visited).add(open));

  const allFound = found.size === languages.length;
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (allFound) blip("win");
  }, [allFound, blip]);

  useEffect(() => {
    if (mode !== "play" || open) return;
    const dirOf = (key: string) =>
      key === "ArrowLeft" || key === "a" || key === "A"
        ? "left"
        : key === "ArrowRight" || key === "d" || key === "D"
          ? "right"
          : null;
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const dir = dirOf(e.key);
      const onButton = (e.target as HTMLElement).closest?.("button, a");
      if (dir) engineRef.current?.hold(dir, true);
      else if (e.key === "Escape") changeMode("title");
      else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") engineRef.current?.jump();
      else if (onButton) return;
      else if (e.key === " ") engineRef.current?.jump();
      else if ((e.key === "e" || e.key === "E" || e.key === "Enter") && near) openPanel(near);
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      const dir = dirOf(e.key);
      if (dir) engineRef.current?.hold(dir, false);
    };
    const release = () => {
      engineRef.current?.hold("left", false);
      engineRef.current?.hold("right", false);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", release);
    };
  }, [mode, open, near, openPanel, changeMode]);

  function moveInMenu(e: ReactKeyboardEvent) {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const items = [...e.currentTarget.querySelectorAll("button")];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + by + items.length) % items.length].focus();
  }

  const peek = (id: PlaceId) => {
    engineRef.current?.visit(id);
    blip("move");
  };

  const hold = (dir: "left" | "right", down: boolean) => engineRef.current?.hold(dir, down);

  const nearPlace = places.find((p) => p.id === near);
  const playing = mode === "play";

  return (
    <div className="game" data-mode={mode}>
      <canvas
        ref={canvasRef}
        className="scene"
        tabIndex={playing ? 0 : -1}
        role="img"
        aria-label="Pixel art street in the Baguio hills at dusk. Walk with the arrow keys, jump with space and press E to enter a building."
        onPointerDown={(e) => engineRef.current?.tap(e.clientX, e.clientY)}
      />

      <main className="title" inert={playing}>
        <div className="title-head">
          <h1 aria-label={profile.name}>
            {profile.name.split(" ").map((word, w) => (
              <span key={word} className="logo-word" aria-hidden="true">
                {[...word].map((ch, i) => (
                  <span key={i} style={{ animationDelay: `${w * 180 + i * 60}ms` }}>
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="role">{profile.role}</p>
        </div>
        <nav ref={menuRef} className="menu" aria-label="Main menu" onKeyDown={moveInMenu}>
          <button type="button" className="menu-item start" onClick={() => changeMode("play")}>
            Start
          </button>
          {places.map((p) => (
            <button
              key={p.id}
              type="button"
              className="menu-item"
              onClick={() => openPanel(p.id)}
              onFocus={() => peek(p.id)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") e.currentTarget.focus({ preventScroll: true });
              }}
            >
              {p.label}
            </button>
          ))}
        </nav>
        <p className="keys">
          <kbd>↑</kbd>
          <kbd>↓</kbd> choose <kbd>Enter</kbd> select
        </p>
      </main>

      <div className="hud">
        <button type="button" className="chip" inert={!playing} data-play onClick={() => changeMode("title")}>
          Menu
        </button>
        <p className="chip stats" data-play aria-hidden={!playing}>
          <span>
            Places {visited.size}/{places.length}
          </span>
          <span>
            Languages {found.size}/{languages.length}
          </span>
        </p>
        <button
          type="button"
          className="chip sound"
          aria-pressed={sound}
          onClick={() => {
            soundRef.current = !sound;
            setSound(!sound);
            blip("pickup");
          }}
        >
          Sound {sound ? "on" : "off"}
        </button>
      </div>

      <div className="pad" inert={!playing}>
        <div className="pad-move">
          <WalkButton dir="left" onHold={hold} />
          <WalkButton dir="right" onHold={hold} />
        </div>
        <button
          type="button"
          className="pad-jump"
          onPointerDown={() => engineRef.current?.jump()}
          onClick={(e) => {
            // Keyboard and assistive tech clicks have no pointer press.
            if (e.detail === 0) engineRef.current?.jump();
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          Jump
        </button>
      </div>

      {playing && (
        <div className="prompt" key={near ?? "none"}>
          {nearPlace ? (
            <button type="button" onClick={() => openPanel(nearPlace.id)}>
              <kbd>E</kbd> Open {nearPlace.label}
            </button>
          ) : (
            <p>
              <span className="for-mouse">Arrow keys to walk, Space to jump</span>
              <span className="for-touch">Tap a building to visit it</span>
            </p>
          )}
        </div>
      )}

      <div className="toast-area" role="status">
        {toast && (
          <p className="toast" key={toast.key}>
            {toast.text}
            {allFound && <b>All {languages.length} languages collected!</b>}
          </p>
        )}
      </div>

      {places.map((p, i) => {
        const next = places[(i + 1) % places.length];
        return (
          <dialog
            key={p.id}
            className="panel"
            aria-labelledby={`${p.id}-title`}
            ref={(el) => {
              if (el) dialogs.current.set(p.id, el);
              return () => {
                dialogs.current.delete(p.id);
              };
            }}
            onCancel={(e) => {
              e.preventDefault();
              closePanel();
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closePanel();
            }}
          >
            <div className="panel-box">
              <header className="panel-head">
                <div>
                  <h2 id={`${p.id}-title`}>{p.label}</h2>
                  <p>{p.hint}</p>
                </div>
                <button type="button" className="btn" onClick={closePanel}>
                  Close
                </button>
              </header>
              <div className="panel-body">
                {panels[p.id]}
                <button type="button" className="btn next" onClick={() => openPanel(next.id)}>
                  Next: {next.label}
                </button>
              </div>
            </div>
          </dialog>
        );
      })}
    </div>
  );
}
