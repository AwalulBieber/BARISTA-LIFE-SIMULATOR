import * as THREE from "three";

type Customer = {
  root: THREE.Group;
  name: string;
  phase: "enter" | "queue" | "preparing" | "walkToSeat" | "sit" | "leave";
  target: THREE.Vector3;
  speed: number;
  wait: number;
  bob: number;
  id: number;
  order: string;
  activityTimer: number;
  activity: "phone" | "drink" | "look";
  phone: THREE.Group;
  cup: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  legs: THREE.Group[];
  arms: THREE.Group[];
};

const firstNames = ["Aditya", "Rizky", "Dimas", "Fajar", "Raka", "Nadia", "Aulia", "Putri", "Intan", "Salsa", "Bagas", "Rani", "Aldi", "Dewi", "Farhan", "Nisa"];
const lastNames = ["Pratama", "Saputra", "Ramadhan", "Putri", "Permata", "Hidayat", "Maulana", "Ananda", "Wijaya", "Lestari", "Nugraha", "Safitri"];
const skinColors = ["#b87955", "#d49a75", "#9b6549", "#e0ad88", "#704832"];
const shirtColors = ["#263b4a", "#647b69", "#a66c4c", "#ded7c9", "#6b526e", "#303332"];
const pantsColors = ["#252b35", "#454a4d", "#655b50", "#263b37"];
const orders = ["Es Kopi Susu", "Kopi Susu Gula Aren", "Vanilla Latte", "Caramel Latte", "Hazelnut Latte", "Butterscotch Latte", "Tiramisu Latte", "Mocha", "Cappuccino", "Cafe Latte", "Flat White", "Iced Latte", "Americano", "Iced Americano", "Long Black", "Matcha Latte", "Iced Chocolate", "Hot Chocolate", "Hazelnut Chocolate", "Taro Latte", "Red Velvet", "Thai Tea", "Lemon Tea", "Strawberry Milk", "Milk Tea", "Kentang Goreng", "Chicken Nugget", "Indomie Goreng", "Indomie Kuah", "Roti Bakar"];

function makeLabel(name: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "rgba(20,24,22,.78)";
  ctx.roundRect(8, 12, 496, 104, 28);
  ctx.fill();
  ctx.font = "600 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.fillText(name, 256, 65);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.scale.set(1.55, 0.39, 1);
  sprite.position.y = 2.18;
  return sprite;
}

function makeCustomer(name: string, index: number) {
  const root = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: skinColors[index % skinColors.length], roughness: 0.86 });
  const shirt = new THREE.MeshStandardMaterial({ color: shirtColors[index % shirtColors.length], roughness: 0.9 });
  const pants = new THREE.MeshStandardMaterial({ color: pantsColors[index % pantsColors.length], roughness: 0.92 });
  const hair = new THREE.MeshStandardMaterial({ color: index % 3 === 0 ? "#24201d" : "#332820", roughness: 0.95 });
  const shoe = new THREE.MeshStandardMaterial({ color: "#242523", roughness: 0.85 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.42, 4, 8), shirt);
  torso.position.y = 1.15;
  root.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), skin);
  head.position.y = 1.65;
  root.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.195, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
  hairCap.position.y = 1.72;
  root.add(hairCap);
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


  const legs: THREE.Group[] = [];
  for (const x of [-0.105, 0.105]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.82, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 3, 7), pants);
    thigh.position.y = -0.22;
    leg.add(thigh);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.24), shoe);
    foot.position.set(0, -0.47, 0.045);
    leg.add(foot);
    root.add(leg);
    legs.push(leg);
  }

  const arms: THREE.Group[] = [];
  for (const x of [-0.29, 0.29]) {
    const arm = new THREE.Group();
    arm.position.set(x, 1.36, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.31, 3, 7), shirt);
    upper.rotation.z = x < 0 ? -0.12 : 0.12;
    upper.position.y = -0.18;
    arm.add(upper);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), skin);
    hand.position.y = -0.39;
    arm.add(hand);
    root.add(arm);
    arms.push(arm);
  }

  const phone = new THREE.Group();
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.025), new THREE.MeshStandardMaterial({ color: "#17191d", roughness: 0.35, metalness: 0.25 }));
  phone.add(phoneBody);
  phone.position.set(0.2, 1.02, 0.16);
  phone.rotation.x = -0.18;
  phone.visible = false;
  root.add(phone);

  const cup = new THREE.Group();
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.18, 12), new THREE.MeshStandardMaterial({ color: "#f2eee5", roughness: 0.55 }));
  const drink = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.012, 12), new THREE.MeshStandardMaterial({ color: "#70452d", roughness: 0.45 }));
  drink.position.y = 0.095;
  cup.add(cupBody, drink);
  cup.position.set(0.28, 0.86, 0.18);
  cup.visible = false;
  root.add(cup);

  const label = makeLabel(name);
  root.add(label);
  root.userData.label = label;
  return { root, phone, cup, torso, head, legs, arms };
}

export function createCustomerSystem(scene: THREE.Scene) {
  const customers: Customer[] = [];
  let spawnTimer = 12;
  let shopOpen = true;
  let spawnMultiplier = 1;
  let reputationMultiplier = 1;
  let cityEventMultiplier = 1;
  const returningNames: string[] = [];
  let serial = 0;
  const seats = [new THREE.Vector3(2.15, 0, 2.45), new THREE.Vector3(3.95, 0, 2.45), new THREE.Vector3(3.05, 0, 1.55)];
  const clock = new THREE.Clock();

  function spawn() {
    if (customers.length >= 3) return;
    const name = returningNames.length > 0 && Math.random() < 0.35
      ? returningNames[Math.floor(Math.random() * returningNames.length)]
      : firstNames[Math.floor(Math.random() * firstNames.length)] + " " + lastNames[Math.floor(Math.random() * lastNames.length)];
    const model = makeCustomer(name, serial++);
    model.root.position.set(2.15 + (Math.random() - 0.5) * 0.3, 0, 4.65);
    scene.add(model.root);
    const id = ++serial;
    model.root.userData.customerId = id;
    model.root.traverse((object) => { object.userData.customerId = id; });
    customers.push({
      ...model, name, id, order: orders[Math.floor(Math.random() * orders.length)],
      phase: "enter", target: new THREE.Vector3(1.75 + customers.length * 0.58, 0, 3.65 - customers.length * 0.55),
      speed: 0.75 + Math.random() * 0.25, wait: 0, bob: Math.random() * Math.PI * 2, activityTimer: 2 + Math.random() * 3, activity: "look"
    });
  }

  spawn();

  function update(delta?: number) {
    const dt = Math.min(delta ?? clock.getDelta(), 0.05);
    if (shopOpen) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawn();
        spawnTimer = (18 + Math.random() * 10) / (spawnMultiplier * reputationMultiplier * cityEventMultiplier);
      }
    }
    for (let i = customers.length - 1; i >= 0; i--) {
      const c = customers[i];
      c.bob += dt * 7;
      const moving = c.phase === "enter" || c.phase === "walkToSeat" || c.phase === "leave";
      if (moving) {
        const diff = c.target.clone().sub(c.root.position);
        diff.y = 0;
        const distance = diff.length();
        if (distance < 0.12) {
          if (c.phase === "enter") {
            c.phase = "queue";
            c.root.rotation.y = Math.PI;
          } else if (c.phase === "walkToSeat") {
            c.phase = "sit";
            c.wait = 16 + Math.random() * 10;
            c.activityTimer = 1.5 + Math.random() * 2.5;
            c.activity = "drink";
            c.root.rotation.y = Math.PI;
            c.torso.position.y = 0.94;
            c.head.position.y = 1.43;
            c.legs[0].rotation.x = -1.05;
            c.legs[1].rotation.x = -1.05;
            c.arms[0].rotation.x = -0.9;
            c.arms[1].rotation.x = -0.9;
            c.cup.visible = true;
          } else {
            scene.remove(c.root);
            c.root.traverse((o) => {
              if (o instanceof THREE.Mesh) {
                o.geometry.dispose();
                const material = o.material;
                if (Array.isArray(material)) material.forEach(m => m.dispose()); else material.dispose();
              } else if (o instanceof THREE.Sprite) {
                o.material.map?.dispose();
                o.material.dispose();
              }
            });
            customers.splice(i, 1);
            continue;
          }
        } else {
          diff.normalize();
          c.root.position.addScaledVector(diff, c.speed * dt);
          const facing = Math.atan2(diff.x, diff.z);
          const turnDelta = Math.atan2(Math.sin(facing - c.root.rotation.y), Math.cos(facing - c.root.rotation.y));
          c.root.rotation.y += turnDelta * Math.min(1, dt * 7);
          c.head.rotation.z = Math.sin(c.bob * 0.5) * 0.025;
          c.legs[0].rotation.x = Math.sin(c.bob) * 0.65;
          c.legs[1].rotation.x = -Math.sin(c.bob) * 0.65;
          c.arms[0].rotation.x = -Math.sin(c.bob) * 0.45;
          c.arms[1].rotation.x = Math.sin(c.bob) * 0.45;
        }
      } else if (c.phase === "sit") {
        c.wait -= dt;
        c.activityTimer -= dt;
        if (c.activityTimer <= 0) {
          const activities = ["drink", "phone", "look"].filter(item => item !== c.activity);
          c.activity = activities[Math.floor(Math.random() * activities.length)] as "drink" | "phone" | "look";
          c.phone.visible = c.activity === "phone";
          c.cup.visible = c.activity !== "phone";
          if (c.activity === "drink") {
            c.arms[0].rotation.x = -1.35;
            c.arms[1].rotation.x = -1.35;
            c.cup.position.set(0.24, 1.23, 0.24);
            c.head.rotation.x = -0.12;
          } else if (c.activity === "phone") {
            c.arms[0].rotation.x = -1.2;
            c.arms[1].rotation.x = -1.2;
            c.cup.position.set(0.28, 0.86, 0.18);
            c.head.rotation.x = 0.08;
          } else {
            c.arms[0].rotation.x = -0.85;
            c.arms[1].rotation.x = -0.85;
            c.cup.position.set(0.28, 0.86, 0.18);
            c.head.rotation.x = Math.sin(c.bob * 0.3) * 0.08;
          }
          c.activityTimer = 2.5 + Math.random() * 3.5;
        }
        // Smoothly blend seated customer poses instead of snapping between activities.
        const drinking = c.activity === "drink";
        const usingPhone = c.activity === "phone";
        const armTarget = drinking ? -1.35 : usingPhone ? -1.2 : -0.85;
        c.arms.forEach((arm) => { arm.rotation.x = THREE.MathUtils.lerp(arm.rotation.x, armTarget, Math.min(1, dt * 5)); });
        const cupTarget = drinking ? new THREE.Vector3(0.24, 1.23, 0.24) : new THREE.Vector3(0.28, 0.86, 0.18);
        c.cup.position.lerp(cupTarget, Math.min(1, dt * 4.5));
        const headTarget = drinking ? -0.12 : usingPhone ? 0.08 : Math.sin(c.bob * 0.3) * 0.08;
        c.head.rotation.x = THREE.MathUtils.lerp(c.head.rotation.x, headTarget, Math.min(1, dt * 3.5));
        c.torso.position.y = 0.94 + Math.sin(c.bob * 0.45) * 0.012;
        c.head.position.y = 1.43 + Math.sin(c.bob * 0.45 + 0.5) * 0.009;
        if (c.wait <= 0) {
          c.phase = "leave";
          c.phone.visible = false;
          c.cup.visible = false;
          c.head.rotation.x = 0;
          c.cup.position.set(0.28, 0.86, 0.18);
          c.torso.position.y = 1.15;
          c.head.position.y = 1.65;
          c.legs.forEach(leg => { leg.rotation.x = 0; });
          c.arms.forEach(arm => { arm.rotation.x = 0; });
          c.target = new THREE.Vector3(2.85, 0, 5.25);
        }
      } else if (c.phase === "queue" || c.phase === "preparing") {
        c.arms.forEach(arm => { arm.rotation.x = Math.sin(c.bob * 0.35) * 0.05; });
      }
      const label = c.root.userData.label as THREE.Sprite;
      label.position.y = 2.18 + (moving ? Math.sin(c.bob * 0.5) * 0.025 : 0);
    }
  }

  return {
    update,
    rememberCustomer(name: string) {
      if (name && !returningNames.includes(name)) returningNames.push(name);
    },
    setCityEventMultiplier(value: number) {
      cityEventMultiplier = Math.max(0.5, Math.min(1.6, value));
      spawnTimer = Math.min(spawnTimer, 2);
    },
    setReputationMultiplier(value: number) {
      reputationMultiplier = Math.max(1, Math.min(1.5, value));
      spawnTimer = Math.min(spawnTimer, 2);
    },
    setSpawnMultiplier(value: number) {
      spawnMultiplier = Math.max(1, Math.min(2.5, value));
      spawnTimer = Math.min(spawnTimer, 2);
    },
    setOpen(value: boolean) {
      shopOpen = value;
      if (value) spawnTimer = Math.min(spawnTimer, 2);
    },
    getPickables() {
      const items: THREE.Object3D[] = [];
      customers.forEach((c) => c.root.traverse((o) => { if (o instanceof THREE.Mesh) items.push(o); }));
      return items;
    },
    getCustomerInfo(id: number) {
      const c = customers.find((item) => item.id === id);
      return c ? { id: c.id, name: c.name, order: c.order, status: c.phase } : null;
    },
    acceptOrder(id: number) {
      const c = customers.find((item) => item.id === id);
      if (!c || c.phase !== "queue") return false;
      c.phase = "preparing";
      return true;
    },
    cancelOrder(id: number) {
      const c = customers.find((item) => item.id === id);
      if (!c || c.phase !== "preparing") return false;
      c.phase = "queue";
      return true;
    },
    serveOrder(id: number) {
      const c = customers.find((item) => item.id === id);
      if (!c || c.phase !== "preparing") return false;
      c.phase = "walkToSeat";
      const occupied = customers.filter(other => other !== c && (other.phase === "sit" || other.phase === "walkToSeat")).map(other => other.target);
      c.target = seats.find(seat => !occupied.some(target => target.distanceTo(seat) < 0.2))?.clone() ?? seats[0].clone();
      return true;
    },
    dispose() {
      customers.forEach(c => scene.remove(c.root));
      customers.length = 0;
    }
  };
}
