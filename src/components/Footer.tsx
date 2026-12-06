import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowUpRight, Cpu } from 'lucide-react';
import { GithubIcon, LinkedinIcon, WhatsappIcon } from './Icons';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative w-full bg-[#F0F1F5] dark:bg-[#0D1715] text-[#172822] dark:text-white border-t border-black/10 dark:border-white/10 pt-16 sm:pt-20 pb-12 px-6 sm:px-10 lg:px-16 overflow-hidden transition-colors duration-300">
      {/* Dark Red Atmospheric Ambient Background */}
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-200/30 dark:bg-teal-950/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 tech-line-grid opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        {/* Top Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 border-b border-black/10 dark:border-white/10 pb-12">
          {/* Brand Column */}
          <div className="md:col-span-6 space-y-4">
            <Link 
              to="/" 
              className="font-montserrat font-black text-2xl sm:text-3xl tracking-wider text-[#172822] dark:text-white uppercase flex items-baseline gap-1.5 group hover:text-teal-600 dark:hover:text-teal-400 transition-colors w-fit"
            >
              <span>NOUREDDINE</span>
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-teal-600 shadow-[0_0_10px_#0F6B61] group-hover:scale-125 transition-transform shrink-0" />
            </Link>
            <p className="font-montserrat font-semibold text-xs sm:text-sm text-teal-700 dark:text-teal-500 tracking-[0.25em] uppercase flex items-center gap-2">
              <Cpu className="w-4 h-4 text-teal-600 dark:text-teal-500" />
              <span>SOFTWARE ENGINEER • AI &amp; DATA</span>
            </p>
            <p className="font-montserrat text-sm text-neutral-600 dark:text-white/60 leading-relaxed max-w-md pt-2">
              Architecting high-performance software systems, computer vision engines, and intelligent agent workflows with relentless focus on engineering quality.
            </p>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="font-montserrat font-extrabold text-xs text-[#172822] dark:text-white uppercase tracking-widest border-b border-black/10 dark:border-white/10 pb-2">
              NAVIGATION
            </h4>
            <ul className="space-y-2.5 font-montserrat text-xs text-neutral-600 dark:text-white/60 tracking-wider uppercase">
              <li>
                <a href="/#about" className="hover:text-black dark:hover:text-white transition-colors hover:translate-x-1 inline-block">
                  ABOUT NOUREDDINE TAHADOUT
                </a>
              </li>
              <li>
                <Link to="/" className="hover:text-black dark:hover:text-white transition-colors hover:translate-x-1 inline-block">
                  PORTFOLIO &amp; WORK
                </Link>
              </li>
              <li>
                <Link to="/category/ai-data" className="hover:text-black dark:hover:text-white transition-colors hover:translate-x-1 inline-block">
                  AI &amp; DATA ENGINEERING
                </Link>
              </li>
              <li>
                <Link to="/category/software-engineering" className="hover:text-black dark:hover:text-white transition-colors hover:translate-x-1 inline-block">
                  SOFTWARE ENGINEERING
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-black dark:hover:text-white transition-colors hover:translate-x-1 inline-block text-teal-600 dark:text-teal-400 font-bold">
                  CONTACT NOUREDDINE TAHADOUT →
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Column */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="font-montserrat font-extrabold text-xs text-[#172822] dark:text-white uppercase tracking-widest border-b border-black/10 dark:border-white/10 pb-2">
              CONNECT
            </h4>
            <div className="flex flex-col space-y-2.5 font-montserrat text-xs tracking-widest uppercase">
              <a
                href="https://www.linkedin.com/in/noureddine-tahadout-7465b51bb/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect with Noureddine Tahadout on LinkedIn"
                className="flex items-center justify-between p-2.5 border border-black/10 dark:border-white/10 bg-white dark:bg-[#14211D] hover:border-teal-500/50 hover:bg-teal-50 dark:hover:bg-teal-950/20 text-neutral-800 dark:text-white/80 hover:text-black dark:hover:text-white transition-all group shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <LinkedinIcon className="w-4 h-4 text-teal-600 dark:text-teal-500" />
                  <span>LINKEDIN</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 dark:text-white/40 group-hover:text-black dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>

              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=ntahadout@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Send email to Noureddine Tahadout"
                className="flex items-center justify-between p-2.5 border border-black/10 dark:border-white/10 bg-white dark:bg-[#14211D] hover:border-teal-500/50 hover:bg-teal-50 dark:hover:bg-teal-950/20 text-neutral-800 dark:text-white/80 hover:text-black dark:hover:text-white transition-all group shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-teal-600 dark:text-teal-500" />
                  <span>EMAIL (GMAIL)</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 dark:text-white/40 group-hover:text-black dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>

              <a
                href="https://wa.me/212623219055"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Noureddine Tahadout on WhatsApp"
                className="flex items-center justify-between p-2.5 border border-black/10 dark:border-white/10 bg-white dark:bg-[#14211D] hover:border-teal-500/50 hover:bg-teal-50 dark:hover:bg-teal-950/20 text-neutral-800 dark:text-white/80 hover:text-black dark:hover:text-white transition-all group shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <WhatsappIcon className="w-4 h-4 text-teal-600 dark:text-teal-500" />
                  <span>WHATSAPP</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 dark:text-white/40 group-hover:text-black dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>

              <a
                href="https://github.com/MAROKI01"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View Noureddine Tahadout GitHub profile"
                className="flex items-center justify-between p-2.5 border border-black/10 dark:border-white/10 bg-white dark:bg-[#14211D] hover:border-teal-500/50 hover:bg-teal-50 dark:hover:bg-teal-950/20 text-neutral-800 dark:text-white/80 hover:text-black dark:hover:text-white transition-all group shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <GithubIcon className="w-4 h-4 text-teal-600 dark:text-teal-500" />
                  <span>GITHUB</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 dark:text-white/40 group-hover:text-black dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-montserrat text-neutral-500 dark:text-white/40 uppercase tracking-widest">
          <div>
            &copy; 2026 NOUREDDINE TAHADOUT. ALL RIGHTS RESERVED.
          </div>
          <button
            onClick={scrollToTop}
            className="hover:text-black dark:hover:text-white transition-colors flex items-center gap-2 cursor-pointer border border-black/10 dark:border-white/10 px-3 py-1.5 bg-white dark:bg-[#14211D] shadow-sm"
          >
            <span>BACK TO TOP</span>
            <span className="text-teal-600 dark:text-teal-500 font-bold">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
