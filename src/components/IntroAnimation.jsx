import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './IntroAnimation.css';

const INTRO_VIDEO_SRC = '/Vegetables_floating_around_bowl_202608190019.mp4';
const MIN_SCROLL_SCREENS = 3;
const MAX_SCROLL_SCREENS = 4.5;
const SCROLL_SCREENS_PER_SECOND = 0.5;
const SCRUB_SMOOTHING = 0.18;
const LAST_FRAME_OFFSET = 0.03;

gsap.registerPlugin(ScrollTrigger);

export default function IntroAnimation() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [hasVideoError, setHasVideoError] = useState(false);

  useEffect(() => {
    if (hasVideoError) return undefined;

    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return undefined;

    let scrubTrigger;
    let scrubFrame;
    let refreshFrame;
    let readinessTimeout;
    let isInitialized = false;
    let isDisposed = false;

    const scrubState = {
      duration: 0,
      targetTime: 0,
      smoothedTime: 0,
    };

    const initializeScrub = () => {
      if (isInitialized || isDisposed) return;

      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) {
        setHasVideoError(true);
        return;
      }

      isInitialized = true;
      window.clearTimeout(readinessTimeout);
      video.pause();
      video.currentTime = 0;

      const finalTime = Math.max(0, duration - LAST_FRAME_OFFSET);
      const scrollScreens = gsap.utils.clamp(
        MIN_SCROLL_SCREENS,
        MAX_SCROLL_SCREENS,
        duration * SCROLL_SCREENS_PER_SECOND,
      );
      scrubState.duration = duration;

      const updateVideoTime = () => {
        const difference = scrubState.targetTime - scrubState.smoothedTime;

        if (Math.abs(difference) < 0.001) {
          scrubState.smoothedTime = scrubState.targetTime;
        } else {
          scrubState.smoothedTime += difference * SCRUB_SMOOTHING;
        }

        const nextTime = gsap.utils.clamp(0, finalTime, scrubState.smoothedTime);
        if (!video.seeking && Math.abs(video.currentTime - nextTime) > 0.006) {
          video.currentTime = nextTime;
        }

        scrubFrame = window.requestAnimationFrame(updateVideoTime);
      };

      scrubTrigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * scrollScreens)}`,
        pin: true,
        pinSpacing: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (scrollTrigger) => {
          const progress = scrollTrigger.progress;
          scrubState.targetTime = progress * finalTime;

          if (progress <= 0.0001) {
            scrubState.targetTime = 0;
            scrubState.smoothedTime = 0;
            if (!video.seeking) video.currentTime = 0;
          } else if (progress >= 0.9999) {
            scrubState.targetTime = finalTime;
            scrubState.smoothedTime = finalTime;
            video.currentTime = finalTime;
          }
        },
      });

      scrubFrame = window.requestAnimationFrame(updateVideoTime);

      refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    const initializeAfterMetadata = () => {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        initializeScrub();
        return;
      }

      readinessTimeout = window.setTimeout(initializeScrub, 1200);
    };

    video.addEventListener('loadedmetadata', initializeAfterMetadata);
    video.addEventListener('canplay', initializeScrub);

    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) initializeAfterMetadata();

    return () => {
      isDisposed = true;
      video.removeEventListener('loadedmetadata', initializeAfterMetadata);
      video.removeEventListener('canplay', initializeScrub);
      window.clearTimeout(readinessTimeout);
      window.cancelAnimationFrame(scrubFrame);
      window.cancelAnimationFrame(refreshFrame);
      scrubTrigger?.kill();
    };
  }, [hasVideoError]);

  if (hasVideoError) return null;

  return (
    <section ref={sectionRef} className="intro-section">
      <div className="intro-video-frame">
        <video
          ref={videoRef}
          className="intro-video"
          src={INTRO_VIDEO_SRC}
          muted
          playsInline
          preload="auto"
          controls={false}
          aria-hidden="true"
          onError={() => setHasVideoError(true)}
        />
      </div>
    </section>
  );
}
