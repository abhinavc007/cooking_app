import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './IntroAnimation.css';

// Ensure ScrollTrigger is registered only once
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const frameCount = 120;
const currentFrame = (index) => `/intro_frames/frame_${(index + 1).toString().padStart(4, '0')}.webp`;

export default function IntroAnimation() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const imagesRef = useRef([]);

  const resizeCanvas = (canvas) => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
  };

  const renderFrame = (index, imageArray = imagesRef.current) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const context = canvas.getContext('2d');
    const idx = Math.round(index);
    
    const img = imageArray[idx];
    if (!img || !img.complete) return;
    
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    const imgWidth = img.width;
    const imgHeight = img.height;

    const scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
    
    // Slight overscale to crop out any baked-in letterboxing in the images
    const adjustedScale = scale * 1.01;
    
    const newWidth = imgWidth * adjustedScale;
    const newHeight = imgHeight * adjustedScale;
    
    const offsetX = (canvasWidth - newWidth) / 2;
    const offsetY = (canvasHeight - newHeight) / 2;

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    
    context.drawImage(img, offsetX, offsetY, newWidth, newHeight);
  };

  useEffect(() => {
    let loadedCount = 0;
    const images = [];
    let isCancelled = false;

    const firstImg = new Image();
    firstImg.src = currentFrame(0);
    firstImg.onload = () => {
      if (isCancelled) return;
      images[0] = firstImg;
      
      if (canvasRef.current) {
        resizeCanvas(canvasRef.current);
        renderFrame(0, images);
      }
    };

    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.src = currentFrame(i);
      img.onload = () => {
        if (isCancelled) return;
        loadedCount++;
        if (loadedCount === frameCount) {
          imagesRef.current = images;
          setImagesLoaded(true);
        }
      };
      images[i] = img;
    }
    
    const handleInitialResize = () => {
      if (!imagesLoaded && canvasRef.current) {
        resizeCanvas(canvasRef.current);
        renderFrame(0, images);
      }
    };
    window.addEventListener('resize', handleInitialResize);

    return () => {
      isCancelled = true;
      window.removeEventListener('resize', handleInitialResize);
    };
  }, []);

  useEffect(() => {
    if (!imagesLoaded || !containerRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    let renderTarget = { frame: 0 };
    
    const handleResize = () => {
      resizeCanvas(canvas);
      renderFrame(renderTarget.frame);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: "top top",
        end: "+=350%",
        scrub: true,
        pin: true
      }
    });

    tl.to(renderTarget, {
      frame: frameCount - 1,
      snap: "frame",
      ease: "none",
      duration: 8,
      onUpdate: () => renderFrame(renderTarget.frame)
    })
    .to({}, { duration: 0.5 }) 
    .to(canvas, {
      scale: 0.95,
      opacity: 0,
      ease: "power2.inOut",
      duration: 2
    }, "transition");

    return () => {
      window.removeEventListener('resize', handleResize);
      if (tl.scrollTrigger) {
        tl.scrollTrigger.kill();
      }
      tl.kill();
    };
  }, [imagesLoaded]);

  return (
    <section className="intro-container" ref={containerRef}>
      <canvas 
        className="intro-canvas" 
        ref={canvasRef}
      />
    </section>
  );
}
