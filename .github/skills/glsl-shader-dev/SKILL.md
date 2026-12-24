---
name: glsl-shader-dev
description: Training patterns for writing custom GLSL vertex and fragment shaders for liquid distortions, procedural noise, and custom mesh effects.
---

# GLSL Shader & FX Guidelines

When writing custom WebGL shaders:

## 1. Custom Shader Material Boilerplate

* Pass resolution, mouse coordinates, and elapsed time uniforms standard across all custom shaders.

```javascript
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';
import * as THREE from 'three';

const WaveShaderMaterial = shaderMaterial(
  // Uniforms
  { uTime: 0, uColor: new THREE.Color(0.2, 0.4, 0.8) },
  // Vertex Shader
  /* glsl */ `
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 pos = position;
      pos.z += sin(pos.x * 5.0 + uTime) * 0.1;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // Fragment Shader
  /* glsl */ `
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      gl_FragColor = vec4(uColor * vUv.x, 1.0);
    }
  `
);

extend({ WaveShaderMaterial });
```

## 2. Shading Principles

- Keep fragment shader logic minimal; calculate heavy math in the vertex shader whenever possible and pass values via `varying`.
- Use classic Simplex or Perlin noise functions for organic liquid and wave distortions.
