import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Loader2 } from 'lucide-react';
import { createPersepolisScene } from '../lib/persepolisScene';
import { useReducedMotion } from '../lib/hooks';
import { PersepolisScene, WingedDivider } from '../components/art/Art';
import { Button, cx } from '../components/ui';
import { Seo } from '../components/Seo';

const SCENES = [
  {
    id: 1, start: 0, end: 0.14,
    eyebrow: 'کانون نوین · تجربه سینمایی',
    title: 'از دل تاریخ، به سوی آینده',
    text: 'کانون نوین؛ جایی برای یادگیری، آفرینش و تجربه',
  },
  {
    id: 2, start: 0.16, end: 0.38,
    eyebrow: 'نزدیک‌تر به سنگ و ستون',
    title: 'هر ستون، یادآور یک هم‌آوایی',
    text: 'هر نقش و هر ستون، یادآور این است که دانستن و ساختن، از دیرباز کار مشترک آدمی بوده است.',
  },
  {
    id: 3, start: 0.4, end: 0.62,
    eyebrow: 'میراث و روایت',
    title: 'میراث وقتی زنده می‌ماند که روایت شود',
    text: 'آموزش، سواد رسانه‌ای و آفرینش هنری، راه‌های امروزین ادامه دادن همان میراث‌اند؛ به زبان نسل تازه.',
  },
  {
    id: 4, start: 0.64, end: 0.82,
    eyebrow: 'پیوند گذشته و آینده',
    title: 'از گذشته تا امکان‌های آینده',
    text: 'نور، خط و اندیشه؛ نشانه‌هایی از نسلی که می‌آموزد، می‌سازد و همکاری می‌کند.',
  },
  {
    id: 5, start: 0.84, end: 1,
    eyebrow: 'ورود به سایت',
    title: 'به کانون نوین خوش آمدید',
    text: 'اکنون از دوره‌ها، رویدادها و فرصت‌ها آغاز کنید.',
  },
];

const FADE = 0.05;

function opacityFor(progress, start, end) {
  if (progress < start - FADE || progress > end + FADE) return 0;
  const fadeIn = Math.min(1, (progress - (start - FADE)) / (FADE * 2));
  const fadeOut = Math.min(1, (end + FADE - progress) / (FADE * 2));
  return Math.max(0, Math.min(fadeIn, fadeOut));
}

function SceneLayer({ opacity, align = 'items-center', children }) {
  const active = opacity > 0.12;
  return (
    <div
      aria-hidden={!active}
      style={{
        opacity,
        visibility: active ? 'visible' : 'hidden',
        pointerEvents: active ? 'auto' : 'none',
      }}
      className={cx('absolute inset-0 flex px-5 py-24 sm:px-8', align)}
    >
      <div className="container-page">{children}</div>
    </div>
  );
}

function StaticFallback({ onExit }) {
  return (
    <div className="bg-navy-950 text-sand-100">
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-navy-950/90 px-4 py-3 backdrop-blur">
        <span className="text-sm font-semibold">تجربه سینمایی پرسپولیس</span>
        <Button size="sm" variant="onDark" onClick={onExit}>رفتن به خانه</Button>
      </div>
      {SCENES.map((scene, index) => (
        <section
          key={scene.id}
          className="relative flex min-h-[70vh] items-center overflow-hidden border-b border-white/5"
        >
          <PersepolisScene className="absolute inset-0 size-full opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/40" />
          <div className="container-page relative py-16">
            <p className="text-caption font-semibold text-gold-300">{scene.eyebrow}</p>
            {index === 0 ? (
              <h1 className="mt-3 max-w-3xl text-display font-extrabold text-sand-50">{scene.title}</h1>
            ) : (
              <h2 className="mt-3 max-w-3xl text-display font-extrabold text-sand-50">{scene.title}</h2>
            )}
            <p className="mt-4 max-w-xl text-[1.0625rem] leading-8 text-sand-100/75">{scene.text}</p>
            {index === 0 && (
              <div className="mt-7 flex flex-wrap gap-3">
                <Button size="lg" variant="gold" onClick={onExit}>
                  ورود به دنیای نوین
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Button>
              </div>
            )}
            {index === SCENES.length - 1 && (
              <div className="mt-7 flex flex-wrap gap-3">
                <Button size="lg" variant="gold" onClick={onExit}>ورود به سایت</Button>
                <Button size="lg" variant="onDark" to="/events">مرور رویدادها</Button>
              </div>
            )}
            <WingedDivider className="mt-8 h-5 w-56 text-gold-400/50" />
          </div>
        </section>
      ))}
      <p className="container-page py-8 text-center text-caption text-sand-100/50">
        این نسخه‌ی ساده به‌دلیل تنظیم «کاهش حرکت» در سیستم شما یا پشتیبانی‌نشدن گرافیک سه‌بعدی نمایش داده می‌شود.
      </p>
    </div>
  );
}

export default function Intro() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const trackRef = useRef(null);
  const sceneRef = useRef(null);
  const rafRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState(reducedMotion ? 'static' : 'loading');

  const exit = () => navigate('/');

  useEffect(() => {
    if (reducedMotion) {
      setMode('static');
      return undefined;
    }
    let api = null;
    const timer = window.setTimeout(() => {
      api = createPersepolisScene(canvasRef.current, { onFail: () => setMode('static') });
      if (api) {
        sceneRef.current = api;
        setMode('webgl');
      }
    }, 60);
    return () => {
      window.clearTimeout(timer);
      api?.dispose();
      sceneRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (mode !== 'webgl') return undefined;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const scrollable = track.offsetHeight - window.innerHeight;
      const top = track.getBoundingClientRect().top;
      const value = scrollable > 0 ? Math.min(1, Math.max(0, -top / scrollable)) : 0;
      sceneRef.current?.setProgress(value);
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
  }, [mode]);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') navigate('/'); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  const activeScene = SCENES.find((scene) => progress >= scene.start - FADE && progress <= scene.end + FADE) || SCENES[0];

  return (
    <>
      <Seo
        title="تجربه سینمایی پرسپولیس"
        description="یک تجربه‌ی روایی و سه‌بعدی از میراث فرهنگی تا امکان‌های آینده؛ کانون نوین."
        noIndex
      />

      {mode === 'static' ? (
        <StaticFallback onExit={exit} />
      ) : (
        <div className="relative bg-navy-950">
          <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-white/10">
            <div
              className="h-full bg-gold-400 transition-[width] duration-150"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={exit}
              className="rounded-lg border border-white/25 bg-navy-950/50 px-3 py-1.5 text-caption font-semibold text-sand-100 backdrop-blur hover:bg-white/10"
            >
              رد کردن مقدمه و ورود به سایت
            </button>
            <span className="hidden text-caption text-sand-100/60 sm:block">
              برای حرکت بین صحنه‌ها اسکرول کنید · Esc برای خروج
            </span>
          </div>

          <div ref={trackRef} style={{ height: '520vh' }}>
            <div className="sticky top-0 h-dvh overflow-hidden">
              <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-navy-950/70" />

              {mode === 'loading' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy-950 text-sand-100">
                  <Loader2 className="size-6 animate-spin text-gold-400" aria-hidden="true" />
                  <p className="text-sm">در حال آماده‌سازی صحنه…</p>
                </div>
              )}

              {/* Scene 1 */}
              <SceneLayer opacity={opacityFor(progress, 0, 0.14)} align="items-center">
                <p className="eyebrow text-gold-300">{SCENES[0].eyebrow}</p>
                <h1 className="mt-4 max-w-3xl text-balance text-display-lg font-extrabold text-sand-50">
                  {SCENES[0].title}
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-9 text-sand-100/80">{SCENES[0].text}</p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button size="lg" variant="gold" onClick={exit}>
                    ورود به دنیای نوین
                    <ArrowLeft className="size-4" aria-hidden="true" />
                  </Button>
                  <Button size="lg" variant="onDark" onClick={exit}>رد کردن</Button>
                </div>
                <div className="mt-12 flex items-center gap-2 text-caption text-sand-100/55">
                  <ChevronDown className="size-4 animate-bounce" aria-hidden="true" />
                  برای ادامه اسکرول کنید
                </div>
              </SceneLayer>

              {/* Scene 2 */}
              <SceneLayer opacity={opacityFor(progress, 0.16, 0.38)} align="items-end pb-32 sm:pb-40">
                <div className="max-w-xl rounded-xl2 border border-white/10 bg-navy-950/55 p-6 backdrop-blur-sm sm:p-8">
                  <p className="eyebrow text-gold-300">{SCENES[1].eyebrow}</p>
                  <h2 className="mt-3 text-display font-extrabold text-sand-50">{SCENES[1].title}</h2>
                  <p className="mt-3 text-[1.0625rem] leading-8 text-sand-100/75">{SCENES[1].text}</p>
                </div>
              </SceneLayer>

              {/* Scene 3 */}
              <SceneLayer opacity={opacityFor(progress, 0.4, 0.62)} align="items-center">
                <div className="max-w-2xl">
                  <p className="eyebrow text-gold-300">{SCENES[2].eyebrow}</p>
                  <h2 className="mt-3 text-display font-extrabold text-sand-50">{SCENES[2].title}</h2>
                  <p className="mt-4 text-lg leading-9 text-sand-100/80">{SCENES[2].text}</p>
                </div>
              </SceneLayer>

              {/* Scene 4 */}
              <SceneLayer opacity={opacityFor(progress, 0.64, 0.82)} align="items-end pb-28 sm:pb-36">
                <div className="max-w-xl">
                  <p className="eyebrow text-gold-300">{SCENES[3].eyebrow}</p>
                  <h2 className="mt-3 text-display font-extrabold text-sand-50">{SCENES[3].title}</h2>
                  <p className="mt-3 text-[1.0625rem] leading-8 text-sand-100/75">{SCENES[3].text}</p>
                </div>
              </SceneLayer>

              {/* Scene 5 */}
              <SceneLayer opacity={opacityFor(progress, 0.84, 1)} align="items-center">
                <div className="rounded-xl2 border border-white/10 bg-navy-950/60 p-8 backdrop-blur-sm sm:p-10">
                  <p className="eyebrow text-gold-300">{SCENES[4].eyebrow}</p>
                  <h2 className="mt-3 text-display font-extrabold text-sand-50">{SCENES[4].title}</h2>
                  <p className="mt-3 text-[1.0625rem] leading-8 text-sand-100/75">{SCENES[4].text}</p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Button size="lg" variant="gold" onClick={exit}>ورود به سایت</Button>
                    <Button size="lg" variant="onDark" to="/events">مرور رویدادها</Button>
                    <Button size="lg" variant="ghost" className="text-sand-100 hover:bg-white/10" to="/courses">
                      دوره‌های آموزشی
                    </Button>
                  </div>
                </div>
              </SceneLayer>

              <ol className="absolute left-4 top-1/2 z-40 hidden -translate-y-1/2 gap-2 sm:flex sm:flex-col" aria-label="موقعیت صحنه">
                {SCENES.map((scene) => (
                  <li
                    key={scene.id}
                    aria-current={activeScene.id === scene.id ? 'true' : undefined}
                    className={cx(
                      'h-1.5 w-1.5 rounded-full transition-all',
                      activeScene.id === scene.id ? 'h-6 bg-gold-400' : 'bg-white/30',
                    )}
                  />
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
