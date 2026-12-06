import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Sun, Moon } from 'lucide-react';
import { GithubIcon } from './Icons';
import { MobileMenu } from './MobileMenu';
import { useTheme } from '../context/ThemeContext';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent, path: string, hash?: string) => {
    e.preventDefault();
    if (hash) {
      if (location.pathname !== '/') {
        navigate(`/${hash}`);
      } else {
        const elem = document.querySelector(hash);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } else {
      navigate(path);
    }
  };

  return (
    <>
      <header 
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled 
            ? 'bg-white/95 dark:bg-[#0D1715]/95 border-b border-black/10 dark:border-white/10 py-4 lg:py-5 shadow-xl' 
            : 'bg-gradient-to-b from-white/95 dark:from-[#0D1715]/90 via-white/50 dark:via-[#0D1715]/40 to-transparent py-5 lg:py-7'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex items-center justify-between">
          {/* Left Brand with Red Dot on Very Bottom Right */}
          <Link 
            to="/" 
            className="font-montserrat font-extrabold text-2xl sm:text-3xl tracking-wider text-[#172822] dark:text-white uppercase flex items-baseline gap-1.5 group"
          >
            <span>NOUREDDINE</span>
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-teal-600 shadow-[0_0_10px_#0F6B61] group-hover:scale-125 transition-transform shrink-0" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-10">
            <a
              href="#about"
              onClick={(e) => handleNavClick(e, '/', '#about')}
              className="font-montserrat font-semibold text-sm text-neutral-700 dark:text-white/70 hover:text-black dark:hover:text-white tracking-widest uppercase relative py-1 transition-colors group"
            >
              ABOUT
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-teal-600 group-hover:w-full transition-all duration-300 shadow-[0_0_8px_#0F6B61]" />
            </a>

            <a
              href="#work"
              onClick={(e) => handleNavClick(e, '/', '#work')}
              className="font-montserrat font-semibold text-sm text-neutral-700 dark:text-white/70 hover:text-black dark:hover:text-white tracking-widest uppercase relative py-1 transition-colors group"
            >
              WORK
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-teal-600 group-hover:w-full transition-all duration-300 shadow-[0_0_8px_#0F6B61]" />
            </a>

            <Link
              to="/category/ai-data"
              className={`font-montserrat font-semibold text-sm tracking-widest uppercase relative py-1 transition-colors group ${
                location.pathname === '/category/ai-data' 
                  ? 'text-black dark:text-white font-bold' 
                  : 'text-neutral-700 dark:text-white/70 hover:text-black dark:hover:text-white'
              }`}
            >
              AI &amp; DATA
              <span className={`absolute bottom-0 left-0 h-0.5 bg-teal-600 transition-all duration-300 shadow-[0_0_8px_#0F6B61] ${
                location.pathname === '/category/ai-data' ? 'w-full' : 'w-0 group-hover:w-full'
              }`} />
            </Link>

            <Link
              to="/category/software-engineering"
              className={`font-montserrat font-semibold text-sm tracking-widest uppercase relative py-1 transition-colors group ${
                location.pathname === '/category/software-engineering' 
                  ? 'text-black dark:text-white font-bold' 
                  : 'text-neutral-700 dark:text-white/70 hover:text-black dark:hover:text-white'
              }`}
            >
              SOFTWARE
              <span className={`absolute bottom-0 left-0 h-0.5 bg-teal-600 transition-all duration-300 shadow-[0_0_8px_#0F6B61] ${
                location.pathname === '/category/software-engineering' ? 'w-full' : 'w-0 group-hover:w-full'
              }`} />
            </Link>

            <Link
              to="/contact"
              className={`font-montserrat font-semibold text-sm tracking-widest uppercase relative py-1 transition-colors group ${
                location.pathname === '/contact' 
                  ? 'text-black dark:text-white font-bold' 
                  : 'text-neutral-700 dark:text-white/70 hover:text-black dark:hover:text-white'
              }`}
            >
              CONTACT
              <span className={`absolute bottom-0 left-0 h-0.5 bg-teal-600 transition-all duration-300 shadow-[0_0_8px_#0F6B61] ${
                location.pathname === '/contact' ? 'w-full' : 'w-0 group-hover:w-full'
              }`} />
            </Link>
          </nav>

          {/* Right CTA & Theme Toggle */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle light/dark theme"
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="p-2.5 border border-teal-500/30 dark:border-white/15 bg-teal-50/50 dark:bg-white/5 hover:border-teal-500 transition-all duration-300 flex items-center justify-center cursor-pointer group rounded"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-teal-500 group-hover:rotate-45 transition-transform" />
              ) : (
                <Moon className="w-4 h-4 text-teal-600 group-hover:-rotate-12 transition-transform" />
              )}
            </button>

            {/* Desktop Github Link */}
            <div className="hidden md:flex items-center">
              <a
                href="https://github.com/MAROKI01"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-teal-500/40 hover:border-teal-500 bg-teal-50 dark:bg-transparent hover:bg-teal-100 dark:hover:bg-teal-900/20 px-6 py-3 font-montserrat font-semibold text-xs tracking-widest text-[#172822] dark:text-white uppercase transition-all duration-300 flex items-center gap-2 group shadow-sm hover:shadow-md"
              >
                <GithubIcon className="w-4 h-4 text-teal-600 dark:text-teal-500 group-hover:text-teal-500 transition-colors" />
                <span>GITHUB</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-600 dark:text-white/60 group-hover:text-black dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden flex flex-col justify-center items-center w-10 h-10 space-y-1.5 focus:outline-none group border border-black/15 dark:border-white/10 p-2 rounded"
            >
              <span className="w-6 h-0.5 bg-black dark:bg-white group-hover:bg-teal-500 transition-colors" />
              <span className="w-6 h-0.5 bg-black dark:bg-white group-hover:bg-teal-500 transition-colors" />
              <span className="w-6 h-0.5 bg-black dark:bg-white group-hover:bg-teal-500 transition-colors" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
};
