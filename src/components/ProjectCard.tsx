import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../data/projects';
import { getFieldNote } from '../data/fieldNotes';
import { GithubIcon } from './Icons';

interface ProjectCardProps {
  project: Project;
  index: number;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, index }) => {
  const formattedIndex = (index + 1).toString().padStart(2, '0');

  const note = getFieldNote(project.id);

  return (
    <Link
      to={`/project/${project.id}`}
      className="group relative rounded-2xl bg-white dark:bg-[#14211D] border border-black/10 dark:border-white/10 hover:border-teal-600/70 dark:hover:border-teal-600/70 transition-all duration-300 motion-safe:hover:-translate-y-1 shadow-sm hover:shadow-xl dark:shadow-none dark:hover:shadow-[0_0_30px_rgba(15,107,97,0.35)] flex flex-col justify-between h-full overflow-hidden"
    >
      {/* Background Radial Glow on Hover */}
      <div className="absolute inset-0 bg-gradient-to-b from-teal-100/30 dark:from-teal-950/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div>
        {/* Project Thumbnail / Technical Placeholder */}
        <div className="relative w-full h-52 sm:h-56 bg-neutral-100 dark:bg-[#0D1715] border-b border-black/10 dark:border-white/10 overflow-hidden">
          {project.image ? (
            <img
              src={project.image}
              alt={note?.imageAlt ?? project.title}
              loading="lazy"
              decoding="async"
              width="800"
              height="450"
              className={`w-full h-full ${project.id === "video-face-search" ? "bg-white object-contain" : "object-cover"} transition-transform duration-300 motion-safe:group-hover:scale-[1.02]`}
            />
          ) : (
            <div className="relative w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-neutral-100 via-neutral-200 to-teal-100 dark:from-[#0D1715] dark:via-[#14211D] dark:to-[#17372F] group-hover:scale-105 transition-transform duration-700">
              {/* Tech Line Grid Background */}
              <div className="absolute inset-0 tech-line-grid opacity-25 pointer-events-none" />
              
              {/* Subtle Red Center Glow */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,107,97,0.25)_0%,transparent_70%)] pointer-events-none" />

              {/* Top Bar of Placeholder */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono text-xs text-teal-600 dark:text-teal-500/80 tracking-widest uppercase border border-teal-300 dark:border-teal-900/50 bg-teal-50 dark:bg-teal-950/50 px-2.5 py-0.5">
                  SYS //{formattedIndex}
                </span>
                <span className="font-mono text-[10px] text-neutral-500 dark:text-white/30 tracking-widest uppercase">
                  {project.category.toUpperCase()}
                </span>
              </div>

              {/* Center Abstract Monogram / Index */}
              <div className="relative z-10 my-auto text-center">
                <span className="font-montserrat font-black text-5xl sm:text-6xl text-black/10 dark:text-white/10 group-hover:text-teal-500/20 transition-colors tracking-tighter">
                  {formattedIndex}
                </span>
                <div className="text-[11px] font-montserrat font-bold text-neutral-600 dark:text-white/40 tracking-[0.25em] uppercase mt-1">
                  {project.title}
                </div>
              </div>

              {/* Bottom Metadata */}
              <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-white/40 border-t border-black/10 dark:border-white/10 pt-2">
                <span>TECH_STACK // {project.technologies.length} DEPS</span>
                <span>STATUS: OPERATIONAL</span>
              </div>
            </div>
          )}

          {/* Floating Category Badge */}
          <div className="absolute top-4 left-4 z-20">
            <span className="bg-white/90 dark:bg-black/80 backdrop-blur-md border border-black/10 dark:border-white/15 px-3 py-1 font-montserrat font-semibold text-[10px] tracking-widest uppercase text-[#172822] dark:text-white/90 shadow-sm">
              {project.category === 'ai-data' ? 'AI & DATA' : 'SOFTWARE'}
            </span>
          </div>

          {/* Floating Action Arrow */}
          <div className="absolute bottom-4 right-4 z-20 w-9 h-9 bg-white/90 dark:bg-black/80 backdrop-blur-md border border-black/10 dark:border-white/20 group-hover:border-teal-500 flex items-center justify-center text-neutral-700 dark:text-white/80 group-hover:text-black dark:group-hover:text-white transition-all duration-300 shadow-sm">
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 sm:p-7">
          {/* Project Index + Title */}
          <div className="flex items-baseline gap-3 mb-3">
            <span className="font-mono text-xs font-bold text-teal-600 dark:text-teal-500 tracking-wider">
              {formattedIndex}.
            </span>
            <h3 className="font-montserrat font-extrabold text-xl text-[#172822] dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors uppercase tracking-tight">
              {project.title}
            </h3>
          </div>

          {/* Repository Tag */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-white/40 font-mono mb-4">
            <GithubIcon className="w-3.5 h-3.5" />
            <span className="truncate">{note?.roleLabel ?? project.repository}</span>
          </div>

          {/* Short Description */}
          <p className="font-montserrat text-sm text-neutral-600 dark:text-white/70 leading-relaxed mb-6 line-clamp-3">
            {project.shortDescription}
          </p>
        </div>
      </div>

      {/* Footer Technologies Pills */}
      <div className="p-6 sm:p-7 pt-0 border-t border-black/10 dark:border-white/10 mt-auto">
        <div className="flex flex-wrap gap-1.5 pt-4">
          {project.technologies.slice(0, 4).map((tech, idx) => (
            <span
              key={idx}
              className="text-[11px] font-montserrat font-medium text-neutral-700 dark:text-white/60 bg-neutral-100 dark:bg-white/5 border border-black/10 dark:border-white/10 group-hover:border-teal-900/40 transition-colors px-2 py-0.5"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 4 && (
            <span className="text-[11px] font-montserrat font-medium text-teal-700 dark:text-teal-400/80 bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900/30 px-2 py-0.5">
              +{project.technologies.length - 4}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
