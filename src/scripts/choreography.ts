import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function initChoreography(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lenis: Lenis | null = null;
  if (!reducedMotion) {
    lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    window.addEventListener('portfolio:modal-open', () => lenis?.stop());
    window.addEventListener('portfolio:modal-close', () => lenis?.start());
  }

  // Smooth anchor scrolling across header & CTA links
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector<HTMLElement>(targetId);
      if (!target) return;
      e.preventDefault();
      if (lenis && !reducedMotion) {
        lenis.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // Theme switch: Dark Hardware Chassis -> Light Technical Manual
  const principlesEl = document.getElementById('principles');
  if (principlesEl) {
    ScrollTrigger.create({
      trigger: principlesEl,
      start: 'top 62%',
      end: 'bottom bottom',
      onEnter: () => {
        document.body.dataset.theme = 'light';
      },
      onLeaveBack: () => {
        document.body.dataset.theme = 'dark';
      },
    });
  }

  // Hero reset beat
  const heroEl = document.getElementById('hero');
  if (heroEl) {
    ScrollTrigger.create({
      trigger: heroEl,
      start: 'top center',
      end: 'bottom 35%',
      onEnter: () => dispatchBeat('hero'),
      onEnterBack: () => dispatchBeat('hero'),
    });
  }

  // Story beats synchronize the 3D hardware display
  const beatCards = document.querySelectorAll<HTMLElement>('[data-story-beat]');
  beatCards.forEach((card) => {
    const beat = card.dataset.storyBeat;
    if (!beat) return;

    ScrollTrigger.create({
      trigger: card,
      start: 'top 58%',
      end: 'bottom 42%',
      onEnter: () => {
        setActiveBeatCard(card);
        dispatchBeat(beat);
      },
      onEnterBack: () => {
        setActiveBeatCard(card);
        dispatchBeat(beat);
      },
    });
  });

  // Measured section entrance (skipped under reduced-motion)
  if (!reducedMotion) {
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        },
      );
    });
  }
}

function setActiveBeatCard(activeCard: HTMLElement): void {
  document.querySelectorAll<HTMLElement>('[data-story-beat]').forEach((el) => {
    el.dataset.active = el === activeCard ? 'true' : 'false';
  });
}

function dispatchBeat(beat: string): void {
  window.dispatchEvent(new CustomEvent('portfolio:beat', { detail: { beat } }));
}
