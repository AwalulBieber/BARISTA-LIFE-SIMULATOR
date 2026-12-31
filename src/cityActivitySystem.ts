import * as THREE from "three";

type Pedestrian = {
  root: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
  originZ: number;
  direction: 1 | -1;
  speed: number;
  phase: number;
  idle: boolean;
  activity: "walk" | "idle" | "chat" | "kiosk" | "rider";
};

const skinTones = ["#b87955", "#d49a75", "#9b6549", "#e0ad88"];
const shirts = ["#304b59", "#6c8069", "#a66c4c", "#ded7c9", "#6b526e", "#303332"];
const trousers = ["#252b35", "#454a4d", "#655b50", "#263b37"];

function makePedestrian(index: number, idle = false): Pedestrian {
  const root = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: skinTones[index % skinTones.length], roughness: .9 });
  const shirt = new THREE.MeshStandardMaterial({ color: shirts[(index * 3) % shirts.length], roughness: .92 });
  const pants = new THREE.MeshStandardMaterial({ color: trousers[(index * 2) % trousers.length], roughness: .95 });
  const hair = new THREE.MeshStandardMaterial({ color: index % 2 ? "#332820" : "#24201d", roughness: 1 });
  const shoe = new THREE.MeshStandardMaterial({ color: "#242523", roughness: .9 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .42, 4, 8), shirt);
  torso.position.y = 1.15;
  root.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.19, 12, 10), skin);
  head.position.y = 1.65;
  root.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.195, 12, 8, 0, Math.PI * 2, 0, Math.PI * .55), hair);
  cap.position.y = 1.72;
  root.add(cap);
  // Character detailing: neck, ears, facial features, layered clothing and shoe soles.
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.075, .09, .13, 12), skin);
  neck.position.set(0, 1.43, 0); root.add(neck);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(.052, 10, 8), skin);
    ear.position.set(side * .185, 1.64, 0); ear.scale.set(.7, 1.15, .7); root.add(ear);
    const eyeWhite = new THREE.MeshStandardMaterial({ color: "#f0e9df", roughness: .5 });
    const eyeDark = new THREE.MeshStandardMaterial({ color: "#211b18", roughness: .45 });
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.027, 10, 8), eyeWhite);
    eye.position.set(side * .073, 1.665, .174); root.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 6), eyeDark);
    pupil.position.set(side * .073, 1.665, .197); root.add(pupil);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(.075, .014, .018), hair);
    brow.position.set(side * .073, 1.713, .172); root.add(brow);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.027, 10, 8), skin);
  nose.position.set(0, 1.625, .19); nose.scale.set(.8, .9, 1.1); root.add(nose);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(.065, .009, .012), new THREE.MeshStandardMaterial({ color: "#70443b", roughness: .8 }));
  mouth.position.set(0, 1.575, .178); root.add(mouth);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.105, .025, 6, 16, Math.PI), shirt);
  collar.position.set(0, 1.39, .012); collar.rotation.x = Math.PI; root.add(collar);
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(.115, 12, 10), shirt);
    shoulder.position.set(side * .235, 1.32, 0); shoulder.scale.set(1.25, .85, 1); root.add(shoulder);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.067, .067, .075, 10), shirt);
    cuff.position.set(side * .29, .99, 0); root.add(cuff);
  }
  const shirtHem = new THREE.Mesh(new THREE.TorusGeometry(.205, .018, 5, 16), shirt);
  shirtHem.position.set(0, .94, 0); root.add(shirtHem);
  // Small garment details help silhouettes read as finished characters at street distance.
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(.105, .13, .018), shirt);
  pocket.position.set(.105, 1.2, .215); root.add(pocket);
  const pocketSeam = new THREE.Mesh(new THREE.BoxGeometry(.11, .012, .022), new THREE.MeshStandardMaterial({ color: "#c5c0b5", roughness: .9 }));
  pocketSeam.position.set(.105, 1.265, .226); root.add(pocketSeam);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(.153, .153, .055, 16), new THREE.MeshStandardMaterial({ color: "#302923", roughness: .75 }));
  belt.position.y = .91; root.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(.075, .06, .025), new THREE.MeshStandardMaterial({ color: "#b7a078", metalness: .55, roughness: .35 }));
  buckle.position.set(0, .91, .16); root.add(buckle);
  // Hair silhouette varies between a short cap, side-swept top and tied-back style.
  if (index % 3 === 1) {
    const fringe = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8, 0, Math.PI, 0, Math.PI * .45), hair);
    fringe.position.set(0, 1.755, .105); fringe.scale.set(1.05, .65, .8); root.add(fringe);
  } else if (index % 3 === 2) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(.105, 10, 8), hair);
    bun.position.set(0, 1.72, -.16); root.add(bun);
  }

  const legs: THREE.Group[] = [];
  const arms: THREE.Group[] = [];
  for (const x of [-.105, .105]) {
    const leg = new THREE.Group();
    leg.position.set(x, .82, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(.085, .34, 3, 7), pants);
    thigh.position.y = -.22;
    leg.add(thigh);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(.078, 10, 8), pants);
    knee.position.set(0, -.34, .012);
    knee.scale.set(.95, .8, .9);
    leg.add(knee);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.078, .083, .045, 10), pants);
    cuff.position.y = -.42; leg.add(cuff);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.13, .09, .24), shoe);
    foot.position.set(0, -.47, .045);
    leg.add(foot);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(.135, .025, .245), new THREE.MeshStandardMaterial({ color: "#111312", roughness: .95 }));
    sole.position.set(0, -.515, .045); leg.add(sole);
    root.add(leg);
    legs.push(leg);
  }
  for (const x of [-.29, .29]) {
    const arm = new THREE.Group();
    arm.position.set(x, 1.36, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(.065, .31, 3, 7), shirt);
    sleeve.position.y = -.18;
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 7), skin);
    hand.position.y = -.39;
    arm.add(hand);
    root.add(arm);
    arms.push(arm);
  }
  return { root, legs, arms, originZ: 0, direction: 1, speed: .55 + (index % 3) * .12, phase: index * 1.7, idle, activity: idle ? "idle" : "walk" };
}

export function createCityActivitySystem(scene: THREE.Scene) {
  const pedestrians: Pedestrian[] = [];
  const walkers = [
    { x: -5.7, z: 13, direction: 1 as const },
    { x: 5.7, z: 37, direction: -1 as const },
    { x: -6.2, z: 39, direction: -1 as const },
    { x: 6.2, z: 14, direction: 1 as const }
  ];
  walkers.forEach((spot, index) => {
    const person = makePedestrian(index);
    person.root.position.set(spot.x, 0, spot.z);
    person.originZ = spot.z;
    person.direction = spot.direction;
    person.root.rotation.y = spot.direction > 0 ? 0 : Math.PI;
    scene.add(person.root);
    pedestrians.push(person);
  });

  // Two small groups add a calm public-space presence without crowding the street.
  for (let index = 0; index < 2; index++) {
    const person = makePedestrian(index + 4, true);
    person.root.position.set(index === 0 ? 8.0 : -4.8, 0, index === 0 ? 9.7 : 12.2);
    person.root.rotation.y = index === 0 ? Math.PI : 0;
    if (index === 0) {
      person.root.position.y = -0.04;
      person.root.children[0].position.y = .94;
      person.root.children[1].position.y = 1.43;
      person.legs.forEach(leg => { leg.rotation.x = -1.05; });
      person.arms.forEach(arm => { arm.rotation.x = -.9; });
    }
    scene.add(person.root);
    pedestrians.push(person);
  }


  // Two residents pause for a conversation on the wider sidewalk.
  const chatA = makePedestrian(6, true);
  const chatB = makePedestrian(7, true);
  chatA.activity = "chat"; chatB.activity = "chat";
  chatA.root.position.set(-5.35, 0, 25.5);
  chatB.root.position.set(-4.45, 0, 25.5);
  chatA.root.rotation.y = Math.PI / 2;
  chatB.root.rotation.y = -Math.PI / 2;
  pedestrians.push(chatA, chatB);
  scene.add(chatA.root, chatB.root);

  // A customer pauses at the kiosk counter.
  const kioskVisitor = makePedestrian(8, true);
  kioskVisitor.activity = "kiosk";
  kioskVisitor.root.position.set(-3.35, 0, 10.8);
  kioskVisitor.root.rotation.y = -Math.PI / 2;
  kioskVisitor.arms[0].rotation.x = -.55;
  pedestrians.push(kioskVisitor);
  scene.add(kioskVisitor.root);

  // A rider waits beside the parked motorcycles.
  const rider = makePedestrian(9, true);
  rider.activity = "rider";
  rider.root.position.set(4.1, 0, 8.7);
  rider.root.scale.setScalar(.88);
  rider.root.rotation.y = Math.PI / 2;
  rider.legs.forEach(leg => { leg.rotation.x = -1.05; });
  rider.arms.forEach(arm => { arm.rotation.x = -1.15; });
  rider.root.children[0].position.y = 1.02;
  rider.root.children[1].position.y = 1.52;
  pedestrians.push(rider);
  scene.add(rider.root);

  return {
    update(delta: number, elapsed: number) {
      const dt = Math.min(delta, .05);
      pedestrians.forEach(person => {
        person.phase += dt * (person.idle ? 1.2 : 7.5);
        if (person.idle) {
          person.root.position.y = person.activity === "rider" ? 0 : Math.sin(person.phase * .45) * .012;
          if (person.activity === "chat") {
            const gesture = Math.sin(person.phase * .8);
            person.root.rotation.y = (person.root.position.x < -4.9 ? Math.PI / 2 : -Math.PI / 2) + gesture * .12;
            person.arms[0].rotation.x = -.35 + Math.max(0, gesture) * .42;
            person.arms[1].rotation.x = -.25 + Math.max(0, -gesture) * .38;
            person.legs.forEach(leg => { leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, dt * 4); });
          } else if (person.activity === "kiosk") {
            person.root.rotation.y = -Math.PI / 2 + Math.sin(person.phase * .35) * .045;
            person.arms[0].rotation.x = -.48 + Math.sin(person.phase * .7) * .12;
            person.arms[1].rotation.x = -.08;
            person.legs.forEach(leg => { leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, dt * 4); });
          } else if (person.activity === "rider") {
            person.arms.forEach(arm => { arm.rotation.x = -1.12 + Math.sin(person.phase * .5) * .025; });
          } else {
            person.root.rotation.y += Math.sin(elapsed * .00035 + person.phase) * dt * .08;
            person.legs.forEach(leg => { leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, dt * 5); });
            person.arms.forEach((arm, index) => { arm.rotation.x = Math.sin(person.phase * .35 + index) * .035; });
          }
          return;
        }
        person.root.position.z += person.direction * person.speed * dt;
        const walking = Math.sin(person.phase);
        person.legs[0].rotation.x = walking * .58;
        person.legs[1].rotation.x = -walking * .58;
        person.arms[0].rotation.x = -walking * .38;
        person.arms[1].rotation.x = walking * .38;
        person.root.position.y = Math.abs(Math.sin(person.phase * 2)) * .025;
        if (person.root.position.z > 42) person.root.position.z = 12;
        if (person.root.position.z < 12) person.root.position.z = 42;
      });
    },
    dispose() {
      pedestrians.forEach(person => {
        scene.remove(person.root);
        person.root.traverse(object => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            const material = object.material;
            if (Array.isArray(material)) material.forEach(item => item.dispose());
            else material.dispose();
          }
        });
      });
      pedestrians.length = 0;
    }
  };
}
