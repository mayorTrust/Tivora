import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * useMagnetic Hook
 * Pulls the target element toward the cursor when hovering over or near it,
 * with elastic reset physics on mouse leave.
 * 
 * @param {Object} options Configuration options
 * @param {number} options.strength Magnetic pull intensity (default 0.35)
 * @param {number} options.ease Duration & curve for GSAP tween
 * @returns {React.MutableRefObject} Ref to attach to the magnetic element
 */
export function useMagnetic(options = {}) {
  const {
    strength = 0.38,
    duration = 0.35,
    resetDuration = 0.7,
    ease = 'power3.out',
    resetEase = 'elastic.out(1.1, 0.4)'
  } = options;

  const magneticRef = useRef(null);

  useEffect(() => {
    const el = magneticRef.current;
    if (!el) return;

    // Check if device supports fine pointer (mouse)
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const handleMouseMove = (e) => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = (e.clientX - centerX) * strength;
      const deltaY = (e.clientY - centerY) * strength;

      gsap.to(el, {
        x: deltaX,
        y: deltaY,
        duration: duration,
        ease: ease,
        overwrite: 'auto'
      });
    };

    const handleMouseLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: resetDuration,
        ease: resetEase,
        overwrite: 'auto'
      });
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
      gsap.killTweensOf(el);
    };
  }, [strength, duration, resetDuration, ease, resetEase]);

  return magneticRef;
}

export default useMagnetic;
