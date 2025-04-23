import { useRef, useEffect, useState } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Cloud, Stars } from "@react-three/drei";
import * as THREE from "three";

// Enhanced Weather Effects Component
const WeatherEffect = ({ condition, modelSize, isDay = true }) => {
  const { scene } = useThree();
  const effectRef = useRef();
  const particleCountRef = useRef(0);
  const scaleRef = useRef(0);
  const sunRef = useRef();
  const moonRef = useRef();
  const cloudsRef = useRef([]);
  
  // Clean up previous effects
  useEffect(() => {
    return () => {
      // Reset scene background and fog
      scene.background = new THREE.Color(0x87CEEB);
      scene.fog = null;
    };
  }, [scene]);

  // Set up weather effects
  useEffect(() => {
    if (!condition || !effectRef.current) return;
    const group = effectRef.current;
    
    // Clear previous effects
    while (group.children.length) {
      const child = group.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
      group.remove(child);
    }
    
    // Scale to model size
    scaleRef.current = Math.max(modelSize.x, modelSize.y, modelSize.z) * 2.5;
    
    const conditionLower = condition.toLowerCase();
    
    // Set appropriate sky color and fog based on weather and time of day
    if (["rain", "drizzle", "thunderstorm"].includes(conditionLower)) {
      // Rainy sky
      scene.background = new THREE.Color(isDay ? 0x4B5D67 : 0x1A2A33);
      scene.fog = new THREE.FogExp2(isDay ? 0x4B5D67 : 0x1A2A33, 0.005);
      
      // Add rain particles
      particleCountRef.current = conditionLower === "drizzle" ? 3000 : 
                                conditionLower === "thunderstorm" ? 7000 : 5000;
      
      const rainGeometry = new THREE.BufferGeometry();
      const rainMaterial = new THREE.PointsMaterial({
        color: conditionLower === "thunderstorm" ? 0x8888ff : 0xaaaaaa,
        size: conditionLower === "drizzle" ? 0.05 : 0.1,
        transparent: true,
        opacity: 0.7,
      });

      const positions = new Float32Array(particleCountRef.current * 3);
      const velocities = new Float32Array(particleCountRef.current);

      for (let i = 0; i < particleCountRef.current; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() * 2 - 1) * scaleRef.current;
        positions[i3 + 1] = Math.random() * scaleRef.current * 0.8 + modelSize.y * 1.5;
        positions[i3 + 2] = (Math.random() * 2 - 1) * scaleRef.current;
        velocities[i] = 0.1 + Math.random() * 0.3;
      }

      rainGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      rainGeometry.setAttribute("velocity", new THREE.BufferAttribute(velocities, 1));

      const rainDrops = new THREE.Points(rainGeometry, rainMaterial);
      group.add(rainDrops);
      
      // Add storm clouds
      const cloudCount = 20;
      cloudsRef.current = [];
      
      for (let i = 0; i < cloudCount; i++) {
        const cloudSize = 3 + Math.random() * 7;
        const cloudGeometry = new THREE.SphereGeometry(cloudSize, 8, 8);
        const cloudMaterial = new THREE.MeshLambertMaterial({
          color: conditionLower === "thunderstorm" ? 0x333333 : 0x666666,
          transparent: true,
          opacity: 0.7 + Math.random() * 0.3,
        });

        const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
        
        // Position clouds above the model
        cloud.position.set(
          (Math.random() * 2 - 1) * scaleRef.current * 0.8,
          modelSize.y * 1.5 + 10 + Math.random() * 20,
          (Math.random() * 2 - 1) * scaleRef.current * 0.8
        );
        
        // Scale clouds for variety
        const scaleX = 1.5 + Math.random() * 1.0;
        const scaleY = 0.6 + Math.random() * 0.4;
        const scaleZ = 1.0 + Math.random() * 0.8;
        cloud.scale.set(scaleX, scaleY, scaleZ);
        
        // Add velocity for animation
        cloud.userData.velocity = (Math.random() - 0.5) * 0.03;
        
        cloudsRef.current.push(cloud);
        group.add(cloud);
      }
      
      // Add lightning for thunderstorms
      if (conditionLower === "thunderstorm") {
        const lightningGeometry = new THREE.BoxGeometry(0.5, 15, 0.5);
        const lightningMaterial = new THREE.MeshBasicMaterial({
          color: 0xFFFFFF,
          transparent: true,
          opacity: 0,
        });
        
        const lightning = new THREE.Mesh(lightningGeometry, lightningMaterial);
        lightning.position.set(0, modelSize.y * 1.5, 0);
        lightning.userData.active = false;
        lightning.userData.timer = 0;
        
        group.add(lightning);
      }
    } else if (conditionLower === "snow") {
      // Snowy sky
      scene.background = new THREE.Color(isDay ? 0xE8F4FA : 0x2A3B4C);
      scene.fog = new THREE.FogExp2(isDay ? 0xE8F4FA : 0x2A3B4C, 0.003);
      
      // Add snow particles
      particleCountRef.current = 4000;
      const snowGeometry = new THREE.BufferGeometry();
      const snowMaterial = new THREE.PointsMaterial({
        color: 0xFFFFFF,
        size: 0.2,
        transparent: true,
        opacity: 0.8,
      });

      const positions = new Float32Array(particleCountRef.current * 3);
      const velocities = new Float32Array(particleCountRef.current * 3);

      for (let i = 0; i < particleCountRef.current; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() * 2 - 1) * scaleRef.current;
        positions[i3 + 1] = Math.random() * scaleRef.current * 0.8 + modelSize.y * 1.5;
        positions[i3 + 2] = (Math.random() * 2 - 1) * scaleRef.current;
        
        // Random velocities for more natural movement
        velocities[i3] = (Math.random() - 0.5) * 0.05;
        velocities[i3 + 1] = 0.05 + Math.random() * 0.1;
        velocities[i3 + 2] = (Math.random() - 0.5) * 0.05;
      }

      snowGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      snowGeometry.setAttribute("velocity", new THREE.BufferAttribute(velocities, 3));

      const snowflakes = new THREE.Points(snowGeometry, snowMaterial);
      group.add(snowflakes);
      
      // Add light clouds for snow
      const cloudCount = 15;
      cloudsRef.current = [];
      
      for (let i = 0; i < cloudCount; i++) {
        const cloudSize = 3 + Math.random() * 5;
        const cloudGeometry = new THREE.SphereGeometry(cloudSize, 8, 8);
        const cloudMaterial = new THREE.MeshLambertMaterial({
          color: 0xDDDDDD,
          transparent: true,
          opacity: 0.6 + Math.random() * 0.2,
        });

        const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
        
        // Position clouds above the model
        cloud.position.set(
          (Math.random() * 2 - 1) * scaleRef.current * 0.8,
          modelSize.y * 1.5 + 10 + Math.random() * 15,
          (Math.random() * 2 - 1) * scaleRef.current * 0.8
        );
        
        // Scale clouds for variety
        const scaleX = 1.2 + Math.random() * 0.8;
        const scaleY = 0.6 + Math.random() * 0.4;
        const scaleZ = 1.0 + Math.random() * 0.6;
        cloud.scale.set(scaleX, scaleY, scaleZ);
        
        // Add velocity for animation
        cloud.userData.velocity = (Math.random() - 0.5) * 0.02;
        
        cloudsRef.current.push(cloud);
        group.add(cloud);
      }
    } else if (["clouds", "cloudy", "partly cloudy", "overcast"].includes(conditionLower)) {
      // Cloudy sky
      scene.background = new THREE.Color(isDay ? 0xB4C4D0 : 0x2A3B4C);
      scene.fog = new THREE.FogExp2(isDay ? 0xB4C4D0 : 0x2A3B4C, 0.001);
      
      // Add clouds
      const cloudCount = conditionLower === "partly cloudy" ? 10 : 
                         conditionLower === "overcast" ? 25 : 15;
      cloudsRef.current = [];
      
      for (let i = 0; i < cloudCount; i++) {
        const cloudSize = 3 + Math.random() * 6;
        const cloudGeometry = new THREE.SphereGeometry(cloudSize, 8, 8);
        const cloudMaterial = new THREE.MeshLambertMaterial({
          color: isDay ? 0xCCCCCC : 0x666666,
          transparent: true,
          opacity: 0.6 + Math.random() * 0.3,
        });

        const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
        
        // Position clouds above the model
        cloud.position.set(
          (Math.random() * 2 - 1) * scaleRef.current * 0.8,
          modelSize.y * 1.5 + 10 + Math.random() * 15,
          (Math.random() * 2 - 1) * scaleRef.current * 0.8
        );
        
        // Scale clouds for variety
        const scaleX = 1.5 + Math.random() * 1.0;
        const scaleY = 0.6 + Math.random() * 0.4;
        const scaleZ = 1.0 + Math.random() * 0.8;
        cloud.scale.set(scaleX, scaleY, scaleZ);
        
        // Add velocity for animation
        cloud.userData.velocity = (Math.random() - 0.5) * 0.02;
        
        cloudsRef.current.push(cloud);
        group.add(cloud);
      }
      
      // Add sun or moon for partly cloudy
      if (conditionLower === "partly cloudy") {
        if (isDay) {
          // Add sun
          const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
          const sunMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFFF99,
            transparent: true,
            opacity: 0.8,
          });
          
          const sun = new THREE.Mesh(sunGeometry, sunMaterial);
          sun.position.set(
            scaleRef.current * 0.7,
            modelSize.y * 1.5 + 30,
            -scaleRef.current * 0.7
          );
          
          // Add glow
          const glowGeometry = new THREE.SphereGeometry(7, 32, 32);
          const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFFFCC,
            transparent: true,
            opacity: 0.4,
          });
          
          const glow = new THREE.Mesh(glowGeometry, glowMaterial);
          sun.add(glow);
          
          // Add sunlight
          const sunLight = new THREE.DirectionalLight(0xFFFFCC, 0.8);
          sunLight.position.copy(sun.position);
          
          group.add(sun, sunLight);
          sunRef.current = sun;
        } else {
          // Add moon
          const moonGeometry = new THREE.SphereGeometry(4, 32, 32);
          const moonMaterial = new THREE.MeshBasicMaterial({
            color: 0xDDDDFF,
            transparent: true,
            opacity: 0.9,
          });
          
          const moon = new THREE.Mesh(moonGeometry, moonMaterial);
          moon.position.set(
            scaleRef.current * 0.7,
            modelSize.y * 1.5 + 30,
            -scaleRef.current * 0.7
          );
          
          // Add glow
          const glowGeometry = new THREE.SphereGeometry(5, 32, 32);
          const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xCCCCFF,
            transparent: true,
            opacity: 0.3,
          });
          
          const glow = new THREE.Mesh(glowGeometry, glowMaterial);
          moon.add(glow);
          
          // Add moonlight
          const moonLight = new THREE.DirectionalLight(0xCCCCFF, 0.5);
          moonLight.position.copy(moon.position);
          
          group.add(moon, moonLight);
          moonRef.current = moon;
        }
      }
    } else if (["mist", "fog", "haze"].includes(conditionLower)) {
      // Foggy sky
      scene.background = new THREE.Color(isDay ? 0xCCCCCC : 0x444444);
      scene.fog = new THREE.FogExp2(isDay ? 0xCCCCCC : 0x444444, 0.008);
      
      // Add fog particles
      particleCountRef.current = 3000;
      const fogGeometry = new THREE.BufferGeometry();
      const fogMaterial = new THREE.PointsMaterial({
        color: isDay ? 0xDDDDDD : 0x999999,
        size: 0.5,
        transparent: true,
        opacity: 0.3,
      });

      const positions = new Float32Array(particleCountRef.current * 3);
      for (let i = 0; i < particleCountRef.current; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() * 2 - 1) * scaleRef.current;
        positions[i3 + 1] = (Math.random() * 2 - 1) * scaleRef.current * 0.5 + modelSize.y;
        positions[i3 + 2] = (Math.random() * 2 - 1) * scaleRef.current;
      }

      fogGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const fogPoints = new THREE.Points(fogGeometry, fogMaterial);
      group.add(fogPoints);
    } else if (["clear", "sunny"].includes(conditionLower)) {
      // Clear sky
      scene.background = new THREE.Color(isDay ? 0x87CEEB : 0x0C1445);
      scene.fog = null;
      
      if (isDay) {
        // Add sun
        const sunGeometry = new THREE.SphereGeometry(6, 32, 32);
        const sunMaterial = new THREE.MeshBasicMaterial({
          color: 0xFFFF00,
          transparent: true,
          opacity: 0.9,
        });
        
        const sun = new THREE.Mesh(sunGeometry, sunMaterial);
        sun.position.set(
          scaleRef.current * 0.7,
          modelSize.y * 1.5 + 30,
          -scaleRef.current * 0.7
        );
        
        // Add glow
        const glowGeometry = new THREE.SphereGeometry(9, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
          color: 0xFFFF99,
          transparent: true,
          opacity: 0.4,
        });
        
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        sun.add(glow);
        
        // Add sunlight
        const sunLight = new THREE.DirectionalLight(0xFFFFCC, 1.2);
        sunLight.position.copy(sun.position);
        
        group.add(sun, sunLight);
        sunRef.current = sun;
        
        // Add a few small clouds for realism
        const cloudCount = 5;
        cloudsRef.current = [];
        
        for (let i = 0; i < cloudCount; i++) {
          const cloudSize = 2 + Math.random() * 3;
          const cloudGeometry = new THREE.SphereGeometry(cloudSize, 8, 8);
          const cloudMaterial = new THREE.MeshLambertMaterial({
            color: 0xFFFFFF,
            transparent: true,
            opacity: 0.4 + Math.random() * 0.2,
          });

          const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
          
          // Position clouds above the model
          cloud.position.set(
            (Math.random() * 2 - 1) * scaleRef.current * 0.8,
            modelSize.y * 1.5 + 10 + Math.random() * 15,
            (Math.random() * 2 - 1) * scaleRef.current * 0.8
          );
          
          // Scale clouds for variety
          const scaleX = 1.2 + Math.random() * 0.6;
          const scaleY = 0.5 + Math.random() * 0.3;
          const scaleZ = 0.8 + Math.random() * 0.4;
          cloud.scale.set(scaleX, scaleY, scaleZ);
          
          // Add velocity for animation
          cloud.userData.velocity = (Math.random() - 0.5) * 0.01;
          
          cloudsRef.current.push(cloud);
          group.add(cloud);
        }
      } else {
        // Add moon
        const moonGeometry = new THREE.SphereGeometry(5, 32, 32);
        const moonMaterial = new THREE.MeshBasicMaterial({
          color: 0xFFFFDD,
          transparent: true,
          opacity: 0.9,
        });
        
        const moon = new THREE.Mesh(moonGeometry, moonMaterial);
        moon.position.set(
          scaleRef.current * 0.7,
          modelSize.y * 1.5 + 30,
          -scaleRef.current * 0.7
        );
        
        // Add glow
        const glowGeometry = new THREE.SphereGeometry(6, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
          color: 0xEEEECC,
          transparent: true,
          opacity: 0.3,
        });
        
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        moon.add(glow);
        
        // Add moonlight
        const moonLight = new THREE.DirectionalLight(0xCCCCFF, 0.7);
        moonLight.position.copy(moon.position);
        
        group.add(moon, moonLight);
        moonRef.current = moon;
        
        // Add stars
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
          color: 0xFFFFFF,
          size: 0.2,
          transparent: true,
          opacity: 0.8,
        });

        const starsCount = 1000;
        const starsPositions = new Float32Array(starsCount * 3);

        for (let i = 0; i < starsCount; i++) {
          const i3 = i * 3;
          starsPositions[i3] = (Math.random() * 2 - 1) * scaleRef.current * 2;
          starsPositions[i3 + 1] = Math.random() * scaleRef.current * 2;
          starsPositions[i3 + 2] = (Math.random() * 2 - 1) * scaleRef.current * 2;
        }

        starsGeometry.setAttribute("position", new THREE.BufferAttribute(starsPositions, 3));
        const stars = new THREE.Points(starsGeometry, starsMaterial);
        group.add(stars);
      }
    } else {
      // Default clear sky
      scene.background = new THREE.Color(isDay ? 0x87CEEB : 0x0C1445);
      scene.fog = null;
    }
  }, [condition, modelSize, scene, isDay]);

  // Animate weather effects
  useFrame(({ clock }) => {
    if (!effectRef.current) return;
    const group = effectRef.current;
    const time = clock.getElapsedTime();

    const conditionLower = condition?.toLowerCase();
    
    // Animate rain
    if (["rain", "drizzle", "thunderstorm"].includes(conditionLower)) {
      const rainPoints = group.children.find(child => child instanceof THREE.Points);
      if (rainPoints) {
        const positions = rainPoints.geometry.attributes.position.array;
        const velocities = rainPoints.geometry.attributes.velocity.array;
        
        for (let i = 0; i < particleCountRef.current; i++) {
          const i3 = i * 3;
          positions[i3 + 1] -= velocities[i];
          
          // Add slight horizontal movement for realism
          positions[i3] += Math.sin(time * 0.1 + i * 0.01) * 0.01;
          
          if (positions[i3 + 1] < -modelSize.y) {
            positions[i3 + 1] = modelSize.y * 1.5 + scaleRef.current * 0.5;
            positions[i3] = (Math.random() * 2 - 1) * scaleRef.current;
            positions[i3 + 2] = (Math.random() * 2 - 1) * scaleRef.current;
          }
        }
        
        rainPoints.geometry.attributes.position.needsUpdate = true;
      }
      
      // Animate clouds
      cloudsRef.current.forEach(cloud => {
        cloud.position.x += cloud.userData.velocity;
        
        // Wrap clouds around when they go off-screen
        if (cloud.position.x > scaleRef.current * 0.8) cloud.position.x = -scaleRef.current * 0.8;
        if (cloud.position.x < -scaleRef.current * 0.8) cloud.position.x = scaleRef.current * 0.8;
      });
      
        // Animate lightning for thunderstorms
        if (conditionLower === "thunderstorm") {
          const lightning = group.children.find(child => 
            child instanceof THREE.Mesh && child.geometry instanceof THREE.BoxGeometry);
          
          if (lightning) {
            if (!lightning.userData.active) {
              // Random chance to trigger lightning
              if (Math.random() < 0.005) {
                lightning.userData.active = true;
                lightning.userData.timer = 0;
                
                // Random position for lightning
                lightning.position.x = (Math.random() * 2 - 1) * scaleRef.current * 0.5;
                lightning.position.z = (Math.random() * 2 - 1) * scaleRef.current * 0.5;
                
                // Make lightning visible
                lightning.material.opacity = 0.8;
                
                // Add temporary bright light
                const flashLight = new THREE.PointLight(0xFFFFFF, 2, scaleRef.current);
                flashLight.position.copy(lightning.position);
                lightning.userData.flashLight = flashLight;
                group.add(flashLight);
                
                // Temporarily brighten the scene
                scene.background = new THREE.Color(0xaaaaff);
              }
            } else {
              // Animate active lightning
              lightning.userData.timer += 0.016; // Approx 60fps
              
              if (lightning.userData.timer > 0.1) {
                // Flash duration
                lightning.material.opacity = 0;
                lightning.userData.active = false;
                
                // Remove flash light
                if (lightning.userData.flashLight) {
                  group.remove(lightning.userData.flashLight);
                  lightning.userData.flashLight = null;
                }
                
                // Reset scene background
                scene.background = new THREE.Color(isDay ? 0x4B5D67 : 0x1A2A33);
              }
            }
          }
        }
      } else if (conditionLower === "snow") {
      // Animate snow
      const snowPoints = group.children.find(child => child instanceof THREE.Points);
      if (snowPoints) {
        const positions = snowPoints.geometry.attributes.position.array;
        const velocities = snowPoints.geometry.attributes.velocity.array;
        
        for (let i = 0; i < particleCountRef.current; i++) {
          const i3 = i * 3;
          
          // Add gentle swaying motion
          positions[i3] += velocities[i3] + Math.sin(time * 0.5 + i * 0.1) * 0.01;
          positions[i3 + 1] -= velocities[i3 + 1];
          positions[i3 + 2] += velocities[i3 + 2] + Math.cos(time * 0.5 + i * 0.1) * 0.01;
          
          if (positions[i3 + 1] < -modelSize.y) {
            positions[i3] = (Math.random() * 2 - 1) * scaleRef.current;
            positions[i3 + 1] = modelSize.y * 1.5 + scaleRef.current * 0.5;
            positions[i3 + 2] = (Math.random() * 2 - 1) * scaleRef.current;
          }
        }
        
        snowPoints.geometry.attributes.position.needsUpdate = true;
      }
      
      // Animate clouds
      cloudsRef.current.forEach(cloud => {
        cloud.position.x += cloud.userData.velocity;
        
        // Wrap clouds around when they go off-screen
        if (cloud.position.x > scaleRef.current * 0.8) cloud.position.x = -scaleRef.current * 0.8;
        if (cloud.position.x < -scaleRef.current * 0.8) cloud.position.x = scaleRef.current * 0.8;
      });
    } else if (["clouds", "cloudy", "partly cloudy", "overcast"].includes(conditionLower)) {
      // Animate clouds
      cloudsRef.current.forEach(cloud => {
        cloud.position.x += cloud.userData.velocity;
        
        // Wrap clouds around when they go off-screen
        if (cloud.position.x > scaleRef.current * 0.8) cloud.position.x = -scaleRef.current * 0.8;
        if (cloud.position.x < -scaleRef.current * 0.8) cloud.position.x = scaleRef.current * 0.8;
      });
      
      // Animate sun or moon
      if (sunRef.current) {
        sunRef.current.rotation.y = time * 0.1;
        
        // Subtle pulsing glow
        if (sunRef.current.children[0]) {
          const scale = 1.0 + Math.sin(time * 0.5) * 0.05;
          sunRef.current.children[0].scale.set(scale, scale, scale);
        }
      }
      
      if (moonRef.current) {
        moonRef.current.rotation.y = time * 0.05;
        
        // Subtle pulsing glow
        if (moonRef.current.children[0]) {
          const scale = 1.0 + Math.sin(time * 0.3) * 0.03;
          moonRef.current.children[0].scale.set(scale, scale, scale);
        }
      }
    } else if (["clear", "sunny"].includes(conditionLower)) {
      // Animate sun
      if (sunRef.current) {
        sunRef.current.rotation.y = time * 0.1;
        
        // Pulsing glow
        if (sunRef.current.children[0]) {
          const scale = 1.0 + Math.sin(time * 0.5) * 0.05;
          sunRef.current.children[0].scale.set(scale, scale, scale);
        }
        
        // Animate small clouds if present
        cloudsRef.current.forEach(cloud => {
          cloud.position.x += cloud.userData.velocity;
          
          // Wrap clouds around when they go off-screen
          if (cloud.position.x > scaleRef.current * 0.8) cloud.position.x = -scaleRef.current * 0.8;
          if (cloud.position.x < -scaleRef.current * 0.8) cloud.position.x = scaleRef.current * 0.8;
        });
      }
      
      // Animate moon
      if (moonRef.current) {
        moonRef.current.rotation.y = time * 0.05;
        
        // Subtle pulsing glow
        if (moonRef.current.children[0]) {
          const scale = 1.0 + Math.sin(time * 0.3) * 0.03;
          moonRef.current.children[0].scale.set(scale, scale, scale);
        }
        
        // Twinkle stars
        const stars = group.children.find(child => 
          child instanceof THREE.Points && child.geometry.attributes.position.array.length > 2000);
        
        if (stars) {
          const originalOpacity = 0.8;
          stars.material.opacity = originalOpacity + Math.sin(time * 2) * 0.1;
        }
      }
    }
  });

  return <group ref={effectRef} />;
};

const Model = ({ url, floors, onFloorSelect, controlsRef, weather, isDay = true }) => {
  const { scene, camera, gl } = useThree();
  const { scene: gltfScene } = useGLTF(url);
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const [modelSize, setModelSize] = useState(new THREE.Vector3());

  useEffect(() => {
    scene.add(gltfScene);
    const box = new THREE.Box3().setFromObject(gltfScene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    setModelSize(size);
    
    // Center the model
    gltfScene.position.sub(center);
    // Adjust position to ensure model is visible
    gltfScene.position.y = 0;

    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 2.5; // Increased distance factor
    
    // Position camera to view the model properly
    camera.position.set(maxDim * 0.5, size.y * 0.5, cameraZ);
    camera.lookAt(0, size.y * 0.5, 0);
    camera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.set(0, size.y * 0.5, 0);
      controlsRef.current.enablePan = false;
      controlsRef.current.minDistance = maxDim * 0.8; // Increased minimum distance
      controlsRef.current.maxDistance = maxDim * 5; // Increased maximum distance
      controlsRef.current.update();
    }

    const handleResize = () => {
      camera.aspect = gl.domElement.clientWidth / gl.domElement.clientHeight;
      camera.updateProjectionMatrix();
      
      // Recalculate camera position to ensure model fits in view
      cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 2.5;
      camera.position.set(maxDim * 0.5, size.y * 0.5, cameraZ);
      camera.lookAt(0, size.y * 0.5, 0);
      
      if (controlsRef.current) {
        controlsRef.current.update();
      }
    };

    window.addEventListener("resize", handleResize);
    return () => {
      scene.remove(gltfScene);
      window.removeEventListener("resize", handleResize);
    };
  }, [scene, gltfScene, camera, gl, controlsRef]);

  const handleClick = (event) => {
    const canvasBounds = gl.domElement.getBoundingClientRect();
    mouse.current.x =
      ((event.clientX - canvasBounds.left) / canvasBounds.width) * 2 - 1;
    mouse.current.y =
      -((event.clientY - canvasBounds.top) / canvasBounds.height) * 2 + 1;

    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(
      gltfScene.children,
      true
    );

    if (intersects.length > 0) {
      const object = intersects[0].object;
      const floorId = floors.find((f) =>
        object.name.toLowerCase().includes(f.name.toLowerCase())
      )?.id;
      if (floorId) {
        onFloorSelect(floorId);
      }
    }
  };

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("click", handleClick);
    return () => {
      canvas.removeEventListener("click", handleClick);
    };
  }, [gl, handleClick]);

  return (
    <>
      <primitive object={gltfScene} />
      <ambientLight intensity={isDay ? 0.8 : 0.3} />
      <directionalLight position={[10, 10, 5]} intensity={isDay ? 1.2 : 0.5} />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#00aaff" />
      {weather && <WeatherEffect condition={weather} modelSize={modelSize} isDay={isDay} />}
    </>
  );
};

const ModelViewer = ({ url, floors, onFloorSelect, weather, isDay = true }) => {
  const controlsRef = useRef();
  const [canvasStyle, setCanvasStyle] = useState({
    width: "100%",
    height: "100vh",
  });

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        // For medium and large screens with sidebar
        setCanvasStyle({
          width: "calc(100% - 256px)",
          height: "100vh",
          marginLeft: "256px",
        });
      } else {
        // For mobile screens (sidebar is hidden by default)
        setCanvasStyle({
          width: "100%",
          height: "100vh",
          marginLeft: "0",
        });
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <Canvas
      style={canvasStyle}
      camera={{ 
        fov: 45, // Reduced FOV for a more zoomed-out view
        near: 0.1, 
        far: 2000 // Increased far clipping plane
      }}
      gl={{ antialias: true }}
    >
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        minDistance={1}
        maxDistance={1000}
        // Start with a slightly elevated view
        minPolarAngle={Math.PI / 6} // Limit how far up you can orbit
        maxPolarAngle={Math.PI / 2} // Limit how far down you can orbit
      />
      {url && (
        <Model
          url={url}
          floors={floors}
          onFloorSelect={onFloorSelect}
          controlsRef={controlsRef}
          weather={weather}
          isDay={isDay}
        />
      )}
    </Canvas>
  );
};

export default ModelViewer;