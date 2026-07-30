# 3D MODERN WEBSITE GUIDE
## Crochet Dwell - Interactive 3D E-Commerce Platform

**Version:** 1.0  
**Date:** July 2026  
**Focus:** Mobile-first 3D design, performance optimization  

---

## 1. TECHNOLOGY STACK FOR 3D

### 3D Rendering Libraries

| Library | Use Case | Pros | Cons |
|---------|----------|------|------|
| **Three.js** | Full 3D scenes (complex products) | Full control, powerful | Steeper learning curve |
| **Spline** | Quick 3D designs (no coding) | Easy to use, beautiful | Limited customization, paid |
| **Babylon.js** | Gaming-like experiences | Performance, docs | Heavy bundle |
| **Cesium.js** | Geospatial/maps | Specialized | Overkill for e-commerce |

### Recommended: Three.js + Spline Hybrid

**Why?**
- Three.js: For product showcase, animations, interactivity
- Spline: Export 3D models, quick prototyping
- Best of both: Control + speed

---

## 2. STACK ARCHITECTURE (Updated for 3D)

```
Frontend: Next.js 15 + React 19
├── Pages (Next.js App Router)
├── Components
│   ├── 3D Components (Three.js)
│   ├── UI Components (shadcn/ui)
│   └── Layout Components
├── 3D Assets
│   ├── Models (.glb, .gltf)
│   └── Textures (.webp, .png)
├── Hooks
│   ├── useThree.ts (3D context)
│   ├── useProducts.ts
│   └── useCart.ts
└── Lib
    ├── three-utils.ts
    ├── spline-loader.ts
    └── mobile-detection.ts

3D Libraries:
├── Three.js (core rendering)
├── @react-three/fiber (React wrapper for Three.js)
├── @react-three/drei (useful 3D utilities)
├── @react-three/postprocessing (effects)
└── gsap (animations)

Performance:
├── next/image (image optimization)
├── Compression (glb to draco)
├── Lazy loading (3D models)
└── Mobile detection (reduce quality)
```

---

## 3. PROJECT SETUP

### Install Dependencies

```bash
npm install three @react-three/fiber @react-three/drei @react-three/postprocessing gsap zustand zod react-hook-form

# Additional 3D tools
npm install draco3d # Compression for models
npm install leva # Debug controls (dev only)

# Existing dependencies (from TRD)
npm install @supabase/supabase-js stripe axios zustand

# Tailwind + shadcn (if not already)
npm install -D tailwindcss @tailwindcss/forms
```

### Project Structure

```
src/
├── app/
│   ├── layout.tsx (root layout with 3D context)
│   ├── page.tsx (3D landing page)
│   ├── (customer)/
│   │   ├── products/
│   │   │   ├── page.tsx (3D product grid)
│   │   │   └── [id]/page.tsx (3D product showcase)
│   │   ├── cart/page.tsx
│   │   └── checkout/page.tsx
│   ├── (admin)/
│   │   └── dashboard/page.tsx
│   └── api/
│       └── [routes]
├── components/
│   ├── 3d/
│   │   ├── ProductModel.tsx (Three.js product)
│   │   ├── Hero3D.tsx (3D hero scene)
│   │   ├── CrochetSpinner.tsx (loading animation)
│   │   ├── ProductCard3D.tsx (interactive card)
│   │   └── environments/ (3D environments)
│   ├── ui/ (shadcn components)
│   └── shared/
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── Navigation.tsx
├── hooks/
│   ├── useThree.ts (3D context hook)
│   ├── useMobileDetect.ts
│   └── useDeviceCapabilities.ts
├── lib/
│   ├── three-utils.ts (Three.js helpers)
│   ├── model-loader.ts (GLTF loader)
│   ├── mobile-optimization.ts
│   └── animations.ts (GSAP animations)
├── 3d-assets/
│   ├── models/
│   │   ├── blanket.glb
│   │   ├── hat.glb
│   │   ├── jewelry.glb
│   │   └── amigurumi.glb
│   ├── textures/
│   │   ├── yarn-texture.jpg
│   │   └── fabric.jpg
│   └── environments/
│       ├── studio.hdr
│       └── warehouse.hdr
└── styles/
    └── globals.css
```

---

## 4. CORE 3D COMPONENTS

### 4.1 Three.js + React Three Fiber Setup

**File: `lib/three-utils.ts`**

```typescript
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

// Initialize DRACO loader for model compression
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/'); // Copy draco decoder to public/

const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);

// Load model with error handling
export async function loadModel(path: string) {
  try {
    return await loader.loadAsync(path);
  } catch (error) {
    console.error(`Failed to load model: ${path}`, error);
    throw error;
  }
}

// Optimize for mobile
export function getQualitySettings(isMobile: boolean) {
  return {
    pixelRatio: isMobile ? 1 : window.devicePixelRatio,
    maxTextureSize: isMobile ? 1024 : 2048,
    shadowMap: !isMobile,
    antialias: !isMobile,
  };
}

// Camera positioning helper
export function getCameraPosition(isMobile: boolean) {
  return {
    position: isMobile ? [0, 0, 3] : [0, 0, 2.5],
    fov: isMobile ? 50 : 45,
  };
}
```

---

### 4.2 Product Model Component

**File: `components/3d/ProductModel.tsx`**

```typescript
'use client';

import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stage, Model, useGLTF } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

interface ProductModelProps {
  modelPath: string;
  productName: string;
  isMobile: boolean;
}

// Individual model component
function ProductModelContent({ modelPath }: { modelPath: string }) {
  const { scene } = useGLTF(modelPath);
  return <primitive object={scene} scale={[1, 1, 1]} />;
}

// Main component
export function ProductModel({
  modelPath,
  productName,
  isMobile,
}: ProductModelProps) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Preload model
    useGLTF.preload(modelPath);
  }, [modelPath]);

  if (error) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <p className="text-red-500">Failed to load 3D model</p>
      </div>
    );
  }

  return (
    <Canvas
      dpr={isMobile ? 1 : window.devicePixelRatio}
      className="w-full h-screen"
      camera={{ position: [0, 0, 2.5], fov: isMobile ? 50 : 45 }}
    >
      {/* Lighting */}
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
      <pointLight position={[-5, -5, 5]} intensity={0.5} />

      {/* Stage provides automatic lighting and shadows */}
      <Stage
        environment="city"
        intensity={0.6}
        shadows={!isMobile}
        adjustCamera={false}
      >
        <ProductModelContent modelPath={modelPath} />
      </Stage>

      {/* Interactivity */}
      <OrbitControls
        enableZoom={true}
        enablePan={true}
        autoRotate={true}
        autoRotateSpeed={4}
      />

      {/* Effects (disabled on mobile) */}
      {!isMobile && (
        <EffectComposer>
          <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.9} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
```

---

### 4.3 3D Hero Section

**File: `components/3d/Hero3D.tsx`**

```typescript
'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Float, useGLTF } from '@react-three/drei';
import { Suspense } from 'react';

function FloatingModel() {
  const { scene } = useGLTF('/models/blanket-showcase.glb');
  
  return (
    <Float
      speed={1} // Animation speed
      rotationIntensity={1} // X, Y rotation
      floatIntensity={2} // Z bobbing
    >
      <primitive object={scene} scale={2} />
    </Float>
  );
}

export function Hero3D() {
  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <Canvas className="w-full h-full">
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        
        <Suspense fallback={null}>
          <FloatingModel />
        </Suspense>

        <OrbitControls
          autoRotate
          autoRotateSpeed={2}
          enableZoom={false}
          enablePan={false}
        />
      </Canvas>

      {/* Text overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <h1 className="text-6xl md:text-7xl font-bold text-slate-900 mb-4 pointer-events-auto">
          Handmade Crochet
        </h1>
        <p className="text-xl md:text-2xl text-slate-600 mb-8 pointer-events-auto">
          Experience artistry in 3D
        </p>
        <button className="pointer-events-auto bg-slate-900 text-white px-8 py-3 rounded-lg hover:bg-slate-800">
          Explore Collection
        </button>
      </div>
    </div>
  );
}
```

---

### 4.4 3D Product Card

**File: `components/3d/ProductCard3D.tsx`**

```typescript
'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { Suspense } from 'react';
import Link from 'next/link';

interface Product3DCardProps {
  id: string;
  name: string;
  price: number;
  modelPath: string;
  image: string;
  rating: number;
  reviews: number;
  isMobile: boolean;
}

function ProductModelPreview({ modelPath }: { modelPath: string }) {
  const { scene } = useGLTF(modelPath);
  return <primitive object={scene} scale={1} />;
}

export function ProductCard3D({
  id,
  name,
  price,
  modelPath,
  image,
  rating,
  reviews,
  isMobile,
}: Product3DCardProps) {
  return (
    <Link href={`/products/${id}`}>
      <div className="group cursor-pointer rounded-lg overflow-hidden bg-white shadow-md hover:shadow-xl transition-shadow">
        {/* 3D Preview */}
        <div className="relative w-full h-64 md:h-80 bg-gradient-to-br from-slate-50 to-slate-100">
          <Canvas dpr={isMobile ? 1 : 2}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[5, 5, 5]} intensity={0.8} />
            
            <Suspense fallback={null}>
              <ProductModelPreview modelPath={modelPath} />
            </Suspense>

            <OrbitControls
              autoRotate
              autoRotateSpeed={3}
              enableZoom={false}
            />
          </Canvas>

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
            <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity">
              View in 3D
            </span>
          </div>
        </div>

        {/* Product info */}
        <div className="p-4">
          <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2">
            {name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={i < Math.floor(rating) ? '⭐' : '☆'}
                />
              ))}
            </div>
            <span className="text-sm text-slate-600">
              ({reviews} reviews)
            </span>
          </div>

          {/* Price */}
          <p className="text-lg font-bold text-slate-900">
            Rs. {price.toLocaleString()}
          </p>

          {/* CTA */}
          <button className="w-full mt-3 bg-slate-900 text-white py-2 rounded-md hover:bg-slate-800 text-sm font-medium">
            Add to Cart
          </button>
        </div>
      </div>
    </Link>
  );
}
```

---

## 5. MOBILE OPTIMIZATION

### 5.1 Device Detection Hook

**File: `hooks/useMobileDetect.ts`**

```typescript
import { useEffect, useState } from 'react';

export function useMobileDetect() {
  const [isMobile, setIsMobile] = useState(false);
  const [isLowPerformance, setIsLowPerformance] = useState(false);

  useEffect(() => {
    // Check if mobile
    const userAgent = navigator.userAgent;
    const isMobileDevice =
      /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
        userAgent.toLowerCase()
      );
    setIsMobile(isMobileDevice);

    // Check performance (via device memory or connection)
    if ('deviceMemory' in navigator) {
      setIsLowPerformance((navigator as any).deviceMemory < 4);
    }

    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      if (connection?.effectiveType === '4g' || connection?.saveData) {
        setIsLowPerformance(true);
      }
    }

    // Resize listener
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return { isMobile, isLowPerformance };
}
```

---

### 5.2 Responsive Canvas Component

**File: `components/3d/ResponsiveCanvas.tsx`**

```typescript
'use client';

import { Canvas, CanvasProps } from '@react-three/fiber';
import { useMobileDetect } from '@/hooks/useMobileDetect';
import { ReactNode } from 'react';

interface ResponsiveCanvasProps extends Partial<CanvasProps> {
  children: ReactNode;
  fallback?: ReactNode;
}

export function ResponsiveCanvas({
  children,
  fallback,
  ...props
}: ResponsiveCanvasProps) {
  const { isMobile, isLowPerformance } = useMobileDetect();

  // If low performance device and mobile, show fallback (image)
  if (isLowPerformance && isMobile) {
    return <div>{fallback || 'Loading...'}</div>;
  }

  return (
    <Canvas
      dpr={isMobile ? 1 : window.devicePixelRatio}
      performance={{
        min: 0.1,
        max: isMobile ? 0.8 : 1,
        debounce: 200,
      }}
      {...props}
    >
      {children}
    </Canvas>
  );
}
```

---

### 5.3 Mobile-Optimized Product Page

**File: `app/(customer)/products/[id]/page.tsx`**

```typescript
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ProductModel } from '@/components/3d/ProductModel';
import { useMobileDetect } from '@/hooks/useMobileDetect';

export default function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { isMobile, isLowPerformance } = useMobileDetect();
  const [view, setView] = useState<'3d' | 'images'>('3d');

  // Product data (fetch from API in real implementation)
  const product = {
    id: params.id,
    name: 'Rose Cotton Crochet Blanket',
    price: 3500,
    images: ['/products/blanket-1.jpg', '/products/blanket-2.jpg'],
    modelPath: '/models/blanket.glb',
    description: 'Premium handmade crochet blanket...',
  };

  return (
    <div className="w-full">
      {isMobile ? (
        // Mobile layout
        <div className="flex flex-col">
          {/* View toggle */}
          <div className="flex gap-2 p-4 border-b">
            <button
              onClick={() => setView('3d')}
              className={`flex-1 py-2 px-4 rounded ${
                view === '3d'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-900'
              }`}
            >
              3D View
            </button>
            <button
              onClick={() => setView('images')}
              className={`flex-1 py-2 px-4 rounded ${
                view === 'images'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-900'
              }`}
            >
              Photos
            </button>
          </div>

          {/* Content based on view */}
          {view === '3d' && !isLowPerformance ? (
            <div className="h-96 w-full">
              <ProductModel
                modelPath={product.modelPath}
                productName={product.name}
                isMobile={true}
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 p-4">
              {product.images.map((img, idx) => (
                <Image
                  key={idx}
                  src={img}
                  alt={`${product.name} ${idx + 1}`}
                  width={300}
                  height={300}
                  className="w-full h-auto rounded-lg"
                />
              ))}
            </div>
          )}

          {/* Product info */}
          <div className="p-4">
            <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
            <p className="text-xl text-slate-900 font-bold mb-4">
              Rs. {product.price.toLocaleString()}
            </p>
            <p className="text-slate-600 mb-6">{product.description}</p>
            <button className="w-full bg-slate-900 text-white py-3 rounded-lg font-semibold">
              Add to Cart
            </button>
          </div>
        </div>
      ) : (
        // Desktop layout
        <div className="grid grid-cols-2 gap-8 p-8">
          {/* Left: 3D Model */}
          <div className="h-screen">
            <ProductModel
              modelPath={product.modelPath}
              productName={product.name}
              isMobile={false}
            />
          </div>

          {/* Right: Info */}
          <div className="flex flex-col justify-center">
            <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
            <p className="text-2xl text-slate-900 font-bold mb-6">
              Rs. {product.price.toLocaleString()}
            </p>
            <p className="text-slate-600 text-lg mb-8">{product.description}</p>

            {/* Specifications */}
            <div className="mb-8 border-t pt-6">
              <h3 className="font-bold mb-4">Specifications</h3>
              <ul className="space-y-2 text-slate-600">
                <li>• Material: 100% Premium Cotton</li>
                <li>• Size: 60" × 80"</li>
                <li>• Color: Rose Pink</li>
                <li>• Handmade in Faisalabad, Pakistan</li>
              </ul>
            </div>

            {/* CTA */}
            <button className="bg-slate-900 text-white py-4 rounded-lg font-bold text-lg hover:bg-slate-800">
              Add to Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## 6. 3D LANDING PAGE

**File: `app/page.tsx`**

```typescript
'use client';

import { Hero3D } from '@/components/3d/Hero3D';
import { ProductCard3D } from '@/components/3d/ProductCard3D';
import { useMobileDetect } from '@/hooks/useMobileDetect';

const products = [
  {
    id: '1',
    name: 'Rose Cotton Blanket',
    price: 3500,
    modelPath: '/models/blanket.glb',
    image: '/products/blanket.jpg',
    rating: 4.8,
    reviews: 127,
  },
  {
    id: '2',
    name: 'Navy Crochet Hat',
    price: 1200,
    modelPath: '/models/hat.glb',
    image: '/products/hat.jpg',
    rating: 4.9,
    reviews: 84,
  },
  // ... more products
];

export default function Home() {
  const { isMobile } = useMobileDetect();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <Hero3D />

      {/* Trust Section */}
      <section className="py-16 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Why Choose Crochet Dwell?
          </h2>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                icon: '🧶',
                title: 'Handmade Quality',
                desc: 'Every stitch is intentional',
              },
              {
                icon: '✨',
                title: 'Premium Materials',
                desc: 'Finest yarns that last',
              },
              {
                icon: '🚚',
                title: 'Fast Delivery',
                desc: '3-5 days across Pakistan',
              },
              {
                icon: '💚',
                title: 'Made in Pakistan',
                desc: 'Supporting local artisans',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="text-center p-6 rounded-lg bg-slate-50"
              >
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16 px-4 md:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Featured Collection
          </h2>

          <div className={`grid gap-6 ${
            isMobile ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-4'
          }`}>
            {products.map((product) => (
              <ProductCard3D
                key={product.id}
                {...product}
                isMobile={isMobile}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 md:px-8 bg-slate-900 text-white text-center">
        <h2 className="text-4xl font-bold mb-6">
          Explore the Full Collection
        </h2>
        <p className="text-lg mb-8 text-slate-300">
          Discover handmade pieces that tell a story
        </p>
        <button className="bg-white text-slate-900 px-8 py-3 rounded-lg font-bold hover:bg-slate-100">
          Shop Now
        </button>
      </section>
    </div>
  );
}
```

---

## 7. PERFORMANCE OPTIMIZATION

### 7.1 Model Optimization Checklist

```bash
# Before export from Blender/Spline:

1. GEOMETRY OPTIMIZATION
   - ✓ Reduce polygon count (target: 50k-100k polys per product)
   - ✓ Merge meshes where possible
   - ✓ Remove hidden faces
   - ✓ Use LOD (Level of Detail) models for far distances

2. TEXTURE OPTIMIZATION
   - ✓ Use power-of-2 sizes (1024, 2048)
   - ✓ Export as WebP or compressed JPEG
   - ✓ Use mipmaps for better quality at distance
   - ✓ Combine textures into atlases when possible

3. EXPORT SETTINGS (Blender/Spline)
   - ✓ Format: glTF (.glb with DRACO compression)
   - ✓ Include: Geometry, Materials, Animations (if any)
   - ✓ Compression: DRACO level 7
   - ✓ File size target: <5MB per model (mobile friendly)

4. TESTING
   - ✓ Test on low-end mobile (iPhone SE, Android budget)
   - ✓ Test on 3G/4G connections
   - ✓ Use Lighthouse to check performance
   - ✓ Monitor WebGL usage (GPU)
```

### 7.2 Model Loading Strategy

**File: `lib/model-loader.ts`**

```typescript
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

// Preload and cache models
const modelCache = new Map();

export async function loadModel(path: string) {
  if (modelCache.has(path)) {
    return modelCache.get(path);
  }

  const gltf = await gltfLoader.loadAsync(path);
  modelCache.set(path, gltf);
  return gltf;
}

// Preload multiple models
export async function preloadModels(paths: string[]) {
  await Promise.all(paths.map((path) => loadModel(path)));
}
```

### 7.3 Vercel Image Optimization

**File: `next.config.js`**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Optimize images on-the-fly
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year
  },
  // Enable compression
  compress: true,
  // Optimize fonts
  optimizeFonts: true,
};

module.exports = nextConfig;
```

---

## 8. ANIMATION LIBRARY (GSAP)

**File: `lib/animations.ts`**

```typescript
import gsap from 'gsap';

// Scroll-triggered animations
export function setupScrollAnimations() {
  if (typeof window === 'undefined') return;

  const ScrollTrigger = require('gsap/ScrollTrigger').default;
  gsap.registerPlugin(ScrollTrigger);

  // Animate elements on scroll
  gsap.utils.toArray('[data-animate]').forEach((element: any) => {
    gsap.from(element, {
      opacity: 0,
      y: 50,
      duration: 1,
      scrollTrigger: {
        trigger: element,
        start: 'top 80%',
      },
    });
  });
}

// Card hover animation
export function animateCardHover(element: HTMLElement) {
  gsap.to(element, {
    y: -10,
    boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
    duration: 0.3,
  });
}

// Button click animation
export function animateButtonClick(element: HTMLElement) {
  gsap.to(element, {
    scale: 0.95,
    duration: 0.1,
    yoyo: true,
    repeat: 1,
  });
}
```

---

## 9. TESTING ON MOBILE

### 9.1 Local Testing

```bash
# Test on iPhone
npm run dev
# Open on mobile: https://[your-ip]:3000

# Test on Android
# Use Android Studio emulator or physical device

# Use Chrome DevTools (F12 → Toggle device toolbar)
# Test different screen sizes: iPhone 12, iPad, Pixel 6, etc.
```

### 9.2 Performance Profiling

```bash
# Run Lighthouse audit
npm run build
# Open DevTools → Lighthouse → Analyze page load

# Expected scores:
# Performance: 90+
# Accessibility: 95+
# Best Practices: 95+
# SEO: 95+
```

---

## 10. DEPLOYMENT CHECKLIST

```markdown
# Pre-Launch Checklist

## Performance
- [ ] Lighthouse score 90+ on mobile
- [ ] Models load in <3 seconds on 4G
- [ ] No WebGL errors on low-end devices
- [ ] Fallback images for 3D (if JS fails)

## Mobile
- [ ] Responsive on iPhone SE - 14 Pro Max
- [ ] Responsive on Android: Samsung S10 - S23
- [ ] Touchscreen navigation working
- [ ] No horizontal scroll on any screen size

## Accessibility
- [ ] All 3D models have alt text
- [ ] Keyboard navigation working
- [ ] Color contrast meets WCAG AA
- [ ] Screen reader support for labels

## Cross-Browser
- [ ] Chrome 90+
- [ ] Safari 14+
- [ ] Firefox 88+
- [ ] Edge 90+

## Analytics
- [ ] Google Analytics 4 tracking
- [ ] Custom events for 3D interactions
- [ ] Error tracking (Sentry)

## SEO
- [ ] Meta tags for all pages
- [ ] Schema markup for products
- [ ] Sitemap.xml
- [ ] robots.txt

## Security
- [ ] HTTPS enforced
- [ ] CSP headers configured
- [ ] No sensitive data in source
- [ ] API keys in environment variables
```

---

## 11. PRODUCTION 3D WEBSITE EXAMPLE

Here's what a production section looks like:

```typescript
// app/page.tsx (Full example)

'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useMobileDetect } from '@/hooks/useMobileDetect';
import Image from 'next/image';

// Lazy load 3D components
const Hero3D = dynamic(() =>
  import('@/components/3d/Hero3D').then((mod) => ({ default: mod.Hero3D })),
  { ssr: false }
);

const ProductCard3D = dynamic(
  () =>
    import('@/components/3d/ProductCard3D').then(
      (mod) => ({ default: mod.ProductCard3D })
    ),
  { ssr: false }
);

export default function Home() {
  const { isMobile } = useMobileDetect();

  return (
    <main>
      {/* Hero - 3D or fallback image */}
      <Suspense
        fallback={
          <div className="h-screen w-full bg-slate-100 flex items-center justify-center">
            <Image
              src="/hero-fallback.jpg"
              alt="Crochet Dwell Hero"
              fill
              className="object-cover"
            />
          </div>
        }
      >
        <Hero3D />
      </Suspense>

      {/* Rest of page... */}
    </main>
  );
}
```

---

## 12. BEST PRACTICES

### ✅ DO

- ✓ Preload critical 3D models
- ✓ Use DRACO compression for models
- ✓ Test on real devices (not just browser devtools)
- ✓ Provide fallback images for low-end devices
- ✓ Cache models in service worker (future PWA)
- ✓ Use CDN for model delivery (Vercel, Cloudflare)
- ✓ Monitor 3D rendering performance

### ❌ DON'T

- ✗ Load all models at once
- ✗ Use massive high-poly models
- ✗ Auto-play music or heavy animations
- ✗ Force 3D on mobile (provide 2D option)
- ✗ Block main thread with 3D computations
- ✗ Use uncompressed textures
- ✗ Forget accessibility (keyboard nav, alt text)

---

## 13. TROUBLESHOOTING

### Problem: Models not loading on mobile

**Solution:**
```typescript
// Check network
if (navigator.connection?.effectiveType === '2g') {
  // Load low-poly version
  loadModel('/models/blanket-low-poly.glb');
} else {
  loadModel('/models/blanket.glb');
}
```

### Problem: Performance drop on scroll

**Solution:**
```typescript
// Reduce quality when scrolling
let scrollTimeout;
window.addEventListener('scroll', () => {
  canvas.dpr = 0.5; // Reduce quality
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    canvas.dpr = isMobile ? 1 : window.devicePixelRatio;
  }, 500);
});
```

### Problem: WebGL not supported

**Solution:**
```typescript
// Check WebGL support
const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl') ||
           canvas.getContext('webgl2');

if (!gl) {
  // Show fallback (image-based product showcase)
  return <ProductCardFallback {...props} />;
}
```

---

## 14. NEXT STEPS

1. **Create 3D Models**
   - Use Blender (free) or Spline (easy)
   - Export as .glb with DRACO compression
   - Target: 1-5MB per model

2. **Set Up Project**
   - Follow project structure above
   - Install dependencies
   - Configure Supabase + Stripe

3. **Build Components**
   - Start with ProductModel.tsx
   - Add Hero3D component
   - Create ProductCard3D

4. **Test on Mobile**
   - Deploy to Vercel preview
   - Test on real devices
   - Optimize based on performance

5. **Launch**
   - Deploy to production
   - Monitor analytics
   - Gather user feedback

---

## 📚 RESOURCES

- **Three.js Docs:** https://threejs.org/docs/
- **React Three Fiber:** https://docs.pmnd.rs/react-three-fiber/
- **Drei Utilities:** https://github.com/pmndrs/drei
- **GSAP Animations:** https://gsap.com/docs/
- **Spline Editor:** https://spline.design/
- **Blender:** https://www.blender.org/

---

**Document Owner:** Frontend & 3D Team  
**Last Updated:** July 2026  
**Next Review:** August 2026  

