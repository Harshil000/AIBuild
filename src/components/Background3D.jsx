import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Background3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mountNode = mountRef.current;
    if (!mountNode) {
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountNode.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0x7dd3fc, 1.4);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(0x5eead4, 3.2, 20);
    keyLight.position.set(-3.2, 2.2, 3.5);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0x8b5cf6, 2.4, 20);
    fillLight.position.set(3.5, -1.4, 2.2);
    scene.add(fillLight);

    const group = new THREE.Group();
    scene.add(group);

    const particleCount = 920;
    const positions = new Float32Array(particleCount * 3);

    for (let index = 0; index < particleCount; index += 1) {
      const radius = 3.2 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[index * 3 + 2] = radius * Math.cos(phi);
    }

    const particlesGeometry = new THREE.BufferGeometry();
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particlesMaterial = new THREE.PointsMaterial({
      color: 0x8be9ff,
      size: 0.045,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    group.add(particles);

    const orbGeometry = new THREE.SphereGeometry(1.1, 44, 44);
    const orbMaterial = new THREE.MeshStandardMaterial({
      color: 0x0b1633,
      emissive: 0x1f9cff,
      emissiveIntensity: 0.42,
      roughness: 0.24,
      metalness: 0.12,
    });
    const orb = new THREE.Mesh(orbGeometry, orbMaterial);
    orb.position.set(1.8, -0.4, 0.2);
    group.add(orb);

    const ringGeometry = new THREE.TorusGeometry(2.1, 0.035, 18, 260);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x5eead4,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.35,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2.4;
    ring.position.set(-1.6, 1.1, -0.5);
    group.add(ring);

    const pointer = { x: 0, y: 0 };

    function handlePointerMove(event) {
      pointer.x = event.clientX / window.innerWidth - 0.5;
      pointer.y = event.clientY / window.innerHeight - 0.5;
    }

    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }

    let frame = 0;
    let rafId = 0;

    function animate() {
      frame += 0.0015;
      group.rotation.y = frame * 0.45 + pointer.x * 0.22;
      group.rotation.x = pointer.y * 0.12;
      particles.rotation.y += 0.00035;
      orb.rotation.y += 0.003;
      orb.rotation.x += 0.002;
      ring.rotation.z += 0.0012;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(rafId);
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      orbGeometry.dispose();
      orbMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      renderer.dispose();
      if (mountNode.contains(renderer.domElement)) {
        mountNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="pointer-events-none absolute inset-0 opacity-90" aria-hidden="true" />;
}
