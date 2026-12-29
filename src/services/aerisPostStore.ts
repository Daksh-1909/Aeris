import { imageUrl, photographs } from '../data/gallery';

export type AerisCategory = 'Sky' | 'Nature' | 'Moon';

export interface AerisPost {
  id: string;
  author: string;
  caption: string;
  category: AerisCategory;
  location: string;
  imageUrl: string;
  capturedAt: string; // YYYY-MM-DD
  monthKey: string; // YYYY-MM
  likes: number;
  likedByMe?: boolean;
}

export interface MonthSummary {
  monthKey: string;
  label: string;
  total: number;
  counts: Record<AerisCategory, number>;
  topCategory: AerisCategory | null;
  totalLikes: number;
  contributors: number;
  pinnedPost: AerisPost | null;
}

const POSTS_KEY = 'aeris_community_posts_v1';
const PINS_KEY = 'aeris_monthly_pins_v1';

const SEED_DATES = [
  '2026-12-28',
  '2026-12-24',
  '2026-12-19',
  '2026-12-12',
  '2026-12-05',
  '2026-11-26',
  '2026-11-18',
  '2026-11-09',
];

const SEED_AUTHORS = ['Daksh', 'Aarav', 'Maya', 'Elena', 'Noah', 'Sora', 'Liam', 'Aria'];

const SEED_CATEGORIES: AerisCategory[] = [
  'Sky',
  'Sky',
  'Nature',
  'Moon',
  'Sky',
  'Moon',
  'Nature',
  'Nature',
];

function createSeedPosts(): AerisPost[] {
  return photographs.slice(0, 8).map((photo, index) => {
    const capturedAt = SEED_DATES[index] ?? '2026-12-01';
    return {
      id: `seed-${photo.id}`,
      author: SEED_AUTHORS[index % SEED_AUTHORS.length],
      caption: `${photo.title} — ${photo.description ?? 'Captured on phone.'}`,
      category: SEED_CATEGORIES[index % SEED_CATEGORIES.length],
      location: photo.location,
      imageUrl: imageUrl(photo.image, 960),
      capturedAt,
      monthKey: capturedAt.slice(0, 7),
      likes: 18 - index * 2,
      likedByMe: false,
    };
  });
}

export function loadPosts(): AerisPost[] {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AerisPost[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore malformed storage
  }
  const seeded = createSeedPosts();
  savePosts(seeded);
  return seeded;
}

export function savePosts(posts: AerisPost[]) {
  try {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPins(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PINS_KEY);
    if (raw) {
      return JSON.parse(raw) as Record<string, string>;
    }
  } catch {
    // Ignore malformed storage
  }
  return { '2026-12': 'seed-01', '2026-11': 'seed-06' };
}

export function savePins(pins: Record<string, string>) {
  try {
    localStorage.setItem(PINS_KEY, JSON.stringify(pins));
  } catch {
    // Ignore storage errors
  }
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1));
}

export function getAvailableMonths(posts: AerisPost[]): string[] {
  const set = new Set(posts.map((p) => p.monthKey));
  return [...set].sort((a, b) => b.localeCompare(a));
}

export function getMonthSummary(
  posts: AerisPost[],
  monthKey: string,
  pins: Record<string, string>,
): MonthSummary {
  const monthPosts = posts.filter((p) => p.monthKey === monthKey);
  const counts: Record<AerisCategory, number> = { Sky: 0, Nature: 0, Moon: 0 };
  let totalLikes = 0;
  const authors = new Set<string>();

  for (const post of monthPosts) {
    counts[post.category] += 1;
    totalLikes += post.likes;
    authors.add(post.author.trim().toLowerCase());
  }

  let topCategory: AerisCategory | null = null;
  let topCount = 0;
  for (const cat of ['Sky', 'Nature', 'Moon'] as const) {
    if (counts[cat] > topCount) {
      topCount = counts[cat];
      topCategory = cat;
    }
  }

  const pinnedId = pins[monthKey];
  const pinnedPost =
    monthPosts.find((p) => p.id === pinnedId) ??
    [...monthPosts].sort((a, b) => b.likes - a.likes)[0] ??
    null;

  return {
    monthKey,
    label: formatMonthLabel(monthKey),
    total: monthPosts.length,
    counts,
    topCategory,
    totalLikes,
    contributors: authors.size,
    pinnedPost,
  };
}

/**
 * Compresses a phone/desktop image file into a lightweight Data URL
 * so uploads stay fast and fit comfortably in browser storage.
 */
export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxSide = 1200;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
