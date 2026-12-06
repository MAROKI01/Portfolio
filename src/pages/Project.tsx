import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProjectById } from '../data/projects';
import { getFieldNote } from '../data/fieldNotes';
import { ProjectHero } from '../components/ProjectHero';
import { ProjectDetails } from '../components/ProjectDetails';
import { ArrowLeft } from 'lucide-react';

import { SEO } from '../components/SEO';

export const Project: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [projectId]);

  const project = projectId ? getProjectById(projectId) : undefined;

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0D1715] text-white flex flex-col items-center justify-center p-6 text-center">
        <SEO title="Project Not Found | Noureddine Tahadout" />
        <h1 className="font-montserrat font-black text-4xl sm:text-5xl text-white mb-4">
          PROJECT NOT FOUND
        </h1>
        <p className="font-montserrat text-sm text-white/60 mb-8 max-w-md">
          The project repository standard you are searching for does not exist in Noureddine's portfolio database.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-teal-900 border border-teal-500 text-white px-6 py-3 font-montserrat font-semibold text-xs tracking-widest uppercase hover:bg-teal-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>RETURN TO HOME</span>
        </Link>
      </div>
    );
  }

  const note = getFieldNote(project.id);

  return (
    <div className="w-full bg-[#0D1715] text-white min-h-screen">
      <SEO
        title={`${project.title} - ${project.shortDescription} | Noureddine Tahadout`}
        description={project.description.length > 155 ? `${project.description.slice(0, 155)}...` : project.description}
        canonical={`https://noureddinetahadout.vercel.app/project/${project.id}`}
        ogImage={project.image || "/images/cub3d.jpg"}
      />

      {/* 1. Project Hero Header */}
      {note ? (
        <>
          <section className="notes-hero">
            <div className="notes-hero-inner">
              <div className="notes-intro">
                <Link to="/" className="notes-case-link"><ArrowLeft size={15} aria-hidden="true" /> Back to portfolio</Link>
                <p className="notes-kicker"><span className="notes-brand-dot" aria-hidden="true" /> Applied AI Field Notes</p>
                <h1>{note.label}<span>.</span></h1>
                <p className="notes-summary">{note.overview}</p>
                <div className="notes-actions">
                  <a className="notes-button notes-primary" href={project.githubUrl} target="_blank" rel="noreferrer">View source code</a>
                  <a className="notes-button notes-secondary" href="#case-brief">What I built</a>
                </div>
              </div>
              <figure className={`notes-evidence ${note.id === "video-face-search" ? "notes-evidence-1" : ""}`}>
                <img src={project.image} alt={note.imageAlt} width="960" height="540" decoding="async" />
                <figcaption>{note.figure}</figcaption>
              </figure>
            </div>
          </section>
          <section className="notes-brief scroll-mt-24" id="case-brief" aria-label="Case study at a glance">
            <div className="notes-brief-inner">
              <article><h2>What it does</h2><p>{note.overview}</p></article>
              <article><h2>What I built</h2><p>{note.contribution}</p></article>
              <article><h2>See the work</h2><p>{note.steps.join(' → ')}</p><a className="notes-case-link" href={note.evidence} target="_blank" rel="noreferrer">{note.evidenceLabel}</a></article>
            </div>
          </section>
        </>
      ) : <ProjectHero project={project} />}

      {/* 2. Detailed Technical Breakdown */}
      <ProjectDetails project={project} />
    </div>
  );
};
