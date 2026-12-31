import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Coffee, DoorOpen, Hand, MousePointer2, RotateCcw, Settings2, Volume2, VolumeX } from "lucide-react";

type Target = { id: string; label: string; hint: string };

const targetInfo: Record<string, Target> = {
  counter: { id: "counter", label: "Meja barista", hint: "Area kerja barista. Peralatan kopi akan ditempatkan di sini." },
  espresso: { id: "espresso", label: "Mesin espresso", hint: "Mesin espresso profesional. Interaksi tombol mesin akan dikembangkan pada tahap berikutnya." },
  grinder: { id: "grinder", label: "Coffee grinder", hint: "Penggiling biji kopi. Tahap berikutnya akan menambahkan hopper, dosis, dan proses grinding." },
  door: { id: "door", label: "Pintu depan", hint: "Pintu masuk coffee shop." },
  table: { id: "table", label: "Meja pelanggan", hint: "Area duduk pelanggan. Sistem pelanggan akan ditambahkan pada tahap berikutnya." },
  plant: { id: "plant", label: "Tanaman dekorasi", hint: "Dekorasi interior coffee shop." }
};

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Target | null>(null);
  const [hint, setHint] = useState("Jelajahi ruko dan sentuh objek untuk berinteraksi.");
  const [joystick, setJoystick] = useState({ x: 0, y: 0 });
  const [isMuted, setIsMuted] = useState(false);
  const [freeLook, setFreeLook] = useState(false);
  const joystickRef = useRef({ x: 0, y: 0 });
  const freeLookRef = useRef(false);

  useEffect(() => {
    joystickRef.current = joystick;
  }, [joystick]);

  useEffect(() => {
    freeLookRef.current = freeLook;
  }, [freeLook]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#b9c0b8");
    scene.fog = new THREE.Fog("#b9c0b8", 13, 34);

    const camera = new THREE.PerspectiveCamera(70, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 1.65, 5.2);
    camera.rotation.order = "YXZ";

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight("#f3f0e7", "#77796d", 2.1);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight("#fff0d7", 3.2);
    sun.position.set(-4, 8, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    const mat = (color: string, roughness = 0.78, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const floorMat = mat("#b5aa98");
    const wallMat = mat("#e6e2d8");
    const darkMat = mat("#272a27");
    const woodMat = mat("#76543a");
    const metalMat = mat("#aeb5b1", 0.32, 0.75);
    const glassMat = new THREE.MeshStandardMaterial({ color: "#9db9b5", roughness: 0.16, metalness: 0.1, transparent: true, opacity: 0.35 });

    const addBox = (name: string, x: number, y: number, z: number, w: number, h: number, d: number, material: THREE.Material, target?: string) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.target = target;
      mesh.name = name;
      scene.add(mesh);
      return mesh;
    };

    // Empty Indonesian shophouse shell.
    addBox("floor", 0, -0.12, 0, 12, 0.24, 12, floorMat);
    addBox("back-wall", 0, 2.1, -5.9, 12, 4.2, 0.2, wallMat);
    addBox("left-wall", -5.9, 2.1, 0, 0.2, 4.2, 12, wallMat);
    addBox("right-wall", 5.9, 2.1, 0, 0.2, 4.2, 12, wallMat);
    addBox("ceiling", 0, 4.25, 0, 12, 0.2, 12, mat("#d6d3ca"));
    // Front window and entrance.
    addBox("front-left", -4.4, 2.1, 5.9, 3, 4.2, 0.2, wallMat);
    addBox("front-right", 4.4, 2.1, 5.9, 3, 4.2, 0.2, wallMat);
    addBox("front-top", 0, 3.75, 5.9, 5.8, 0.9, 0.2, wallMat);
    addBox("window-glass", -3.0, 2.0, 5.77, 2.6, 2.8, 0.06, glassMat);
    const door = addBox("door", 2.85, 1.55, 5.76, 1.55, 3.1, 0.12, woodMat, "door");

    // Counter and coffee equipment.
    addBox("counter-body", -0.5, 0.55, -2.0, 4.7, 1.1, 1.05, darkMat, "counter");
    addBox("counter-top", -0.5, 1.14, -2.0, 4.9, 0.12, 1.18, mat("#d7c5aa"), "counter");
    const machine = addBox("espresso-machine", -1.65, 1.78, -2.0, 1.25, 1.12, 0.72, metalMat, "espresso");
    addBox("machine-front", -1.65, 1.72, -1.62, 0.95, 0.55, 0.035, darkMat, "espresso");
    addBox("machine-display", -1.65, 2.12, -1.61, 0.42, 0.18, 0.04, mat("#6b9d91"), "espresso");
    addBox("grinder-base", 0.0, 1.48, -2.0, 0.48, 0.55, 0.48, darkMat, "grinder");
    const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.45, 16), glassMat);
    hopper.position.set(0, 1.98, -2.0);
    hopper.castShadow = true;
    hopper.userData.target = "grinder";
    scene.add(hopper);
    addBox("shelf", -0.5, 2.85, -5.55, 4.2, 0.12, 0.5, woodMat);
    for (let i = 0; i < 5; i++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 16), mat(["#b98b55", "#d6c6a5", "#8b9b85"][i % 3]));
      jar.position.set(-2.1 + i * 0.8, 3.12, -5.48);
      jar.castShadow = true;
      scene.add(jar);
    }

    // Customer table and chairs.
    addBox("table-top", 3.15, 0.95, -1.0, 1.5, 0.12, 1.2, woodMat, "table");
    addBox("table-leg", 3.15, 0.45, -1.0, 0.12, 0.9, 0.12, darkMat, "table");
    for (const [x, z] of [[2.25, -1.0], [4.05, -1.0], [3.15, -1.85], [3.15, -0.15]]) {
      addBox("chair-seat", x, 0.5, z, 0.65, 0.12, 0.65, woodMat, "table");
      addBox("chair-back", x, 0.95, z - 0.27, 0.65, 0.85, 0.12, darkMat, "table");
    }

    // Decorative plant.
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.42, 16), mat("#b9a58d"));
    pot.position.set(-4.7, 0.2, -4.7);
    scene.add(pot);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), mat("#607b5c"));
    leaves.position.set(-4.7, 1.0, -4.7);
    leaves.scale.set(0.8, 1.2, 0.8);
    leaves.userData.target = "plant";
    scene.add(leaves);

    // Ceiling lights.
    for (const x of [-3, 0, 3]) {
      const lamp = new THREE.PointLight("#fff0d5", 16, 8, 2);
      lamp.position.set(x, 3.85, -1.5);
      scene.add(lamp);
      addBox("lamp", x, 3.95, -1.5, 0.55, 0.08, 0.55, mat("#f2dfb8", 0.4));
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const clickable: THREE.Object3D[] = [];
    scene.traverse((o) => { if (o instanceof THREE.Mesh && o.userData.target) clickable.push(o); });

    let yaw = 0;
    let pitch = 0;
    let forward = 0;
    let side = 0;
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      keys.add(e.key.toLowerCase());
      if (["w", "a", "s", "d", " "].includes(e.key.toLowerCase())) e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === renderer.domElement || freeLookRef.current) {
        yaw -= e.movementX * 0.002;
        pitch -= e.movementY * 0.002;
        pitch = THREE.MathUtils.clamp(pitch, -1.15, 1.15);
      }
    };
    window.addEventListener("mousemove", onMouseMove);

    const onCanvasClick = (e: MouseEvent) => {
      if (freeLookRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickable, false);
      const target = hits.find((h) => h.object.userData.target)?.object.userData.target as string | undefined;
      if (target && targetInfo[target]) {
        window.dispatchEvent(new CustomEvent("barista-target", { detail: targetInfo[target] }));
      }
    };
    renderer.domElement.addEventListener("click", onCanvasClick);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      dragging = true;
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!dragging || freeLookRef.current || e.touches.length !== 1) return;
      const x = e.touches[0].clientX;
      const y = e.touches[0].clientY;
      const rect = renderer.domElement.getBoundingClientRect();
      if (x < rect.left + rect.width * 0.42) return;
      yaw -= (x - lastX) * 0.004;
      pitch -= (y - lastY) * 0.004;
      pitch = THREE.MathUtils.clamp(pitch, -1.15, 1.15);
      lastX = x; lastY = y;
    };
    const onTouchEnd = () => { dragging = false; };
    renderer.domElement.addEventListener("touchstart", onTouchStart, { passive: true });
    renderer.domElement.addEventListener("touchmove", onTouchMove, { passive: true });
    renderer.domElement.addEventListener("touchend", onTouchEnd);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const j = joystickRef.current;
      forward = (keys.has("w") ? 1 : 0) - (keys.has("s") ? 1 : 0) - j.y;
      side = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0) + j.x;
      const direction = new THREE.Vector3(side, 0, -forward);
      if (direction.lengthSq() > 0.001) {
        direction.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        camera.position.addScaledVector(direction, 0.075);
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -5.2, 5.2);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -5.2, 5.2);
      }
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    const handleTarget = (e: Event) => setSelected((e as CustomEvent<Target>).detail);
    window.addEventListener("barista-target", handleTarget);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("barista-target", handleTarget);
      renderer.domElement.removeEventListener("click", onCanvasClick);
      renderer.domElement.removeEventListener("touchstart", onTouchStart);
      renderer.domElement.removeEventListener("touchmove", onTouchMove);
      renderer.domElement.removeEventListener("touchend", onTouchEnd);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  const startLook = () => {
    setFreeLook((v) => !v);
    if (!freeLook && mountRef.current) mountRef.current.querySelector("canvas")?.requestPointerLock?.();
    else if (document.pointerLockElement) document.exitPointerLock();
  };

  const setStick = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const length = Math.max(1, Math.hypot(dx, dy));
    setJoystick({ x: Math.max(-1, Math.min(1, dx / length)), y: Math.max(-1, Math.min(1, dy / length)) });
  };

  return (
    <main className="game-shell">
      <div className="scene" ref={mountRef} />
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Coffee size={18} /></div><div><strong>BARISTA LIFE</strong><span>SIMULATOR · PROTOTYPE 01</span></div></div>
        <div className="top-status"><span className="live-dot" /> RUKO BARU <i /> DAY 01</div>
        <button className="icon-button" onClick={() => setIsMuted(!isMuted)} aria-label="Toggle audio">{isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
      </header>
      <div className="crosshair" />
      <div className="left-hud"><span className="hud-label">LOKASI</span><strong>RUKO KOSONG</strong><span className="hud-sub">Persiapan coffee shop</span></div>
      <div className="right-hud"><span className="hud-label">WAKTU</span><strong>08:00 AM</strong><span className="hud-sub">Cuaca cerah</span></div>
      <div className="bottom-hint"><MousePointer2 size={15} /><span>{selected ? selected.label : hint}</span><kbd>CLICK / TAP</kbd></div>
      <div className="controls-note"><span>W A S D</span> Bergerak <b>·</b> Geser layar untuk melihat</div>

      <div className="mobile-controls">
        <div className="joystick-zone" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setStick(e); }} onPointerMove={(e) => { if (e.buttons) setStick(e); }} onPointerUp={() => setJoystick({ x: 0, y: 0 })} onPointerCancel={() => setJoystick({ x: 0, y: 0 })}>
          <div className="joystick-base"><div className="joystick-knob" style={{ transform: `translate(${joystick.x * 22}px, ${joystick.y * 22}px)` }} /></div>
        </div>
        <button className="look-button" onClick={startLook}><RotateCcw size={17} /> {freeLook ? "SELESAI" : "KAMERA"}</button>
      </div>

      {selected && <div className="interaction-card">
        <button className="close-card" onClick={() => setSelected(null)}>×</button>
        <span className="hud-label">INTERAKSI OBJEK</span>
        <h2>{selected.label}</h2>
        <p>{selected.hint}</p>
        {selected.id === "door" && <button className="action-button" onClick={() => setHint("Pintu siap dikembangkan dengan animasi buka/tutup.")}><DoorOpen size={16} /> INTERAKSI PINTU</button>}
        {(selected.id === "espresso" || selected.id === "grinder") && <button className="action-button" onClick={() => setHint(selected.id === "espresso" ? "Mesin espresso dipilih. Sistem brewing akan hadir pada tahap berikutnya." : "Grinder dipilih. Sistem penggilingan akan hadir pada tahap berikutnya.")}><Hand size={16} /> GUNAKAN PERALATAN</button>}
      </div>}
      <div className="build-tag"><Settings2 size={13} /> BUILD 0.1.0 · INTERACTION TEST</div>
    </main>
  );
}