import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { imageUrl, photographs } from './data/gallery';
import { runParticleThemeTransition, type ThemeMode } from './theme/particleThemeTransition';
import type { GalleryCategory } from './types/gallery';

const CATEGORIES: GalleryCategory[] = ['All', 'Cloud', 'Sky', 'Nature', 'Featured'];

function getSystemTheme(): ThemeMode {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getRenderedTheme(): ThemeMode {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta?.content === 'dark' || meta?.content === 'light') {
    return meta.content;
  }
  return getSystemTheme();
}

function setMetaColorScheme(value: 'light dark' | ThemeMode) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = value;
  }
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [theme, setTheme] = useState<ThemeMode>(() => getRenderedTheme());
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const syncTheme = () => {
      try {
        const stored = localStorage.getItem('color-scheme');
        if (stored === 'light' || stored === 'dark') {
          setMetaColorScheme(stored);
          setTheme(stored);
          return;
        }
      } catch {
        // Ignore storage errors
      }
      setMetaColorScheme('light dark');
      setTheme(getSystemTheme());
    };

    media.addEventListener('change', syncTheme);
    window.addEventListener('storage', syncTheme);
    return () => {
      media.removeEventListener('change', syncTheme);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    const systemTheme = getSystemTheme();

    const applyTheme = () => {
      try {
        if (nextTheme === systemTheme) {
          localStorage.removeItem('color-scheme');
          setMetaColorScheme('light dark');
        } else {
          localStorage.setItem('color-scheme', nextTheme);
          setMetaColorScheme(nextTheme);
        }
      } catch {
        setMetaColorScheme(nextTheme);
      }
      setTheme(nextTheme);
    };

    runParticleThemeTransition(toggleBtnRef.current, nextTheme, applyTheme);
  };

  const featured = photographs[0];
  const filteredPhotos =
    activeCategory === 'All'
      ? photographs.slice(0, 6)
      : photographs.filter((photo) => photo.category === activeCategory);

  const isDark = theme === 'dark';

  return (
    <div className="page">
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top">
            <span className="brand-dot" aria-hidden="true" />
            AERIS
          </a>

          <div className="header-controls">
            <div className="palette-badge" aria-label="60 20 10 color ratio">
              <span>60 : 20 : 10</span>
              <span className="swatches" aria-hidden="true">
                <span className="swatch swatch--base" title="60% Base" />
                <span className="swatch swatch--secondary" title="20% Secondary" />
                <span className="swatch swatch--accent" title="10% Accent" />
              </span>
            </div>

            <button
              ref={toggleBtnRef}
              type="button"
              className="theme-toggle"
              onClick={handleToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              <span className="theme-toggle__icon" aria-hidden="true">
                {isDark ? <Sun size={14} /> : <Moon size={14} />}
              </span>
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-bar" aria-hidden="true" />
                Sky &amp; Cloud Journal
              </p>
              <h1 className="hero-title">
                Quiet studies of the open sky<span>.</span>
              </h1>
              <p className="hero-copy">
                A minimal field archive built around a strict three-color system:
                airy mist for breathing room, deep navy for structure, and a sharp
                vermilion accent for focus.
              </p>
              <div className="hero-actions">
                <a className="btn-primary" href="#archive">
                  Explore Archive <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() => setActiveCategory('Cloud')}
                >
                  Filter Clouds
                </button>
              </div>
            </div>

            {featured && (
              <figure className="feature-panel">
                <img
                  className="feature-media"
                  src={imageUrl(featured.image, 960)}
                  alt={featured.description}
                />
                <figcaption className="feature-body">
                  <span className="feature-tag">{featured.metadata}</span>
                  <h2 className="feature-title">{featured.title}</h2>
                  <p className="feature-meta">
                    {featured.location} · {featured.year}
                  </p>
                </figcaption>
              </figure>
            )}
          </div>
        </section>

        <section className="archive" id="archive" aria-labelledby="archive-heading">
          <div className="container">
            <div className="archive-head">
              <h2 className="archive-title" id="archive-heading">
                Field Notes
              </h2>

              <div className="filter-group" role="group" aria-label="Filter by category">
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      className={isActive ? 'filter-btn is-active' : 'filter-btn'}
                      aria-pressed={isActive}
                      onClick={() => setActiveCategory(category)}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="card-grid">
              {filteredPhotos.map((photo) => (
                <article key={photo.id} className="card">
                  <img
                    className="card-image"
                    src={imageUrl(photo.image, 480)}
                    alt={photo.description}
                    loading="lazy"
                  />
                  <div className="card-body">
                    <div className="card-top">
                      <span className="card-category">{photo.category}</span>
                      <span className="card-id">#{photo.id}</span>
                    </div>
                    <h3 className="card-title">{photo.title}</h3>
                    <p className="card-location">{photo.location}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>AERIS · Minimal 3-Color UI</span>
          <span>
            <span className="footer-accent">60%</span> {isDark ? '#0E1726' : '#F3F6FA'} ·{' '}
            <span className="footer-accent">20%</span> {isDark ? '#DCE6F5' : '#182B49'} ·{' '}
            <span className="footer-accent">10%</span> {isDark ? '#FF6B4A' : '#C94322'}
          </span>
        </div>
      </footer>
    </div>
  );
}
