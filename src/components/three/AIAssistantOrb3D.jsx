import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * 3D AI Assistant Orb powered by Three.js
 * Visualizes three distinct states: 'idle', 'processing', and 'generated'.
 */
export default function AIAssistantOrb3D({ state = 'idle', size = 128 }) {
  const mountRef = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.z = 4.2;

    scene.add(new THREE.AmbientLight(0xe0e7ff, 0.8));
    const keyLight = new THREE.PointLight(0x7c5cff, 3.2, 20);
    keyLight.position.set(2.5, 2.5, 3);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x22d3ee, 2.2, 20);
    rimLight.position.set(-2.5, -2, 2);
    scene.add(rimLight);

    const coreGeo = new THREE.IcosahedronGeometry(0.95, 3);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x7c5cff,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.45,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(1.16, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xa5b4fc,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireMesh);

    const ringGeo = new THREE.TorusGeometry(1.38, 0.025, 12, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.45,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.6;
    scene.add(ringMesh);

    let frameId;
    let t = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const currentState = stateRef.current;

      if (currentState === 'processing') {
        t += 0.065;
        coreMat.color.setHex(0x22d3ee);
        coreMat.emissive.setHex(0x0891b2);
        ringMat.color.setHex(0xa855f7);
        const pulse = 1 + Math.sin(t * 2.5) * 0.1;
        coreMesh.scale.setScalar(pulse);
        wireMesh.rotation.y += 0.045;
        wireMesh.rotation.x += 0.03;
        ringMesh.rotation.z += 0.06;
      } else if (currentState === 'generated') {
        t += 0.025;
        coreMat.color.setHex(0x10b981);
        coreMat.emissive.setHex(0x047857);
        ringMat.color.setHex(0x34d399);
        const pulse = 1 + Math.sin(t * 1.4) * 0.035;
        coreMesh.scale.setScalar(pulse);
        wireMesh.rotation.y += 0.012;
        ringMesh.rotation.z += 0.018;
      } else {
        t += 0.016;
        coreMat.color.setHex(0x7c5cff);
        coreMat.emissive.setHex(0x4c1d95);
        ringMat.color.setHex(0x22d3ee);
        const pulse = 1 + Math.sin(t) * 0.03;
        coreMesh.scale.setScalar(pulse);
        wireMesh.rotation.y += 0.008;
        ringMesh.rotation.z += 0.009;
      }

      coreMesh.rotation.y = t * 0.45;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [size]);

  const statusMeta = {
    idle: { label: 'Orb Idle', tone: 'badge-violet' },
    processing: { label: 'Synthesizing Local Draft...', tone: 'badge-cyan' },
    generated: { label: 'Local Draft Ready', tone: 'badge-emerald' },
  }[state] || { label: 'Orb Ready', tone: 'badge-violet' };

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div
        ref={mountRef}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,92,255,0.18), transparent 72%)',
          display: 'grid',
          placeItems: 'center',
        }}
      />
      <span className={`badge ${statusMeta.tone}`}>{statusMeta.label}</span>
    </div>
  );
}
