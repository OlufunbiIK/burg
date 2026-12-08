gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, SplitText, DrawSVGPlugin);
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (REDUCE) document.documentElement.classList.add("reduce");
const $ = (s, r = document) => r.querySelector(s);
const WEDDING = new Date("2027-04-09T12:00:00+01:00");

/* guest name */
const params = new URLSearchParams(location.search);
const guest = (params.get("to") || "").trim().slice(0, 40);
if (guest) { $("#guest").textContent = guest; $("#fName").value = guest; $("#passName").textContent = guest; }

/* intro: GSAP timeline */
gsap.set(".e-seal", { x: 0, y: 0, xPercent: -50, yPercent: -50 });
gsap.set(".e-bow", { x: 0, y: 0, xPercent: -50, yPercent: -22 });
gsap.set(".e-ring", { x: 0, y: 0, xPercent: -50, yPercent: -50 });
gsap.to(".e-seal", { scale: 1.06, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
let opened = false;
function openInvite() {
  if (opened) return; opened = true;
  gsap.killTweensOf(".e-seal");
  const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
  tl.to(".e-ring", { autoAlpha: 0, duration: .2 }, 0)
    .to(["#intro > .caps", "#intro .to", ".hint"], { autoAlpha: 0, y: -14, duration: .5, stagger: .06 }, 0)
    .to(".e-seal", { scale: 1.35, rotation: -14, duration: .25, ease: "back.out(3)" }, 0)
    .to(".e-seal", { y: -70, rotation: -50, autoAlpha: 0, duration: .55, ease: "power2.in" }, .25)
    .to(".e-band.l", { xPercent: -140, autoAlpha: 0, duration: .75 }, .2)
    .to(".e-band.r", { xPercent: 140, autoAlpha: 0, duration: .75 }, .2)
    .to(".e-bow", { y: 160, rotation: 30, scale: .7, autoAlpha: 0, duration: .9, ease: "power2.in" }, .15)
    .to(".e-flap", { rotationX: 180, duration: 1.05, ease: "power2.inOut" }, .55)
    .set(".e-flap", { zIndex: 1 }, 1.1)
    .to(".stage", { yPercent: 20, duration: 1.3 }, .6)
    .to(".e-card", { yPercent: -82, duration: 1.15, ease: "back.out(1.3)" }, 1.25)
    .to(".e-card", { scale: 1.08, boxShadow: "0 40px 70px rgba(0,0,0,.45)", duration: .7, ease: "power2.out" }, 2.2)
    .to("#intro", { autoAlpha: 0, duration: .9, ease: "power2.inOut", onComplete: () => { $("#intro").style.display = "none"; } }, 2.75)
    .add(() => { document.body.style.overflow = ""; heroIn(); }, 2.75);
  if (REDUCE) tl.progress(1);
}
document.body.style.overflow = "hidden";
$("#openBtn").addEventListener("click", openInvite);
/* deckled flap edge */
(function () {
  let pts = ["0% 0%", "100% 0%"];
  const n = 26;
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = 100 - t * 50, y = t * 100;
    const j = k && k < n ? (Math.random() - 0.5) * 2.6 : 0;
    pts.push(`${(x + j).toFixed(2)}% ${(y + j).toFixed(2)}%`);
  }
  for (let k = n - 1; k >= 1; k--) {
    const t = k / n, x = t * 50, y = t * 100, j = (Math.random() - 0.5) * 2.6;
    pts.push(`${(x + j).toFixed(2)}% ${(y + j).toFixed(2)}%`);
  }
  const cp = `polygon(${pts.join(",")})`;
  $("#flapF").style.clipPath = cp; $("#flapB").style.clipPath = cp;
})();

/* sparkles */
document.querySelectorAll("#hero, footer, #intro").forEach((el) => {
  for (let k = 0; k < 9; k++) {
    const s = document.createElement("i");
    s.className = "sparkle";
    s.style.left = Math.random() * 100 + "%"; s.style.top = Math.random() * 100 + "%";
    s.style.animationDelay = -Math.random() * 3 + "s"; s.style.scale = (0.4 + Math.random() * 0.8).toFixed(2);
    el.appendChild(s);
  }
});

/* countdown */
const pad = (n) => String(n).padStart(2, "0");
function tick() {
  let t = Math.max(0, WEDDING - Date.now()) / 1000;
  const d = Math.floor(t / 86400); t -= d * 86400;
  const h = Math.floor(t / 3600); t -= h * 3600;
  const m = Math.floor(t / 60), s = Math.floor(t - m * 60);
  [["#cd-d", String(d)], ["#cd-h", pad(h)], ["#cd-m", pad(m)], ["#cd-s", pad(s)]].forEach(([id, v]) => {
    const el = $(id); if (el.textContent !== v) { el.textContent = v; if (!REDUCE) gsap.fromTo(el, { rotationX: -90, yPercent: -30, autoAlpha: 0 }, { rotationX: 0, yPercent: 0, autoAlpha: 1, duration: .6, ease: "back.out(2)", transformPerspective: 400 }); }
  });
}
tick(); setInterval(tick, 1000);

/* calendar */
(function () {
  const g = $("#calgrid"); const days = ["S", "M", "T", "W", "T", "F", "S"];
  let h = days.map((d) => `<span class="d">${d}</span>`).join("");
  const first = new Date(2027, 3, 1).getDay();
  for (let i = 0; i < first; i++) h += "<span></span>";
  for (let d = 1; d <= 30; d++) h += `<span class="${d === 9 || d === 10 ? "x" : ""}">${d}</span>`;
  g.innerHTML = h;
})();

/* spray: GSAP physics + swipe */
gsap.set(".cal", { autoAlpha: 0, scale: .7, rotation: -8 });
$("#bundle").classList.remove("tapme");
const bundleIdle = gsap.timeline({ repeat: -1, repeatDelay: 1.6 })
  .to(".bundle", { rotation: -4, duration: .12 }).to(".bundle", { rotation: 4, duration: .12 })
  .to(".bundle", { rotation: -2, duration: .12 }).to(".bundle", { rotation: 0, duration: .5, ease: "elastic.out(1,.4)" });
let sprayed = false;
function spray() {
  if (sprayed) return; sprayed = true;
  bundleIdle.kill();
  const b = $("#bundle"), r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  gsap.timeline()
    .to(".bundle", { scaleY: .82, scaleX: 1.1, duration: .14, ease: "power2.out" })
    .to(".bundle", { scale: .2, rotation: -25, autoAlpha: 0, y: "-=40", duration: .45, ease: "back.in(2)" })
    .to(".cal", { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.1, ease: "elastic.out(1,.55)" }, "-=.05")
    .from(".grid7 span", { autoAlpha: 0, y: 10, duration: .35, stagger: .012, ease: "power2.out" }, "-=.9")
    .fromTo(".grid7 .x", { scale: 0 }, { scale: 1, duration: .8, ease: "elastic.out(1.2,.4)", stagger: .15 }, "-=.3")
    .to(".grid7 .x", { scale: 1.15, duration: .5, yoyo: true, repeat: -1, ease: "sine.inOut", repeatDelay: .4 });
  if (REDUCE) return;
  for (let k = 0; k < 26; k++) {
    const n = document.createElement("div");
    n.className = "note"; n.textContent = "₦1000";
    n.style.left = cx - 60 + "px"; n.style.top = cy - 29 + "px";
    document.body.appendChild(n);
    const dx = gsap.utils.random(-innerWidth * .6, innerWidth * .6), up = gsap.utils.random(innerHeight * .25, innerHeight * .6);
    gsap.timeline({ delay: k * .025, onComplete: () => n.remove() })
      .fromTo(n, { scale: .4, rotation: gsap.utils.random(-30, 30) }, { scale: gsap.utils.random(.8, 1.1), x: dx * .5, y: -up, duration: .6, ease: "power2.out" })
      .to(n, { x: dx, y: innerHeight * .9, duration: gsap.utils.random(1.6, 2.4), ease: "power1.in" })
      .to(n, { rotation: "+=" + gsap.utils.random(-540, 540), rotationY: gsap.utils.random(360, 900), duration: 2.6, ease: "none" }, 0)
      .to(n, { autoAlpha: 0, duration: .5 }, "-=.5");
  }
}
$("#bundle").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); spray(); } });
Draggable.create(".bundle", {
  type: "y", bounds: { minY: -160, maxY: 30 },
  onDrag() { gsap.set(this.target, { rotation: this.y * .08 }); },
  onDragEnd() { if (this.y < -45) spray(); else gsap.to(this.target, { y: 0, rotation: 0, duration: .8, ease: "elastic.out(1,.4)" }); },
  onClick: spray
});

/* icons (hand-drawn line style) */
const ICON = {
  drum: '<path d="M22 14c0-4 22-4 22 0v6c0 4-22 4-22 0z"/><path d="M22 20c-4 10-4 22 0 32M44 20c4 10 4 22 0 32"/><path d="M22 52c0 4 22 4 22 0"/><path d="M24 20l16 32M42 20L26 52"/><path d="M50 8c4 2 6 6 4 10"/>',
  gele: '<path d="M14 40c2-18 34-24 40-8"/><path d="M14 40c10-6 28-8 40-8"/><path d="M20 30c6-10 20-12 28-6"/><path d="M28 18c4-6 12-6 16 0"/><circle cx="34" cy="48" r="9"/><path d="M28 58c2 3 10 3 12 0"/>',
  families: '<circle cx="22" cy="20" r="6"/><circle cx="44" cy="20" r="6"/><path d="M10 50c0-12 6-18 12-18s12 6 12 18"/><path d="M32 50c0-12 6-18 12-18s12 6 12 18"/><path d="M30 40h6"/>',
  naira: '<rect x="10" y="22" width="44" height="22" rx="2"/><rect x="14" y="16" width="44" height="22" rx="2"/><circle cx="36" cy="27" r="5"/><path d="M8 54c8-4 16 2 24-2s16 2 24-2"/>',
  pot: '<path d="M12 30h42"/><path d="M14 30c0 14 8 20 19 20s19-6 19-20"/><path d="M8 32h6M52 32h6"/><path d="M24 22c-2-4 2-6 0-10M33 22c-2-4 2-6 0-10M42 22c-2-4 2-6 0-10"/>',
  church: '<path d="M33 6v10M29 10h8"/><path d="M20 30l13-14 13 14"/><path d="M22 30v26h22V30"/><path d="M14 56h38"/><path d="M29 56v-9a4 4 0 0 1 8 0v9"/><circle cx="33" cy="36" r="3"/>',
  rings: '<circle cx="26" cy="38" r="13"/><circle cx="40" cy="38" r="13"/><path d="M22 22l4-6 4 6"/>',
  camera: '<rect x="10" y="20" width="46" height="30" rx="4"/><path d="M24 20l4-7h10l4 7"/><circle cx="33" cy="35" r="9"/><circle cx="33" cy="35" r="4"/>',
  glasses: '<path d="M18 10h12l-1 14a5 5 0 0 1-10 0z"/><path d="M36 10h12l-1 14a5 5 0 0 1-10 0z"/><path d="M24 29v18M42 29v18M18 47h12M36 47h12"/><path d="M30 8l6-4"/>',
  cake: '<rect x="14" y="36" width="38" height="16" rx="2"/><rect x="20" y="24" width="26" height="12" rx="2"/><rect x="26" y="14" width="14" height="10" rx="2"/><path d="M33 8v6"/><path d="M14 44c6 3 12-3 19 0s13 3 19 0"/>',
  shoes: '<path d="M8 44c10 0 14-6 18-14l8 4c-2 6 4 10 12 10h6v6H8z"/><path d="M48 44l2 10"/><path d="M26 30l-2-8"/>',
  car: '<path d="M8 42v-8l8-12h28l10 12h4v8z"/><circle cx="20" cy="44" r="6"/><circle cx="46" cy="44" r="6"/><path d="M18 34h32"/><path d="M56 22c3 0 6 2 6 6"/>'
};
const DAYS = [
  { venue: { img: "img/venue-hall.jpg", name: "The Grand Pavilion", day: "Friday · Traditional engagement", addr: "Admiralty Way, Lekki Phase 1, Lagos", q: "Admiralty Way Lekki Lagos" },
    stops: [
      ["drum", "12:00 PM", "Guests arrive", "Talking drums at the gate"],
      ["families", "1:00 PM", "Families meet", "Introductions and prayers"],
      ["gele", "2:00 PM", "The bride's entrance", "Gele high, coral beads on"],
      ["naira", "3:00 PM", "Owambe & spraying", "Bring your crisp notes"],
      ["pot", "5:00 PM", "Party jollof", "Small chops till you tire"]] },
  { venue: { img: "img/venue-church.jpg", name: "Cathedral of St. Agnes", day: "Saturday · Church, then reception", addr: "Ikoyi, Lagos · Reception at The Burgundy Hall, Victoria Island", q: "Ikoyi Lagos cathedral" },
    stops: [
      ["church", "10:00 AM", "Holy matrimony", "Doors close at 9:45"],
      ["rings", "11:30 AM", "Exchange of rings", "Phones down, hearts up"],
      ["camera", "12:30 PM", "Photos", "Family first, then friends"],
      ["glasses", "2:00 PM", "Reception", "The Burgundy Hall, V.I."],
      ["cake", "4:00 PM", "Cake cutting", "Sweet ending, part one"],
      ["shoes", "5:00 PM", "Dance floor opens", "Spray us please"],
      ["car", "9:00 PM", "Farewell", "Send-off with sparklers"]] }
];
function renderDay(i) {
  const D = DAYS[i];
  $("#stops").innerHTML = D.stops.map((s, k) => `
    <div class="stop ${k % 2 ? "r" : ""}">
      <div class="ic"><svg viewBox="0 0 66 66">${ICON[s[0]]}</svg></div>
      <div><div class="t">${s[1]}</div><h3>${s[2]}</h3><p>${s[3]}</p></div>
    </div>`).join("");
  const v = D.venue;
  $("#venue").innerHTML = `<img src="${v.img}" alt="${v.name}"><div class="vb"><span class="caps" style="color:var(--wine);font-size:10px">${v.day}</span><h4>${v.name}</h4><p style="font-size:16px;color:var(--soft)">${v.addr}</p><a class="btn wine" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.q)}">Get directions</a></div>`;
  document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.day == i));
  requestAnimationFrame(() => {
    drawPath();
    $("#stops").querySelectorAll(".stop").forEach((st) => {
      const fromX = st.classList.contains("r") ? 50 : -50;
      gsap.timeline({ scrollTrigger: { trigger: st, start: "top 88%" } })
        .from(st.querySelector(".ic"), { scale: 0, rotation: -40, autoAlpha: 0, duration: .9, ease: "back.out(2.2)" })
        .from(st.querySelectorAll(".t, h3, p"), { x: fromX, autoAlpha: 0, filter: "blur(6px)", duration: .8, stagger: .08, ease: "power3.out" }, "-=.6");
    });
    gsap.from("#venue", { y: 50, autoAlpha: 0, scale: .94, duration: 1, ease: "power3.out", scrollTrigger: { trigger: "#venue", start: "top 92%" } });
    ScrollTrigger.refresh();
  });
}
function drawPath() {
  const p = $("#path"), svg = $("#pathline"), pr = p.getBoundingClientRect();
  const pts = [...p.querySelectorAll(".ic")].map((e) => { const r = e.getBoundingClientRect(); return [r.left - pr.left + r.width / 2, r.top - pr.top + r.height / 2]; });
  svg.setAttribute("viewBox", `0 0 ${pr.width} ${pr.height}`);
  let d = "";
  pts.forEach((q, k) => {
    if (!k) { d = `M${q[0]} ${q[1] + 34}`; return; }
    const a = pts[k - 1], my = (a[1] + q[1]) / 2;
    d += ` C${a[0]} ${my + 10} ${q[0]} ${my - 10} ${q[0]} ${q[1] - 34}`;
    if (k < pts.length - 1) d += ` M${q[0]} ${q[1] + 34}`;
  });
  svg.innerHTML = `<path id="pathDraw" d="${d}" fill="none" stroke="#e4c98f" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`;
  const pd = $("#pathDraw"), L = pd.getTotalLength(), beads = [];
  for (let l = 6; l < L; l += 22) {
    const pt = pd.getPointAtLength(l), c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.setAttribute("r", 3.4 + (Math.round(l / 22) % 3 === 0 ? 1.2 : 0));
    c.setAttribute("class", "bead"); c.dataset.f = l / L; svg.appendChild(c); beads.push(c);
  }
  const lightBeads = (p) => beads.forEach((b) => b.classList.toggle("on", +b.dataset.f <= p));
  ScrollTrigger.getById("pathDraw")?.kill();
  gsap.fromTo("#pathDraw", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", onUpdate() { lightBeads(this.progress()); }, scrollTrigger: { id: "pathDraw", trigger: "#path", start: "top 75%", end: "bottom 60%", scrub: .6 } });
}
document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => renderDay(+b.dataset.day)));
renderDay(0);
addEventListener("resize", drawPath);

/* aso-ebi */
const ASO = [
  { img: "fabric-asooke", name: "Burgundy aso-oke", who: "Family · Friday", price: "₦85,000", note: "Aso-oke, gele and ipele for ladies; agbada set for men." },
  { img: "fabric-lace", name: "Blush beaded lace", who: "Friends of the couple · Saturday", price: "₦65,000", note: "5 yards of beaded French lace." },
  { img: "fabric-gele", name: "Gold damask gele", who: "Everyone · both days", price: "₦25,000", note: "Gele for ladies, cap fabric for men." }
];
$("#board").innerHTML = ASO.map((a, i) => `<button class="sw" data-i="${i}" aria-pressed="${i === 0}"><img src="img/${a.img}.webp" alt="${a.name}"><span class="lab">${a.name.split(" ").slice(-1)[0]}</span></button>`).join("");
var pick = function (i) {
  const a = ASO[i];
  document.querySelectorAll(".sw").forEach((b) => b.setAttribute("aria-pressed", b.dataset.i == i));
    $("#price").innerHTML = `<span class="caps" style="color:var(--wine);font-size:10px">${a.who}</span><h4>${a.name}</h4><div class="p">${a.price}</div><p style="color:var(--soft);font-size:16px">${a.note}</p><a class="btn wine" target="_blank" rel="noopener" href="https://asoebi-sigma.vercel.app/">Order your aso-ebi</a>`;
}
pick(0);
const _pick = pick;
pick = (i) => {
  _pick(i);
  gsap.fromTo("#price > *", { y: 24, autoAlpha: 0, filter: "blur(6px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: .6, stagger: .06, ease: "power3.out" });
  gsap.fromTo(document.querySelectorAll(".sw")[i], { scale: .85 }, { scale: 1, duration: 1, ease: "elastic.out(1.3,.35)" });
};
document.querySelectorAll(".sw").forEach((b) => b.addEventListener("click", () => pick(+b.dataset.i)));

/* rsvp */
/* gate pass: tear the stub */
const stubWiggle = gsap.timeline({ repeat: -1, repeatDelay: 2 })
  .to("#stub", { rotation: 4, transformOrigin: "0% 100%", duration: .12 }).to("#stub", { rotation: -2, duration: .12 }).to("#stub", { rotation: 0, duration: .5, ease: "elastic.out(1,.4)" });
let torn = false;
function tearStub(dir = 1) {
  if (torn) return; torn = true; stubWiggle.kill();
  gsap.timeline()
    .to("#passhint", { autoAlpha: 0, duration: .2 }, 0)
    .to("#stub", { rotation: 14 * dir, transformOrigin: "0% 100%", duration: .18, ease: "power2.out" }, 0)
    .to("#stub", { x: 60 * dir, y: 340, rotation: 70 * dir, autoAlpha: 0, duration: 1, ease: "power2.in" })
    .to(".p-main", { x: 30, duration: .5, ease: "back.out(2)" }, "<")
    .to(".pass", { y: -20, scale: .94, autoAlpha: 0, duration: .5, ease: "power2.in" }, "-=.35")
    .add(() => {
      $("#tray").style.display = "none"; $("#passhint").style.display = "none"; $("#form").classList.add("show");
      gsap.from("#form", { y: 80, scale: .9, rotationX: -20, autoAlpha: 0, duration: 1, ease: "back.out(1.4)", transformPerspective: 900 });
      gsap.from("#form > *", { y: 24, autoAlpha: 0, duration: .6, stagger: .07, delay: .25, ease: "power3.out" });
      ScrollTrigger.refresh();
    });
}
Draggable.create("#stub", {
  type: "x,y", bounds: { minX: -10, maxX: 120, minY: -20, maxY: 160 },
  onDrag() { gsap.set(this.target, { rotation: this.x * .25 + this.y * .1, transformOrigin: "0% 100%" }); },
  onDragEnd() { if (Math.hypot(this.x, this.y) > 55) tearStub(1); else gsap.to(this.target, { x: 0, y: 0, rotation: 0, duration: .7, ease: "elastic.out(1,.4)" }); },
  onClick: () => tearStub(1)
});

let attending = "";
document.querySelectorAll("#attend button").forEach((b) => b.addEventListener("click", () => {
  attending = b.dataset.v;
  document.querySelectorAll("#attend button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  $("#days").style.display = attending === "no" ? "none" : "";
}));
document.querySelectorAll("#days button").forEach((b) => b.addEventListener("click", () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true")));

let rec = null, chunks = [];
$("#mic").addEventListener("click", async () => {
  const btn = $("#mic"), txt = $("#micText");
  if (rec && rec.state === "recording") { rec.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    rec = new MediaRecorder(stream); chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      btn.classList.remove("rec");
      const a = $("#wishAudio"); a.src = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); a.hidden = false;
      txt.textContent = "Lovely. Your wish is ready.";
    };
    rec.start(); btn.classList.add("rec"); txt.textContent = "Recording… tap again to stop";
    setTimeout(() => rec && rec.state === "recording" && rec.stop(), 60000);
  } catch (e) { txt.textContent = "Your browser didn't allow the mic here. You can still send your reply."; }
});

$("#form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#fName").value.trim(); const short = name.length <= 18 ? name : name.split(" ")[0];
  if (!name) { $("#err").textContent = "Please add your name."; $("#fName").focus(); return; }
  if (!attending) { $("#err").textContent = "Please choose accept or decline."; return; }
  $("#err").textContent = "";
  $("#form").classList.remove("show");
  $("#thanksH").textContent = attending === "yes" ? `See you there, ${short}` : `We'll miss you, ${short}`;
  $("#thanksP").textContent = attending === "yes" ? "Your seat is warm and the jollof is waiting. (Demo: replies aren't saved.)" : "Thank you for letting us know. We'll send you photos. (Demo: replies aren't saved.)";
  $("#thanks").classList.add("show");
  gsap.timeline()
    .from("#thanks", { autoAlpha: 0, scale: .9, duration: .6, ease: "power3.out" })
    .from("#thanks > div:first-child", { scale: 3, rotation: -30, autoAlpha: 0, duration: .5, ease: "power4.in" }, "-=.1")
    .to("#thanks", { x: 4, duration: .05, repeat: 5, yoyo: true })
    .add(() => { if (attending === "yes") confetti($("#thanks")); })
    .from("#thanks h3, #thanks p", { y: 20, autoAlpha: 0, stagger: .12, duration: .6, ease: "power3.out" });
  ScrollTrigger.refresh();
});
function confetti(el) {
  if (REDUCE) return;
  const r = el.getBoundingClientRect(), cols = ["#c9a46a", "#e4c98f", "#f3d6d3", "#7a2436", "#fbf5ee"];
  for (let k = 0; k < 60; k++) {
    const c = document.createElement("i"); c.className = "confetti";
    c.style.background = cols[k % cols.length]; c.style.left = r.left + r.width / 2 + "px"; c.style.top = r.top + 60 + "px";
    document.body.appendChild(c);
    gsap.timeline({ onComplete: () => c.remove() })
      .to(c, { x: gsap.utils.random(-200, 200), y: gsap.utils.random(-260, -80), rotation: gsap.utils.random(-360, 360), duration: .7, ease: "power2.out" })
      .to(c, { y: "+=" + gsap.utils.random(400, 700), x: "+=" + gsap.utils.random(-60, 60), rotationX: gsap.utils.random(360, 1080), duration: gsap.utils.random(1.6, 2.6), ease: "power1.in" })
      .to(c, { autoAlpha: 0, duration: .4 }, "-=.4");
  }
}

/* gift */
gsap.set(".giftzone .open", { autoAlpha: 0, scale: .9 });
gsap.set(".giftzone .glow", { xPercent: -50, yPercent: -50, x: 0, y: 0, autoAlpha: 0 });
const giftIdle = gsap.timeline({ repeat: -1, repeatDelay: 2.2 })
  .to(".giftzone .closed", { y: -14, duration: .25, ease: "power2.out" })
  .to(".giftzone .closed", { rotation: -5, duration: .08 }).to(".giftzone .closed", { rotation: 5, duration: .08, repeat: 3, yoyo: true })
  .to(".giftzone .closed", { y: 0, rotation: 0, duration: .6, ease: "bounce.out" });
let giftOpen = false;
function openGift() {
  if (giftOpen) return; giftOpen = true; giftIdle.kill();
  gsap.timeline()
    .to(".giftzone .closed", { rotation: -6, duration: .07, repeat: 5, yoyo: true })
    .to(".giftzone .closed", { scale: 1.15, autoAlpha: 0, y: -30, duration: .4, ease: "power2.in" })
    .to(".giftzone .open", { autoAlpha: 1, scale: 1, duration: .8, ease: "elastic.out(1,.5)" }, "-=.15")
    .to(".giftzone .glow", { autoAlpha: 1, scale: 1.3, duration: .8, ease: "power2.out" }, "<")
    .add(() => { sparkleBurst($("#giftbox")); $("#acct").classList.add("show"); ScrollTrigger.refresh(); })
    .from("#acct", { y: 50, autoAlpha: 0, scale: .9, duration: .9, ease: "back.out(1.5)" })
    .from("#acct > *", { y: 16, autoAlpha: 0, stagger: .08, duration: .5 }, "-=.5")
    .to(".giftzone .glow", { scale: 1.5, duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
}
function sparkleBurst(el) {
  if (REDUCE) return;
  const r = el.getBoundingClientRect();
  for (let k = 0; k < 24; k++) {
    const s2 = document.createElement("i"); s2.className = "sparkle"; s2.style.position = "fixed"; s2.style.animation = "none";
    s2.style.left = r.left + r.width / 2 + "px"; s2.style.top = r.top + r.height * .3 + "px"; s2.style.zIndex = 70;
    document.body.appendChild(s2);
    const a = Math.random() * Math.PI * 2, d = gsap.utils.random(60, 170);
    gsap.fromTo(s2, { scale: 0, opacity: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 40, scale: gsap.utils.random(.6, 1.6), opacity: 0, duration: gsap.utils.random(.9, 1.6), ease: "power3.out", onComplete: () => s2.remove() });
  }
}
$("#giftbox").addEventListener("click", openGift);
$("#giftbox").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openGift(); } });
$("#copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText("0123456789"); $("#copy").textContent = "Copied ✓"; }
  catch (e) { $("#copy").textContent = "0123456789"; }
});

/* ===== GSAP scroll choreography ===== */
const heroBits = gsap.utils.toArray(".collage > *");
gsap.set(heroBits, { autoAlpha: 0 });
gsap.set(["#hero .topline", ".scrolldown"], { autoAlpha: 0 });
const plaqueSplit = new SplitText(".arch .nm", { type: "chars" });
function heroIn() {
  const tl = gsap.timeline();
  tl.to("#hero .topline", { autoAlpha: 1, duration: .8, ease: "power2.out" })
    .fromTo(heroBits, { autoAlpha: 0, y: -80, scale: 1.25, rotation: () => gsap.utils.random(-20, 20) },
      { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 1, ease: "back.out(1.5)", stagger: { each: .11, from: "random" } }, .1)
    .fromTo(".collage .develop img", { filter: "sepia(.8) brightness(1.8) contrast(.6) blur(3px)" }, { filter: "sepia(0) brightness(1) contrast(1) blur(0px)", duration: 2.4, ease: "power2.out" }, .6)
    .from(plaqueSplit.chars, { yPercent: 60, autoAlpha: 0, rotation: 12, duration: .7, stagger: .05, ease: "back.out(2)" }, .9)
    .to(".scrolldown", { autoAlpha: 1, duration: .8 }, 1.6)
    .to("#draghint", { autoAlpha: 1, duration: .8 }, 2)
    .add(() => {
      document.querySelectorAll(".collage .tag").forEach((el, k) =>
        gsap.to(el, { y: "-=7", duration: gsap.utils.random(2.6, 3.6), yoyo: true, repeat: -1, ease: "sine.inOut", delay: k * .3 }));
      ScrollTrigger.refresh();
    });
  if (REDUCE) tl.progress(1);
}
Draggable.create(".collage .drag", {
  type: "x,y", bounds: "#hero", inertia: true, zIndexBoost: true,
  onPress() { gsap.to(this.target, { scale: 1.08, boxShadow: "0 30px 40px rgba(0,0,0,.55)", duration: .25 }); },
  onDrag() { gsap.to(this.target, { rotation: gsap.utils.clamp(-18, 18, this.deltaX * 1.6), duration: .3 }); },
  onRelease() { gsap.to(this.target, { scale: 1, rotation: gsap.utils.random(-8, 8), boxShadow: "0 14px 26px rgba(0,0,0,.45)", duration: .6, ease: "elastic.out(1,.5)" }); }
});
gsap.to(".collage", { y: 50, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true } });

document.querySelectorAll("h2.h-script").forEach((h) => {
  const sp = new SplitText(h, { type: "words" });
  gsap.set(h, { visibility: "visible" });
  gsap.from(sp.words, { yPercent: 80, autoAlpha: 0, filter: "blur(10px)", rotation: 6, duration: 1.1, stagger: .09, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 88%" } });
});
gsap.set(".rv:not(h2)", { autoAlpha: 0, y: 40, visibility: "visible" });
gsap.set(".rv:not(h2)", { autoAlpha: 0 });
ScrollTrigger.batch(".rv:not(h2)", {
  start: "top 90%", once: true,
  onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: .12, overwrite: "auto" })
});
gsap.utils.toArray(".page .satin-l").forEach((p) => {
  gsap.fromTo(p, { scale: .9, y: 80, rotation: -1.5 }, { scale: 1, y: 0, rotation: 0, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "top 45%", scrub: .8 } });
});
// story reel: swipe with inertia + snap
(function () {
  const track = $("#track"), slides = gsap.utils.toArray(".slide"), dots = gsap.utils.toArray("#dots i");
  let pos = [];
  const measure = () => { const t0 = slides[0].offsetLeft; pos = slides.map((sl) => -(sl.offsetLeft - t0)); };
  measure(); addEventListener("resize", measure);
  const style = () => {
    const x = gsap.getProperty(track, "x"), w = slides[0].offsetWidth + 16;
    slides.forEach((sl, k) => {
      const d = Math.min(1, Math.abs(x - pos[k]) / w);
      gsap.set(sl, { scale: 1 - d * .1, rotation: (pos[k] - x) / w * -4, opacity: 1 - d * .35 });
    });
    const idx = Math.round(-x / w); dots.forEach((dt, k) => dt.classList.toggle("on", k === Math.max(0, Math.min(slides.length - 1, idx))));
  };
  const dr = Draggable.create(track, {
    type: "x", inertia: true, edgeResistance: .85, allowNativeTouchScrolling: true,
    bounds: { minX: pos[pos.length - 1], maxX: 0 },
    snap: (v) => gsap.utils.snap(pos, v),
    onDrag: style, onThrowUpdate: style
  })[0];
  style();
  gsap.from(slides, { x: 160, rotation: 10, autoAlpha: 0, duration: 1.2, stagger: .12, ease: "power3.out", scrollTrigger: { trigger: "#reel", start: "top 80%" } });
  gsap.fromTo(slides.map((sl) => sl.querySelector("img")), { filter: "sepia(.8) brightness(1.8) contrast(.6) blur(3px)" }, { filter: "sepia(0) brightness(1) contrast(1) blur(0px)", duration: 2.2, stagger: .2, ease: "power2.out", scrollTrigger: { trigger: "#reel", start: "top 70%" } });
  // nudge to hint it swipes
  ScrollTrigger.create({ trigger: "#reel", start: "top 60%", once: true, onEnter: () => gsap.to(track, { x: -60, duration: .5, delay: 1.2, yoyo: true, repeat: 1, ease: "power2.inOut", onUpdate: style }) });
})();
// woven ribbons scroll forever
document.querySelectorAll(".ribbon").forEach((r) => {
  const t = r.querySelector(".rtrack"), rev = r.classList.contains("rev");
  gsap.fromTo(t, { xPercent: rev ? -50 : 0 }, { xPercent: rev ? 0 : -50, duration: 26, ease: "none", repeat: -1 });
  gsap.from(r, { scaleX: 0, duration: 1.2, ease: "power3.inOut", scrollTrigger: { trigger: r, start: "top 92%" } });
});
gsap.from(".sw", { y: 120, rotation: (k) => [-40, 35, -20][k], autoAlpha: 0, scale: .6, duration: 1.2, ease: "back.out(1.4)", stagger: .15, scrollTrigger: { trigger: "#board", start: "top 85%" } });
gsap.from(".arches i", { scaleY: 0, transformOrigin: "50% 100%", duration: .8, ease: "back.out(2)", stagger: .08, scrollTrigger: { trigger: ".arches", start: "top 90%" } });
gsap.from(".p-main", { x: -260, rotation: -8, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: "#tray", start: "top 85%" } });
gsap.from("#stub", { x: 200, rotation: 20, duration: 1.2, delay: .15, ease: "back.out(1.4)", scrollTrigger: { trigger: "#tray", start: "top 85%" } });
gsap.from("footer .cw", { y: -80, rotation: 90, duration: 1.4, ease: "bounce.out", scrollTrigger: { trigger: "footer", start: "top 90%" } });
gsap.from(".count > div", { y: 40, rotationX: -80, transformPerspective: 600, duration: 1, stagger: .1, ease: "back.out(1.6)", scrollTrigger: { trigger: "#count", start: "top 90%" } });

/* ===== Motion: springy touch feedback ===== */
if (window.Motion && !REDUCE) {
  const { animate, press, hover } = Motion;
  const springDown = { type: "spring", stiffness: 600, damping: 22 };
  const springUp = { type: "spring", stiffness: 380, damping: 11 };
  press(".btn, .tabs button, .choice button, .mic, .tag, .lab, #copy", (el) => {
    animate(el, { scale: .9 }, springDown);
    return () => animate(el, { scale: 1 }, springUp);
  });
  hover(".btn, .tabs button", (el) => {
    animate(el, { y: -3 }, springUp);
    return () => animate(el, { y: 0 }, springUp);
  });
}

addEventListener("load", () => { drawPath(); ScrollTrigger.refresh(); });
