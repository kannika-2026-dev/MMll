import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MAP_LOCATIONS, MapLocation, OVERVIEW_CAMERA } from '../data/locations';
import {
  SceneBuildContext,
  buildCanalSwale,
  buildChickenCoop,
  buildChiwawithiSign,
  buildCottage,
  buildEntranceGate,
  buildFireflies,
  buildFloralArch,
  buildFrogPond,
  buildLemongrassPlot,
  buildMicrobeBank,
  buildMushroomHouse,
  buildNurseryShed,
  buildPerimeterFences,
  buildPigPen,
  buildReceptionSala,
  buildRestroom,
  buildRightZoneFeatures,
  buildStandaloneTrees,
  buildStreetLamps,
  buildVeggieBedGroup,
  buildWalkwayVeggiePots,
  buildWaterTank,
  buildWelcomeSign,
  buildWorldTerrain,
} from './builders';

export interface LabelProjection {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  distance: number;
}

export interface EngineCallbacks {
  onSelectLocation: (locationId: string | null) => void;
  onProjectLabels: (projections: LabelProjection[]) => void;
  onContextLossChange?: (lost: boolean) => void;
}

export class ChiwaWithiEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmremEnvTarget: THREE.WebGLRenderTarget | null = null;

  private buildCtx: SceneBuildContext;

  // Lighting & Celestial bodies
  private hemiLight: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  private sunMesh: THREE.Mesh;
  private moonMesh: THREE.Mesh;
  private starField: THREE.Points;
  private starMaterial: THREE.PointsMaterial;

  // Pre-allocated animation/projection scratch objects (zero per-frame allocations)
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpColorDay = new THREE.Color(0x8fd6ff);
  private readonly tmpColorSunset = new THREE.Color(0xfca572);
  private readonly tmpColorNight = new THREE.Color(0x0b1530);
  private readonly tmpSkyColor = new THREE.Color();
  private readonly tmpFogColor = new THREE.Color();
  private readonly tmpSunColorDay = new THREE.Color(0xfff7e6);
  private readonly tmpSunColorSunset = new THREE.Color(0xff9b54);
  private readonly tmpMoonColor = new THREE.Color(0x9bb8ff);
  private readonly tmpDirColor = new THREE.Color();
  private readonly tmpHemiSkyDay = new THREE.Color(0xdbeafe);
  private readonly tmpHemiSkyNight = new THREE.Color(0x1e293b);
  private readonly tmpHemiGroundDay = new THREE.Color(0x558b2f);
  private readonly tmpHemiGroundNight = new THREE.Color(0x0f172a);
  private readonly tmpHemiSky = new THREE.Color();
  private readonly tmpHemiGround = new THREE.Color();

  private readonly labelAnchorVectors: Array<{ id: string; vec: THREE.Vector3 }> = [];
  private readonly projections: LabelProjection[] = [];

  // Camera flight tween state
  private isTweening = false;
  private tweenGoalPos = new THREE.Vector3();
  private tweenGoalTarget = new THREE.Vector3();

  // Pointer click vs drag detection
  private pointerDownX = 0;
  private pointerDownY = 0;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();

  private rafId = 0;
  private clock = new THREE.Clock();
  private isDisposed = false;
  private currentHour = 10.5;
  private isSoftwareGl = false;

  constructor(container: HTMLElement, callbacks: EngineCallbacks, initialHour = 10.5) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentHour = initialHour;

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });

    const gl = this.renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    this.isSoftwareGl = /SwiftShader|llvmpipe|Microsoft Basic Render Driver/i.test(gpuStr);

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isSoftwareGl ? 1 : 2));
    this.renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Scene & Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8fd6ff);
    this.scene.fog = new THREE.FogExp2(0x8fd6ff, 0.0082);

    // Subtle PBR environment reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.pmremEnvTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.pmremEnvTarget.texture;
    this.scene.environmentIntensity = 0.35;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Camera
    const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.5, 260);
    this.camera.position.set(...OVERVIEW_CAMERA.position);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...OVERVIEW_CAMERA.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 72;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.055;
    this.controls.minPolarAngle = 0.14;
    this.controls.panSpeed = 0.85;
    this.controls.rotateSpeed = 0.78;
    this.controls.zoomSpeed = 0.95;

    // Cancel automatic camera tween as soon as the user grabs the scene
    this.controls.addEventListener('start', () => {
      this.isTweening = false;
    });

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x558b2f, 0.72);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff7e6, 2.0);
    this.dirLight.position.set(24, 34, 22);
    this.dirLight.castShadow = true;
    const shadowSize = this.isSoftwareGl ? 1024 : 2048;
    this.dirLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.dirLight.shadow.camera.near = 4;
    this.dirLight.shadow.camera.far = 110;
    this.dirLight.shadow.camera.left = -28;
    this.dirLight.shadow.camera.right = 28;
    this.dirLight.shadow.camera.top = 26;
    this.dirLight.shadow.camera.bottom = -26;
    this.dirLight.shadow.bias = -0.0005;
    this.scene.add(this.dirLight);

    // Sun & Moon visual spheres in sky
    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe484 })
    );
    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.9, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    this.scene.add(this.sunMesh, this.moonMesh);

    // Night Starfield
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    let seed = 77;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < starCount; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = rand() * Math.PI * 0.42;
      const r = 95;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = 16 + r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    this.starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.75,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.starField = new THREE.Points(starGeo, this.starMaterial);
    this.scene.add(this.starField);

    // Build all 3D landmarks
    this.buildCtx = {
      windowGlowMaterials: [],
      lampBulbMaterials: [],
      lampLights: [],
      animatedObjects: {
        waterMeshes: [],
        frogs: [],
        fireflies: null,
        fireflyBaseY: null,
        canopies: [],
      },
      clickableGroups: new Map(),
    };

    this.populateScene();

    // Prepare pre-allocated projection buffers for every location
    for (const loc of MAP_LOCATIONS) {
      this.labelAnchorVectors.push({
        id: loc.id,
        vec: new THREE.Vector3(loc.position[0], loc.position[1] + loc.labelHeight, loc.position[2]),
      });
      this.projections.push({ id: loc.id, x: 0, y: 0, visible: false, distance: 0 });
    }

    // Apply initial time of day
    this.setTimeOfDay(this.currentHour);

    // Event listeners
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.animate();
  }

  private populateScene() {
    this.scene.add(buildWorldTerrain(this.buildCtx));
    this.scene.add(buildPerimeterFences());

    // Front (South)
    this.scene.add(buildEntranceGate(this.buildCtx));
    this.scene.add(buildChiwawithiSign(this.buildCtx));
    this.scene.add(buildStandaloneTrees(this.buildCtx));

    // Center
    this.scene.add(buildWelcomeSign(this.buildCtx));
    this.scene.add(buildFloralArch('arch-1', 8.8, this.buildCtx));
    this.scene.add(buildFloralArch('arch-2', -2.5, this.buildCtx));
    this.scene.add(buildWalkwayVeggiePots(this.buildCtx));

    // Left outer column (North to South)
    this.scene.add(buildRestroom(this.buildCtx));
    this.scene.add(buildCottage(this.buildCtx));
    this.scene.add(buildMushroomHouse(this.buildCtx));
    this.scene.add(buildChickenCoop(this.buildCtx));
    this.scene.add(buildMicrobeBank(this.buildCtx));
    this.scene.add(buildPigPen(this.buildCtx));
    this.scene.add(buildNurseryShed(this.buildCtx));

    // Left inner column
    this.scene.add(buildLemongrassPlot(this.buildCtx));
    this.scene.add(buildFrogPond(this.buildCtx));

    const veggie1 = buildVeggieBedGroup(3.5, 2.5, 'mixed');
    veggie1.position.set(-9.8, 0, 1.5);
    veggie1.userData.locationId = 'veggie-plot-1';
    veggie1.traverse((c) => {
      c.userData.locationId = 'veggie-plot-1';
    });
    this.buildCtx.clickableGroups.set('veggie-plot-1', veggie1);
    this.scene.add(veggie1);

    this.scene.add(buildWaterTank(this.buildCtx));
    this.scene.add(buildReceptionSala(this.buildCtx));

    // Right Zone
    this.scene.add(buildRightZoneFeatures(this.buildCtx));
    this.scene.add(buildCanalSwale(this.buildCtx));

    // Lamps & Fireflies
    this.scene.add(buildStreetLamps(this.buildCtx));
    this.scene.add(buildFireflies(this.buildCtx));
  }

  public focusLocation(loc: MapLocation) {
    this.tweenGoalPos.set(...loc.cameraPos);
    this.tweenGoalTarget.set(...loc.cameraTarget);
    this.isTweening = true;
  }

  public resetView() {
    this.tweenGoalPos.set(...OVERVIEW_CAMERA.position);
    this.tweenGoalTarget.set(...OVERVIEW_CAMERA.target);
    this.isTweening = true;
  }

  /**
   * Smoothly adjusts sky, fog, sun/moon position, stars, building window glow, and street lamps.
   * hour: 0..24 (6 = sunrise, 12 = noon, 18 = sunset, 21 = night)
   */
  public setTimeOfDay(hour: number) {
    this.currentHour = ((hour % 24) + 24) % 24;

    // Daylight factor: 0 = full night, 1 = full midday
    // Sunrise ramp 5.0..7.5, Sunset ramp 17.0..19.5
    let daylight = 0;
    let sunsetFactor = 0;
    if (this.currentHour >= 7.5 && this.currentHour <= 17.0) {
      daylight = 1;
    } else if (this.currentHour >= 5.0 && this.currentHour < 7.5) {
      daylight = (this.currentHour - 5.0) / 2.5;
      sunsetFactor = Math.sin(daylight * Math.PI) * 0.85;
    } else if (this.currentHour > 17.0 && this.currentHour <= 19.5) {
      daylight = 1 - (this.currentHour - 17.0) / 2.5;
      sunsetFactor = Math.sin(daylight * Math.PI);
    }

    const nightFactor = 1 - daylight;

    // Sky & Fog colors
    this.tmpSkyColor.copy(this.tmpColorNight).lerp(this.tmpColorDay, daylight);
    if (sunsetFactor > 0.01) {
      this.tmpSkyColor.lerp(this.tmpColorSunset, sunsetFactor * 0.72);
    }
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(this.tmpSkyColor);
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.tmpFogColor.copy(this.tmpSkyColor);
      this.scene.fog.color.copy(this.tmpFogColor);
      this.scene.fog.density = 0.0078 + nightFactor * 0.0028;
    }

    // Sun trajectory (6:00 -> East +X, 12:00 -> Overhead, 18:00 -> West -X)
    const sunAngle = ((this.currentHour - 6) / 12) * Math.PI;
    const sunRadius = 64;
    const sunX = Math.cos(sunAngle) * -sunRadius;
    const sunY = Math.sin(sunAngle) * sunRadius * 0.88;
    const sunZ = 18;
    this.sunMesh.position.set(sunX, sunY, sunZ);
    this.sunMesh.visible = sunY > -6;

    // Moon trajectory (opposite sun)
    const moonX = -sunX;
    const moonY = -sunY;
    const moonZ = -18;
    this.moonMesh.position.set(moonX, moonY, moonZ);
    this.moonMesh.visible = moonY > -6;

    // Primary shadow-casting DirectionalLight follows whichever celestial body is above horizon
    if (daylight > 0.15) {
      this.dirLight.position.set(sunX * 0.65, Math.max(10, sunY * 0.75), sunZ * 0.85);
      this.tmpDirColor.copy(this.tmpSunColorDay);
      if (sunsetFactor > 0.01) {
        this.tmpDirColor.lerp(this.tmpSunColorSunset, sunsetFactor * 0.85);
      }
      this.dirLight.color.copy(this.tmpDirColor);
      this.dirLight.intensity = 0.45 + daylight * 1.75;
    } else {
      this.dirLight.position.set(
        moonX * 0.65 || -18,
        Math.max(18, moonY * 0.75),
        moonZ * 0.85 || -14
      );
      this.dirLight.color.copy(this.tmpMoonColor);
      this.dirLight.intensity = 0.42;
    }

    // Hemisphere fill + Environment IBL intensity
    this.tmpHemiSky.copy(this.tmpHemiSkyNight).lerp(this.tmpHemiSkyDay, daylight);
    this.tmpHemiGround.copy(this.tmpHemiGroundNight).lerp(this.tmpHemiGroundDay, daylight);
    this.hemiLight.color.copy(this.tmpHemiSky);
    this.hemiLight.groundColor.copy(this.tmpHemiGround);
    this.hemiLight.intensity = 0.28 + daylight * 0.52;
    this.scene.environmentIntensity = 0.14 + daylight * 0.24;

    // Stars & Night Fireflies
    const nightGlow = THREE.MathUtils.smoothstep(nightFactor, 0.35, 0.85);
    this.starMaterial.opacity = nightGlow * 0.92;
    if (this.buildCtx.animatedObjects.fireflies) {
      const fMat = this.buildCtx.animatedObjects.fireflies.material as THREE.PointsMaterial;
      fMat.opacity = nightGlow * 0.9;
    }

    // Building windows + Street Lamps + Fairy lights turn ON at dusk/night!
    const buildingLightLevel = THREE.MathUtils.smoothstep(nightFactor, 0.28, 0.72);

    for (const wMat of this.buildCtx.windowGlowMaterials) {
      wMat.emissiveIntensity = buildingLightLevel * 1.65;
    }
    for (const bMat of this.buildCtx.lampBulbMaterials) {
      bMat.emissiveIntensity = buildingLightLevel * 2.2;
    }
    for (const pl of this.buildCtx.lampLights) {
      pl.intensity = buildingLightLevel * 3.6;
    }
  }

  private handleResize = () => {
    if (this.isDisposed) return;
    const width = this.container.clientWidth || 1;
    const height = this.container.clientHeight || 1;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY);
    if (dist > 6) return; // Ignore orbit drags

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.scene.children, true);

    for (const hit of hits) {
      let obj: THREE.Object3D | null = hit.object;
      while (obj) {
        if (typeof obj.userData.locationId === 'string') {
          const locId = obj.userData.locationId;
          const loc = MAP_LOCATIONS.find((l) => l.id === locId);
          if (loc) {
            this.focusLocation(loc);
            this.callbacks.onSelectLocation(locId);
          }
          return;
        }
        obj = obj.parent;
      }
    }
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.rafId);
    this.callbacks.onContextLossChange?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLossChange?.(false);
    this.clock.start();
    this.animate();
  };

  private animate = () => {
    if (this.isDisposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.08);
    const elapsed = this.clock.getElapsedTime();

    // Smooth damped camera flight toward selected landmark
    if (this.isTweening) {
      const alpha = 1 - Math.exp(-5.2 * delta);
      this.camera.position.lerp(this.tweenGoalPos, alpha);
      this.controls.target.lerp(this.tweenGoalTarget, alpha);

      if (
        this.camera.position.distanceTo(this.tweenGoalPos) < 0.08 &&
        this.controls.target.distanceTo(this.tweenGoalTarget) < 0.05
      ) {
        this.camera.position.copy(this.tweenGoalPos);
        this.controls.target.copy(this.tweenGoalTarget);
        this.isTweening = false;
      }
    }

    this.controls.update();

    // Subtle organic animations (gentle frog bob, canal ripple tint, tree sway, fireflies)
    const frogs = this.buildCtx.animatedObjects.frogs;
    for (let i = 0; i < frogs.length; i++) {
      frogs[i].position.y = 0.38 + Math.max(0, Math.sin(elapsed * 2.2 + i * 1.9)) * 0.06;
    }

    const waters = this.buildCtx.animatedObjects.waterMeshes;
    for (let i = 0; i < waters.length; i++) {
      waters[i].position.y =
        (i === 0 ? 0.24 : 0.09) + Math.sin(elapsed * 2.4 + i * 0.45) * 0.012;
    }

    const canopies = this.buildCtx.animatedObjects.canopies;
    for (let i = 0; i < canopies.length; i++) {
      canopies[i].rotation.z = Math.sin(elapsed * 0.9 + i) * 0.014;
    }

    const ff = this.buildCtx.animatedObjects.fireflies;
    const baseY = this.buildCtx.animatedObjects.fireflyBaseY;
    if (ff && baseY) {
      const posAttr = ff.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < baseY.length; i++) {
        posAttr.setY(i, baseY[i] + Math.sin(elapsed * 1.6 + i * 0.7) * 0.28);
      }
      posAttr.needsUpdate = true;
    }

    // Render frame
    this.renderer.render(this.scene, this.camera);

    // Project 3D label anchors to screen coordinates (reusing pre-allocated array & Vector3)
    const width = this.container.clientWidth || 1;
    const height = this.container.clientHeight || 1;

    for (let i = 0; i < this.labelAnchorVectors.length; i++) {
      const anchor = this.labelAnchorVectors[i];
      this.tmpVec.copy(anchor.vec);
      const distance = this.camera.position.distanceTo(this.tmpVec);
      this.tmpVec.project(this.camera);

      const inFront = this.tmpVec.z >= -1 && this.tmpVec.z <= 1;
      const sx = (this.tmpVec.x * 0.5 + 0.5) * width;
      const sy = (-this.tmpVec.y * 0.5 + 0.5) * height;
      const inBounds = sx >= -80 && sx <= width + 80 && sy >= -60 && sy <= height + 60;

      const proj = this.projections[i];
      proj.x = sx;
      proj.y = sy;
      proj.visible = inFront && inBounds;
      proj.distance = distance;
    }
    this.callbacks.onProjectLabels(this.projections);
  };

  public dispose() {
    this.isDisposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.dispose();
    this.pmremEnvTarget?.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m) continue;
          const std = m as THREE.MeshStandardMaterial;
          std.map?.dispose();
          m.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
