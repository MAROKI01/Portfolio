import React from 'react';
import { FIELD_NOTES } from '../data/fieldNotes';
import { getProjectById } from '../data/projects';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Download } from 'lucide-react';

type SignalDot = { x: number; y: number; opacity: number; dx: number; dy: number };

function SignalField() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.closest('section');
    const context = canvas?.getContext('2d');
    if (!canvas || !hero || !context) return;

    const motion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let dots: SignalDot[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    let color = getComputedStyle(canvas).color;

    const draw = () => {
      frame = 0;
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      let settling = false;

      for (const dot of dots) {
        const x = pointer ? dot.x - pointer.x : 0;
        const y = pointer ? dot.y - pointer.y : 0;
        const distance = Math.hypot(x, y);
        const influence = pointer ? Math.max(0, 1 - distance / 112) ** 2 : 0;
        const targetX = (x / Math.max(12, distance)) * influence * 34;
        const targetY = (y / Math.max(12, distance)) * influence * 34;
        dot.dx += (targetX - dot.dx) * 0.23;
        dot.dy += (targetY - dot.dy) * 0.23;
        if (Math.abs(targetX - dot.dx) + Math.abs(targetY - dot.dy) > 0.06) {
          settling = true;
        } else {
          dot.dx = targetX;
          dot.dy = targetY;
        }

        const size = 2.7 + influence * 2.5;
        context.globalAlpha = Math.min(0.8, dot.opacity + influence * 0.58);
        context.beginPath();
        context.arc(dot.x + dot.dx, dot.y + dot.dy, size / 2, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      if (settling && motion.matches && !document.hidden) frame = requestAnimationFrame(draw);
    };

    const drawNow = () => {
      cancelAnimationFrame(frame);
      draw();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      pointer = null;
      dots = [];
      const step = width < 360 ? 11 : 13;
      // Three bands of dots resemble parallel signals passing through a system.
      for (let x = step; x < width - step; x += step) {
        const u = x / width;
        const center = height * (0.52 + 0.10 * Math.sin(u * 7) - 0.13 * u);
        const edge = Math.sin(Math.PI * u) ** 0.65;
        for (let y = step; y < height - step; y += step) {
          const position = (y - center) / height;
          const band = Math.min(Math.abs(position), Math.abs(position - 0.15), Math.abs(position + 0.15));
          if (band > 0.065 * edge) continue;
          const opacity = (0.15 + 0.25 * (1 - band / 0.065)) * edge;
          dots.push({ x, y, opacity, dx: 0, dy: 0 });
        }
      }
      drawNow();
    };

    const move = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const leave = () => {
      pointer = null;
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    };

    const resetMotion = () => {
      pointer = null;
      for (const dot of dots) dot.dx = dot.dy = 0;
      drawNow();
    };

    const sizeObserver = new ResizeObserver(resize);
    const themeObserver = new MutationObserver(() => {
      color = getComputedStyle(canvas).color;
      if (!frame) frame = requestAnimationFrame(draw);
    });
    sizeObserver.observe(canvas);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    motion.addEventListener('change', resetMotion);
    document.addEventListener('visibilitychange', resetMotion);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      themeObserver.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      motion.removeEventListener('change', resetMotion);
      document.removeEventListener('visibilitychange', resetMotion);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-signal-field
      className="pointer-events-none absolute inset-x-0 top-0 h-44 w-full text-[#0F6B61] opacity-50 dark:text-[#62D4C2] sm:opacity-70"
    />
  );
}

export const Hero: React.FC = () => {
  const [active, setActive] = React.useState(0);
  const [trace, setTrace] = React.useState(0);
  const note = FIELD_NOTES[active];
  const project = getProjectById(note.id);

  const selectProject = (index: number) => {
    setActive(index);
    setTrace(value => value + 1);
  };

  return (
    <section className="notes-hero">
      <div className="notes-hero-inner">
        <div className="notes-intro">
          <p className="notes-kicker"><span className="notes-brand-dot" aria-hidden="true" /> Applied AI Field Notes</p>
          <h1>AI &amp; data<br className="hidden sm:block" /> engineering<span>.</span></h1>
          <p className="notes-summary">I’m Noureddine Tahadout, a Master’s student in Rabat. I build AI systems you can see in action, from characters with memory to video you can search by time.</p>
          <div className="notes-actions">
            <a className="notes-button notes-primary" href="#work">See my work <ArrowUpRight size={17} aria-hidden="true" /></a>
            <a className="notes-button notes-secondary" href="/Noureddine_Tahadout_AI_PFE_2027_Updated.pdf" download="Noureddine_Tahadout_CV.pdf">Download CV <Download size={17} aria-hidden="true" /></a>
          </div>
          <p className="notes-availability">Available for a 2027 PFE internship</p>
        </div>

        <div className="notes-board" aria-label="Explore featured project workflows">
          <SignalField />
          <div className="notes-board-content">
            <p className="notes-kicker">How it works <span aria-hidden="true">/</span> Field notes</p>
            <div className="notes-switcher" role="group" aria-label="Choose a project">
              {FIELD_NOTES.map((entry, index) => (
                <button key={entry.id} type="button" aria-pressed={active === index} aria-controls="project-signal" onClick={() => selectProject(index)}>
                  {entry.label}
                </button>
              ))}
            </div>
            <div id="project-signal" aria-live="polite" aria-atomic="true">
              <ol key={trace} className={trace ? 'notes-flow is-active' : 'notes-flow'} aria-label={note.label + ' workflow'}>
                {note.steps.map((step, index) => (
                  <li key={step} style={{ '--step': index } as React.CSSProperties}>
                    <span className="notes-step" aria-hidden="true" />
                    <span className="notes-stage">{['Input', 'Process', 'Result'][index]}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <figure className={'notes-evidence notes-evidence-' + active}>
                {project?.image && <img src={project.image} alt={note.imageAlt} width="960" height="540" decoding="async" />}
                <figcaption>{note.figure}</figcaption>
              </figure>
              <Link className="notes-case-link" to={`/project/${note.id}`}>Read the {note.label} case study <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
