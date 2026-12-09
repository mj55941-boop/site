import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../lib/site';

function upsertMeta(attr, key, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/** Per-page Persian title, description, canonical and social metadata. */
export function Seo({ title, description, image, type = 'website', noIndex }) {
  const { settings } = useSite();
  const location = useLocation();

  useEffect(() => {
    const siteName = settings?.site_name || 'کانون نوین';
    const fullTitle = title ? `${title} | ${siteName}` : `${siteName} | از دل تاریخ، به سوی آینده`;
    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:url', `${window.location.origin}${location.pathname}`);
    if (image) upsertMeta('property', 'og:image', image);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${location.pathname}`);
  }, [title, description, image, type, noIndex, settings?.site_name, location.pathname]);

  return null;
}
