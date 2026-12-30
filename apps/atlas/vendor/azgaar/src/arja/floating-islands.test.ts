import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Marker } from "@/model/story/markers-generator";
import { addFloatingIslands, clearFloatingIslands, floatingIslandLabelAnchor } from "./floating-islands";

function marker(name: string, x: number, y: number, i: number): Marker {
  return {i, name, x, y, cell:0, type:"islas-flotantes", tags:["isla-flotante"], icon:"", size:80};
}

describe("floating island labels", () => {
  it("uses the world-space top of the actual island and tracks its elevation and position", () => {
    const scene = new THREE.Scene();
    const markers = [marker("Kafu", 60, 70, 1), marker("Pico flotante 1", 150, 100, 2)];
    addFloatingIslands(scene, false, markers, 200, 200, () => 20);
    const root = scene.getObjectByName("arja-floating-islands")!;
    for (const name of ["Kafu", "Pico flotante 1"]) {
      const island = root.getObjectByName(name)!;
      const anchor = floatingIslandLabelAnchor(scene, name, 20)!;
      expect(anchor.x).toBeCloseTo(island.position.x);
      expect(anchor.z).toBeCloseTo(island.position.z);
      expect(anchor.y - 10).toBeCloseTo(new THREE.Box3().setFromObject(island).max.y + 5);
    }
    const before = floatingIslandLabelAnchor(scene, " KAFU ", 20)!;
    root.getObjectByName("Kafu")!.position.add(new THREE.Vector3(8, 40, -10));
    const after = floatingIslandLabelAnchor(scene, "Kafu", 20)!;
    expect(after.clone().sub(before).toArray()).toEqual([8,40,-10]);
    expect(floatingIslandLabelAnchor(scene, "Yg Gwol Tsung", 20)).toBeUndefined();
    clearFloatingIslands(scene);
    expect(floatingIslandLabelAnchor(scene, "Kafu", 20)).toBeUndefined();
  });

  it("does not arbitrarily choose between duplicate names or hidden islands", () => {
    const scene = new THREE.Scene();
    addFloatingIslands(scene, false, [marker("Pico", 20, 20, 1), marker("Pico", 50, 50, 2), {...marker("Oculta", 30, 30, 3), hidden:true}], 200, 200, () => 0);
    expect(floatingIslandLabelAnchor(scene, "Pico", 20)).toBeUndefined();
    expect(floatingIslandLabelAnchor(scene, "Oculta", 20)).toBeUndefined();
    clearFloatingIslands(scene);
  });
});
