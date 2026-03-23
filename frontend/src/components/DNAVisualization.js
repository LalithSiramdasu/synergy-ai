import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import '../styles/dna.css';

const DNAVisualization = ({ className = '' }) => {
  const containerRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetRotationRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020817);

    // Create camera
    const width = container.clientWidth;
    const height = container.clientHeight;
    const camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 1000);
    camera.position.z = 34;

    // Create renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Create DNA structure
    const dnaGroup = new THREE.Group();
    scene.add(dnaGroup);

    // DNA parameters
    const helixRadius = 8;
    const helixHeight = 40;
    const segments = 50;
    const sphereRadius = 0.4;

    // Create DNA double helix
    const strand1 = new THREE.Group();
    const strand2 = new THREE.Group();
    const basePairs = new THREE.Group();

    // Geometry for sphere (nucleotide)
    const sphereGeometry = new THREE.IcosahedronGeometry(sphereRadius, 3);

    // Strand 1 (Blue)
    const material1 = new THREE.MeshPhongMaterial({ color: 0x0066ff, emissive: 0x0033ff });
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 4; // Two full rotations
      const y = (i / segments) * helixHeight - helixHeight / 2;
      const x = Math.cos(angle) * helixRadius;
      const z = Math.sin(angle) * helixRadius;

      const sphere = new THREE.Mesh(sphereGeometry, material1);
      sphere.position.set(x, y, z);
      strand1.add(sphere);
    }

    // Strand 2 (Purple)
    const material2 = new THREE.MeshPhongMaterial({ color: 0xff0099, emissive: 0xcc0066 });
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 4 + Math.PI; // Offset by 180 degrees
      const y = (i / segments) * helixHeight - helixHeight / 2;
      const x = Math.cos(angle) * helixRadius;
      const z = Math.sin(angle) * helixRadius;

      const sphere = new THREE.Mesh(sphereGeometry, material2);
      sphere.position.set(x, y, z);
      strand2.add(sphere);
    }

    // Base pairs (connecting lines)
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x00ffff, linewidth: 2 });
    const lineGeometry = new THREE.BufferGeometry();
    const points = [];

    for (let i = 0; i < segments; i++) {
      const angle1 = (i / segments) * Math.PI * 4;
      const angle2 = angle1 + Math.PI;
      const y = (i / segments) * helixHeight - helixHeight / 2;

      const x1 = Math.cos(angle1) * helixRadius;
      const z1 = Math.sin(angle1) * helixRadius;
      const x2 = Math.cos(angle2) * helixRadius;
      const z2 = Math.sin(angle2) * helixRadius;

      points.push(new THREE.Vector3(x1, y, z1));
      points.push(new THREE.Vector3(x2, y, z2));
    }

    lineGeometry.setFromPoints(points);
    const basePairLines = new THREE.LineSegments(lineGeometry, lineMaterial);
    basePairs.add(basePairLines);

    dnaGroup.add(strand1);
    dnaGroup.add(strand2);
    dnaGroup.add(basePairs);

    // Floating particles in background
    const particlesCount = 1400;
    const particlesGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particlesCount * 3);

    for (let index = 0; index < particlesCount * 3; index += 3) {
      particlePositions[index] = (Math.random() - 0.5) * 180;
      particlePositions[index + 1] = (Math.random() - 0.5) * 120;
      particlePositions[index + 2] = (Math.random() - 0.5) * 140;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      color: 0x61a5ff,
      size: 0.35,
      transparent: true,
      opacity: 0.6
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x0066ff, 1, 100);
    pointLight1.position.set(30, 20, 30);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xff0099, 1, 100);
    pointLight2.position.set(-30, -20, 30);
    scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0x6ab8ff, 0.9, 120);
    pointLight3.position.set(0, 35, 20);
    scene.add(pointLight3);

    // Mouse event listeners
    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      // Set target rotation based on mouse position
      targetRotationRef.current.y = mouseRef.current.x * Math.PI;
      targetRotationRef.current.x = mouseRef.current.y * (Math.PI / 2);
    };

    const onTouchMove = (e) => {
      const touch = e.touches[0];
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;

      targetRotationRef.current.y = mouseRef.current.x * Math.PI;
      targetRotationRef.current.x = mouseRef.current.y * (Math.PI / 2);
    };

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('touchmove', onTouchMove);

    // Handle window resize
    const onWindowResize = () => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;

      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', onWindowResize);

    // Animation loop
    let animationId;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Smooth rotation towards target (auto-rotate + mouse interaction)
      dnaGroup.rotation.x += (targetRotationRef.current.x - dnaGroup.rotation.x) * 0.05;
      dnaGroup.rotation.y += (targetRotationRef.current.y + 0.0014 - dnaGroup.rotation.y) * 0.05;
      particles.rotation.y += 0.0002;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onWindowResize);

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }

      renderer.dispose();
      sphereGeometry.dispose();
      material1.dispose();
      material2.dispose();
      lineMaterial.dispose();
      lineGeometry.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
    };
  }, []);

  return <div ref={containerRef} className={`dna-visualization ${className}`.trim()}></div>;
};

export default DNAVisualization;
