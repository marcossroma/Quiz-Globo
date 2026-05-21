import * as THREE from "three";

export default function addClouds(globe) {
  const CLOUDS_IMG = "//unpkg.com/three-globe/example/img/earth-clouds.png";

  const cloudTexture = new THREE.TextureLoader().load(CLOUDS_IMG);
  const cloudGeo = new THREE.SphereGeometry(globe.getGlobeRadius() * 1.01, 75, 75);
  const cloudMat = new THREE.MeshPhongMaterial({
    map: cloudTexture,
    transparent: true
  });

  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  globe.scene().add(cloudMesh);

  // animação
  (function rotateClouds() {
    cloudMesh.rotation.y += 0.0002;
    requestAnimationFrame(rotateClouds);
  })();
}
