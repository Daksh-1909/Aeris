---
name: r3f-3d-architect
description: Architectural standards and performance rules for building 3D WebGL scenes using React Three Fiber, Drei, and Three.js.
---

# React Three Fiber (R3F) Development Standards

Follow these rules when writing 3D code for browser performance:

## 1. Memory & Loop Optimization

* **Zero Allocation in `useFrame`:** Never instantiate new objects (e.g., `new THREE.Vector3()` or `new THREE.Color()`) inside `useFrame`. Allocate them once outside the render loop and reuse them with `.set()`.

```javascript
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const dummyVector = new THREE.Vector3(); // Pre-allocated

export function FloatingMesh() {
  const meshRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    dummyVector.set(Math.sin(time), Math.cos(time), 0);
    meshRef.current.position.copy(dummyVector);
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="hotpink" />
    </mesh>
  );
}
```

## 2. Model & Texture Loading

- Always use `@react-three/drei`'s `useGLTF` hook with Draco compression enabled.
- Wrap 3D loader components in `<Suspense fallback={...}>` to prevent blocking the UI thread.
- Use `InstancedMesh` when rendering high quantities of identical models (> 50 items).
