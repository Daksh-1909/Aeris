---
name: gsap-scroll-master
description: Expert guidelines for implementing smooth scroll-driven animations, pinning, and timeline sequences using GSAP and Lenis.
---

# GSAP & Scroll Physics Technical Guidelines

When generating or reviewing GSAP scroll code, follow these production standards:

## 1. Lifecycle & Context Management

* **React Cleanup:** Always wrap GSAP setups inside `gsap.context()` to guarantee clean disposal on unmount and prevent memory leaks or duplicate ScrollTrigger instances.

```javascript
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function AnimatedSection() {
  const scopeRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Pinning and Timeline setup
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.pinned-wrapper',
          start: 'top top',
          end: '+=200%',
          pin: true,
          scrub: 1,
        },
      });

      tl.to('.element-a', { xPercent: -100, ease: 'none' })
        .to('.element-b', { scale: 1.5, opacity: 1 }, '<');
    }, scopeRef);

    return () => ctx.revert();
  }, []);

  return <div ref={scopeRef}>...</div>;
}
```

## 2. Performance Rules

- **Hardware Acceleration:** Only animate GPU-friendly properties: `x`, `y`, `scale`, `rotation`, `opacity`, and `transform`. Avoid animating `width`, `height`, `top`, or `margin`.
- **Smooth Scroll Integration:** Sync GSAP ScrollTrigger with Lenis scroll engine using `ScrollTrigger.update`.
