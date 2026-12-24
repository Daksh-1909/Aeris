import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Camera,
  Cloud,
  Compass,
  Mail,
  MapPin,
  Menu,
  Moon,
  Send,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { imageUrl, photographs } from './data/gallery';
import { runParticleThemeTransition, type ThemeMode } from './theme/particleThemeTransition';
import type { GalleryCategory } from './types/gallery';

const CATEGORIES: GalleryCategory[] = ['All', 'Cloud', 'Sky', 'Nature', 'Featured'];

const PILLARS = [
  { letter: 'A', name: 'Atmosphere', role: 'High-altitude cloud studies' },
  { letter: 'E', name: 'Elevation', role: 'Alpine & coastal horizons' },
  { letter: 'R', name: 'Rhythm', role: 'Passing light & weather' },
  { letter: 'I', name: 'Index', role: 'Structured field notes' },
];

const HIGHLIGHTS = [
  {
    icon: Cloud,
    title: 'Cloud Taxonomy',
    detail: 'Altocumulus, lenticular, cirrus, and storm formations cataloged by altitude.',
  },
  {
    icon: Sun,
    title: 'Solar Windows',
    detail: 'First light, golden hour, and twilight studies across four continents.',
  },
  {
    icon: Camera,
    title: 'Field Archive',
    detail: 'Curated, location-tagged observations built for calm visual clarity.',
  },
  {
    icon: Compass,
    title: '60 : 20 : 10 System',
    detail: 'Strict three-color hierarchy with particle-driven theme transitions.',
  },
];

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => getRenderedTheme());
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      return;
    }
    setSubmitted(true);
    setFormState({ name: '', email: '', message: '' });
  };

  const featured = photographs[0];
  const filteredPhotos =
    activeCategory === 'All'
      ? photographs.slice(0, 6)
      : photographs.filter((photo) => photo.category === activeCategory);

  const isDark = theme === 'dark';

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="navbar">
        <div className="container nav-container">
          <a className="logo" href="#home">
            <span className="logo-dot" aria-hidden="true" />
            AERIS
          </a>

          <nav className={menuOpen ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
            <a className="nav-link" href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>
            <a className="nav-link" href="#pillars" onClick={() => setMenuOpen(false)}>
              Pillars
            </a>
            <a className="nav-link" href="#archive" onClick={() => setMenuOpen(false)}>
              Archive
            </a>
            <a className="nav-link" href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
          </nav>

          <div className="nav-actions">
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

            <a className="btn btn-primary btn-sm" href="#contact">
              Get in Touch
            </a>

            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        <section className="hero-section" id="home">
          <div className="container hero-grid">
            <div>
              <span className="hero-badge">
                <span className="hero-badge-dot" aria-hidden="true" />
                Independent Sky Journal · 60:20:10
              </span>

              <span className="hero-greeting">Observation is a form of care</span>
              <h1 className="hero-title">
                Stories of the <span className="accent-text">open sky</span>.
              </h1>
              <p className="hero-subtitle">
                Cloud studies, changing weather &amp; quiet horizons.
              </p>
              <p className="hero-description">
                AERIS documents passing light and atmospheric formations across mountain
                ridges, coastlines, and forests — presented in a clean three-color system
                with smooth particle theme transitions.
              </p>

              <div className="hero-actions">
                <a className="btn btn-primary" href="#archive">
                  Explore Archive <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a className="btn btn-outline" href="#about">
                  About the Journal
                </a>
              </div>

              <div className="hero-socials" aria-label="Quick links">
                <a className="hero-social-link" href="#archive" aria-label="Cloud studies">
                  <Cloud size={17} />
                </a>
                <a className="hero-social-link" href="#pillars" aria-label="Wind and weather">
                  <Wind size={17} />
                </a>
                <a className="hero-social-link" href="#contact" aria-label="Send an inquiry">
                  <Mail size={17} />
                </a>
              </div>
            </div>

            {featured && (
              <div className="hero-image-showcase">
                <figure className="profile-img-container">
                  <img
                    className="profile-img"
                    src={imageUrl(featured.image, 960)}
                    alt={featured.description}
                  />
                  <figcaption className="showcase-caption">
                    <div>
                      <div className="showcase-title">{featured.title}</div>
                      <div className="showcase-meta">
                        {featured.location} · {featured.year}
                      </div>
                    </div>
                    <span className="showcase-tag">{featured.cloudType}</span>
                  </figcaption>
                </figure>
              </div>
            )}
          </div>
        </section>

        <section className="section section-alt" id="about" aria-labelledby="about-heading">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="about-heading">
                About <span className="accent-text">AERIS</span>
              </h2>
              <p className="section-subtitle">
                A structured field guide built to slow down and notice what happens above the horizon.
              </p>
            </div>

            <div className="about-grid">
              <div className="about-text surface-card">
                <p>
                  Every photograph in AERIS is recorded with its location, cloud classification,
                  and lighting window. Rather than overwhelming the frame, the interface follows
                  a strict 60 : 20 : 10 visual ratio so the imagery stays front and center.
                </p>
                <p>
                  Switching between Light and Dark mode triggers a synchronized radial View
                  Transition and GPU-friendly Canvas particle burst radiating from your cursor.
                </p>
              </div>

              <div className="about-highlights">
                {HIGHLIGHTS.map(({ icon: Icon, title, detail }) => (
                  <article key={title} className="highlight-card">
                    <div className="highlight-icon" aria-hidden="true">
                      <Icon size={17} />
                    </div>
                    <h3 className="highlight-title">{title}</h3>
                    <p className="highlight-detail">{detail}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="pillars-banner" id="pillars">
              <div className="pillars-header">
                <span className="pillars-badge">Core Framework</span>
                <span>Four principles behind every field note</span>
              </div>
              <div className="pillars-grid">
                {PILLARS.map((pillar) => (
                  <div key={pillar.letter} className="pillar-item">
                    <span className="pillar-letter">{pillar.letter}</span>
                    <span className="pillar-name">{pillar.name}</span>
                    <span className="pillar-role">{pillar.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="archive" aria-labelledby="archive-heading">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="archive-heading">
                Field <span className="accent-text">Archive</span>
              </h2>
              <p className="section-subtitle">
                Selected atmospheric studies filtered by sky, cloud formation, and terrain.
              </p>
            </div>

            <div className="filter-bar" role="group" aria-label="Filter archive by category">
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

            <div className="projects-grid">
              {filteredPhotos.map((photo) => (
                <article key={photo.id} className="project-card">
                  <img
                    className="project-thumb"
                    src={imageUrl(photo.image, 480)}
                    alt={photo.description}
                    loading="lazy"
                  />
                  <div className="project-card-body">
                    <div className="project-card-top">
                      <span className="project-category">{photo.category}</span>
                      <span className="project-id">#{photo.id}</span>
                    </div>
                    <h3 className="project-title">{photo.title}</h3>
                    <p className="project-description">{photo.description}</p>
                    <div className="project-tags">
                      <span className="project-tag">{photo.location}</span>
                      <span className="project-tag">{photo.cloudType}</span>
                      <span className="project-tag">{photo.year}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-alt" id="contact" aria-labelledby="contact-heading">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="contact-heading">
                Get in <span className="accent-text">Touch</span>
              </h2>
              <p className="section-subtitle">
                Have a sky observation, print inquiry, or collaboration idea? Send a note below.
              </p>
            </div>

            <div className="contact-grid">
              <div className="surface-card">
                <h3>Journal Desk</h3>
                <p>Available for editorial features, atmospheric studies, and print licensing.</p>

                <ul className="contact-info-list">
                  <li className="contact-info-item">
                    <span className="contact-info-icon" aria-hidden="true">
                      <Mail size={16} />
                    </span>
                    <div>
                      <div className="contact-info-label">Email</div>
                      <div className="contact-info-value">hello@aeris.journal</div>
                    </div>
                  </li>
                  <li className="contact-info-item">
                    <span className="contact-info-icon" aria-hidden="true">
                      <MapPin size={16} />
                    </span>
                    <div>
                      <div className="contact-info-label">Base</div>
                      <div className="contact-info-value">Dolomites · Lofoten · Remote</div>
                    </div>
                  </li>
                </ul>
              </div>

              <form className="surface-card contact-form" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-name">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      className="form-input"
                      type="text"
                      required
                      placeholder="Your name"
                      value={formState.name}
                      onChange={(event) => {
                        setSubmitted(false);
                        setFormState((prev) => ({ ...prev, name: event.target.value }));
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-email">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      className="form-input"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formState.email}
                      onChange={(event) => {
                        setSubmitted(false);
                        setFormState((prev) => ({ ...prev, email: event.target.value }));
                      }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-message">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    className="form-input"
                    rows={4}
                    required
                    placeholder="Tell us about your project or observation..."
                    value={formState.message}
                    onChange={(event) => {
                      setSubmitted(false);
                      setFormState((prev) => ({ ...prev, message: event.target.value }));
                    }}
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  Send Message <Send size={15} aria-hidden="true" />
                </button>

                {submitted && (
                  <p className="form-status" role="status">
                    Note received — thank you for writing to AERIS.
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-content">
          <div>
            <div className="footer-logo">AERIS</div>
            <p className="footer-tagline">
              60% {isDark ? '#0E1726' : '#F3F6FA'} · 20% {isDark ? '#DCE6F5' : '#182B49'} · 10%{' '}
              {isDark ? '#FF6B4A' : '#C94322'}
            </p>
          </div>

          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#archive">Archive</a>
            <a href="#contact">Contact</a>
          </nav>

          <p className="footer-copy">© {new Date().getFullYear()} AERIS Sky Journal</p>
        </div>
      </footer>
    </>
  );
}
