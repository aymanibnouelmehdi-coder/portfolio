import { Material, Texture } from "three";
import type { BufferGeometry, Object3D, WebGLRenderer } from "three";

/**
 * GPU resource hygiene. three.js never frees geometries, materials or textures
 * by itself, and disposing a material does not dispose its textures. These
 * helpers make the release explicit and countable.
 *
 * What the browser lets us measure is limited: three's `info.memory` counts
 * objects, not bytes, and GPU memory cannot be read from a page. The byte
 * figures here are estimates computed from texture dimensions.
 */

export function disposeMaterial(material: Material) {
  for (const value of Object.values(material)) {
    if (value instanceof Texture) value.dispose();
  }
  const uniforms = (material as Material & { uniforms?: Record<string, { value?: unknown }> }).uniforms;
  if (uniforms) {
    for (const uniform of Object.values(uniforms)) {
      if (uniform.value instanceof Texture) uniform.value.dispose();
    }
  }
  material.dispose();
}

/** Disposes geometry, materials and every texture reachable from a scene graph. */
export function disposeObject(root: Object3D) {
  root.traverse((object) => {
    const mesh = object as Object3D & { geometry?: BufferGeometry; material?: Material | Material[] };
    mesh.geometry?.dispose();
    if (Array.isArray(mesh.material)) mesh.material.forEach(disposeMaterial);
    else if (mesh.material) disposeMaterial(mesh.material);
  });
}

interface Releasable {
  dispose(): void;
}

/** Owns resources created outside the JSX tree (textures, render targets). */
export class ResourceTracker {
  private items = new Set<Releasable>();

  track<T extends Releasable>(resource: T): T {
    this.items.add(resource);
    return resource;
  }

  release(resource: Releasable) {
    resource.dispose();
    this.items.delete(resource);
  }

  disposeAll() {
    for (const resource of this.items) resource.dispose();
    this.items.clear();
  }

  get count() {
    return this.items.size;
  }

  /** Estimate only: width x height x 4 bytes, plus a third for mipmaps. */
  estimatedTextureBytes() {
    let bytes = 0;
    for (const resource of this.items) {
      if (!(resource instanceof Texture)) continue;
      const image = resource.image as { width?: number; height?: number } | undefined;
      const base = (image?.width ?? 0) * (image?.height ?? 0) * 4;
      bytes += resource.generateMipmaps ? Math.round((base * 4) / 3) : base;
    }
    return bytes;
  }
}

/** What the stage and the ?perf overlay can see of a running 3D scene. */
export interface WorkspaceHandle {
  gl: WebGLRenderer;
  tracker: ResourceTracker;
  getLoop: () => string;
}
