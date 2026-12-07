export function formatDate(dateInput, lang = 'bn') {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const locale = lang === 'bn' ? 'bn-BD' : 'en-US';
  return d.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatNumber(num, lang = 'bn') {
  const locale = lang === 'bn' ? 'bn-BD' : 'en-US';
  return new Intl.NumberFormat(locale).format(Number(num) || 0);
}

export function sanitizeExternalUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '#';
}

export function getVisitorKey() {
  if (typeof window === 'undefined') return 'ssr';
  const storageKey = 'meridian_visitor_id';
  let existing = window.localStorage.getItem(storageKey);
  if (!existing) {
    existing = `v_${Math.random().toString(36).slice(2, 12)}_${Date.now().toString(36)}`;
    window.localStorage.setItem(storageKey, existing);
  }
  return existing;
}

export function formatDurationSeconds(seconds) {
  if (!seconds && seconds !== 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateReadingTime(text = '') {
  const normalized = String(text)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, ' $1 ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, ' $1 ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|-]+/g, ' ')
    .trim();

  const words = normalized ? normalized.split(/\s+/).filter(Boolean).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}

export function getPostReadingTime(post, lang = 'bn') {
  if (!post) return 1;
  const localizedBody =
    lang === 'bn'
      ? (post.contentBn || post.content || '')
      : (post.content || post.contentBn || '');
  const localizedExcerpt =
    lang === 'bn'
      ? (post.excerptBn || post.excerpt || '')
      : (post.excerpt || post.excerptBn || '');

  const combined = `${localizedExcerpt} ${localizedBody}`.trim();
  if (combined) {
    return calculateReadingTime(combined);
  }
  return Math.max(1, Math.round(Number(post.readingTime) || 1));
}

