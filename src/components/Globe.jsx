import { memo, useEffect, useMemo, useRef, useState } from "react";
import GlobeGL from "react-globe.gl";
import * as THREE from "three";

function makeStars(count = 520) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const radius = 260 + Math.random() * 420;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const index = i * 3;

    positions[index] = radius * Math.sin(phi) * Math.cos(theta);
    positions[index + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[index + 2] = radius * Math.cos(phi);

    const warmth = 0.72 + Math.random() * 0.28;
    colors[index] = warmth;
    colors[index + 1] = 0.82 + Math.random() * 0.18;
    colors[index + 2] = 1;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 1.25,
      transparent: true,
      opacity: 0.82,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
}

function makeOrbitingObjects() {
  const group = new THREE.Group();

  const ringMaterial = new THREE.MeshStandardMaterial({
    color: "#72f4ff",
    emissive: "#0d6f82",
    emissiveIntensity: 1.2,
    metalness: 0.15,
    roughness: 0.35,
    transparent: true,
    opacity: 0.44
  });

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(132, 0.28, 8, 96),
    ringMaterial
  );
  innerRing.rotation.x = Math.PI / 2.7;
  innerRing.rotation.y = Math.PI / 8;
  group.add(innerRing);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(164, 0.18, 8, 96),
    ringMaterial.clone()
  );
  outerRing.material.opacity = 0.24;
  outerRing.rotation.x = Math.PI / 2.15;
  outerRing.rotation.z = Math.PI / 5;
  group.add(outerRing);

  const satelliteMaterial = new THREE.MeshStandardMaterial({
    color: "#f8fcff",
    emissive: "#4df2ff",
    emissiveIntensity: 1.4,
    metalness: 0.72,
    roughness: 0.22
  });

  for (let i = 0; i < 3; i += 1) {
    const satellite = new THREE.Mesh(
      new THREE.OctahedronGeometry(4.2, 0),
      satelliteMaterial.clone()
    );
    const angle = (i / 3) * Math.PI * 2;
    const radius = 146 + (i % 2) * 28;

    satellite.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle * 1.3) * 18,
      Math.sin(angle) * radius
    );
    satellite.rotation.set(angle, angle * 0.4, angle * 0.2);
    satellite.userData.phase = angle;
    group.add(satellite);
  }

  return group;
}

function getCountryName(country) {
  return (
    country.properties.ADMIN ||
    country.properties.NAME_EN ||
    country.properties.NAME ||
    country.properties.name ||
    country.properties.NAME_LONG ||
    ""
  );
}

function Globe({ onCountrySelect }) {
  const globeRef = useRef();
  const sceneObjects = useRef(null);
  const [countries, setCountries] = useState([]);
  const [viewport, setViewport] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  const visibleLabels = useMemo(() => {
    return countries.filter((country) => country.properties.LABELRANK <= 5);
  }, [countries]);

  useEffect(() => {
    let isMounted = true;

    fetch("/countries.geojson")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted) setCountries(data.features);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    function handleResize() {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight
      });
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || sceneObjects.current) return;

    const scene = globe.scene();
    const camera = globe.camera();
    const renderer = globe.renderer();
    const controls = globe.controls();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;

    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.34;
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;

    globe.pointOfView({ lat: -12, lng: -48, altitude: 2.25 }, 1000);

    const ambient = new THREE.HemisphereLight("#d5fbff", "#06111f", 1.55);
    const sun = new THREE.DirectionalLight("#fff4d7", 2.4);
    sun.position.set(-120, 80, 180);

    const rim = new THREE.PointLight("#34f5ff", 1.6, 320);
    rim.position.set(120, -80, -180);

    const stars = makeStars();
    const orbital = makeOrbitingObjects();

    scene.add(ambient, sun, rim, stars, orbital);

    sceneObjects.current = {
      ambient,
      sun,
      rim,
      stars,
      orbital,
      frame: 0
    };

    function animate() {
      const objects = sceneObjects.current;
      if (!objects) return;

      objects.frame += 0.01;
      objects.stars.rotation.y += 0.00055;
      objects.orbital.rotation.y += 0.0038;

      objects.orbital.children.forEach((child, index) => {
        if (!child.userData.phase) return;
        child.rotation.x += 0.012 + index * 0.001;
        child.rotation.y += 0.018;
        child.position.y += Math.sin(objects.frame + child.userData.phase) * 0.018;
      });

      camera.lookAt(0, 0, 0);

      requestAnimationFrame(animate);
    }

    animate();

    return () => {
      scene.remove(ambient, sun, rim, stars, orbital);
      stars.geometry.dispose();
      stars.material.dispose();
      orbital.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      sceneObjects.current = null;
    };
  }, []);

  return (
    <section className="globe-stage" aria-label="Mapa mundial interativo">
      <div className="globe-vignette" />
      <GlobeGL
        ref={globeRef}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        showAtmosphere
        atmosphereColor="#52f6ff"
        atmosphereAltitude={0.2}
        polygonsData={countries}
        polygonAltitude={0.045}
        polygonCapCurvatureResolution={1}
        polygonCapColor={() => "rgba(41,178,255,0.48)"}
        polygonSideColor={() => "rgba(20, 250, 190, 0.18)"}
        polygonStrokeColor={() => "rgba(230, 255, 255, 0.42)"}
        polygonsTransitionDuration={0}
        labelsData={visibleLabels}
        labelLat={(d) => d.properties.LABEL_Y}
        labelLng={(d) => d.properties.LABEL_X}
        labelText={getCountryName}
        labelSize={(d) => (d.properties.LABELRANK <= 3 ? 0.68 : 0.46)}
        labelDotRadius={(d) => (d.properties.LABELRANK <= 3 ? 0.18 : 0.1)}
        labelColor={() => "rgba(245, 255, 255, 0.92)"}
        labelResolution={1}
        labelAltitude={0.075}
        onPolygonClick={(polygon) => {
          const name = getCountryName(polygon);

          if (!name) return;

          onCountrySelect(name);
        }}
        width={viewport.width}
        height={viewport.height}
      />
      <div className="cursor-light" />
      <div className="planet-shadow" />
    </section>
  );
}

export default memo(Globe);
