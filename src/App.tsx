import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Heart,
  ImagePlus,
  Menu,
  Moon,
  Pin,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import {
  compressImageFile,
  formatMonthLabel,
  getAvailableMonths,
  getMonthSummary,
  loadPins,
  loadPosts,
  savePins,
  savePosts,
  type AerisCategory,
  type AerisPost,
} from './services/aerisPostStore';
import { runParticleThemeTransition, type ThemeMode } from './theme/particleThemeTransition';

const CATEGORIES: Array<'All' | AerisCategory> = ['All', 'Sky', 'Nature', 'Moon'];
const POST_CATEGORIES: AerisCategory[] = ['Sky', 'Nature', 'Moon'];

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
  const [posts, setPosts] = useState<AerisPost[]>(() => loadPosts());
  const [pins, setPins] = useState<Record<string, string>>(() => loadPins());
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const months = getAvailableMonths(loadPosts());
    return months[0] ?? new Date().toISOString().slice(0, 7);
  });
  const [activeCategory, setActiveCategory] = useState<'All' | AerisCategory>('All');
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => getRenderedTheme());

  // Post form state
  const [author, setAuthor] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<AerisCategory>('Sky');
  const [capturedAt, setCapturedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [postNotice, setPostNotice] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);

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

  const availableMonths = useMemo(() => getAvailableMonths(posts), [posts]);

  const monthSummary = useMemo(
    () => getMonthSummary(posts, selectedMonth, pins),
    [posts, selectedMonth, pins],
  );

  const visiblePosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesMonth = showAllMonths || post.monthKey === selectedMonth;
      const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
      return matchesMonth && matchesCategory;
    });
  }, [posts, showAllMonths, selectedMonth, activeCategory]);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setPostNotice('');
    setIsCompressing(true);
    try {
      const compressed = await compressImageFile(file);
      setPreviewUrl(compressed);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not load image.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handlePublish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUploadError('');
    if (!previewUrl) {
      setUploadError('Please select a sky, nature, or moon photo first.');
      return;
    }
    if (!caption.trim()) {
      setUploadError('Please write a caption for your photo.');
      return;
    }

    const monthKey = capturedAt.slice(0, 7);
    const newPost: AerisPost = {
      id: `post-${Date.now()}`,
      author: author.trim() || 'Guest Observer',
      caption: caption.trim(),
      category,
      location: location.trim() || 'Captured on phone',
      imageUrl: previewUrl,
      capturedAt,
      monthKey,
      likes: 1,
      likedByMe: true,
    };

    const nextPosts = [newPost, ...posts];
    setPosts(nextPosts);
    savePosts(nextPosts);
    setSelectedMonth(monthKey);
    setShowAllMonths(false);

    // Reset form
    setCaption('');
    setLocation('');
    setPreviewUrl('');
    setPostNotice(`Posted to ${formatMonthLabel(monthKey)}!`);
  };

  const handleToggleLike = (postId: string) => {
    const nextPosts = posts.map((post) => {
      if (post.id !== postId) return post;
      const liked = !post.likedByMe;
      return {
        ...post,
        likedByMe: liked,
        likes: Math.max(0, post.likes + (liked ? 1 : -1)),
      };
    });
    setPosts(nextPosts);
    savePosts(nextPosts);
  };

  const handlePinForMonth = (post: AerisPost) => {
    const nextPins = { ...pins, [post.monthKey]: post.id };
    setPins(nextPins);
    savePins(nextPins);
    setSelectedMonth(post.monthKey);
  };

  const isDark = theme === 'dark';
  const heroPost = monthSummary.pinnedPost ?? posts[0];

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
            <a className="nav-link" href="#summary" onClick={() => setMenuOpen(false)}>
              Month Summary
            </a>
            <a className="nav-link" href="#post" onClick={() => setMenuOpen(false)}>
              Post Photo
            </a>
            <a className="nav-link" href="#gallery" onClick={() => setMenuOpen(false)}>
              Gallery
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

            <a className="btn btn-primary btn-sm" href="#post">
              Post a Shot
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
                Open Sky, Nature &amp; Moon Journal
              </span>

              <span className="hero-greeting">Built for phone shots · Open to everyone</span>
              <h1 className="hero-title">
                Share the <span className="accent-text">sky</span> you caught today.
              </h1>
              <p className="hero-subtitle">
                Post sky, nature &amp; moon photos with captions, get month-end summaries, and pin
                the best shot of the month.
              </p>
              <p className="hero-description">
                Anyone can upload a photo straight from their phone, add a short caption, and watch
                AERIS organize every month into a clean recap with one pinned Best Pic of the Month.
              </p>

              <div className="hero-actions">
                <a className="btn btn-primary" href="#post">
                  Post a Photo <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a className="btn btn-outline" href="#summary">
                  View Month Summary
                </a>
              </div>
            </div>

            {heroPost && (
              <div className="hero-image-showcase">
                <figure className="profile-img-container">
                  <img
                    className="profile-img"
                    src={heroPost.imageUrl}
                    alt={heroPost.caption}
                  />
                  <figcaption className="showcase-caption">
                    <div>
                      <div className="showcase-title">Best of {formatMonthLabel(heroPost.monthKey)}</div>
                      <div className="showcase-meta">
                        by {heroPost.author} · {heroPost.location}
                      </div>
                    </div>
                    <span className="showcase-tag">
                      <Pin size={11} aria-hidden="true" /> {heroPost.category}
                    </span>
                  </figcaption>
                </figure>
              </div>
            )}
          </div>
        </section>

        <section className="section section-alt" id="summary" aria-labelledby="summary-heading">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="summary-heading">
                Month-End <span className="accent-text">Summary</span>
              </h2>
              <p className="section-subtitle">
                Automatic monthly recap of every sky, nature, and moon photo posted—plus the pinned
                best picture of the month.
              </p>
            </div>

            <div className="month-selector" role="group" aria-label="Select month">
              {availableMonths.map((monthKey) => {
                const active = monthKey === selectedMonth;
                return (
                  <button
                    key={monthKey}
                    type="button"
                    className={active ? 'filter-btn is-active' : 'filter-btn'}
                    aria-pressed={active}
                    onClick={() => setSelectedMonth(monthKey)}
                  >
                    <Calendar size={13} aria-hidden="true" style={{ marginInlineEnd: 6 }} />
                    {formatMonthLabel(monthKey)}
                  </button>
                );
              })}
            </div>

            <div className="summary-grid">
              <div className="surface-card">
                <div className="summary-stats">
                  <div className="stat-card">
                    <span className="stat-value">{monthSummary.total}</span>
                    <span className="stat-label">Photos Posted</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{monthSummary.topCategory ?? '—'}</span>
                    <span className="stat-label">Top Subject</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{monthSummary.contributors}</span>
                    <span className="stat-label">Contributors</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{monthSummary.totalLikes}</span>
                    <span className="stat-label">Total Likes</span>
                  </div>
                </div>

                <div className="summary-breakdown">
                  {POST_CATEGORIES.map((cat) => {
                    const count = monthSummary.counts[cat];
                    const pct = monthSummary.total > 0 ? Math.round((count / monthSummary.total) * 100) : 0;
                    return (
                      <div key={cat} className="breakdown-row">
                        <div className="breakdown-head">
                          <span>{cat}</span>
                          <span>
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="breakdown-track">
                          <div className="breakdown-fill" style={{ inlineSize: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {monthSummary.pinnedPost ? (
                <article className="pinned-spotlight">
                  <img
                    className="pinned-spotlight__img"
                    src={monthSummary.pinnedPost.imageUrl}
                    alt={monthSummary.pinnedPost.caption}
                  />
                  <div className="pinned-spotlight__body">
                    <span className="pinned-badge">
                      <Sparkles size={12} aria-hidden="true" /> Best Pic of {monthSummary.label}
                    </span>
                    <h3 className="project-title">{monthSummary.pinnedPost.caption}</h3>
                    <p className="project-description">
                      Captured by <strong>{monthSummary.pinnedPost.author}</strong> ·{' '}
                      {monthSummary.pinnedPost.location} · {monthSummary.pinnedPost.capturedAt}
                    </p>
                  </div>
                </article>
              ) : (
                <div className="surface-card">
                  <p>No photos posted for {monthSummary.label} yet.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="section" id="post" aria-labelledby="post-heading">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="post-heading">
                Post a <span className="accent-text">Photo</span>
              </h2>
              <p className="section-subtitle">
                Upload any sky, nature, or moon photo from your phone and add a caption.
              </p>
            </div>

            <div className="contact-grid">
              <label className="upload-dropzone" htmlFor="photo-file-input">
                <input
                  id="photo-file-input"
                  className="upload-input-hidden"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                {previewUrl ? (
                  <img className="upload-preview" src={previewUrl} alt="Selected upload preview" />
                ) : (
                  <>
                    <ImagePlus size={32} className="accent-text" aria-hidden="true" />
                    <strong>{isCompressing ? 'Optimizing photo…' : 'Tap to choose a phone photo'}</strong>
                    <span style={{ fontSize: '0.86rem', opacity: 0.78 }}>
                      Sky, Nature, or Moon · JPG, PNG, WebP
                    </span>
                  </>
                )}
              </label>

              <form className="surface-card contact-form" onSubmit={handlePublish}>
                <div className="form-group">
                  <span className="form-label">Category</span>
                  <div className="category-pills" role="group" aria-label="Photo category">
                    {POST_CATEGORIES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={category === item ? 'filter-btn is-active' : 'filter-btn'}
                        aria-pressed={category === item}
                        onClick={() => setCategory(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="post-caption">
                    Caption
                  </label>
                  <textarea
                    id="post-caption"
                    className="form-input"
                    rows={3}
                    required
                    placeholder="What did you see above you?"
                    value={caption}
                    onChange={(event) => {
                      setPostNotice('');
                      setCaption(event.target.value);
                    }}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="post-author">
                      Your Name
                    </label>
                    <input
                      id="post-author"
                      className="form-input"
                      type="text"
                      placeholder="e.g. Daksh"
                      value={author}
                      onChange={(event) => setAuthor(event.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="post-location">
                      Location
                    </label>
                    <input
                      id="post-location"
                      className="form-input"
                      type="text"
                      placeholder="City or spot"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="post-date">
                    Date Taken
                  </label>
                  <input
                    id="post-date"
                    className="form-input"
                    type="date"
                    value={capturedAt}
                    onChange={(event) => setCapturedAt(event.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={isCompressing}>
                  Publish Photo <Upload size={15} aria-hidden="true" />
                </button>

                {uploadError && (
                  <p className="form-status" role="alert">
                    {uploadError}
                  </p>
                )}

                {postNotice && (
                  <p className="form-status" role="status">
                    {postNotice}
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>

        <section className="section section-alt" id="gallery" aria-labelledby="gallery-heading">
          <div className="container">
            <div className="section-title-wrapper">
              <h2 className="section-title" id="gallery-heading">
                Community <span className="accent-text">Gallery</span>
              </h2>
              <p className="section-subtitle">
                Browse everyone’s sky, nature, and moon shots—like your favorites or pin the Best
                Pic of the Month.
              </p>
            </div>

            <div className="filter-bar" role="group" aria-label="Filter gallery">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={isActive ? 'filter-btn is-active' : 'filter-btn'}
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                );
              })}

              <button
                type="button"
                className={showAllMonths ? 'filter-btn is-active' : 'filter-btn'}
                aria-pressed={showAllMonths}
                onClick={() => setShowAllMonths((prev) => !prev)}
              >
                {showAllMonths ? 'All Months' : formatMonthLabel(selectedMonth)}
              </button>
            </div>

            <div className="projects-grid">
              {visiblePosts.map((post) => {
                const isPinned = pins[post.monthKey] === post.id || monthSummary.pinnedPost?.id === post.id;
                return (
                  <article key={post.id} className="project-card">
                    <img
                      className="project-thumb"
                      src={post.imageUrl}
                      alt={post.caption}
                      loading="lazy"
                    />
                    <div className="project-card-body">
                      <div className="project-card-top">
                        <span className="project-category">{post.category}</span>
                        <span className="project-id">{post.capturedAt}</span>
                      </div>
                      <h3 className="project-title">{post.caption}</h3>
                      <p className="project-description">
                        by {post.author} · {post.location}
                      </p>

                      <div className="card-actions">
                        <button
                          type="button"
                          className={post.likedByMe ? 'card-action-btn is-active' : 'card-action-btn'}
                          onClick={() => handleToggleLike(post.id)}
                        >
                          <Heart size={13} aria-hidden="true" /> {post.likes}
                        </button>

                        <button
                          type="button"
                          className={isPinned ? 'card-action-btn is-active' : 'card-action-btn'}
                          onClick={() => handlePinForMonth(post)}
                        >
                          <Pin size={13} aria-hidden="true" />
                          {isPinned ? 'Pinned Best' : 'Pin Best'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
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
            <a href="#summary">Summary</a>
            <a href="#post">Post Photo</a>
            <a href="#gallery">Gallery</a>
          </nav>

          <p className="footer-copy">© {new Date().getFullYear()} AERIS Sky Journal</p>
        </div>
      </footer>
    </>
  );
}
