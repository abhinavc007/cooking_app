import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

function createPathTravel({
  item,
  path,
  trigger,
  rotation = 0,
  scrub = 0.8,
  start = 'top 86%',
  end = 'bottom 22%',
  fadeItem = false,
}) {
  if (!item || !path || !trigger) return;

  gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 });
  gsap.set(item, {
    motionPath: {
      path,
      align: path,
      alignOrigin: [0.5, 0.5],
      start: 0,
      end: 0,
    },
    transformOrigin: '50% 50%',
  });

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger,
      start,
      end,
      scrub,
      invalidateOnRefresh: true,
    },
  });

  timeline
    .to(path, { strokeDashoffset: 0, opacity: 0.44, duration: 0.72, ease: 'none' }, 0)
    .to(item, {
      motionPath: {
        path,
        align: path,
        alignOrigin: [0.5, 0.5],
        start: 0,
        end: 1,
      },
      rotation,
      duration: 1,
      ease: 'none',
    }, 0)
    .to(path, { opacity: 0, duration: 0.18, ease: 'none' }, 0.82);

  if (fadeItem) {
    timeline.to(item, { opacity: 0, scale: 0.55, duration: 0.14, ease: 'none' }, 0.86);
  }
}

export default function useCulinareMotion(landingRef) {
  useLayoutEffect(() => {
    const root = landingRef.current;
    if (!root) return undefined;

    const media = gsap.matchMedia();
    const introVideo = document.querySelector('.intro-video');
    let hasInitialized = false;
    let initializationTimer;
    let fallbackTimer;
    let refreshFrame;
    let refreshTimer;

    const initialize = () => {
      if (hasInitialized) return;
      hasInitialized = true;

      media.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          reduced: '(prefers-reduced-motion: reduce)',
          desktop: '(min-width: 681px)',
          mobile: '(max-width: 680px)',
        },
        ({ conditions }) => {
        const context = gsap.context(() => {
          if (conditions.reduced) {
            gsap.set('.motion-path', { opacity: 0, strokeDashoffset: 0 });
            gsap.set('.favorite-heart__outline, .history-loop__path', { strokeDashoffset: 0 });
            gsap.set('.favorite-heart__fill', { opacity: 1, scale: 1 });
            return;
          }

          if (!conditions.motion) return;

          const isMobile = conditions.mobile;
          const scrub = isMobile ? 0.45 : 0.8;

          const heroTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: '.landing-hero',
              start: 'top 90%',
              end: 'top 12%',
              scrub,
              invalidateOnRefresh: true,
            },
          });

          const heroLines = gsap.utils.toArray('.landing-hero__line:not(.landing-hero__line--indent) > span');
          heroTimeline
            .fromTo(heroLines, { yPercent: 112 }, { yPercent: 0, duration: 0.68, stagger: 0.1, ease: 'power3.out' }, 0)
            .fromTo(
              '.landing-hero__line--indent > span',
              { clipPath: 'inset(0 100% 0 0)', xPercent: -4 },
              { clipPath: 'inset(0 0% 0 0)', xPercent: 0, duration: 0.6, ease: 'power3.out' },
              0.22,
            )
            .fromTo('.landing-hero__footer', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }, 0.5)
            .fromTo(
              '.landing-hero__image-frame',
              { clipPath: 'inset(88% 8% 0 8% round 48% 48% 2.25rem 2.25rem)', scale: 1.05, rotation: 1.5 },
              { clipPath: 'inset(0% 0% 0% 0% round 48% 48% 2.25rem 2.25rem)', scale: 1, rotation: 0, duration: 0.72, ease: 'power3.out' },
              0.24,
            );

          gsap.to('.landing-hero__line--indent > span', {
            yPercent: isMobile ? 1.5 : 3,
            ease: 'none',
            scrollTrigger: { trigger: '.landing-hero', start: 'top top', end: 'bottom top', scrub },
          });

          gsap.to('.landing-hero__image-frame img', {
            yPercent: isMobile ? -2 : -6,
            ease: 'none',
            scrollTrigger: { trigger: '.landing-hero', start: 'top bottom', end: 'bottom top', scrub },
          });

          const heroDrift = gsap.timeline({
            scrollTrigger: { trigger: '.landing-hero', start: 'top 98%', end: 'bottom 30%', scrub },
          });
          heroDrift
            .fromTo('.hero-ingredient--tomato', { x: isMobile ? 35 : 95, y: -24, rotation: -18 }, {
              motionPath: { path: [{ x: isMobile ? 35 : 95, y: -24 }, { x: -22, y: 48 }, { x: isMobile ? -48 : -135, y: isMobile ? 118 : 205 }], curviness: 1.6 },
              rotation: 28,
              ease: 'none',
            }, 0)
            .fromTo('.hero-ingredient--chilli', { x: isMobile ? -35 : -90, y: 0, rotation: -24 }, {
              motionPath: { path: [{ x: isMobile ? -35 : -90, y: 0 }, { x: 24, y: 28 }, { x: isMobile ? 54 : 145, y: isMobile ? 60 : 235 }], curviness: 1.8 },
              rotation: 18,
              ease: 'none',
            }, 0.04)
            .fromTo('.hero-ingredient--leaf', { x: 0, y: -18, rotation: -12 }, { x: isMobile ? -18 : -55, y: isMobile ? 105 : 180, rotation: 42, ease: 'none' }, 0.12)
            .fromTo('.hero-ingredient--onion', { x: 30, y: 20, rotation: 10 }, { x: isMobile ? -25 : -80, y: isMobile ? -70 : -145, rotation: -16, ease: 'none' }, 0.08);

          const kitchenTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.kitchen-story', start: 'top 82%', end: 'top 25%', scrub },
          });
          kitchenTimeline
            .fromTo('.kitchen-story__copy', { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 0.58, ease: 'power3.out' }, 0)
            .fromTo('.kitchen-story__visual', { y: 36, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.62, ease: 'power3.out' }, 0.12)
            .fromTo('.ingredient-chip', { y: 22, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.46, stagger: 0.08, ease: 'power3.out' }, 0.3);

          const kitchen = root.querySelector('.kitchen-story');
          createPathTravel({ item: root.querySelector('.kitchen-ingredient--tomato'), path: root.querySelector('#kitchen-path-tomato'), trigger: kitchen, rotation: 40, scrub });
          createPathTravel({ item: root.querySelector('.kitchen-ingredient--chilli'), path: root.querySelector('#kitchen-path-chilli'), trigger: kitchen, rotation: 22, scrub });
          if (!isMobile) {
            createPathTravel({ item: root.querySelector('.kitchen-ingredient--okra'), path: root.querySelector('#kitchen-path-okra'), trigger: kitchen, rotation: -34, scrub });
            createPathTravel({ item: root.querySelector('.kitchen-ingredient--onion'), path: root.querySelector('#kitchen-path-onion'), trigger: kitchen, rotation: 14, scrub });
            createPathTravel({ item: root.querySelector('.kitchen-ingredient--capsicum'), path: root.querySelector('#kitchen-path-capsicum'), trigger: kitchen, rotation: -18, scrub });
          }

          const studioTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.hero', start: 'top 82%', end: 'top 23%', scrub },
          });
          studioTimeline
            .fromTo('.hero-title__mask > span', { yPercent: 110 }, { yPercent: 0, duration: 0.56, ease: 'power3.out' }, 0)
            .fromTo('.hero-title__script > span', { xPercent: -16, clipPath: 'inset(0 100% 0 0)' }, { xPercent: 0, clipPath: 'inset(0 0% 0 0)', duration: 0.56, ease: 'power3.out' }, 0.16)
            .fromTo('.hero-subtitle, .hero-mode-notes', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power3.out' }, 0.28)
            .fromTo('.search-container', { y: 20, rotation: 2, scale: 0.96, opacity: 0 }, { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.64, ease: 'power3.out' }, 0.12)
            .fromTo('.studio-spoon', { rotation: -8, opacity: 0 }, { rotation: isMobile ? 10 : 18, opacity: 1, duration: 0.58, ease: 'power3.out' }, 0.38);

          const discoverTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.feature-scene--discover', start: 'top 82%', end: 'top 22%', scrub },
          });
          discoverTimeline
            .fromTo('.feature-scene--discover .feature-scene__copy h2', { y: 42, clipPath: 'inset(100% 0 0 0)' }, { y: 0, clipPath: 'inset(0% 0 0 0)', duration: 0.54, ease: 'power3.out' }, 0)
            .fromTo('.feature-scene--discover .feature-scene__copy > *:not(h2)', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, stagger: 0.05, ease: 'power3.out' }, 0.16)
            .fromTo('.feature-photo--discover', { clipPath: 'inset(43% 22% 43% 22% round 50%)' }, { clipPath: 'inset(0% 0% 0% 0% round 48% 48% 2.5rem 2.5rem)', duration: 0.72, ease: 'power3.out' }, 0.04);

          gsap.fromTo('.feature-photo--discover img', { y: -15, scale: 1.05 }, {
            y: isMobile ? 16 : 30,
            scale: 1.05,
            ease: 'none',
            scrollTrigger: { trigger: '.feature-scene--discover', start: 'top bottom', end: 'bottom top', scrub },
          });
          gsap.fromTo('.discover-leaf', { y: -24, rotation: -18 }, {
            y: isMobile ? 32 : 60,
            rotation: 18,
            ease: 'none',
            scrollTrigger: { trigger: '.feature-scene--discover', start: 'top bottom', end: 'bottom top', scrub },
          });

          const saveTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.feature-scene--save', start: 'top 82%', end: 'top 25%', scrub },
          });
          saveTimeline
            .fromTo('.feature-scene--save .save-composition', { y: 36, rotation: -1.5, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0)
            .fromTo('.feature-scene--save .feature-scene__copy', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }, 0.14)
            .fromTo('.save-composition__heart', { x: -18, scale: 0.9, opacity: 0 }, { x: 0, scale: 1, opacity: 1, duration: 0.34, ease: 'power3.out' }, 0.28)
            .fromTo('.favorite-heart__outline', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.46, ease: 'none' }, 0.32)
            .fromTo('.favorite-heart__fill', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, transformOrigin: '50% 58%', duration: 0.28, ease: 'power2.out' }, 0.62);

          const historyTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.feature-scene--remember', start: 'top 82%', end: 'top 18%', scrub },
          });
          historyTimeline
            .fromTo('.feature-scene--remember .feature-scene__copy h2', { y: 40, clipPath: 'inset(100% 0 0 0)' }, { y: 0, clipPath: 'inset(0% 0 0 0)', duration: 0.46, ease: 'power3.out' }, 0)
            .fromTo('.feature-scene--remember .feature-scene__copy > *:not(h2):not(.history-loop)', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.34, stagger: 0.05, ease: 'power3.out' }, 0.14)
            .fromTo('.history-loop__path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: 'none' }, 0.2)
            .fromTo('.history-preview__row', { x: 20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.38, stagger: 0.09, ease: 'power3.out' }, 0.28);

          const groceryTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.feature-scene--shop', start: 'top 84%', end: 'top 16%', scrub },
          });
          groceryTimeline
            .fromTo('.grocery-preview', { x: isMobile ? 0 : -42, y: 34, rotation: -1, opacity: 0 }, { x: 0, y: 0, rotation: 2, opacity: 1, duration: 0.56, ease: 'power3.out' }, 0)
            .fromTo('.feature-scene--shop .feature-scene__copy', { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.44, ease: 'power3.out' }, 0.12)
            .fromTo('.grocery-preview__item.is-checked > span', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.24, stagger: 0.1, ease: 'power2.out' }, 0.34);

          const grocery = root.querySelector('.feature-scene--shop');
          createPathTravel({
            item: root.querySelector('.grocery-motion__tomato'),
            path: root.querySelector('#grocery-motion-path'),
            trigger: grocery,
            rotation: 52,
            scrub,
            start: 'top 88%',
            end: 'bottom 28%',
            fadeItem: true,
          });
          gsap.fromTo('.grocery-motion__dot', { scale: 0, opacity: 0 }, {
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: grocery, start: '62% 62%', end: 'bottom 28%', scrub },
          });

          const manifestoTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.manifesto', start: 'top 86%', end: 'bottom 20%', scrub },
          });
          manifestoTimeline
            .fromTo('.manifesto-line--left', { x: 20, clipPath: 'inset(0 100% 0 0)' }, { x: -20, clipPath: 'inset(0 0% 0 0)', ease: 'none' }, 0)
            .fromTo('.manifesto-line--right', { x: -20, y: 24, clipPath: 'inset(0 0 0 100%)' }, { x: 25, y: 0, clipPath: 'inset(0 0 0 0%)', ease: 'none' }, 0.08)
            .fromTo('.manifesto-signature-chilli', { x: -40, y: 20, rotation: -28, opacity: 0 }, { x: isMobile ? 45 : 120, y: isMobile ? -10 : -35, rotation: 18, opacity: 0.72, ease: 'none' }, 0.22);

          const showcaseTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.recipe-showcase', start: 'top 84%', end: 'top 16%', scrub },
          });
          showcaseTimeline
            .fromTo('.recipe-showcase__heading h2', { y: 44, clipPath: 'inset(100% 0 0 0)' }, { y: 0, clipPath: 'inset(0% 0 0 0)', duration: 0.38, ease: 'power3.out' }, 0)
            .fromTo('.recipe-showcase__heading > *', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.06, ease: 'power2.out' }, 0.1)
            .fromTo('.showcase-card--feature', { y: 50, rotation: -3, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.52, ease: 'power3.out' }, 0.2)
            .fromTo('.showcase-card--portrait', { y: 70, rotation: 3, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.52, ease: 'power3.out' }, 0.29)
            .fromTo('.showcase-card--landscape', { y: 62, rotation: -2, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.52, ease: 'power3.out' }, 0.38)
            .fromTo('.showcase-card__meta h3', { y: 20, clipPath: 'inset(100% 0 0 0)' }, { y: 0, clipPath: 'inset(0% 0 0 0)', duration: 0.3, stagger: 0.07, ease: 'power3.out' }, 0.56)
            .fromTo('.showcase-card__meta > p', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.24, stagger: 0.07, ease: 'power2.out' }, 0.68);

          gsap.utils.toArray('.showcase-card__image img').forEach((image, index) => {
            const distance = isMobile ? 2.5 + index * 0.6 : 4 + index * 1.35;
            gsap.fromTo(image, { yPercent: -distance, scale: 1.08 }, {
              yPercent: distance,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: { trigger: image.closest('.showcase-card'), start: 'top bottom', end: 'bottom top', scrub },
            });
          });

          gsap.fromTo('.showcase-signature-chilli', { x: -25, y: 34, rotation: -25 }, {
            x: isMobile ? 28 : 95,
            y: isMobile ? -18 : -42,
            rotation: 16,
            ease: 'none',
            scrollTrigger: { trigger: '.recipe-showcase', start: '65% bottom', end: 'bottom 35%', scrub },
          });

          const finalTimeline = gsap.timeline({
            scrollTrigger: { trigger: '.final-cta', start: 'top 88%', end: 'bottom 28%', scrub },
          });
          finalTimeline
            .fromTo('.final-cta__line > span', { yPercent: 110 }, { yPercent: 0, duration: 0.48, stagger: 0.1, ease: 'power3.out' }, 0)
            .fromTo('.final-cta > .section-kicker, .final-cta > p:not(.section-kicker), .final-cta > .editorial-cta', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, ease: 'power3.out' }, 0.22)
            .to('.final-cta__orb--one', { x: isMobile ? 12 : 28, y: isMobile ? 18 : 36, rotation: 18, ease: 'none' }, 0)
            .to('.final-cta__orb--two', { x: isMobile ? -14 : -30, y: isMobile ? -12 : -28, rotation: -15, ease: 'none' }, 0)
            .fromTo('.final-ingredient--tomato', { x: -20, y: 30, rotation: -12 }, { x: isMobile ? 16 : 48, y: isMobile ? -6 : -24, rotation: 20, ease: 'none' }, 0.08)
            .fromTo('.final-ingredient--chilli', { x: 28, y: -14, rotation: -28 }, { x: isMobile ? -12 : -46, y: isMobile ? 20 : 44, rotation: 4, ease: 'none' }, 0.04)
            .fromTo('.final-ingredient--leaf', { x: 8, y: 22, rotation: -20 }, { x: isMobile ? -10 : -36, y: isMobile ? -16 : -40, rotation: 16, ease: 'none' }, 0.14);
        }, root);

        return () => context.revert();
        },
      );

      refreshFrame = window.requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }, 320);
    };

    const queueInitialization = () => {
      window.clearTimeout(initializationTimer);
      initializationTimer = window.setTimeout(initialize, 80);
    };

    if (!introVideo || introVideo.readyState >= HTMLMediaElement.HAVE_METADATA) {
      queueInitialization();
    } else {
      introVideo.addEventListener('loadedmetadata', queueInitialization, { once: true });
    }
    fallbackTimer = window.setTimeout(initialize, 1600);

    return () => {
      introVideo?.removeEventListener('loadedmetadata', queueInitialization);
      window.clearTimeout(initializationTimer);
      window.clearTimeout(fallbackTimer);
      window.cancelAnimationFrame(refreshFrame);
      window.clearTimeout(refreshTimer);
      media.revert();
    };
  }, [landingRef]);
}
