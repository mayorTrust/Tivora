import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Magnetic Cursor Component
 * Features:
 * - Small fixed dot tracking the exact mouse position
 * - Trailing ring follower driven by GSAP with delay / smooth damping
 * - Interactive states: scaling down on mousedown (scale: 0.8),
 *   scaling up on hover of <a>, <button>, or interactive elements (scale: 2.5) with semi-transparent champagne gold glow.
 */
export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const isHoveredRef = useRef(false);
  const isMouseDownRef = useRef(false);

  useEffect(() => {
    // Disable custom cursor on touch/mobile devices
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    // Center coordinates origin
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const mouse = { x: pos.x, y: pos.y };

    const setDotX = gsap.quickSetter(dot, 'x', 'px');
    const setDotY = gsap.quickSetter(dot, 'y', 'px');

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (!isVisible) {
        setIsVisible(true);
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
      }

      // Fast immediate track for the dot
      setDotX(mouse.x);
      setDotY(mouse.y);

      // Trailing ring with GSAP smooth delay
      gsap.to(ring, {
        x: mouse.x,
        y: mouse.y,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    };

    const handleMouseDown = () => {
      isMouseDownRef.current = true;
      gsap.to(ring, {
        scale: 0.8,
        duration: 0.15,
        ease: 'power2.out',
        borderColor: '#D4AF37',
        backgroundColor: 'rgba(212, 175, 55, 0.35)'
      });
      gsap.to(dot, {
        scale: 0.7,
        duration: 0.15
      });
    };

    const handleMouseUp = () => {
      isMouseDownRef.current = false;
      const targetScale = isHoveredRef.current ? 2.5 : 1;
      const targetBg = isHoveredRef.current ? 'rgba(212, 175, 55, 0.22)' : 'transparent';
      const targetBorder = isHoveredRef.current ? 'rgba(212, 175, 55, 0.85)' : 'rgba(212, 175, 55, 0.5)';

      gsap.to(ring, {
        scale: targetScale,
        backgroundColor: targetBg,
        borderColor: targetBorder,
        duration: 0.25,
        ease: 'power2.out'
      });
      gsap.to(dot, {
        scale: isHoveredRef.current ? 0.3 : 1,
        duration: 0.2
      });
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      const interactiveEl = target.closest('a, button, input, textarea, select, [role="button"], [data-magnetic], .cursor-pointer');
      
      if (interactiveEl && !isHoveredRef.current) {
        isHoveredRef.current = true;
        if (!isMouseDownRef.current) {
          gsap.to(ring, {
            scale: 2.5,
            backgroundColor: 'rgba(212, 175, 55, 0.22)',
            borderColor: 'rgba(212, 175, 55, 0.85)',
            boxShadow: '0 0 20px rgba(212, 175, 55, 0.3)',
            duration: 0.3,
            ease: 'power2.out'
          });
          gsap.to(dot, {
            scale: 0.3,
            opacity: 0.6,
            duration: 0.2
          });
        }
      }
    };

    const handleMouseOut = (e) => {
      const target = e.target;
      const interactiveEl = target.closest('a, button, input, textarea, select, [role="button"], [data-magnetic], .cursor-pointer');
      
      if (interactiveEl) {
        // Check if relatedTarget is still within an interactive element
        const related = e.relatedTarget;
        if (!related || !related.closest('a, button, input, textarea, select, [role="button"], [data-magnetic], .cursor-pointer')) {
          isHoveredRef.current = false;
          if (!isMouseDownRef.current) {
            gsap.to(ring, {
              scale: 1,
              backgroundColor: 'transparent',
              borderColor: 'rgba(212, 175, 55, 0.5)',
              boxShadow: 'none',
              duration: 0.3,
              ease: 'power2.out'
            });
            gsap.to(dot, {
              scale: 1,
              opacity: 1,
              duration: 0.2
            });
          }
        }
      }
    };

    const handleMouseLeaveDoc = () => {
      setIsVisible(false);
      gsap.to([dot, ring], { opacity: 0, duration: 0.25 });
    };

    const handleMouseEnterDoc = () => {
      setIsVisible(true);
      gsap.to([dot, ring], { opacity: 1, duration: 0.25 });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.addEventListener('mouseout', handleMouseOut, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeaveDoc);
    document.documentElement.addEventListener('mouseenter', handleMouseEnterDoc);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeaveDoc);
      document.documentElement.removeEventListener('mouseenter', handleMouseEnterDoc);
      gsap.killTweensOf([dot, ring]);
    };
  }, [isVisible]);

  return (
    <>
      {/* Small Precision Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-accent pointer-events-none z-[9999] opacity-0 transition-opacity"
        style={{
          boxShadow: '0 0 10px #D4AF37, 0 0 20px rgba(212, 175, 55, 0.6)'
        }}
      />

      {/* Larger Trailing Ring Follower */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full border border-accent/50 pointer-events-none z-[9998] opacity-0 backdrop-blur-[0.5px]"
        style={{
          transformOrigin: 'center center'
        }}
      />
    </>
  );
}
