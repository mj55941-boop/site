import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowLeft, X } from 'lucide-react';
import { GateCanvas } from '../components/art/GateCanvas';
import { useReducedMotion } from '../lib/hooks';
import { PersepolisScene, WingedDivider } from '../components/art/Art';
import { Seo } from '../components/Seo';

/* Persian opening narrative, mirroring the reference sequence:
   three lines, the presenting mark, then the wordmark and the enter control. */
const SCREENS = [
  {
    id: 1,
    start: 0,
    end: 0.15,
    text: 'دو هزار و پانصد سال پیش، در جنوب ایران، شهری بر ستون‌های سنگین برپا شد که شکوهش هنوز زنده است.',
  },
  {
    id: 2,
    start: 0.16,
    end: 0.36,
    text: 'این بنا، که به دست پادشاهان هخامنشی ساخته شد، پایتخت تشریفاتی بزرگ‌ترین امپراتوری زمان خود بود.',
  },
  {
    id: 3,
    start: 0.38,
    end: 0.58,
    text: 'امروز، ما آن را تخت جمشید می‌شناسیم؛ و کانون نوین ادامه‌دهنده‌ی همان روایت است.',
  },
];

const PRESENTS_START = 0.6;
const PRESENTS_END = 0.78;
const LOGO_START = 0.8;

function windowOpacity(progress, start, end, fade = 0.035) {
  if (progress < start || progress > end) return 0;
  const fadeIn = start <= 0 ? 1 : Math.min(1, (progress - start) / fade);
  const fadeOut = end >= 1 ? 1 : Math.min(1, (end - progress) / fade);
  return Math.max(0, Math.min(fadeIn, fadeOut));
}

function NovinMark({ className = '' }) {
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

function LoaderRing({ progress, leaving }) {
  const petals = 34;
  return (
    <div className={leaving ? 'intro-loader is-leaving' : 'intro-loader'} role="status" aria-live="polite">
      <svg viewBox="0 0 120 120" className="size-36 sm:size-40">
        {Array.from({ length: petals }).map((_, index) => {
          const angle = (index / petals) * Math.PI * 2;
          const active = index / petals <= progress / 100;
          return (
            <circle
              key={index}
              cx={60 + Math.cos(angle) * 37}
              cy={60 + Math.sin(angle) * 37}
              r={11.5}
              fill="none"
              stroke={active ? '#f6cea0' : 'rgba(197,180,153,0.3)'}
              strokeWidth="1"
            />
          );
        })}
        <text
          x="60"
          y="65.5"
          textAnchor="middle"
          fill="#e6dcc5"
          fontSize="14"
          fontFamily="'Vazirmatn Variable', sans-serif"
        >
          {Math.round(progress)}
        </text>
      </svg>
      <p className="mt-4 text-[13px] tracking-wide text-[#c5b499]">در حال آماده‌سازی صحنه…</p>
    </div>
  );
}

function StaticFallback({ onExit }) {
  return (
    <div className="intro-shell min-h-dvh">
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#252525]/90 px-5 py-3 backdrop-blur">
        <span className="intro-brand">کانون نوین</span>
        <button type="button" className="intro-skip" onClick={onExit}>
          رفتن به خانه
          <ArrowLeft className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      {SCREENS.map((screen, index) => (
        <section key={screen.id} className="relative flex min-h-[72vh] items-center overflow-hidden border-b border-white/5">
          <PersepolisScene className="absolute inset-0 size-full opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#252525] via-[#252525]/80 to-[#252525]/45" />
          <div className="container-page relative py-16 text-center">
            <p className="intro-kicker">کانون نوین · تجربه سینمایی</p>
            {index === 0 ? (
              <h1 className="intro-line mx-auto mt-4">{screen.text}</h1>
            ) : (
              <h2 className="intro-line mx-auto mt-4">{screen.text}</h2>
            )}
            <WingedDivider className="mx-auto mt-8 h-5 w-56 text-[#79644b]" />
          </div>
        </section>
      ))}
      <section className="flex flex-col items-center gap-6 px-6 py-20 text-center">
        <NovinMark className="h-9 w-24 text-[#f6cea0]" />
        <p className="text-[15px] text-[#c5b499]">تقدیم می‌کند</p>
        <h2 className="intro-title">کانون نوین</h2>
        <p className="intro-subtitle">بازآفرینی فرهنگ</p>
        <button type="button" className="intro-enter" onClick={onExit}>ورود</button>
        <p className="text-[13px] text-[#c5b499]/80">
          این نسخه‌ی ساده به‌دلیل تنظیم «کاهش حرکت» در سیستم شما یا پشتیبانی‌نشدن گرافیک سه‌بعدی نمایش داده می‌شود.
        </p>
      </section>
    </div>
  );
}

export default function Intro() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const trackRef = useRef(null);
  const rafRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loaderProgress, setLoaderProgress] = useState(0);
  const [loaderGone, setLoaderGone] = useState(false);

  const exit = () => navigate('/');

  useEffect(() => {
    if (reducedMotion) return undefined;
    window.scrollTo(0, 0);
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const scrollable = track.offsetHeight - window.innerHeight;
      const top = track.getBoundingClientRect().top;
      const value = scrollable > 0 ? Math.min(1, Math.max(0, -top / scrollable)) : 0;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => setProgress(value));
    };
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || loaderGone) return undefined;
    const timer = window.setInterval(() => {
      setLoaderProgress((current) => {
        if (current >= 100) return current;
        if (ready) return Math.min(100, current + 7);
        return Math.min(92, current + 2);
      });
    }, 40);
    return () => window.clearInterval(timer);
  }, [ready, reducedMotion, loaderGone]);

  useEffect(() => {
    if (!ready || loaderGone || reducedMotion) return undefined;
    const timer = window.setTimeout(() => setLoaderGone(true), 420);
    return () => window.clearTimeout(timer);
  }, [ready, loaderGone, reducedMotion]);

  // Never leave the opening behind a loader if the scene cannot start.
  useEffect(() => {
    if (reducedMotion || ready) return undefined;
    const timer = window.setTimeout(() => setLoaderGone(true), 9000);
    return () => window.clearTimeout(timer);
  }, [ready, reducedMotion]);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') navigate('/'); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  const indicatorOpacity = progress < 0.02 ? 1 - progress / 0.02 : 0;
  const logoOpacity = windowOpacity(progress, LOGO_START, 1, 0.04);

  return (
    <>
      <Seo
        title="کانون نوین · تجربه سینمایی"
        description="یک تجربه‌ی روایی و سه‌بعدی از میراث فرهنگی تا امکان‌های آینده؛ کانون نوین."
        noIndex
      />

      {reducedMotion || failed ? (
        <StaticFallback onExit={exit} />
      ) : (
        <div className="intro-shell relative min-h-dvh">
          <div className="pointer-events-none fixed inset-0 z-0">
            <GateCanvas
              className="size-full"
              mode="intro"
              progress={progress}
              onReady={() => setReady(true)}
              onFail={() => setFailed(true)}
            />
          </div>

          {/* Brand, as the reference keeps its mark in the top corner. */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between px-5 py-4 sm:px-8 sm:py-5">
            <span className="intro-brand">کانون نوین</span>
            <button type="button" className="intro-skip pointer-events-auto" onClick={exit}>
              <X className="size-3.5" aria-hidden="true" />
              رد کردن
            </button>
          </div>

          {/* Vertical progress rail on the right edge. */}
          <div className="intro-rail" aria-hidden="true">
            <span style={{ transform: `scaleY(${progress})` }} />
          </div>

          <div ref={trackRef} className="relative z-10" style={{ height: '500vh' }}>
            <div className="sticky top-0 h-dvh overflow-hidden">
              {SCREENS.map((screen) => {
                const opacity = windowOpacity(progress, screen.start, screen.end);
                return (
                  <div
                    key={screen.id}
                    className="intro-screen"
                    style={{ opacity, visibility: opacity > 0.01 ? 'visible' : 'hidden' }}
                    aria-hidden={opacity < 0.1}
                  >
                    <p
                      className="intro-line"
                      style={{ transform: `translateY(${(1 - opacity) * 14}px)` }}
                    >
                      {screen.text}
                    </p>
                  </div>
                );
              })}

              {/* «تقدیم می‌کند» — the presenting mark. */}
              <div
                className="intro-screen"
                style={{
                  opacity: windowOpacity(progress, PRESENTS_START, PRESENTS_END),
                  visibility: progress >= PRESENTS_START && progress <= PRESENTS_END ? 'visible' : 'hidden',
                }}
              >
                <div className="flex flex-col items-center">
                  <NovinMark className="h-8 w-24 text-[#f6cea0] sm:h-10 sm:w-28" />
                  <p className="mt-4 text-[15px] text-[#e6dcc5]">تقدیم می‌کند</p>
                </div>
              </div>

              {/* Wordmark and enter control. */}
              <div
                className="intro-screen"
                style={{
                  opacity: logoOpacity,
                  visibility: logoOpacity > 0.01 ? 'visible' : 'hidden',
                }}
              >
                <div
                  className="flex flex-col items-center"
                  style={{ transform: `scale(${0.96 + 0.04 * logoOpacity})` }}
                >
                  <h1 className="intro-title">کانون نوین</h1>
                  <p className="intro-subtitle">بازآفرینی فرهنگ</p>
                  <button
                    type="button"
                    className="intro-enter mt-10"
                    onClick={exit}
                    style={{ pointerEvents: logoOpacity > 0.6 ? 'auto' : 'none' }}
                  >
                    ورود
                  </button>
                </div>
              </div>

              {/* Scroll invitation, fading out once the journey starts. */}
              <div className="intro-indicator" style={{ opacity: indicatorOpacity }} aria-hidden="true">
                <span className="intro-indicator-ring">
                  <ArrowDown className="intro-indicator-arrow size-4" aria-hidden="true" />
                </span>
                <span className="intro-indicator-label">برای ادامه، پیمایش کنید</span>
              </div>

              <p
                className="intro-enter-hint"
                style={{ opacity: logoOpacity > 0.6 ? 1 : 0 }}
                aria-hidden="true"
              >
                جهت ادامه روی «ورود» کلیک کنید
              </p>
            </div>
          </div>

          {!loaderGone && (
            <LoaderRing progress={loaderProgress} leaving={ready && loaderProgress >= 100} />
          )}
        </div>
      )}
    </>
  );
}
