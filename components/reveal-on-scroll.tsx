'use client';

import { useEffect } from 'react';

// Sections marked with data-reveal rise into view as the guest scrolls.
// Only elements that start below the fold are hidden, so nothing on screen
// flashes on load, and without JavaScript every section is simply visible.
export default function RevealOnScroll() {
  useEffect(() => {
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]'),
    ).filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);
    const done = (event: AnimationEvent) => {
      const el = event.currentTarget as HTMLElement;
      if (event.target !== el) return;
      el.dataset.revealed = 'done';
      el.style.removeProperty('--reveal-delay');
      el.removeEventListener('animationend', done);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        // Items that arrive together (a row of cards) follow one another.
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            const el = entry.target as HTMLElement;
            el.style.setProperty('--reveal-delay', `${index * 90}ms`);
            el.addEventListener('animationend', done);
            el.dataset.revealed = 'in';
            observer.unobserve(el);
          });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    elements.forEach((el) => {
      el.dataset.revealed = 'pending';
      observer.observe(el);
    });
    return () => {
      observer.disconnect();
      elements.forEach((el) => {
        el.removeEventListener('animationend', done);
        delete el.dataset.revealed;
      });
    };
  }, []);
  return null;
}
