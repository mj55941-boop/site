import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Volume2, VolumeX, X } from 'lucide-react';
import { DepthBackdrop } from '../components/intro/DepthBackdrop';
import { ChromaEmblem } from '../components/intro/ChromaEmblem';
import { ScrollRing } from '../components/intro/ScrollRing';
import { ScaleEmblem } from '../components/intro/ScaleEmblem';
import { useReducedMotion } from '../lib/hooks';
import { Seo } from '../components/Seo';
import {
  INTRO_SCENES,
  NARRATIVE,
  PALACE,
  PRESENTS,
  TITLE,
  FINAL,
  FINAL_LINE,
  sceneJourney,
  scenePush,
} from '../lib/introTimeline';

/* The opening follows the reference sequence: three narrative lines over the
   gate, the presenting mark, the wordmark with its enter control, then a
   scroll-driven journey — through the gate, into the Apadana hall and up to the
   throne — that ends on the chroma-keyed emblem and hands over to the site. */

/* The document scrolls with `scroll-behavior: smooth`, which would turn the
   hand-off to the site into an interrupted animation that keeps its offset. */
function resetScroll() {
  // `scroll-behavior: smooth` on the document would animate this reset and leave
  // the site part-way down, so force an instant jump for the hand-off.
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  root.scrollTop = 0;
  document.body.scrollTop = 0;
  root.style.scrollBehavior = previous;
}

function windowOpacity(progress, from, to, fade = 0.028) {
  if (progress < from || progress > to) return 0;
  const fadeIn = from <= 0 ? 1 : Math.min(1, (progress - from) / fade);
  const fadeOut = to >= 1 ? 1 : Math.min(1, (to - progress) / fade);
  return Math.max(0, Math.min(fadeIn, fadeOut));
}

function Mark({ className = '' }) {
  return (
    <svg viewBox="0 0 96 40" className={className} aria-hidden="true" fill="none">
      <circle cx="48" cy="20" r="5.2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="48" cy="20" r="1.7" fill="currentColor" />
      <path
        d="M40 16c-6-4.6-13-5.4-20-3.4 5 1.6 9 4.2 12 7.4M56 16c6-4.6 13-5.4 20-3.4-5 1.6-9 4.2-12 7.4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M44 26l-2 7M52 26l2 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export default function Intro() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const trackRef = useRef(null);
  const audioRef = useRef(null);
  const clickRef = useRef(null);
  const leftRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [sound, setSound] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadPct, setLoadPct] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    let frame = 0;
    const measure = () => {
      frame = 0;
      const track = trackRef.current;
      if (!track) return;
      const scrollable = track.offsetHeight - window.innerHeight;
      const top = track.getBoundingClientRect().top;
      setProgress(scrollable > 0 ? Math.min(1, Math.max(0, -top / scrollable)) : 0);
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // leaving the opening must not leave the site scrolled down
  useEffect(() => () => {
    resetScroll();
    requestAnimationFrame(resetScroll);
  }, []);

  useEffect(() => {
    const audio = new Audio('/intro/ambient.ogg');
    audio.loop = true;
    audio.volume = 0.45;
    audio.preload = 'auto';
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Never hold the opening behind its loader if the artwork cannot start.
  useEffect(() => {
    if (ready) return undefined;
    const timer = window.setTimeout(() => setReady(true), 4200);
    return () => window.clearTimeout(timer);
  }, [ready]);

  // The emblem ring doubles as the loading indicator: it fills while the
  // artwork is prepared and completes on its own if nothing is pending.
  useEffect(() => {
    if (ready) {
      setLoadPct(1);
      return undefined;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now) => {
      const value = Math.min(0.92, (now - start) / 1700);
      setLoadPct(value);
      if (value < 0.92) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  /* Hand-off to the site: the opening is a long scroll track, so the browser
     would otherwise restore its offset on the next route. Reset first, then leave. */
  const leaveTo = (replace) => {
    if (leftRef.current) return;
    leftRef.current = true;
    resetScroll();
    window.setTimeout(() => {
      navigate('/', { replace });
      resetScroll();
      requestAnimationFrame(resetScroll);
    }, 80);
  };

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    if (progress < FINAL.to) return;
    leaveTo(true);
  }, [progress]);

  const toggleSound = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (sound) {
      audio.pause();
      setSound(false);
      return;
    }
    audio.play().then(() => setSound(true)).catch(() => setSound(false));
  };

  const scrollToProgress = (value) => {
    const track = trackRef.current;
    if (!track) return;
    const scrollable = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: track.offsetTop + scrollable * value, behavior: 'smooth' });
  };

  const enterJourney = () => {
    const audio = clickRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
    scrollToProgress(0.505);
  };

  const leave = () => leaveTo(false);

  const finalOpacity = windowOpacity(progress, FINAL.from, FINAL.to);
  const emblemOpacity = Math.min(1, Math.max(0, (progress - FINAL.from - 0.012) / 0.06));

  return (
    <>
      <Seo
        title="کانون نوین · تجربه سینمایی"
        description="یک تجربه‌ی روایی از تخت جمشید تا کانون نوین؛ از دل تاریخ، به سوی آینده."
        noIndex
      />
      <audio ref={clickRef} src="/intro/click.ogg" preload="auto" />

      <div className="intro-shell relative min-h-dvh">
        <div className="intro-backdrop">
          {reducedMotion || failed ? (
            <img src="/intro/gate-dusk.webp" alt="" />
          ) : (
            <DepthBackdrop
              className="size-full"
              scenes={INTRO_SCENES}
              journey={sceneJourney(progress)}
              push={scenePush(progress)}
              onReady={() => setReady(true)}
              onFail={() => setFailed(true)}
            />
          )}
          <div className="intro-scrim" aria-hidden="true" />
          <div
            className="intro-veil"
            style={{ opacity: Math.min(1, Math.max(0, (progress - 0.955) / 0.045)) }}
            aria-hidden="true"
          />
        </div>

        <div className="intro-topbar">
          <div className="intro-topbar-actions">
            <button
              type="button"
              className="intro-icon-button"
              onClick={toggleSound}
              aria-pressed={sound}
              aria-label={sound ? 'بی‌صدا کردن' : 'روشن کردن صدا'}
            >
              {sound ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
            </button>
            <button type="button" className="intro-icon-button" onClick={leave} aria-label="رد کردن تجربه سینمایی">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <span className="intro-brand">کانون نوین</span>
          <span className="intro-topbar-spacer" aria-hidden="true" />
        </div>

        <div ref={trackRef} className="relative z-10" style={{ height: '1200vh' }}>
          <div className="sticky top-0 h-dvh overflow-hidden">
            {NARRATIVE.map((stage) => {
              const opacity = windowOpacity(progress, stage.from, stage.to);
              return (
                <div
                  key={stage.text}
                  className="intro-stage"
                  style={{ opacity, visibility: opacity > 0.01 ? 'visible' : 'hidden' }}
                >
                  <p className="intro-line" style={{ transform: `translateY(${(1 - opacity) * 10}px)` }}>
                    {stage.text}
                  </p>
                </div>
              );
            })}

            <div
              className="intro-stage"
              style={{
                opacity: windowOpacity(progress, PRESENTS.from, PRESENTS.to),
                visibility: progress >= PRESENTS.from && progress <= PRESENTS.to ? 'visible' : 'hidden',
              }}
            >
              <div className="intro-presents">
                <Mark className="h-9 w-24 text-[#f6cea0]" />
                <p className="intro-presents-label">کانون نوین تقدیم می‌کند</p>
              </div>
            </div>

            <div
              className="intro-stage"
              style={{
                opacity: windowOpacity(progress, TITLE.from, TITLE.to),
                visibility: progress >= TITLE.from && progress <= TITLE.to ? 'visible' : 'hidden',
              }}
            >
              <div className="intro-lockup">
                <h1 className="intro-wordmark">کانون نوین</h1>
                <p className="intro-wordmark-suffix">بازآفرینی فرهنگ</p>
                <button type="button" className="intro-enter" onClick={enterJourney}>
                  ورود
                </button>
              </div>
            </div>

            {PALACE.map((stage) => {
              const opacity = windowOpacity(progress, stage.from, stage.to);
              return (
                <div
                  key={stage.text}
                  className="intro-stage"
                  style={{ opacity, visibility: opacity > 0.01 ? 'visible' : 'hidden' }}
                >
                  <p className="intro-line" style={{ transform: `translateY(${(1 - opacity) * 10}px)` }}>
                    {stage.text}
                  </p>
                </div>
              );
            })}

            <div
              className="intro-stage"
              style={{
                opacity: finalOpacity,
                visibility: finalOpacity > 0.01 ? 'visible' : 'hidden',
              }}
            >
              <div className="intro-final">
                <div className="intro-emblem-wrap">
                  <span className="intro-emblem-glow" aria-hidden="true" />
                  {reducedMotion || failed ? null : (
                    <ChromaEmblem className="intro-emblem" opacity={emblemOpacity} />
                  )}
                </div>
                <p className="intro-final-line">{FINAL_LINE}</p>
                <h2 className="intro-wordmark intro-final-mark">کانون نوین</h2>
                <button type="button" className="intro-enter intro-enter-wide" onClick={leave}>
                  ورود به سایت
                </button>
              </div>
            </div>

            <ScrollRing
              label="برای ادامه اسکرول کنید"
              onClick={() => scrollToProgress(Math.min(1, (Math.floor(progress / 0.13) + 1) * 0.13))}
              style={{
                opacity: progress > TITLE.from && progress < TITLE.to
                  ? 0
                  : 1 - Math.min(1, progress / 0.06),
              }}
            />

            <p
              className="intro-enter-hint"
              style={{ opacity: windowOpacity(progress, TITLE.from + 0.012, TITLE.to) }}
            >
              برای ادامه روی «ورود» کلیک کنید
            </p>
          </div>
        </div>

        <div
          className="intro-loader"
          style={{ opacity: ready ? 0 : 1, pointerEvents: ready ? 'none' : 'auto' }}
          aria-hidden={ready}
        >
          <span className="intro-loader-brand">کانون نوین</span>
          <ScaleEmblem progress={loadPct} className="intro-loader-emblem">
            <span className="intro-loader-num">
              {Math.round(loadPct * 100).toLocaleString('fa-IR')}
            </span>
          </ScaleEmblem>
          <p className="intro-loader-note">بهترین تجربه با صدا</p>
        </div>
      </div>
    </>
  );
}
