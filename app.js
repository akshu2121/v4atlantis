const canvas = document.getElementById("dumbbell-canvas");
const loader = document.getElementById("loader");
const nav = document.querySelector(".nav");
const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("hide"), 700);
});

window.addEventListener("scroll", () => {
  nav.classList.toggle("solid", window.scrollY > 40);
});

menuBtn?.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks?.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => navLinks.classList.remove("open"));
});

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 86%" },
    });
  });
  gsap.to(".hero-copy h1", {
    y: -80,
    opacity: 0.2,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
}

function createDumbbell() {
  if (!window.THREE || !canvas) return;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0.2, 6.2);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const dumbbell = new THREE.Group();
  const chrome = new THREE.MeshStandardMaterial({
    color: 0x2a2a2e,
    metalness: 0.98,
    roughness: 0.18,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xd4b06a,
    metalness: 1,
    roughness: 0.22,
    emissive: 0x3a2a10,
    emissiveIntensity: 0.35,
  });

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.35, 48), chrome);
  bar.rotation.z = Math.PI / 2;
  dumbbell.add(bar);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.05, 32), gold);
  grip.rotation.z = Math.PI / 2;
  dumbbell.add(grip);

  function stack(side) {
    const g = new THREE.Group();
    const sizes = [0.62, 0.54, 0.42];
    sizes.forEach((r, i) => {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, 0.13, 64),
        i === 0 ? gold : chrome
      );
      plate.rotation.z = Math.PI / 2;
      plate.position.x = i * 0.15 * side;
      g.add(plate);
    });
    const collars = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 12, 40), gold);
    collars.rotation.y = Math.PI / 2;
    collars.position.x = 0.48 * side;
    g.add(collars);
    g.position.x = 1.28 * side;
    dumbbell.add(g);
  }
  stack(1);
  stack(-1);
  dumbbell.rotation.x = 0.18;
  scene.add(dumbbell);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xfff1d0, 2.2);
  key.position.set(4, 6, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0xd4b06a, 18, 14);
  rim.position.set(-3, 1, 3);
  scene.add(rim);
  const floorGlow = new THREE.PointLight(0x4aa3ff, 6, 16);
  floorGlow.position.set(2, -3, 2);
  scene.add(floorGlow);

  const clock = new THREE.Clock();
  let targetY = 0;
  window.addEventListener("scroll", () => {
    const p = Math.min(window.scrollY / (innerHeight * 0.9), 1);
    targetY = p * 1.6;
    dumbbell.rotation.z = p * 0.5;
  });

  function tick() {
    const t = clock.getElapsedTime();
    dumbbell.rotation.y = t * 0.55;
    dumbbell.position.y = Math.sin(t * 1.8) * 0.18 + THREE.MathUtils.lerp(dumbbell.position.y, targetY, 0.08);
    dumbbell.rotation.x = 0.18 + Math.sin(t * 1.4) * 0.08;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();

  window.addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
}

createDumbbell();

const form = document.getElementById("join-form");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const text = encodeURIComponent(
    `V4 Atlantis Join Application%0AName: ${data.name}%0APhone: ${data.phone}%0AEmail: ${data.email}%0APlan: ${data.plan}%0AGoal: ${data.goal}%0AMessage: ${data.message || "-"}`
  );
  window.open(`https://wa.me/917668774192?text=${text}`, "_blank");
  const toast = document.getElementById("toast");
  toast.style.display = "block";
  toast.textContent = "Application opened in WhatsApp. Our team will confirm your joining.";
  form.reset();
});
