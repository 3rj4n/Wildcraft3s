import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { ProjectData, SceneData } from '../types/studio';

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportObjectToGLB(
  object: THREE.Object3D,
  filename: string,
  binary = true,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      object,
      (result) => {
        if (result instanceof ArrayBuffer) {
          triggerDownload(new Blob([result], { type: 'model/gltf-binary' }), `${filename}.glb`);
        } else {
          const json = JSON.stringify(result, null, 2);
          triggerDownload(new Blob([json], { type: 'application/json' }), `${filename}.gltf`);
        }
        resolve();
      },
      (err) => reject(err),
      { binary },
    );
  });
}

export function exportSceneJSON(scene: SceneData) {
  const json = JSON.stringify(scene, null, 2);
  triggerDownload(
    new Blob([json], { type: 'application/json' }),
    `${scene.name.toLowerCase().replace(/\s+/g, '_')}.scene.json`,
  );
}

export function exportProjectJSON(project: ProjectData) {
  const json = JSON.stringify(project, null, 2);
  triggerDownload(
    new Blob([json], { type: 'application/json' }),
    `${project.name.toLowerCase().replace(/\s+/g, '_')}.wildcraft.json`,
  );
}

export class CanvasVideoRecorder {
  private recorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];

  start(canvas: HTMLCanvasElement, fps = 30): boolean {
    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      return false;
    }
    this.chunks = [];
    const stream = canvas.captureStream(fps);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';

    this.recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 6_000_000,
    });
    this.recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        this.chunks.push(ev.data);
      }
    };
    this.recorder.start(100);
    return true;
  }

  stopAndGetBlob(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.recorder) {
        resolve(null);
        return;
      }
      this.recorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'video/webm' });
        this.chunks = [];
        this.recorder = null;
        resolve(blob);
      };
      this.recorder.stop();
    });
  }

  async stop(filename = 'wildcraft_animation.webm'): Promise<void> {
    const blob = await this.stopAndGetBlob();
    if (blob) {
      triggerDownload(blob, filename);
    }
  }
}
