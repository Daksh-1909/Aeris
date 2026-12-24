import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { imageUrl, photographs } from './data/gallery';
import type { GalleryCategory } from './types/gallery';

const CATEGORIES: GalleryCategory[] = ['All', 'Cloud', 'Sky', 'Nature', 'Featured'];

export default function App() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');

  const featured = photographs[0];
  const filteredPhotos =
    activeCategory === 'All'
      ? photographs.slice(0, 6)
      : photographs.filter((photo) => photo.category === activeCategory);

  return (
    <div className="page">
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top">
            <span className="brand-dot" aria-hidden="true" />
            AERIS
          </a>

          <div className="palette-badge" aria-label="60 20 10 color ratio">
            <span>60 : 20 : 10</span>
            <span className="swatches" aria-hidden="true">
              <span className="swatch swatch--base" title="60% Cool Mist" />
              <span className="swatch swatch--secondary" title="20% Midnight Navy" />
              <span className="swatch swatch--accent" title="10% Signal Vermilion" />
            </span>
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
            <span className="footer-accent">60%</span> #F3F6FA ·{' '}
            <span className="footer-accent">20%</span> #182B49 ·{' '}
            <span className="footer-accent">10%</span> #C94322
          </span>
        </div>
      </footer>
    </div>
  );
}
