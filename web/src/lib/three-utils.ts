import * as THREE from 'three';

export const calculateScale = (isMobile: boolean) => {
  return isMobile ? 0.8 : 1.2;
};

export const createMaterial = (color: string) => {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.4,
    metalness: 0.1,
  });
};
