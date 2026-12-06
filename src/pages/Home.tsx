import React, { useState } from 'react';
import { Hero } from '../components/Hero';
import { CategoryCard } from '../components/CategoryCard';
import { ProjectCard } from '../components/ProjectCard';
import { AcademicTimeline } from '../components/AcademicTimeline';
import { SEO } from '../components/SEO';
import { PROJECTS } from '../data/projects';
import { getFieldNote } from '../data/fieldNotes';
import { Brain, Database, Sparkles, Cpu, Code2, Terminal, Layers, Network, Server } from 'lucide-react';

export const Home: React.FC = () => {
  const [filter, setFilter] = useState<'featured' | 'all' | 'ai-data' | 'software-engineering'>('featured');

  const filteredProjects = filter === 'all' 
    ? PROJECTS 
    : PROJECTS.filter(p => filter === 'featured' ? Boolean(getFieldNote(p.id)) : p.category === filter);

  const aiDataCount = PROJECTS.filter(p => p.category === 'ai-data').length;
  const softwareCount = PROJECTS.filter(p => p.category === 'software-engineering').length;

  const AREAS = [
    { title: "Machine Learning", desc: "Classification, model evaluation, graph neural networks and PyTorch." },
    { title: "Generative AI & NLP", desc: "Mistral AI, LangGraph, LangChain and text classification." },
    { title: "Computer Vision", desc: "MediaPipe, OpenCV and real-time video analysis." },
    { title: "Data Engineering", desc: "Hadoop, HDFS, YARN, MapReduce and Spark." }
  ];

  return (
    <div className="w-full bg-[#F7F5EF] dark:bg-[#0D1715] text-[#172822] dark:text-white transition-colors duration-300">
      <SEO
        title="Noureddine Tahadout | AI & Data Engineering"
        description="AI and data engineering portfolio of Noureddine Tahadout, Master's student seeking a PFE internship in 2027."
        canonical="https://noureddinetahadout.vercel.app"
      />

      {/* 1. CINEMATIC HERO */}
      <Hero />

      {/* 4. SELECTED PROJECTS GRID SECTION */}
      <section id="work" className="scroll-mt-24 relative w-full bg-[#F7F5EF] dark:bg-[#0D1715] py-14 sm:py-16 lg:py-20 border-t border-black/10 dark:border-white/10 px-6 sm:px-10 lg:px-16">
        <div className="max-w-6xl mx-auto space-y-8 sm:space-y-10">
          {/* Header & Filter Controls */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-black/10 dark:border-white/10 pb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-teal-600" />
                <span className="font-montserrat font-extrabold text-xs sm:text-sm text-teal-700 dark:text-teal-500 tracking-[0.25em] uppercase">
                  01 / SELECTED WORK
                </span>
              </div>
              <h2 className="font-montserrat font-black text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-[#172822] dark:text-white">
                FEATURED PROJECTS
              </h2>
              <p className="font-montserrat text-sm text-neutral-600 dark:text-white/60 max-w-xl">
                Start with two AI projects, or explore the rest of my engineering work.
              </p>
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
              <button
                type="button"
                aria-pressed={filter === 'featured'}
                onClick={() => setFilter('featured')}
                className={`font-semibold text-xs tracking-wider uppercase rounded-lg px-4 py-3 border transition-colors ${filter === 'featured' ? 'bg-teal-700 border-teal-700 text-white' : 'bg-white dark:bg-[#14211D] border-black/10 dark:border-white/20'}`}
              >Selected (2)</button>
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`font-montserrat font-semibold text-xs tracking-widest uppercase rounded-lg px-4 py-3 border transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-teal-900 border-teal-500 text-white shadow-md'
                    : 'bg-white dark:bg-[#14211D] border-black/10 dark:border-white/12 text-neutral-700 dark:text-white/60 hover:text-black dark:hover:text-white hover:border-black/30 dark:hover:border-white/30'
                }`}
              >
                ALL ({PROJECTS.length})
              </button>

              <button
                type="button"
                aria-pressed={filter === 'ai-data'}
                onClick={() => setFilter('ai-data')}
                className={`font-montserrat font-semibold text-xs tracking-widest uppercase rounded-lg px-4 py-3 border transition-colors cursor-pointer ${
                  filter === 'ai-data'
                    ? 'bg-teal-900 border-teal-500 text-white shadow-md'
                    : 'bg-white dark:bg-[#14211D] border-black/10 dark:border-white/12 text-neutral-700 dark:text-white/60 hover:text-black dark:hover:text-white hover:border-black/30 dark:hover:border-white/30'
                }`}
              >
                AI &amp; DATA ({aiDataCount})
              </button>

              <button
                type="button"
                aria-pressed={filter === 'software-engineering'}
                onClick={() => setFilter('software-engineering')}
                className={`font-montserrat font-semibold text-xs tracking-widest uppercase rounded-lg px-4 py-3 border transition-colors cursor-pointer ${
                  filter === 'software-engineering'
                    ? 'bg-teal-900 border-teal-500 text-white shadow-md'
                    : 'bg-white dark:bg-[#14211D] border-black/10 dark:border-white/12 text-neutral-700 dark:text-white/60 hover:text-black dark:hover:text-white hover:border-black/30 dark:hover:border-white/30'
                }`}
              >
                SOFTWARE ({softwareCount})
              </button>
            </div>
          </div>

          {/* Project Grid */}
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${filter === "featured" ? "" : "lg:grid-cols-3"}`} data-work-grid>
            {filteredProjects.map((project, idx) => (
              <ProjectCard key={project.id} project={project} index={idx} />
            ))}
          </div>
        </div>
      </section>
      {/* 3. WHAT I BUILD SECTION */}
      <section className="relative w-full bg-[#F7F5EF] dark:bg-[#0D1715] py-20 sm:py-24 lg:py-32 border-t border-black/10 dark:border-white/10 px-6 sm:px-10 lg:px-16 overflow-hidden">
        {/* Subtle Atmospheric Red Backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-teal-200/20 dark:bg-teal-950/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute inset-0 tech-line-grid opacity-15 pointer-events-none" />

        <div className="max-w-7xl mx-auto space-y-12 sm:space-y-16 relative z-10">
          {/* Section Header */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
              <span className="font-montserrat font-extrabold text-xs sm:text-sm text-teal-700 dark:text-teal-500 tracking-[0.25em] uppercase">
                ENGINEERING &amp; DESIGN DISCIPLINES
              </span>
            </div>
            <h2 className="font-montserrat font-black text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-[#172822] dark:text-white">
              WHAT I BUILD
            </h2>
            <p className="font-montserrat text-sm sm:text-base text-neutral-600 dark:text-white/60 max-w-2xl">
              Two core disciplines created by Noureddine Tahadout. Focused on raw execution, low-level precision, and intelligent system design.
            </p>
          </div>

          {/* Two Large Category Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
            {/* Card 1: AI & DATA */}
            <CategoryCard
              id="ai-data"
              badgeIndex="01"
              title="AI & DATA"
              subtitle="INTELLIGENT SYSTEMS & EXPERIMENTS"
              description="Intelligent systems, computer vision engines, deep embedding search, autonomous LLM agents, and AI-powered data pipelines."
              highlights={["Artificial Intelligence", "Machine Learning", "Computer Vision", "LLMs", "Intelligent Agents", "Vector Search"]}
              icons={[Brain, Database, Sparkles, Cpu]}
              projectCount={aiDataCount}
              linkTo="/category/ai-data"
            />

            {/* Card 2: SOFTWARE ENGINEERING */}
            <CategoryCard
              id="software-engineering"
              badgeIndex="02"
              title="SOFTWARE ENGINEERING"
              subtitle="SYSTEMS, NETWORKING & ALGORITHMS"
              description="Systems programming in C and C++, backend networking servers, graphics engines, concurrent synchronization, and full-stack applications."
              highlights={["C", "C++", "Backend Sockets", "Networking", "Algorithms", "Concurrency", "Graphics Engine"]}
              icons={[Code2, Terminal, Layers, Network, Server, Cpu]}
              projectCount={softwareCount}
              linkTo="/category/software-engineering"
            />
          </div>
        </div>
      </section>

      {/* 2. ABOUT NOUREDDINE TAHADOUT & ACADEMIC PARCOURS */}
      <section id="about" className="relative w-full bg-white dark:bg-[#14211D] py-20 sm:py-24 lg:py-32 border-t border-black/10 dark:border-white/10 px-6 sm:px-10 lg:px-16 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-teal-600 to-transparent opacity-60" />
        <div className="max-w-7xl mx-auto space-y-20 relative z-10">
          {/* Top Biography Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
                <span className="font-montserrat font-extrabold text-xs sm:text-sm text-teal-700 dark:text-teal-500 tracking-[0.25em] uppercase">
                  BIOGRAPHY &amp; PROFILE
                </span>
              </div>
              <h2 className="font-montserrat font-black text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-[#172822] dark:text-white">
                ABOUT NOUREDDINE TAHADOUT
              </h2>
              <p className="font-montserrat text-base sm:text-lg text-neutral-800 dark:text-white/80 leading-relaxed">
                I am <span className="text-black dark:text-white font-bold">Noureddine Tahadout</span>, a Master's student in Intelligent Processing Systems and software engineering student at 1337, seeking a PFE internship in AI and data engineering in 2027.
              </p>
              <p className="font-montserrat text-sm sm:text-base text-neutral-600 dark:text-white/60 leading-relaxed">
                My projects explore machine learning, graph neural networks, generative AI, NLP and computer vision, supported by a foundation in software engineering.
              </p>
            </div>

            <div className="lg:col-span-6 bg-[#F7F5EF] dark:bg-[#0D1715] border border-black/10 dark:border-white/12 p-8 sm:p-10 border-l-4 border-l-teal-600 space-y-6 shadow-md">
              <h3 className="font-montserrat font-extrabold text-xs text-teal-700 dark:text-teal-400 tracking-widest uppercase">
                ENGINEERING PROFILE
              </h3>
              <div className="grid grid-cols-2 gap-6 text-xs font-montserrat">
                <div>
                  <div className="text-neutral-500 dark:text-white/40 uppercase font-semibold">FULL NAME</div>
                  <div className="text-[#172822] dark:text-white font-bold mt-1">Noureddine Tahadout</div>
                </div>
                <div>
                  <div className="text-neutral-500 dark:text-white/40 uppercase font-semibold">ROLE</div>
                  <div className="text-[#172822] dark:text-white font-bold mt-1">AI &amp; Data Engineering</div>
                </div>
                <div>
                  <div className="text-neutral-500 dark:text-white/40 uppercase font-semibold">LOCATION</div>
                  <div className="text-[#172822] dark:text-white font-bold mt-1">Morocco</div>
                </div>
                <div>
                  <div className="text-neutral-500 dark:text-white/40 uppercase font-semibold">LANGUAGES &amp; STACK</div>
                  <div className="text-[#172822] dark:text-white font-bold mt-1">C, C++, Python, TypeScript, React</div>
                </div>
              </div>

              <div className="pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs font-mono text-neutral-500 dark:text-white/50">
                <span>IDENTITY: NOUREDDINE TAHADOUT</span>
                <span>PFE 2027</span>
              </div>
            </div>
          </div>

          {/* Academic Journey Timeline */}
          <AcademicTimeline />

          {/* Areas Grid */}
          <div className="space-y-8 pt-12 border-t border-black/10 dark:border-white/10">
            <h3 className="font-montserrat font-extrabold text-xl sm:text-2xl text-[#172822] dark:text-white uppercase tracking-tight">
              CORE AREAS OF EXPERTISE
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {AREAS.map((area, idx) => (
                <div
                  key={idx}
                  className="bg-[#F7F5EF] dark:bg-[#0D1715] border border-black/10 dark:border-white/10 hover:border-teal-600/40 p-6 transition-all duration-300 group shadow-sm"
                >
                  <div className="font-mono text-xs text-teal-600 dark:text-teal-500 font-bold mb-3">
                    0{idx + 1}.
                  </div>
                  <h4 className="font-montserrat font-bold text-base text-[#172822] dark:text-white uppercase tracking-tight mb-2 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                    {area.title}
                  </h4>
                  <p className="font-montserrat text-xs text-neutral-600 dark:text-white/60 leading-relaxed">
                    {area.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
