import React from 'react';
import { PROJECTS } from '../data/projects';
import { Link } from 'react-router-dom';
import { Cpu, ArrowUpRight, ArrowDown, Mail, Download } from 'lucide-react';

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
      className="pointer-events-none absolute right-0 top-[42%] h-[42%] w-[82%] -translate-y-1/2 text-[#0F6B61] opacity-20 dark:text-[#62D4C2] sm:w-[60%] lg:right-[4%] lg:top-[43%] lg:h-[64%] lg:w-[45%] lg:opacity-100"
    />
  );
}

export const Hero: React.FC = () => {
  const scrollToWork = () => {
    const workElem = document.getElementById('work');
    if (workElem) {
      workElem.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  const STATS = [
    { value: String(PROJECTS.length), label: "Projects" },
    { value: String(PROJECTS.filter(p => p.category === "ai-data").length), label: "AI / Data Projects" },
    { value: String(PROJECTS.filter(p => p.category === "software-engineering").length), label: "Software & Systems Projects" },
  ];

  return (
    <section 
      className="relative min-h-[90vh] lg:min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#F8F9FA] dark:bg-[#050505] text-[#0F0F12] dark:text-white pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-12 transition-colors duration-300"
    >
      {/* Background Canvas */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-[#F8F9FA] via-red-50/50 to-[#F8F9FA] dark:from-[#050505] dark:via-[#120306] dark:to-[#050505]">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-red-200/30 dark:bg-red-950/25 rounded-full blur-[140px]" />
        </div>

        {/* Subtle Tech Grid Lines */}
        <div className="absolute inset-0 tech-line-grid opacity-15 pointer-events-none" />
      </div>

      <SignalField />

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 lg:px-16 my-auto">
        {/* Tagline */}
        <div className="animate-fade-up motion-reduce:!animate-none motion-reduce:!opacity-100 flex flex-wrap items-center justify-between gap-4 mb-4 sm:mb-6">
          <div className="flex items-center gap-3 text-neutral-700 dark:text-white/70 text-xs sm:text-sm font-montserrat font-medium tracking-[0.3em] uppercase">
            <div className="p-1.5 rounded bg-red-100 dark:bg-red-950/60 border border-red-300 dark:border-red-500/40 text-red-700 dark:text-red-400">
              <Cpu className="w-4 h-4" />
            </div>
            <span className="font-bold text-[#0F0F12] dark:text-white tracking-widest">NOUREDDINE TAHADOUT</span>
            <span aria-hidden="true" className="shrink-0 h-2 w-2 rounded-full bg-[#0F6B61] dark:bg-[#62D4C2]" />
            <span>AI &amp; DATA ENGINEERING</span>
          </div>

        </div>

        <p className="mb-4 text-xs font-semibold tracking-widest uppercase text-red-700 dark:text-red-400">Available for PFE 2027</p>
        {/* Main Heading */}
        <h1 className="animate-fade-up-delay-1 motion-reduce:!animate-none motion-reduce:!opacity-100 font-montserrat font-black uppercase leading-[0.9] tracking-[-0.04em] text-[clamp(2.5rem,6.5vw,5.2rem)] text-[#0F0F12] dark:text-white mb-4 sm:mb-6 max-w-5xl">
          <span className="sr-only">Noureddine Tahadout — AI &amp; Data Engineering</span>
          BUILD.
          <br />
          THINK.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0F0F12] via-neutral-800 to-red-600 dark:from-white dark:via-white dark:to-red-500">
            ENGINEER.
          </span>
        </h1>

        {/* Description */}
        <p className="animate-fade-up-delay-2 motion-reduce:!animate-none motion-reduce:!opacity-100 font-montserrat text-sm sm:text-base text-neutral-600 dark:text-white/60 leading-relaxed max-w-lg mb-6 sm:mb-8">
          Master’s student building intelligent systems through machine learning, generative AI, computer vision and data engineering.
        </p>

        {/* CTA & Projects Badge */}
        <div className="animate-fade-up-delay-3 motion-reduce:!animate-none motion-reduce:!opacity-100 flex flex-wrap items-center gap-4 sm:gap-6 mb-8 lg:mb-10">
          <button
            onClick={scrollToWork}
            className="bg-red-900 hover:bg-red-800 text-white px-7 py-3.5 font-montserrat font-semibold text-xs sm:text-sm tracking-widest uppercase transition-all duration-300 hover:shadow-[0_0_30px_rgba(178,31,53,0.5)] flex items-center gap-3 border border-red-500/40 group cursor-pointer pointer-events-auto"
          >
            <span>EXPLORE AI PROJECTS</span>
            <ArrowUpRight className="w-4 h-4 text-white group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>

          <a
            href="/Noureddine_Tahadout_AI_PFE_2027_Updated.pdf"
            download="Noureddine_Tahadout_CV.pdf"
            className="bg-white dark:bg-[#0A0A0A] hover:bg-neutral-100 dark:hover:bg-red-950/40 text-[#0F0F12] dark:text-white border border-black/10 dark:border-white/20 hover:border-red-500 px-7 py-3.5 font-montserrat font-semibold text-xs sm:text-sm tracking-widest uppercase transition-all duration-300 shadow-sm flex items-center gap-2.5 group pointer-events-auto"
          >
            <Download className="w-4 h-4 text-red-600 dark:text-red-500 group-hover:translate-y-0.5 transition-transform" aria-hidden="true" />
            <span>DOWNLOAD CV</span>
          </a>

          {/* Contact Button taking visitor to Contact Page */}
          <Link
            to="/contact"
            className="bg-white dark:bg-[#0A0A0A] hover:bg-neutral-100 dark:hover:bg-red-950/40 text-[#0F0F12] dark:text-white border border-black/10 dark:border-white/20 hover:border-red-500 px-7 py-3.5 font-montserrat font-semibold text-xs sm:text-sm tracking-widest uppercase transition-all duration-300 shadow-sm flex items-center gap-2.5 group pointer-events-auto"
          >
            <Mail className="w-4 h-4 text-red-600 dark:text-red-500 group-hover:scale-110 transition-transform" />
            <span>CONTACT ME</span>
          </Link>

          <div className="flex flex-col border-l-2 border-red-600 dark:border-red-800/60 pl-6 py-0.5 font-montserrat">
            <span className="text-xs font-bold tracking-widest text-[#0F0F12] dark:text-white uppercase">{PROJECTS.length} PROJECTS</span>
            <span className="text-[11px] font-medium tracking-wider text-neutral-500 dark:text-white/50 uppercase mt-0.5">
              AI • SOFTWARE • SYSTEMS
            </span>
          </div>
        </div>

        {/* Technical Stats Grid */}
        <div className="animate-fade-up-delay-4 motion-reduce:!animate-none motion-reduce:!opacity-100 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 pt-6 border-t border-black/10 dark:border-white/10 max-w-3xl">
          {STATS.map((stat, idx) => (
            <div 
              key={idx} 
              className="bg-white/90 dark:bg-[#0A0A0A]/95 border border-black/10 dark:border-white/10 p-4 sm:p-5 hover:border-red-600 dark:hover:border-red-900/60 transition-all duration-300 group shadow-sm dark:shadow-none"
            >
              <div className="font-montserrat font-black text-2xl sm:text-3xl text-[#0F0F12] dark:text-white group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors tracking-tight">
                {stat.value}
              </div>
              <div className="font-montserrat font-semibold text-[11px] text-neutral-500 dark:text-white/60 tracking-wider uppercase mt-1.5">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 lg:px-16 pt-6 flex items-center justify-between text-xs text-neutral-500 dark:text-white/40 font-montserrat tracking-widest uppercase">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse motion-reduce:animate-none" />
          <span>BASED IN ENGINEERING &amp; SYSTEMS</span>
        </div>
        <button 
          onClick={scrollToWork}
          className="flex items-center gap-2 hover:text-black dark:hover:text-white transition-colors cursor-pointer pointer-events-auto"
        >
          <span>SCROLL DOWN</span>
          <ArrowDown className="w-4 h-4 text-red-500 animate-bounce motion-reduce:animate-none" />
        </button>
      </div>
    </section>
  );
};
