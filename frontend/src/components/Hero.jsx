import { useEffect, useRef, useState } from 'react';
import { BellRingingIcon, CheckCircleIcon, LightningIcon, PauseIcon, PlayIcon, ShuffleIcon, WarningIcon } from '@phosphor-icons/react';
import { hero, scenes } from '../content.js';
import { prefersReducedMotion } from '../lib/motion.js';

const STEP_ICONS = { stopped: WarningIcon, rerouted: ShuffleIcon, notified: BellRingingIcon, running: CheckCircleIcon };
const STEPS = Object.keys(STEP_ICONS);

export default function Hero() {
  const canvasRef = useRef(null);
  const labelRefs = useRef([]);
  const stageRef = useRef(null);
  const touched = useRef(false);
  const [sceneId, setSceneId] = useState('garments');
  const [labels, setLabels] = useState([]);
  const [status, setStatus] = useState('loading'); // loading, ready, failed
  const [reached, setReached] = useState([]);
  const [paused, setPaused] = useState(prefersReducedMotion);

  const scene = scenes.find((item) => item.id === sceneId);
  const busy = reached.length > 0 && !reached.includes('running');

  // The 3D code loads once the page is idle, so text and buttons are usable straight away.
  useEffect(() => {
    let stage;
    let cancelled = false;
    let idle;
    const start = () =>
      import('../three/stage.js')
        .then(({ createStage }) => {
          if (cancelled) return;
          stage = createStage(canvasRef.current, {
            reducedMotion: prefersReducedMotion(),
            onLabels: (points) =>
              points.forEach(([x, y], i) => {
                const label = labelRefs.current[i];
                const next = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
                if (label && label.style.transform !== next) label.style.transform = next;
              }),
            onPhase: (id) => setReached((current) => (id === 'stopped' ? ['stopped'] : [...current, id])),
          });
          stageRef.current = stage;
          setLabels(stage.labels());
          setStatus('ready');
        })
        .catch(() => setStatus('failed')); // No WebGL: the still picture stays in place.
    if (window.requestIdleCallback) idle = window.requestIdleCallback(start, { timeout: 1200 });
    else idle = window.setTimeout(start, 300);

    const onMove = (e) => stage?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      window.removeEventListener('pointermove', onMove);
      stage?.dispose();
    };
  }, []);

  // Until the visitor takes over, tour the industries: show each problem once, then move on.
  useEffect(() => {
    if (status !== 'ready' || paused || touched.current) return undefined;
    const done = reached.includes('running');
    if (reached.length && !done) return undefined;
    const timer = window.setTimeout(() => {
      if (touched.current || window.scrollY > 400) return;
      if (done) select(scenes[(scenes.indexOf(scene) + 1) % scenes.length].id);
      else stageRef.current.trigger();
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [status, paused, reached, scene]); // eslint-disable-line react-hooks/exhaustive-deps

  function select(id) {
    if (id === sceneId || !stageRef.current) return;
    setReached([]);
    setSceneId(id);
    stageRef.current.show(id);
    setLabels(stageRef.current.labels());
  }

  function togglePause() {
    touched.current = true;
    stageRef.current?.setPaused(!paused);
    setPaused(!paused);
  }

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title">
            {hero.title}
          </h1>
          <p className="hero__lede">{hero.lede}</p>
          <div className="hero__actions">
            <a className="btn btn--gold btn--lg" href="#contact">
              {hero.primary}
            </a>
            <a className="btn btn--on-dark btn--lg" href="#work">
              {hero.secondary}
            </a>
          </div>
        </div>

        <div className={`hero__scene${status === 'ready' ? ' is-ready' : ''}`}>
          <img className="hero__poster" src="/assets/art/floor.webp" alt="" width="1300" height="1050" fetchPriority="high" />
          <canvas ref={canvasRef} role="img" aria-label={`Animated ${scene.label.toLowerCase()} scene. ${scene.idle} A spool of thread is connected to every station.`} />
          {labels.map((label, i) => (
            <span
              key={`${sceneId}-${label.text}`}
              ref={(node) => {
                labelRefs.current[i] = node;
              }}
              className={`hero__label${busy && label.alert ? ' is-stopped' : ''}`}
              aria-hidden="true"
            >
              {label.text}
            </span>
          ))}
        </div>

        {status !== 'failed' && (
          <div className="floor-panel">
            <div className="floor-panel__tabs" role="group" aria-label="Choose an industry">
              {scenes.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === sceneId}
                  onClick={() => {
                    touched.current = true;
                    select(id);
                  }}
                >
                  <Icon size={24} weight={id === sceneId ? 'fill' : 'regular'} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <ol className="floor-panel__log" aria-live={touched.current ? 'polite' : 'off'}>
              {reached.length ? (
                STEPS.filter((id) => reached.includes(id)).map((id) => {
                  const Icon = STEP_ICONS[id];
                  const [title, text] = scene.steps[id];
                  return (
                    <li key={id} className={`is-${id}`}>
                      <Icon size={22} weight="duotone" aria-hidden="true" />
                      <span>
                        <b>{title}</b>
                        <small>{text}</small>
                      </span>
                    </li>
                  );
                })
              ) : (
                <li key={sceneId} className="floor-panel__idle">
                  {scene.idle}
                </li>
              )}
            </ol>
            <div className="floor-panel__controls">
              <button
                type="button"
                className="floor-panel__action"
                disabled={status !== 'ready' || busy}
                onClick={() => {
                  touched.current = true;
                  stageRef.current?.trigger();
                }}
              >
                <LightningIcon size={17} weight="fill" aria-hidden="true" />
                {scene.action}
              </button>
              <button type="button" className="floor-panel__pause" onClick={togglePause} aria-label={paused ? 'Play animation' : 'Pause animation'}>
                {paused ? <PlayIcon size={17} weight="fill" aria-hidden="true" /> : <PauseIcon size={17} weight="fill" aria-hidden="true" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
