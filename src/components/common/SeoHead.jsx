import { useEffect } from 'react';

function setMetaTag(attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let element = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export default function SeoHead({
  title = 'WeJAG Technologies | Web & Mobile Application Development',
  description = 'WeJAG Technologies builds modern, scalable web and mobile applications.',
  canonicalPath = '/',
  ogTitle,
  ogDescription,
}) {
  useEffect(() => {
    const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL || 'https://wejag.com';
    const canonicalUrl = `${siteUrl.replace(/\/$/, '')}${canonicalPath}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', ogTitle || title);
    setMetaTag('property', 'og:description', ogDescription || description);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', canonicalUrl);

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalUrl);
  }, [title, description, canonicalPath, ogTitle, ogDescription]);

  return null;
}
