import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GEO, POOL } from "@/lib/api";

export default function Viewer({ id, step, color = "#ff7a45", auto = false, play = 0, controls = true, className = "" }) {
  const host = useRef(null), api = useRef(null), [fail, setFail] = useState(false);
  useEffect(() => {
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { setFail(true); return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); host.current.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 1, 20000); cam.up.set(0, 0, 1);
    scene.add(new THREE.HemisphereLight(0xfff4e8, 0x1a1c24, 1.5));
    const sun = new THREE.DirectionalLight(0xffffff, 1.8); sun.position.set(1, -0.8, 1.2); scene.add(sun);
    const rim = new THREE.DirectionalLight(0xffa070, 0.8); rim.position.set(-0.4, 1, 0.3); scene.add(rim);
    const ctl = new OrbitControls(cam, renderer.domElement); ctl.enableDamping = true; ctl.enabled = controls; ctl.enableZoom = controls;
    if (!controls) renderer.domElement.style.touchAction = "auto";
    const group = new THREE.Group(); scene.add(group);
    let raf, t0 = 0, anim = [];
    const size = () => { if (!host.current) return; const { clientWidth: w, clientHeight: h } = host.current; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); api.current?.fit?.(true) };
    const ro = new ResizeObserver(size);
    const tick = t => { raf = requestAnimationFrame(tick);
      if (anim.length) { t0 ||= t; const k = Math.min(1, (t - t0) / 1800), e = 1 - Math.pow(1 - k, 3); anim.forEach(([g, n, u]) => g.setDrawRange(0, Math.floor(n * e / u) * u)); if (k === 1) anim = [] }
      ctl.update(); renderer.render(scene, cam) };
    api.current = { scene, cam, ctl, group, replay(list) { anim = list; t0 = 0; list.forEach(([g]) => g.setDrawRange(0, 0)) } };
    ro.observe(host.current); raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); api.current = null };
  }, [controls]);

  const last = useRef(null);
  useEffect(() => {
    const a = api.current; if (!a) return;
    a.group.children.slice().forEach(o => { a.group.remove(o); o.geometry.dispose(); o.material.dispose() });
    const [o, n] = GEO[id][step], box = new THREE.Box3(), fresh = [];
    [[POOL[o], "#8a909b", false], [POOL[n], color, true]].forEach(([[T, Ln], col, isNew]) => {
      for (const [arr, mesh] of [[T, true], [Ln, false]]) {
        if (!arr.length) continue;
        let g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); if (mesh) g = toCreasedNormals(g, Math.PI / 5); g.computeBoundingBox(); box.union(g.boundingBox);
        const obj = mesh ? new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: .55, metalness: .08, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }))
          : new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: isNew ? new THREE.Color(col).offsetHSL(0, 0, .14) : col, transparent: true, opacity: isNew ? 1 : .6 }));
        a.group.add(obj); if (isNew) fresh.push([g, arr.length / 3, mesh ? 3 : 2]);
      }
    });
    const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
    const changedModel = last.current !== id; last.current = id;
    a.fit = keep => { const d = r / Math.sin(THREE.MathUtils.degToRad(cam(a) / 2)) * (a.cam.aspect < 1 ? 1 / a.cam.aspect : 1) * 1.08;
      const dir = keep ? a.cam.position.clone().sub(a.ctl.target).normalize() : new THREE.Vector3(-.6, -.75, .42).normalize();
      a.ctl.target.copy(c); a.cam.position.copy(c).addScaledVector(dir, d); a.cam.near = d / 100; a.cam.far = d * 10; a.cam.updateProjectionMatrix() };
    function cam(x) { return x.cam.fov }
    a.fit(!changedModel);
    a.replay(fresh);
  }, [id, step, color, play]);
  useEffect(() => { if (api.current) { api.current.ctl.autoRotate = auto; api.current.ctl.autoRotateSpeed = 1.2 } }, [auto]);
  return <div ref={host} className={"relative min-h-0 " + className} role="img" aria-label="건물 3D 모형">{fail && <p className="p-4 text-sub">이 브라우저에서는 3D를 표시할 수 없어요.</p>}</div>;
}
