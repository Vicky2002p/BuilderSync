import { useRef, useEffect, useState, useMemo } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, Billboard, useGLTF, Cloud } from "@react-three/drei";
import * as THREE from "three";

// SUN/MOON GLOW HELPERS
function makeSunTexture(size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");

  // Clip to a circular shape
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();

  // Base circle with gradient
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.08, "#ffffff");
  g.addColorStop(0.15, "#fffdf0");
  g.addColorStop(0.25, "#fef8d8");
  g.addColorStop(0.4, "#ffed87");
  g.addColorStop(0.55, "#ffda65");
  g.addColorStop(0.7, "rgba(255, 191, 58, 0.65)");
  g.addColorStop(0.85, "rgba(255, 173, 43, 0.4)");
  g.addColorStop(1, "rgba(255, 160, 36, 0)");

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Add subtle outer glow
  ctx.save();
  const outerGlow = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.48,
    size / 2,
    size / 2,
    size * 0.7
  );
  outerGlow.addColorStop(0, "rgba(255, 190, 60, 0.3)");
  outerGlow.addColorStop(0.5, "rgba(255, 190, 60, 0.1)");
  outerGlow.addColorStop(1, "rgba(255, 160, 36, 0)");
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = outerGlow;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  const texture = new THREE.Texture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function makeMoonTexture(size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");

  // Clip to a circular shape
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();

  // Moon base glow
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.15, "#f0f8ff");
  g.addColorStop(0.35, "#e1eeff");
  g.addColorStop(0.75, "rgba(180, 203, 228, 0.45)");
  g.addColorStop(1, "rgba(176, 198, 225, 0)");

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Create subtle crescent effect
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const shadowGradient = ctx.createRadialGradient(
    size / 2 + size * 0.1,
    size / 2 - size * 0.1,
    0,
    size / 2 + size * 0.1,
    size / 2 - size * 0.1,
    size / 2
  );
  shadowGradient.addColorStop(0, "rgba(70, 90, 120, 0)");
  shadowGradient.addColorStop(0.7, "rgba(70, 90, 120, 0.15)");
  shadowGradient.addColorStop(1, "rgba(70, 90, 120, 0.3)");
  ctx.fillStyle = shadowGradient;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  const texture = new THREE.Texture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// RAIN TEXTURE (vertical streak)
function makeRainTexture({ color = "#abd8fa", length = 128, thickness = 3 }) {
  const canvas = document.createElement("canvas");
  canvas.width = thickness;
  canvas.height = length;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, length);
  gradient.addColorStop(0, "rgba(171,216,250,0)");
  gradient.addColorStop(0.13, color);
  gradient.addColorStop(0.87, color);
  gradient.addColorStop(1, "rgba(171,216,250,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, thickness, length);
  const texture = new THREE.Texture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// SNOW TEXTURE (soft dot)
function makeSnowTexture({ color = "#fff", size = 48 }) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    1,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.Texture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// RAIN PARTICLES (APPLE-LIKE ANIMATION)
function RainParticles({ modelSize, count = 160, rainTexture }) {
  const group = useRef();
  const drops = useRef([]);
  const { camera } = useThree();

  // Calculate cloud height similar to the cloud positioning
  const cloudHeight = useMemo(() => {
    return modelSize.y * (0.7 + Math.random() * 0.23);
  }, [modelSize]);

  const [dropData] = useState(() =>
    Array.from({ length: count }).map(() => ({
      // Horizontal spread similar to clouds
      x: (Math.random() * 2 - 1) * (modelSize.x || 12) * 0.9,
      // Start at cloud height, with small variations
      y: cloudHeight * (0.9 + Math.random() * 0.2),
      // Depth similar to clouds
      z: (Math.random() * 2 - 1) * (modelSize.x || 10) * 0.8,
      speed: Math.random() * 0.18 + 0.11,
      sway: Math.random() * Math.PI * 2,
      length: Math.random() * 0.4 + 0.9,
      width: Math.random() * 0.02 + 0.06,
      opacity: Math.random() * 0.15 + 0.7,
    }))
  );

  // Keep cloud height updated based on camera viewpoint
  useFrame(() => {
    drops.current.forEach((mesh, i) => {
      if (!mesh) return;
      dropData[i].y -= dropData[i].speed;
      mesh.position.x =
        dropData[i].x + Math.sin(dropData[i].sway + dropData[i].y * 0.3) * 0.09;
      mesh.position.y = dropData[i].y;
      mesh.position.z = dropData[i].z;
      
      // When rain reaches ground, reset to cloud height
      if (dropData[i].y < -modelSize.y * 0.5) {
        // Reset to a random cloud position horizontally
        dropData[i].x = (Math.random() * 2 - 1) * (modelSize.x || 12) * 0.9;
        dropData[i].z = (Math.random() * 2 - 1) * (modelSize.x || 10) * 0.8;
        // Reset at cloud height
        dropData[i].y = cloudHeight * (0.9 + Math.random() * 0.2);
      }
      mesh.rotation.z = -0.2;
    });
  });

  return (
    <group ref={group}>
      {dropData.map((d, i) => (
        <mesh key={i} ref={(el) => (drops.current[i] = el)}>
          <planeGeometry args={[d.width, d.length]} />
          <meshBasicMaterial
            map={rainTexture}
            transparent
            opacity={d.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

// SNOW PARTICLES (APPLE-LIKE ANIMATION)
function SnowParticles({ modelSize, count = 80, snowTexture }) {
  const group = useRef();
  const flakes = useRef([]);
  const [flakeData] = useState(() =>
    Array.from({ length: count }).map(() => ({
      x: (Math.random() * 2 - 1) * (modelSize.x || 10),
      y: Math.random() * ((modelSize.y || 10) * 1.08),
      z: (Math.random() * 2 - 1) * (modelSize.x || 8) * 0.8,
      speed: Math.random() * 0.05 + 0.02,
      drift: Math.random() * Math.PI * 2,
      driftSpeed: Math.random() * 0.4 + 0.3,
      size: Math.random() * 0.19 + 0.18,
      opacity: 0.46 + Math.random() * 0.33,
      rotationSpeed: (Math.random() - 0.5) * 0.01,
      rotation: Math.random() * Math.PI,
    }))
  );

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    flakes.current.forEach((mesh, i) => {
      if (!mesh) return;
      flakeData[i].y -= flakeData[i].speed;
      const horizontalDrift =
        Math.sin(time * flakeData[i].driftSpeed + flakeData[i].drift) * 0.25;
      mesh.position.x = flakeData[i].x + horizontalDrift;
      mesh.position.y = flakeData[i].y;
      mesh.position.z = flakeData[i].z;
      mesh.rotation.z += flakeData[i].rotationSpeed;
      if (flakeData[i].y < -1.5) {
        flakeData[i].y = (modelSize.y || 10) * 1.03 + 1.5;
        flakeData[i].x = (Math.random() * 2 - 1) * (modelSize.x || 10);
      }
    });
  });

  return (
    <group ref={group}>
      {flakeData.map((d, i) => (
        <mesh key={i} ref={(el) => (flakes.current[i] = el)}>
          <planeGeometry args={[d.size, d.size]} />
          <meshBasicMaterial
            map={snowTexture}
            transparent
            opacity={d.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function ThunderstormEffect({ modelSize }) {
  const [lightningIntensity, setLightningIntensity] = useState(0);

  useEffect(() => {
    let timeout;
    const triggerLightning = () => {
      setLightningIntensity(0.8);
      timeout = setTimeout(() => {
        setLightningIntensity(0.3);
        timeout = setTimeout(() => {
          setLightningIntensity(0.7);
          timeout = setTimeout(() => {
            setLightningIntensity(0);
            timeout = setTimeout(triggerLightning, 3000 + Math.random() * 7000);
          }, 70);
        }, 50);
      }, 80);
    };
    timeout = setTimeout(triggerLightning, 1000 + Math.random() * 3000);
    return () => clearTimeout(timeout);
  }, []);

  if (lightningIntensity <= 0) return null;

  return (
    <mesh position={[0, modelSize.y / 2, 0]}>
      <planeGeometry args={[modelSize.x * 3, modelSize.y * 3]} />
      <meshBasicMaterial
        color="#f9fafb"
        transparent
        opacity={lightningIntensity}
        depthWrite={false}
      />
    </mesh>
  );
}

// SUN/MOON POSITION
function getSunMoonPosition(modelSize, camera, isDay) {
  // Calculate view frustum width based on camera position and FOV
  const distance = camera.position.length() * 0.8;
  const vFov = camera.fov * Math.PI / 180;
  const viewHeight = 2 * Math.tan(vFov / 2) * distance;
  const viewWidth = viewHeight * camera.aspect;
  
  // Top right position (with slight margins)
  return [
    viewWidth * 0.35,                // X: 35% from center toward right
    viewHeight * 0.35,               // Y: 35% from center toward top
    -distance * 0.95                 // Z: slightly in front of the camera's view plane
  ];
}

function isNearSunMoon(cloudPos, sunMoonPos, margin = 7.5) {
  return (
    Math.abs(cloudPos[0] - sunMoonPos[0]) < margin &&
    Math.abs(cloudPos[1] - sunMoonPos[1]) < margin &&
    Math.abs(cloudPos[2] - sunMoonPos[2]) < margin
  );
}

// Enhanced Sun
function EnhancedSun({ pos }) {
  const sunTexture = useMemo(() => makeSunTexture(512), []);
  return (
    <Billboard position={pos}>
      <mesh>
        <planeGeometry args={[9, 9]} />
        <meshBasicMaterial
          map={sunTexture}
          transparent
          opacity={0.95}
          depthWrite={false}
        />
      </mesh>
    </Billboard>
  );
}

// Night Stars
function NightStars({ modelSize }) {
  const stars = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const sizes = [];
    const colors = [];
    for (let i = 0; i < 300; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1) / 3;
      const x = modelSize.x * 1.5 * Math.sin(phi) * Math.cos(theta);
      const y =
        modelSize.y * 1.5 * Math.sin(phi) * Math.sin(theta) + modelSize.y / 2;
      const z = modelSize.x * 1.5 * Math.cos(phi);
      vertices.push(x, y, z);
      sizes.push(Math.random() * 1.5 + 0.5);
      const color = new THREE.Color();
      if (Math.random() > 0.8) {
        color.setRGB(0.8, 0.9, 1);
      } else if (Math.random() > 0.95) {
        color.setRGB(1, 0.9, 0.7);
      } else {
        color.setRGB(1, 1, 1);
      }
      colors.push(color.r, color.g, color.b);
    }
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(vertices, 3)
    );
    geometry.setAttribute("size", new THREE.Float32BufferAttribute(sizes, 1));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: 0.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
    });
    return <points geometry={geometry} material={material} />;
  }, [modelSize]);
  return stars;
}

// WEATHER EFFECTS COMPONENT
const WeatherEffect = ({ condition, modelSize, isDay = true, isModelLoaded }) => {
  const { scene, camera } = useThree();
  const sunTexture = useMemo(() => makeSunTexture(256), []);
  const moonTexture = useMemo(() => makeMoonTexture(256), []);
  const rainTexture = useMemo(() => makeRainTexture({}), []);
  const snowTexture = useMemo(() => makeSnowTexture({}), []);

  useEffect(() => {
    scene.background = null;
    scene.fog = null;
    return () => {
      scene.background = null;
      scene.fog = null;
    };
  }, [scene]);

  const c = condition ? condition.toLowerCase() : "";
  const isRain = c.includes("rain") || c.includes("drizzle");
  const isSnow = c.includes("snow") || c.includes("sleet");
  const isFog = c.includes("fog") || c.includes("mist");
  const isSunny = c.includes("clear") || c.includes("sunny");
  const isPartly = c.includes("partly");
  const isCloudy = c.includes("cloudy") || c.includes("overcast");
  const isThunder = c.includes("thunder") || c.includes("storm");

  const SunMoonAtCorner = () => {
    const [position, setPosition] = useState([0, 0, 0]);
    
    useFrame(() => {
      // Calculate position in every frame to adapt to camera changes
      const distance = camera.position.length() * 0.8;
      const vFov = camera.fov * Math.PI / 180;
      const viewHeight = 2 * Math.tan(vFov / 2) * distance;
      const viewWidth = viewHeight * camera.aspect;
      
      // Top right position
      setPosition([
        viewWidth * 0.60,
        viewHeight * 0.85,
        -distance * 0.95
      ]);
    });

    return isDay ? (
      <EnhancedSun pos={position} />
    ) : (
      <Billboard position={position}>
        <mesh>
          <planeGeometry args={[8, 8]} />
          <meshBasicMaterial
            map={moonTexture}
            transparent
            opacity={0.91}
            depthWrite={false}
          />
        </mesh>
      </Billboard>
    );
  };

  // Get the position for calculation with clouds
  const sunMoonPos = useMemo(() => {
    const distance = camera.position.length() * 0.8;
    const vFov = camera.fov * Math.PI / 180;
    const viewHeight = 2 * Math.tan(vFov / 2) * distance;
    const viewWidth = viewHeight * camera.aspect;
    
    return [
      viewWidth * 0.35,
      viewHeight * 0.35,
      -distance * 0.95
    ];
  }, [camera, modelSize]);

  const clouds = useMemo(() => {
    let count =
      isCloudy && !isPartly
        ? 27
        : isRain
        ? 19
        : isSnow
        ? 16
        : isPartly
        ? 11
        : 0;
    let color = isDay ? "#e3eaf6" : "#b9c3e1";
    return count > 0
      ? [...Array(count)].map((_, i) => {
          let tryCount = 0;
          let pos;
          do {
            pos = [
              (Math.random() * 2 - 1) *
                (modelSize.x || 14) *
                (0.67 + Math.random() * 0.38),
              isDay
                ? modelSize.y * (0.7 + Math.random() * 0.23)
                : modelSize.y * (0.6 + Math.random() * 1),
              (Math.random() * 2 - 1) *
                (modelSize.x || 10) *
                (0.81 + Math.random()),
            ];
            tryCount++;
          } while (isNearSunMoon(pos, sunMoonPos, 8.2) && tryCount < 10);
          return (
            <Cloud
              key={i}
              position={pos}
              opacity={0.39 + Math.random() * 0.16}
              speed={0.09 + Math.random() * 0.13}
              width={6 + Math.random() * 13}
              depth={1.7 + Math.random() * 2}
              segments={30}
              color={color}
            />
          );
        })
      : [];
  }, [c, modelSize, isDay, isRain, isSnow, isPartly, isCloudy, sunMoonPos, camera]);

  const sunMoon =
  (isSunny || isPartly) && isModelLoaded ? <SunMoonAtCorner /> : null;

  const fog = isFog ? (
    <Billboard position={[0, modelSize.y * 0.18, 0]}>
      <mesh>
        <planeGeometry
          args={[modelSize.x * 2 || 28, modelSize.x * 0.7 || 10]}
        />
        <meshBasicMaterial
          color="#dbe3ee"
          transparent
          opacity={isDay ? 0.2 : 0.14}
          depthWrite={false}
        />
      </mesh>
    </Billboard>
  ) : null;

  return (
    <group>
      {clouds}
      {isThunder && <ThunderstormEffect modelSize={modelSize} />}
      {isRain && (
        <RainParticles modelSize={modelSize} rainTexture={rainTexture} />
      )}
      {isSnow && (
        <SnowParticles modelSize={modelSize} snowTexture={snowTexture} />
      )}
      {fog}
      {sunMoon}
    </group>
  );
};

// DYNAMIC LIGHTING FOLLOWING CAMERA
function DynamicLight({ modelSize }) {
  const { camera } = useThree();
  const lightRef = useRef();
  // Add this:
  const targetRef = useRef();

  useFrame(() => {
    if (lightRef.current && targetRef.current) {
      // Position light slightly offset from camera, directed toward model center
      const cameraPos = camera.position.clone();
      const modelCenter = new THREE.Vector3(0, (modelSize.y || 12) * 0.1, 0);
      const lightDistance = cameraPos.distanceTo(modelCenter) * 0.8;
      const direction = modelCenter.clone().sub(cameraPos).normalize();
      lightRef.current.position.copy(
        cameraPos.clone().add(direction.multiplyScalar(lightDistance * 0.5))
      );
      targetRef.current.position.copy(modelCenter);
    }
  });

  return (
    <>
      <directionalLight
        ref={lightRef}
        intensity={2} // <-- Make it even brighter
        color="#fffff9"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        target={targetRef.current}
      />
      {/* Add a mesh as target reference */}
      <object3D ref={targetRef} />
    </>
  );
}

// 3D MODEL + WEATHER WRAPPER
const Model = ({
  url,
  floors,
  onFloorSelect,
  controlsRef,
  weather,
  isDay = true,
}) => {
  const { scene, camera, gl } = useThree();
  const { scene: gltfScene } = useGLTF(url);
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const [modelSize, setModelSize] = useState(new THREE.Vector3());
  const [isModelLoaded, setIsModelLoaded] = useState(false);

  useEffect(() => {
    scene.add(gltfScene);
    const box = new THREE.Box3().setFromObject(gltfScene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    setModelSize(size);
    gltfScene.position.sub(center);
    gltfScene.position.y = -size.y * 0.9;

    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 2.5;
    camera.position.set(maxDim * 0.6, size.y * 0.3, cameraZ);
    camera.lookAt(0, size.y * 0.1, 0);
    camera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.set(0, size.y * 0.1, 0);
      controlsRef.current.enablePan = false;
      controlsRef.current.minDistance = maxDim * 0.8;
      controlsRef.current.maxDistance = maxDim * 5;
      controlsRef.current.update();
    }

    setIsModelLoaded(true);

    const handleResize = () => {
      camera.aspect = gl.domElement.clientWidth / gl.domElement.clientHeight;
      camera.updateProjectionMatrix();
      cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 2.5;
      camera.position.set(maxDim * 0.5, size.y * 0.2, cameraZ);
      camera.lookAt(0, size.y * 0.1, 0);
      if (controlsRef.current) controlsRef.current.update();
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
  }, [gl, onFloorSelect]);

  return (
    <>
      <primitive object={gltfScene} />
      <ambientLight intensity={isDay ? 0.6 : 0.4} />
      <DynamicLight modelSize={modelSize} />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#00aaff" />
      <pointLight position={[0, -5, 0]} intensity={0.3} color="#ffffff" />
      {weather && (
        <WeatherEffect
          condition={weather}
          modelSize={modelSize}
          isDay={isDay}
          isModelLoaded={isModelLoaded}
        />
      )}
    </>
  );
};

// 3D CANVAS WRAPPER
const ModelViewer = ({ url, floors, onFloorSelect, weather, isDay = true }) => {
  const controlsRef = useRef();
  const [canvasStyle, setCanvasStyle] = useState({
    width: "100%",
    height: "100vh",
  });

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setCanvasStyle({
          width: "calc(100% - 256px)",
          height: "100vh",
          marginLeft: "256px",
        });
      } else {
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
      camera={{ fov: 45, near: 0.1, far: 2000 }}
      gl={{ antialias: true }}
    >
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        minDistance={1}
        maxDistance={1000}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2}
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
