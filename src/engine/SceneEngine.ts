import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { applyProceduralAnimation, evaluateCameraKeyframes, evaluateObjectKeyframes } from '../animations/proceduralAnimator';
import { buildProceduralAsset, loadExternalModel } from '../assets/assetFactory';
import { ENVIRONMENT_PRESETS } from '../environments/environmentPresets';
import { exportObjectToGLB } from '../exporters/exportUtils';
import { applyPrimaryColorTint } from './materials';
import { afterDraw, createStudioRenderer } from './renderer';
import {
  getDeepSpaceGroundTexture,
  getGrassGroundTexture,
  getRobloxStudTexture,
  getSandTexture,
  getVoxelBlockTexture,
  getVoxelSunsetGroundTexture,
} from './textures';
import {
  CameraSettings,
  EnvironmentPresetId,
  LightingSettings,
  SceneData,
  SceneObjectData,
  TransformMode,
} from '../types/studio';

interface ManagedObject {
  id: string;
  group: THREE.Group;
  data: SceneObjectData;
  mixer?: THREE.AnimationMixer;
  lastUrl?: string;
  lastAssetId?: string;
}

export class SceneEngine {
  private container: HTMLElement;
  public renderer: THREE.WebGLRenderer;
  public isSoftwareGl: boolean;
  private envTexture: THREE.Texture;

  public scene: THREE.Scene;
  private perspCamera: THREE.PerspectiveCamera;
  private orthoCamera: THREE.OrthographicCamera;
  public activeCamera: THREE.Camera;
  private orbitControls: OrbitControls;
  private transformControls: TransformControls;

  private ambientLight: THREE.AmbientLight;
  private hemiLight: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  private pointLight: THREE.PointLight;

  private groundMesh: THREE.Mesh;
  private gridHelper: THREE.GridHelper;
  private selectionBox: THREE.BoxHelper | null = null;
  private objectsRoot = new THREE.Group();
  private managedObjects = new Map<string, ManagedObject>();

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private frameId = 0;
  private disposed = false;
  private lastTimestamp = performance.now();
  private simTime = 0;
  private lastEnvId: EnvironmentPresetId | null = null;

  private onSelectCallback?: (id: string | null) => void;
  private onTransformEndCallback?: (
    id: string,
    pos: [number, number, number],
    rot: [number, number, number],
    scale: [number, number, number],
  ) => void;
  private onTimeTickCallback?: (time: number) => void;
  private onCameraSyncCallback?: (pos: [number, number, number], target: [number, number, number]) => void;

  private currentSceneData: SceneData | null = null;
  private selectedId: string | null = null;
  private isPlaying = true;
  private loop = true;
  private isDraggingGizmo = false;
  private cameraMode: CameraSettings['mode'] = 'perspective_orbit';

  constructor(
    container: HTMLElement,
    callbacks: {
      onSelect?: (id: string | null) => void;
      onTransformEnd?: (
        id: string,
        pos: [number, number, number],
        rot: [number, number, number],
        scale: [number, number, number],
      ) => void;
      onTimeTick?: (time: number) => void;
      onCameraSync?: (pos: [number, number, number], target: [number, number, number]) => void;
    },
  ) {
    this.container = container;
    this.onSelectCallback = callbacks.onSelect;
    this.onTransformEndCallback = callbacks.onTransformEnd;
    this.onTimeTickCallback = callbacks.onTimeTick;
    this.onCameraSyncCallback = callbacks.onCameraSync;

    const { renderer, isSoftwareGl, envTexture } = createStudioRenderer(container);
    this.renderer = renderer;
    this.isSoftwareGl = isSoftwareGl;
    this.envTexture = envTexture;
    container.appendChild(renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.environment = envTexture;
    this.scene.background = new THREE.Color('#8ecae6');
    this.scene.fog = new THREE.FogExp2('#a8dadc', 0.011);

    const w = container.clientWidth || 1024;
    const h = container.clientHeight || 640;
    const aspect = w / h;

    this.perspCamera = new THREE.PerspectiveCamera(48, aspect, 0.1, 280);
    this.perspCamera.position.set(13, 8.5, 17);

    const frustum = 18;
    this.orthoCamera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.1,
      280,
    );
    this.orthoCamera.position.set(15, 14, 15);
    this.orthoCamera.lookAt(0, 1, 0);

    this.activeCamera = this.perspCamera;

    this.orbitControls = new OrbitControls(this.perspCamera, renderer.domElement);
    this.orbitControls.enableDamping = !isSoftwareGl;
    this.orbitControls.dampingFactor = 0.07;
    this.orbitControls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.orbitControls.minDistance = 2.5;
    this.orbitControls.maxDistance = 80;
    this.orbitControls.target.set(0, 1.6, 0);

    this.orbitControls.addEventListener('end', () => {
      if (this.cameraMode === 'perspective_orbit' || this.cameraMode === 'orthographic') {
        const p = this.activeCamera.position;
        const t = this.orbitControls.target;
        this.onCameraSyncCallback?.(
          [Number(p.x.toFixed(2)), Number(p.y.toFixed(2)), Number(p.z.toFixed(2))],
          [Number(t.x.toFixed(2)), Number(t.y.toFixed(2)), Number(t.z.toFixed(2))],
        );
      }
    });

    // TransformControls
    this.transformControls = new TransformControls(this.perspCamera, renderer.domElement);
    this.transformControls.setSize(0.85);
    this.transformControls.addEventListener('dragging-changed', (ev) => {
      this.isDraggingGizmo = Boolean(ev.value);
      this.orbitControls.enabled = !ev.value;
      if (!ev.value && this.selectedId) {
        const managed = this.managedObjects.get(this.selectedId);
        if (managed) {
          const p = managed.group.position;
          const r = managed.group.rotation;
          const s = managed.group.scale;
          this.onTransformEndCallback?.(
            this.selectedId,
            [Number(p.x.toFixed(2)), Number(p.y.toFixed(2)), Number(p.z.toFixed(2))],
            [Number(r.x.toFixed(3)), Number(r.y.toFixed(3)), Number(r.z.toFixed(3))],
            [Number(s.x.toFixed(2)), Number(s.y.toFixed(2)), Number(s.z.toFixed(2))],
          );
        }
      }
    });
    this.scene.add(this.transformControls.getHelper());

    // 3-Point Studio & Outdoor Lighting Rig
    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.45);
    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#4f8f3d', 0.75);
    this.hemiLight.position.set(0, 35, 0);

    this.dirLight = new THREE.DirectionalLight('#fff5e4', 1.55);
    this.dirLight.position.set(18, 26, 16);
    this.dirLight.castShadow = !isSoftwareGl;
    this.dirLight.shadow.mapSize.set(2048, 2048);
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 90;
    const d = 26;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0005;
    this.dirLight.shadow.normalBias = 0.02;

    this.pointLight = new THREE.PointLight('#fbbf24', 0.4, 40, 1.5);
    this.pointLight.position.set(-6, 6, 4);

    this.scene.add(this.ambientLight, this.hemiLight, this.dirLight, this.pointLight);

    // Terrain ground disc extending toward horizon fog
    const groundGeo = new THREE.CircleGeometry(95, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: getGrassGroundTexture('#4f8f3d', '#3f7930'),
      roughness: 0.92,
      metalness: 0.02,
    });
    this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
    this.groundMesh.receiveShadow = true;
    this.groundMesh.position.y = -0.01;
    this.scene.add(this.groundMesh);

    this.gridHelper = new THREE.GridHelper(60, 60, '#475569', '#1e293b');
    this.gridHelper.position.y = 0.015;
    (this.gridHelper.material as THREE.Material).transparent = true;
    (this.gridHelper.material as THREE.Material).opacity = 0.25;
    this.scene.add(this.gridHelper);

    this.scene.add(this.objectsRoot);

    if (!isSoftwareGl) {
      this.renderer.compile(this.scene, this.activeCamera);
    }

    // Bind events
    this.bindPointerEvents();
    window.addEventListener('resize', this.handleResize);

    // Start loop
    this.lastTimestamp = performance.now();
    this.tick();
  }

  private bindPointerEvents() {
    const dom = this.renderer.domElement;
    let downX = 0;
    let downY = 0;
    dom.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });
    dom.addEventListener('pointerup', (e) => {
      if (this.isDraggingGizmo) return;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // Was orbiting, not clicking
      this.pickAtClientCoords(e.clientX, e.clientY);
    });
  }

  public projectScreenToGround(clientX: number, clientY: number): [number, number, number] {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.activeCamera);
    const hit = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.groundPlane, hit);
    return [
      THREE.MathUtils.clamp(Number(hit.x.toFixed(2)), -30, 30),
      0,
      THREE.MathUtils.clamp(Number(hit.z.toFixed(2)), -30, 30),
    ];
  }

  private pickAtClientCoords(clientX: number, clientY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.activeCamera);

    const targets: THREE.Object3D[] = [];
    this.managedObjects.forEach((m) => {
      if (m.group.visible) targets.push(m.group);
    });
    const hits = this.raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      let cur: THREE.Object3D | null = hits[0].object;
      while (cur && !cur.userData.sceneObjectId) {
        cur = cur.parent;
      }
      if (cur?.userData.sceneObjectId) {
        this.onSelectCallback?.(cur.userData.sceneObjectId);
        return;
      }
    }
    this.onSelectCallback?.(null);
  }

  public handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || 1024;
    const h = this.container.clientHeight || 640;
    const aspect = w / h;

    this.perspCamera.aspect = aspect;
    this.perspCamera.updateProjectionMatrix();

    const frustum = 18;
    this.orthoCamera.left = (-frustum * aspect) / 2;
    this.orthoCamera.right = (frustum * aspect) / 2;
    this.orthoCamera.top = frustum / 2;
    this.orthoCamera.bottom = -frustum / 2;
    this.orthoCamera.updateProjectionMatrix();

    this.renderer.setSize(w, h);
  };

  public syncScene(
    sceneData: SceneData,
    selectedId: string | null,
    transformMode: TransformMode,
    showGrid: boolean,
    isPlaying: boolean,
    loop: boolean,
    externalTime: number,
  ) {
    this.currentSceneData = sceneData;
    this.selectedId = selectedId;
    this.isPlaying = isPlaying;
    this.loop = loop;
    if (!isPlaying) {
      this.simTime = externalTime;
    }

    this.gridHelper.visible = showGrid;
    this.transformControls.setMode(transformMode);

    // Update ground texture if environment preset changed
    if (this.lastEnvId !== sceneData.environment) {
      this.lastEnvId = sceneData.environment;
      const meta =
        ENVIRONMENT_PRESETS.find((e) => e.id === sceneData.environment) ??
        ENVIRONMENT_PRESETS[0];
      const mat = this.groundMesh.material as THREE.MeshStandardMaterial;
      if (meta.groundStyle === 'sand') {
        mat.map = getSandTexture(meta.groundColor);
        mat.color.set('#ffffff');
        mat.roughness = 0.94;
      } else if (meta.groundStyle === 'snow') {
        mat.map = null;
        mat.color.set(meta.groundColor);
        mat.roughness = 0.68;
      } else if (meta.groundStyle === 'water') {
        mat.map = null;
        mat.color.set(meta.groundColor);
        mat.roughness = 0.18;
      } else if (meta.groundStyle === 'urban') {
        mat.map = null;
        mat.color.set(meta.groundColor);
        mat.roughness = 0.88;
      } else if (meta.groundStyle === 'space') {
        mat.map = getDeepSpaceGroundTexture();
        mat.color.set('#ffffff');
        mat.roughness = 0.96;
      } else if (meta.groundStyle === 'roblox') {
        mat.map = getRobloxStudTexture(meta.groundColor, 28, 28);
        mat.color.set('#ffffff');
        mat.roughness = 0.34;
      } else if (meta.groundStyle === 'voxel') {
        mat.map = getVoxelBlockTexture('grass_top', 48, 48);
        mat.color.set('#ffffff');
        mat.roughness = 0.86;
      } else if (meta.groundStyle === 'voxel_sunset') {
        mat.map = getVoxelSunsetGroundTexture(48, 48);
        mat.color.set('#ffffff');
        mat.roughness = 0.86;
      } else {
        mat.map = getGrassGroundTexture(meta.groundColor, meta.groundSecondary);
        mat.color.set('#ffffff');
        mat.roughness = 0.92;
      }
      mat.needsUpdate = true;
    }

    // Apply lighting & sky
    this.applyLighting(sceneData.lighting);

    // Apply camera mode
    this.applyCameraSettings(sceneData.camera);

    // Reconcile objects
    const incomingIds = new Set(sceneData.objects.map((o) => o.id));
    Array.from(this.managedObjects.keys()).forEach((id) => {
      if (!incomingIds.has(id)) {
        const m = this.managedObjects.get(id)!;
        if (this.transformControls.object === m.group) {
          this.transformControls.detach();
        }
        this.objectsRoot.remove(m.group);
        this.managedObjects.delete(id);
      }
    });

    sceneData.objects.forEach((objData) => {
      const existing = this.managedObjects.get(objData.id);
      if (!existing) {
        this.createManagedObject(objData);
      } else {
        existing.data = objData;
        existing.group.visible = objData.visible;
        if (!this.isDraggingGizmo && objData.keyframes.length === 0 && objData.motionMode === 'static') {
          existing.group.position.set(...objData.position);
          existing.group.rotation.set(...objData.rotation);
          existing.group.scale.set(...objData.scale);
        }
        if (objData.material.primaryColor) {
          applyPrimaryColorTint(
            existing.group,
            objData.material.primaryColor,
            objData.material.roughness,
            objData.material.metalness,
          );
        } else if (
          typeof objData.material.roughness === 'number' ||
          typeof objData.material.metalness === 'number'
        ) {
          applyPrimaryColorTint(
            existing.group,
            '#ffffff',
            objData.material.roughness,
            objData.material.metalness,
          );
        }
      }
    });

    // Attach TransformControls & Selection BoxHelper
    const selectedManaged = selectedId ? this.managedObjects.get(selectedId) : undefined;
    if (selectedManaged && selectedManaged.group.visible) {
      if (this.transformControls.object !== selectedManaged.group) {
        this.transformControls.attach(selectedManaged.group);
      }
      if (!this.selectionBox) {
        this.selectionBox = new THREE.BoxHelper(selectedManaged.group, '#f59e0b');
        this.scene.add(this.selectionBox);
      } else {
        this.selectionBox.setFromObject(selectedManaged.group);
        this.selectionBox.visible = true;
      }
    } else {
      this.transformControls.detach();
      if (this.selectionBox) {
        this.selectionBox.visible = false;
      }
    }
  }

  private createManagedObject(data: SceneObjectData) {
    if (data.importedUrl && data.importedFormat) {
      const placeholder = new THREE.Group();
      placeholder.userData.sceneObjectId = data.id;
      placeholder.position.set(...data.position);
      placeholder.rotation.set(...data.rotation);
      placeholder.scale.set(...data.scale);
      this.objectsRoot.add(placeholder);
      const managed: ManagedObject = { id: data.id, group: placeholder, data };
      this.managedObjects.set(data.id, managed);

      loadExternalModel(data.importedUrl, data.importedFormat)
        .then(({ group, animations }) => {
          if (this.disposed || !this.managedObjects.has(data.id)) return;
          placeholder.add(group);
          if (animations.length > 0) {
            const mixer = new THREE.AnimationMixer(group);
            mixer.clipAction(animations[0]).play();
            managed.mixer = mixer;
          }
        })
        .catch(() => {
          // Keep placeholder group safely if import fails
        });
      return;
    }

    const group = buildProceduralAsset(data.assetId);
    group.userData.sceneObjectId = data.id;
    group.position.set(...data.position);
    group.rotation.set(...data.rotation);
    group.scale.set(...data.scale);
    group.visible = data.visible;

    if (data.material.primaryColor) {
      applyPrimaryColorTint(
        group,
        data.material.primaryColor,
        data.material.roughness,
        data.material.metalness,
      );
    }

    this.objectsRoot.add(group);
    this.managedObjects.set(data.id, { id: data.id, group, data });
  }

  private applyLighting(lighting: LightingSettings) {
    this.ambientLight.intensity = lighting.ambientIntensity;
    this.hemiLight.intensity = lighting.hemisphereIntensity;
    this.dirLight.intensity = lighting.directionalIntensity;
    this.pointLight.intensity = lighting.pointLightIntensity;

    const elev = THREE.MathUtils.degToRad(lighting.sunElevation);
    const azim = THREE.MathUtils.degToRad(lighting.sunAzimuth);
    const dist = 34;
    this.dirLight.position.set(
      dist * Math.cos(elev) * Math.sin(azim),
      Math.max(4, dist * Math.sin(elev)),
      dist * Math.cos(elev) * Math.cos(azim),
    );
    this.dirLight.castShadow = lighting.shadowsEnabled && !this.isSoftwareGl;

    if (lighting.preset === 'sunset' || lighting.preset === 'sunrise') {
      this.dirLight.color.set('#ffd199');
    } else if (lighting.preset === 'night') {
      this.dirLight.color.set('#93c5fd');
    } else {
      this.dirLight.color.set('#fff5e4');
    }

    this.scene.background = new THREE.Color(lighting.skyColor);
    if (lighting.fogEnabled) {
      this.scene.fog = new THREE.FogExp2(lighting.fogColor, lighting.fogDensity);
    } else {
      this.scene.fog = null;
    }
  }

  private applyCameraSettings(cam: CameraSettings) {
    this.cameraMode = cam.mode;
    if (cam.mode === 'orthographic') {
      if (this.activeCamera !== this.orthoCamera) {
        this.activeCamera = this.orthoCamera;
        this.orbitControls.object = this.orthoCamera;
        this.transformControls.camera = this.orthoCamera;
      }
      this.orbitControls.enabled = !this.isDraggingGizmo;
      this.orbitControls.autoRotate = false;
    } else {
      if (this.activeCamera !== this.perspCamera) {
        this.activeCamera = this.perspCamera;
        this.orbitControls.object = this.perspCamera;
        this.transformControls.camera = this.perspCamera;
      }
      if (this.perspCamera.fov !== cam.fov) {
        this.perspCamera.fov = cam.fov;
        this.perspCamera.updateProjectionMatrix();
      }
      this.orbitControls.enabled =
        !this.isDraggingGizmo && cam.mode !== 'fixed';
      this.orbitControls.autoRotate =
        cam.mode === 'cinematic' && !this.isSoftwareGl;
      this.orbitControls.autoRotateSpeed = cam.autoOrbitSpeed * 2.2;
    }
  }

  public setCameraPresetView(view: 'iso' | 'front' | 'top' | 'side') {
    const map: Record<string, [number, number, number]> = {
      iso: [13, 8.5, 17],
      front: [0, 4.5, 18],
      top: [0.01, 24, 0.01],
      side: [18, 5, 0],
    };
    const pos = map[view] ?? map.iso;
    this.setCameraPose(pos, [0, 1.5, 0]);
  }

  public setCameraPose(
    position: [number, number, number],
    target?: [number, number, number],
  ) {
    this.activeCamera.position.set(...position);
    if (target) {
      this.orbitControls.target.set(...target);
    }
    this.orbitControls.update();
  }

  public exportSelectedAssetGLB(id: string) {
    const m = this.managedObjects.get(id);
    if (!m) return;
    exportObjectToGLB(m.group, m.data.name.toLowerCase().replace(/\s+/g, '_'));
  }

  public exportSceneGLB(filename = 'wildcraft_scene') {
    exportObjectToGLB(this.objectsRoot, filename);
  }

  public setExternalTime(t: number) {
    this.simTime = t;
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = Math.min(0.1, (now - this.lastTimestamp) / 1000);
    this.lastTimestamp = now;

    if (this.isPlaying && this.currentSceneData) {
      this.simTime += rawDt;
      if (this.simTime > this.currentSceneData.duration) {
        this.simTime = this.loop ? 0 : this.currentSceneData.duration;
      }
      this.onTimeTickCallback?.(this.simTime);
    }

    // Update all scene objects (Keyframes + Motion Paths + Procedural Rigs + GLTF Mixers)
    this.managedObjects.forEach((m) => {
      const data = m.data;
      const isSelectedAndDragging = this.isDraggingGizmo && data.id === this.selectedId;

      const kfEval = evaluateObjectKeyframes(data, this.simTime);

      if (!isSelectedAndDragging) {
        let px = kfEval.position[0];
        let py = kfEval.position[1];
        let pz = kfEval.position[2];
        let ry = kfEval.rotation[1];

        // Optional autonomous patrol / flight circles when playing and no keyframes override position
        if (data.keyframes.length === 0 && data.motionMode && data.motionMode !== 'static') {
          const rad = data.motionRadius || 2.5;
          const spd = (data.animationSpeed || 1) * (data.motionMode === 'fly_circle' ? 0.55 : 0.4);
          const ang = this.simTime * spd;
          if (data.motionMode === 'patrol_circle' || data.motionMode === 'fly_circle') {
            px = data.position[0] + Math.cos(ang) * rad;
            pz = data.position[2] + Math.sin(ang) * rad;
            ry = -ang;
            if (data.motionMode === 'fly_circle') {
              py = data.position[1] + Math.sin(this.simTime * 1.8) * 0.45;
            }
          } else if (data.motionMode === 'patrol_line') {
            px = data.position[0] + Math.sin(this.simTime * 0.25) * rad;
          }
        }

        m.group.position.set(px, py, pz);
        m.group.rotation.set(kfEval.rotation[0], ry, kfEval.rotation[2]);
        m.group.scale.set(...kfEval.scale);
      }

      if (m.mixer) {
        m.mixer.update(rawDt);
      } else {
        applyProceduralAnimation(m.group, data, this.simTime, rawDt, kfEval.animation);
      }
    });

    // Camera follow / keyframes / smooth cinematic orbit
    if (this.currentSceneData) {
      const camCfg = this.currentSceneData.camera;
      if (camCfg.keyframes.length > 0 && this.isPlaying) {
        const evalCam = evaluateCameraKeyframes(camCfg.keyframes, this.simTime);
        if (evalCam.position) {
          this.activeCamera.position.lerp(
            new THREE.Vector3(...evalCam.position),
            1 - Math.exp(-8 * rawDt),
          );
        }
        if (evalCam.target) {
          this.orbitControls.target.lerp(
            new THREE.Vector3(...evalCam.target),
            1 - Math.exp(-8 * rawDt),
          );
        }
      } else if (camCfg.mode === 'follow' && camCfg.followTargetId) {
        const targetObj = this.managedObjects.get(camCfg.followTargetId);
        if (targetObj) {
          this.orbitControls.target.lerp(
            new THREE.Vector3(
              targetObj.group.position.x,
              targetObj.group.position.y + 1.1,
              targetObj.group.position.z,
            ),
            1 - Math.exp(-6 * rawDt),
          );
        }
      } else if (camCfg.mode === 'cinematic' && this.isSoftwareGl) {
        // Gentle deterministic orbit on software GL
        const a = this.simTime * 0.18 * camCfg.autoOrbitSpeed;
        this.perspCamera.position.x = Math.cos(a) * 19;
        this.perspCamera.position.z = Math.sin(a) * 19;
      }
    }

    if (this.selectionBox && this.selectionBox.visible) {
      this.selectionBox.update();
    }

    this.orbitControls.update();
    this.renderer.render(this.scene, this.activeCamera);

    if (this.isSoftwareGl) {
      this.frameId = afterDraw(this.renderer, this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    this.orbitControls.dispose();
    this.transformControls.dispose();
    this.envTexture.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
