import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
} from "react";

type Resource = {
  id: "vk" | "telegram";
  name: string;
  description: string;
  address: string;
  href: string;
};

const HERO_IMAGE = "./images/lammer-gothic-night.jpg";
const AUDIO_FILE = "./audio/ghost-processional.mp3";

const resources: Resource[] = [
  {
    id: "vk",
    name: "ВКонтакте",
    description: "Мой профиль",
    address: "vk.ru/lammerx",
    href: "https://vk.ru/lammerx",
  },
  {
    id: "telegram",
    name: "Telegram",
    description: "Написать лично",
    address: "@LammerLS",
    href: "https://t.me/LammerLS",
  },
];

const waveform = [
  18, 28, 44, 24, 64, 34, 82, 52, 28, 68, 40, 88, 46, 26, 58, 78, 36, 62,
  24, 72, 42, 92, 34, 58, 22, 76, 38, 64, 28, 84, 46, 22,
];

function CrestIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M12 2.4 14.8 9.2 21.6 12l-6.8 2.8L12 21.6l-2.8-6.8L2.4 12l6.8-2.8L12 2.4Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.05"
      />
      <path
        d="M12 6.6v10.8M6.6 12h10.8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="0.8"
      />
    </svg>
  );
}

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? "arrow-icon arrow-icon-diagonal" : "arrow-icon"}
      fill="none"
      viewBox="0 0 20 20"
    >
      {diagonal ? (
        <path d="M5 15 15 5M6 5h9v9" />
      ) : (
        <path d="M3.5 10h13m-5-5 5 5-5 5" />
      )}
    </svg>
  );
}

function ResourceIcon({ type }: { type: Resource["id"] }) {
  if (type === "vk") {
    return (
      <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12.9 16.8c-5.1 0-8-3.5-8.2-9.4h2.7c.1 4.3 1.8 6.1 3.1 6.5V7.4H13v3.7c1.3-.1 2.7-1.8 3.2-3.7h2.7c-.4 2.2-1.9 4-3 4.8 1.1.6 2.8 2.1 3.5 4.6h-3c-.5-1.8-1.8-3.2-3.4-3.3v3.3h-.1Z" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
      <path d="M21.3 4.6c.2-.8-.6-1.4-1.3-1.1L3.5 9.8c-1 .4-.9 1.8.1 2.1l4.2 1.3 1.6 5c.3.9 1.4 1.1 2 .4l2.4-2.9 4.6 3.4c.8.6 1.9.1 2.1-.9l.8-13.6ZM9.1 12.8l8.2-5.2-6.3 6.2-.2 2.5-1.7-3.5Z" />
    </svg>
  );
}

function PlayIcon({ playing }: { playing: boolean }) {
  return playing ? (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
      <path d="M6.5 4.5h2.8v11H6.5zm4.2 0h2.8v11h-2.8z" />
    </svg>
  ) : (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
      <path d="M6.8 4.1c-.6-.4-1.3 0-1.3.7v10.4c0 .7.7 1.1 1.3.7l8.1-5.2a.9.9 0 0 0 0-1.4L6.8 4.1Z" />
    </svg>
  );
}

function VolumeIcon({ muted }: { muted: boolean }) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
      <path
        d="M3.4 8v4h3.1l4 3.2V4.8l-4 3.2H3.4Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.35"
      />
      {muted ? (
        <path
          d="m13.2 8 3.5 4m0-4-3.5 4"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.35"
        />
      ) : (
        <path
          d="M13.2 7a4.4 4.4 0 0 1 0 6m2-8a7.2 7.2 0 0 1 0 10"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.15"
        />
      )}
    </svg>
  );
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [sparksActive, setSparksActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(105);
  const [volume, setVolume] = useState(0.42);
  const [muted, setMuted] = useState(false);
  const [playerError, setPlayerError] = useState("");
  const [toast, setToast] = useState("");
  const [transition, setTransition] = useState<{
    label: string;
    key: number;
  } | null>(null);

  const heroRef = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const transitionTimer = useRef<number | undefined>(undefined);
  const transitionCount = useRef(0);
  const sparkElements = useMemo(
    () =>
      Array.from({ length: 30 }, (_, index) => {
        const onLeft = index < 15;
        const angle = (Math.random() * 34 - 17).toFixed(1);
        const vars = {
          "--spark-x": `${Math.random() * 34}px`,
          "--spark-y": `${Math.random() * 72 + 8}%`,
          "--spark-drift": `${Math.random() * 54 - 27}px`,
          "--spark-angle": `${angle}deg`,
          "--spark-length": `${Math.random() * 14 + 5}px`,
          "--spark-delay": `${Math.random() * 270}ms`,
        } as CSSProperties;

        return {
          key: index,
          side: onLeft ? "left" : "right",
          style: vars,
        };
      }),
    [],
  );

  useEffect(() => {
    let frame = 0;
    let finishTimer: number | undefined;
    let imageReady = false;
    const image = new Image();
    const start = performance.now();
    const shortIntro = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const minimumTime = shortIntro ? 360 : 1420;

    image.onload = () => {
      imageReady = true;
    };
    image.onerror = () => {
      imageReady = true;
    };
    image.src = HERO_IMAGE;
    if (image.complete) imageReady = true;

    const tick = (now: number) => {
      const elapsed = now - start;
      const fraction = Math.min(elapsed / minimumTime, 1);
      const ceiling = imageReady ? 100 : 93;
      const eased = 1 - Math.pow(1 - fraction, 2);
      setProgress((current) => Math.max(current, Math.min(ceiling, Math.floor(eased * ceiling))));

      if (elapsed >= minimumTime && imageReady) {
        setProgress(100);
        finishTimer = window.setTimeout(() => setLoading(false), 220);
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      if (finishTimer) window.clearTimeout(finishTimer);
      image.onload = null;
      image.onerror = null;
    };
  }, []);

  useEffect(() => {
    if (loading) return;

    const isSmallScreen = window.matchMedia(
      "(pointer: coarse), (max-width: 760px)",
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!isSmallScreen || reducedMotion) return;

    setSparksActive(true);
    const timer = window.setTimeout(() => setSparksActive(false), 1700);
    return () => window.clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !window.matchMedia("(pointer: fine)").matches) return;

    const moveWithPointer = (event: PointerEvent) => {
      const bounds = hero.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      ) {
        return;
      }

      const horizontal = (event.clientX / window.innerWidth - 0.5) * 12;
      const vertical = (event.clientY / window.innerHeight - 0.5) * 8;
      hero.style.setProperty("--parallax-x", `${-horizontal}px`);
      hero.style.setProperty("--parallax-y", `${-vertical}px`);
    };

    window.addEventListener("pointermove", moveWithPointer, { passive: true });
    return () => window.removeEventListener("pointermove", moveWithPointer);
  }, []);

  useEffect(() => {
    const hiddenElements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      hiddenElements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15 },
    );

    hiddenElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = muted ? 0 : volume;
  }, [muted, volume]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
    },
    [],
  );

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  };

  const announceTransition = (label: string) => {
    setTransition({ label, key: ++transitionCount.current });
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
    transitionTimer.current = window.setTimeout(() => setTransition(null), 920);
  };

  const copyTelegram = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText("@LammerLS");
      } else {
        const temporaryInput = document.createElement("textarea");
        temporaryInput.value = "@LammerLS";
        temporaryInput.setAttribute("readonly", "");
        temporaryInput.style.position = "fixed";
        temporaryInput.style.opacity = "0";
        document.body.appendChild(temporaryInput);
        temporaryInput.select();
        document.execCommand("copy");
        temporaryInput.remove();
      }
      showToast("@LammerLS скопирован");
    } catch {
      showToast("Telegram: @LammerLS");
    }
  };

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      setPlayerError("");
      void audio.play().catch(() => {
        setPlayerError("Не удалось загрузить музыку. Попробуйте ещё раз.");
      });
    } else {
      audio.pause();
    }
  };

  const seekTo = (event: ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(event.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current) audioRef.current.currentTime = nextTime;
  };

  const setPlayerVolume = (event: ChangeEvent<HTMLInputElement>) => {
    setVolume(Number(event.target.value));
    setMuted(false);
  };

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;
  const volumePercent = muted ? 0 : volume * 100;

  return (
    <>
      <a className="skip-link" href="#contacts">
        Перейти к контактам
      </a>

      <div
        className={`site-app${loading ? " is-locked" : " is-ready"}`}
        aria-hidden={loading}
      >
        <header className="site-header">
          <a className="brand-lockup" href="#top" aria-label="Lammer, наверх">
            <span className="brand-seal">
              <CrestIcon />
            </span>
            <span className="brand-wordmark">
              <span>Lammer</span>
              <small>PERSONAL ARCHIVE</small>
            </span>
          </a>
          <a className="header-link" href="#contacts">
            <span>Найти меня</span>
            <ArrowIcon diagonal />
          </a>
        </header>

        <main>
          <section className="hero" id="top" ref={heroRef}>
            <div className="hero-art" aria-hidden="true">
              <img
                src={HERO_IMAGE}
                alt=""
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <div className="hero-shade" aria-hidden="true" />
            <div className="hero-atmosphere" aria-hidden="true" />

            <div className="hero-content">
              <p className="eyebrow hero-eyebrow">
                <span className="eyebrow-mark" />
                ЛИЧНОЕ ПРОСТРАНСТВО
                <span className="eyebrow-divider">/</span>
                01
              </p>

              <h1 className="hero-title">Lammer</h1>

              <div className="hero-alias">
                <span className="alias-rule" />
                <span className="alias-caption">Также известен как</span>
                <span className="alias-name">Xenat</span>
              </div>

              <p className="hero-description">
                Мой тихий уголок в цифровом пространстве.
                <br className="desktop-break" />
                Оставайся, если тебе близка эта атмосфера.
              </p>

              <div className="hero-actions">
                <a className="action-primary" href="#contacts">
                  <span>Мои ресурсы</span>
                  <ArrowIcon />
                </a>
                <a className="action-secondary" href="#sound">
                  <span className="action-sound-mark" aria-hidden="true">
                    <span />
                  </span>
                  <span>Слушать атмосферу</span>
                </a>
              </div>
            </div>

            <a className="scroll-cue" href="#contacts" aria-label="Листать вниз">
              <span>ЛИСТАЙ НИЖЕ</span>
              <span className="scroll-cue-line" />
            </a>
            <div className="hero-index" aria-hidden="true">
              <span>LS</span>
              <span className="hero-index-line" />
              <span>RU</span>
            </div>
          </section>

          <section className="connection-section" id="contacts">
            <div className="section-shell connection-layout">
              <div className="connection-copy" data-reveal>
                <p className="eyebrow section-eyebrow">
                  <span className="section-number">01</span>
                  ЛИНИИ СВЯЗИ
                </p>
                <h2>
                  Найди меня
                  <br />
                  <em>в сети.</em>
                </h2>
                <p className="section-description">
                  Здесь две двери в мой цифровой мир. Выбирай привычную.
                </p>
              </div>

              <div className="resource-list" aria-label="Мои ресурсы">
                {resources.map((resource, index) => (
                  <a
                    className="resource-link"
                    data-reveal
                    href={resource.href}
                    key={resource.id}
                    onClick={() => announceTransition(resource.name)}
                    rel="noreferrer"
                    style={{ "--reveal-order": index } as CSSProperties}
                    target="_blank"
                  >
                    <span className="resource-icon">
                      <ResourceIcon type={resource.id} />
                    </span>
                    <span className="resource-labels">
                      <span className="resource-name">{resource.name}</span>
                      <span className="resource-description">
                        {resource.description}
                      </span>
                    </span>
                    <span className="resource-address">{resource.address}</span>
                    <span className="resource-arrow">
                      <ArrowIcon diagonal />
                    </span>
                  </a>
                ))}

                <div className="copy-contact" data-reveal>
                  <div>
                    <span className="copy-contact-caption">Мой Telegram</span>
                    <span className="copy-contact-value">@LammerLS</span>
                  </div>
                  <button
                    className="copy-button"
                    onClick={() => void copyTelegram()}
                    type="button"
                  >
                    <span>Скопировать ник</span>
                    <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
                      <rect
                        height="11.5"
                        rx="1.4"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        width="9.5"
                        x="7.4"
                        y="6.2"
                      />
                      <path
                        d="M12.3 3.8H5.8c-.8 0-1.4.6-1.4 1.4v8.1"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="sound-section" id="sound">
            <div className="section-shell sound-layout">
              <div className="sound-copy" data-reveal>
                <p className="eyebrow section-eyebrow">
                  <span className="section-number">02</span>
                  ЗВУКОВАЯ КОМНАТА
                </p>
                <h2>
                  Музыка
                  <br />
                  <em>между строк.</em>
                </h2>
                <p className="section-description">
                  Тихий саундтрек для долгой ночи. Включается только по твоему
                  желанию.
                </p>
              </div>

              <div className="player-wrap" data-reveal>
                <div className={`music-player${isPlaying ? " is-playing" : ""}`}>
                  <div className="player-track">
                    <div className="record-art" aria-hidden="true">
                      <span className="record-center">
                        <CrestIcon />
                      </span>
                    </div>
                    <div className="track-copy">
                      <span className="track-overline">СЕЙЧАС ЗВУЧИТ</span>
                      <span className="track-title">Ghost Processional</span>
                      <span className="track-artist">Kevin MacLeod</span>
                    </div>
                    <div className="equalizer" aria-hidden="true">
                      {waveform.map((height, index) => (
                        <span
                          key={index}
                          style={{
                            "--bar-height": `${height}%`,
                            "--bar-order": index,
                          } as CSSProperties}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="player-controls">
                    <button
                      aria-label={isPlaying ? "Пауза" : "Воспроизвести"}
                      className="play-button"
                      onClick={togglePlayback}
                      type="button"
                    >
                      <PlayIcon playing={isPlaying} />
                    </button>

                    <div className="seek-control">
                      <div className="seek-times">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                      <input
                        aria-label="Позиция воспроизведения"
                        className="range-input seek-input"
                        max={duration || 105}
                        min="0"
                        onChange={seekTo}
                        step="0.1"
                        style={{ "--range-progress": `${progressPercent}%` } as CSSProperties}
                        type="range"
                        value={Math.min(currentTime, duration)}
                      />
                    </div>

                    <div className="volume-control">
                      <button
                        aria-label={muted ? "Включить звук" : "Выключить звук"}
                        className="volume-button"
                        onClick={() => setMuted((previous) => !previous)}
                        type="button"
                      >
                        <VolumeIcon muted={muted} />
                      </button>
                      <input
                        aria-label="Громкость"
                        className="range-input volume-input"
                        max="1"
                        min="0"
                        onChange={setPlayerVolume}
                        step="0.01"
                        style={{ "--range-progress": `${volumePercent}%` } as CSSProperties}
                        type="range"
                        value={muted ? 0 : volume}
                      />
                    </div>
                  </div>

                  {playerError && (
                    <p className="player-error" role="status">
                      {playerError}
                    </p>
                  )}

                  <div className="track-credit">
                    <span>АВТОР</span>
                    <a
                      href="https://incompetech.com/"
                      rel="noreferrer"
                      target="_blank"
                    >
                      Kevin MacLeod
                    </a>
                    <span className="credit-separator">/</span>
                    <a
                      href="https://creativecommons.org/licenses/by/4.0/"
                      rel="noreferrer"
                      target="_blank"
                    >
                      CC BY 4.0
                    </a>
                  </div>
                </div>

                <audio
                  loop
                  onLoadedMetadata={(event) => {
                    const audioDuration = event.currentTarget.duration;
                    if (Number.isFinite(audioDuration)) setDuration(audioDuration);
                  }}
                  onPause={() => setIsPlaying(false)}
                  onPlay={() => setIsPlaying(true)}
                  onTimeUpdate={(event) =>
                    setCurrentTime(event.currentTarget.currentTime)
                  }
                  onError={() =>
                    setPlayerError("Не удалось загрузить музыку. Попробуйте ещё раз.")
                  }
                  preload="none"
                  ref={audioRef}
                  src={AUDIO_FILE}
                />
              </div>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <a className="footer-brand" href="#top">
            <CrestIcon />
            <span>Lammer</span>
          </a>
          <span className="footer-note">До встречи по ту сторону.</span>
          <span className="footer-year">© 2026</span>
          <a className="back-to-top" href="#top">
            Наверх
            <span aria-hidden="true">↑</span>
          </a>
        </footer>
      </div>

      <div
        aria-hidden="true"
        className={`intro-loader${loading ? " is-active" : " is-hidden"}`}
      >
        <div className="loader-topline">
          <span>LAMMER</span>
          <span>PERSONAL ARCHIVE</span>
        </div>
        <div className="loader-center">
          <span className="loader-sigil">
            <CrestIcon />
          </span>
          <span className="loader-caption">ВХОД В ПРОСТРАНСТВО</span>
          <span className="loader-word">Lammer</span>
          <div
            aria-label={`Загрузка страницы ${progress}%`}
            className="loader-progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="loader-bottomline">
          <span>НАСТРАИВАЮ ТИШИНУ</span>
          <span className="loader-percent">{progress.toString().padStart(2, "0")}</span>
        </div>
      </div>

      <div
        aria-hidden="true"
        className={`spark-field${sparksActive ? " is-active" : ""}`}
      >
        {["left", "right"].map((side) => (
          <div className={`spark-edge spark-edge-${side}`} key={side}>
            {sparkElements
              .filter((spark) => spark.side === side)
              .map((spark) => (
                <span key={spark.key} style={spark.style} />
              ))}
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className={`portal-transition${transition ? " is-active" : ""}`}
        key={transition?.key ?? "idle"}
      >
        {transition && (
          <div className="portal-message">
            <CrestIcon />
            <span>Открываю проход</span>
            <strong>{transition.label}</strong>
          </div>
        )}
      </div>

      <div aria-live="polite" className={`toast${toast ? " is-visible" : ""}`} role="status">
        <span className="toast-mark" />
        {toast}
      </div>
    </>
  );
}