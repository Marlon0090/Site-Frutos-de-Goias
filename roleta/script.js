(() => {
  const prizes = [
    { label: "5% OFF", name: "5% de desconto", chance: 0.5, color: "#e5f1e8", text: "#174d2d" },
    { label: "10% OFF", name: "10% de desconto", chance: 20, color: "#b9d9c2", text: "#174d2d" },
    { label: "15% OFF", name: "15% de desconto", chance: 7, color: "#78b58a", text: "#103d23" },
    { label: "20% OFF", name: "20% de desconto", chance: 3, color: "#398653", text: "#ffffff" },
    { label: "1 PICOLÉ", name: "1 picolé grátis", chance: 69.5, color: "#0d5730", text: "#ffffff" }
  ];

  const canvas = document.getElementById("wheel");
  const ctx = canvas.getContext("2d");
  const modal = document.getElementById("name-modal");
  const nameForm = document.getElementById("name-form");
  const nameInput = document.getElementById("name");
  const centerButton = document.getElementById("wheel-center");
  const hint = document.getElementById("wheel-hint");
  const result = document.getElementById("result");
  const toast = document.getElementById("toast");
  const TAU = Math.PI * 2;
  let rotation = 0;
  let spinning = false;
  let participantName = "";
  let lastCoupon = "";
  let hasSpun = false;

  function drawWheel(angle = 0) {
    const cx = 310, cy = 310, radius = 292;
    ctx.clearRect(0, 0, 620, 620);
    const slice = TAU / prizes.length;
    prizes.forEach((prize, i) => {
      const start = angle - Math.PI / 2 + i * slice;
      const end = start + slice;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = prize.color;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + slice / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = prize.text;
      ctx.font = "800 23px DM Sans, sans-serif";
      ctx.fillText(prize.label, radius - 27, 8);
      ctx.restore();
    });
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 9;
    ctx.stroke();
  }
  drawWheel();

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 3200);
  }
  function weightedPrize() {
    const roll = Math.random() * 100;
    let sum = 0;
    for (const prize of prizes) {
      sum += prize.chance;
      if (roll < sum) return prize;
    }
    return prizes[0];
  }
  function couponCode() {
    return "FRUTOS-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  }
  function animateWheel(prize) {
    return new Promise(resolve => {
      const idx = prizes.indexOf(prize);
      const slice = TAU / prizes.length;
      const target = (TAU - (idx + 0.5) * slice) % TAU;
      const start = rotation % TAU;
      let delta = (target - start + TAU) % TAU;
      delta += TAU * (5 + Math.floor(Math.random() * 3));
      const duration = 4800;
      const began = performance.now();
      const initial = rotation;
      function frame(now) {
        const t = Math.min(1, (now - began) / duration);
        const eased = 1 - Math.pow(1 - t, 4);
        rotation = initial + delta * eased;
        drawWheel(rotation);
        if (t < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });
  }

  async function getPrizeFromBackend() {
    const apiUrl = window.ROLETA_CONFIG?.API_URL;
    if (apiUrl) {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "spin", participant: { name: participantName } })
      });
      if (!response.ok) throw new Error("Não foi possível registrar sua participação.");
      const data = await response.json();
      if (!data.ok) throw new Error(data.message || "Não foi possível participar.");
      return data;
    }

    // Modo de pré-visualização: resultado local, não válido para campanha pública.
    const demoKey = "frutos_roleta_demo_name_" + participantName.trim().toLowerCase();
    if (localStorage.getItem(demoKey)) throw new Error("Este nome já participou neste navegador.");
    const prize = weightedPrize();
    const record = { name: participantName, prize: prize.name, coupon: couponCode(), createdAt: new Date().toISOString() };
    localStorage.setItem(demoKey, JSON.stringify(record));
    return { ok: true, prize: record.prize, coupon: record.coupon, demo: true };
  }

  function showResult(data) {
    const prize = prizes.find(p => p.name === data.prize);
    if (!prize) throw new Error("Prêmio retornado inválido.");
    lastCoupon = data.coupon;
    document.getElementById("result-title").textContent = "Você ganhou " + prize.name + "!";
    document.getElementById("result-description").textContent = "Parabéns, " + participantName + "! Seu prêmio está reservado.";
    document.getElementById("coupon-code").textContent = data.coupon;

    const storePhone = (window.ROLETA_CONFIG?.STORE_WHATSAPP || "5515991764745").replace(/\D/g, "");
    const message = [
      "Olá! Participei da Roleta Premiada Frutos de Goiás Sorocaba.",
      "Nome: " + participantName,
      "Prêmio: " + prize.name,
      "Código: " + data.coupon
    ].join("\n");
    const whatsappLink = document.getElementById("whatsapp-link");
    whatsappLink.href = "https://wa.me/" + storePhone + "?text=" + encodeURIComponent(message);

    // Ao tocar no botão, abre WhatsApp em nova aba e leva a aba da roleta à página inicial.
    whatsappLink.addEventListener("click", () => {
      window.setTimeout(() => {
        window.location.href = "https://frutosdegoiassorocaba.com/";
      }, 900);
    }, { once: true });

    result.hidden = false;
    hint.textContent = "Prêmio confirmado! Envie para o WhatsApp.";
    result.scrollIntoView({ behavior: "smooth", block: "center" });
    if (data.demo) showToast("Pré-visualização: o prêmio ainda não é válido para resgate.");
  }

  nameForm.addEventListener("submit", event => {
    event.preventDefault();
    const value = nameInput.value.trim();
    if (value.length < 2) {
      showToast("Digite seu nome para continuar.");
      nameInput.focus();
      return;
    }
    participantName = value;
    modal.hidden = true;
    centerButton.focus();
  });

  async function spin() {
    if (spinning || hasSpun || modal.hidden === false) return;
    spinning = true;
    centerButton.disabled = true;
    centerButton.innerHTML = "<span>...</span><small>GIRANDO</small>";
    hint.textContent = "Boa sorte! Estamos preparando seu resultado...";
    try {
      const data = await getPrizeFromBackend();
      const prize = prizes.find(p => p.name === data.prize);
      if (!prize) throw new Error("Não foi possível identificar o prêmio.");
      await animateWheel(prize);
      hasSpun = true;
      showResult(data);
      centerButton.innerHTML = "<span>✓</span><small>PRONTO</small>";
    } catch (error) {
      showToast(error.message || "Ocorreu um erro. Tente novamente.");
      centerButton.disabled = false;
      centerButton.innerHTML = "<span>GIRE</span><small>& GANHE</small>";
      hint.textContent = "Toque no centro para girar";
      spinning = false;
    }
  }

  centerButton.addEventListener("click", spin);
  canvas.addEventListener("click", spin);
  canvas.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); spin(); }
  });
  nameInput.focus();
})();
