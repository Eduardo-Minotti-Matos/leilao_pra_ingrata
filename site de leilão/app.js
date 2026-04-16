(function () {
  const fmtMoney = (n) =>
    "R$" +
    n.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  const auctions = [
    {
      id: "mustang",
      title: "Leilão Ford Mustang GT Amarelo",
      shortTitle: "Ford Mustang GT Amarelo",
      image: "https://images.unsplash.com/photo-1584345604476-8ec5f452d1f2?w=800&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1584345604476-8ec5f452d1f2?w=400&q=80",
        "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&q=80",
        "https://images.unsplash.com/photo-1494976388531-d0858494cdd9?w=400&q=80",
      ],
      currentBid: 73500,
      bidStep: 500,
      bids: 128,
      endsAt: Date.now() + 29 * 60 * 1000 + 35 * 1000,
      status: "ongoing",
      category: "veiculos",
      featured: true,
      specs: {
        Data: "15/04/2026 — 14:00",
        Modelo: "Ford Mustang GT",
        Câmbio: "Automático",
        Quilometragem: "32.000 km",
        Local: "São Paulo / SP",
      },
    },
    {
      id: "frota",
      title: "Leilão de Veículos Diversos — Frota",
      shortTitle: "Veículos Diversos — Frota",
      image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400&q=80",
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400&q=80",
      ],
      currentBid: 182000,
      bidStep: 1000,
      bids: 45,
      endsAt: Date.now() + 2 * 60 * 60 * 1000 + 15 * 60 * 1000,
      status: "ongoing",
      category: "veiculos",
      featured: true,
      specs: {
        Data: "16/04/2026 — 10:00",
        Lotes: "12 veículos",
        Local: "Campinas / SP",
      },
    },
    {
      id: "suv",
      title: "SUV 4x4 — Leilão Judicial",
      shortTitle: "SUV 4x4 Judicial",
      image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80",
      gallery: ["https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&q=80"],
      currentBid: 89500,
      bidStep: 250,
      bids: 67,
      endsAt: Date.now() + 45 * 60 * 1000,
      status: "ongoing",
      category: "veiculos",
      featured: true,
      specs: {
        Data: "15/04/2026 — 18:00",
        Observação: "Judicial — documentação na retirada",
        Local: "Curitiba / PR",
      },
    },
    {
      id: "finished1",
      title: "Hatch Compacto 2019",
      shortTitle: "Hatch Compacto 2019",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80",
      gallery: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&q=80"],
      currentBid: 42100,
      bidStep: 100,
      bids: 203,
      endsAt: Date.now() - 3600000,
      status: "finished",
      category: "veiculos",
      featured: false,
      specs: {
        Encerrado: "10/04/2026",
        Arrematante: "Confidencial",
      },
    },
  ];

  const FAV_KEY = "brasileilao_favs";

  function loadFavs() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveFavs(ids) {
    localStorage.setItem(FAV_KEY, JSON.stringify(ids));
  }

  let favoriteIds = loadFavs();

  function isFav(id) {
    return favoriteIds.includes(id);
  }

  function toggleFav(id, ev) {
    ev.stopPropagation();
    const was = isFav(id);
    if (was) favoriteIds = favoriteIds.filter((x) => x !== id);
    else favoriteIds.push(id);
    saveFavs(favoriteIds);
    renderAllLists();
    showToast(was ? "Removido dos favoritos" : "Salvo nos favoritos");
  }

  function timeLeft(ms) {
    if (ms <= 0) return "Encerrado";
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    if (h >= 1) return `Restam ${h}h ${m % 60}m`;
    if (m >= 1) return `Restam ${m}m ${s % 60}s`;
    return `Restam ${s}s`;
  }

  function getAuctionById(id) {
    return auctions.find((a) => a.id === id);
  }

  const els = {
    screens: document.querySelectorAll(".screen"),
    navItems: document.querySelectorAll(".bottom-nav__item"),
    featuredList: document.getElementById("featured-list"),
    auctionList: document.getElementById("auction-list"),
    favoritesList: document.getElementById("favorites-list"),
    favoritesEmpty: document.getElementById("favorites-empty"),
    searchHome: document.getElementById("search-home"),
    searchVehicles: document.getElementById("search-vehicles"),
    tabBtns: document.querySelectorAll(".tabs__btn"),
    detailBack: document.getElementById("detail-back"),
    detailImage: document.getElementById("detail-image"),
    detailTitle: document.getElementById("detail-title"),
    detailPrice: document.getElementById("detail-price"),
    detailBidDisplay: document.getElementById("detail-bid-display"),
    detailSpecs: document.getElementById("detail-specs"),
    detailThumbs: document.getElementById("detail-thumbs"),
    btnBid: document.getElementById("btn-bid"),
    captchaQ: document.getElementById("captcha-q"),
    captchaAnswer: document.getElementById("captcha-answer"),
    toast: document.getElementById("toast"),
    fabAsk: document.getElementById("fab-ask"),
    heroParticipe: document.getElementById("hero-participe"),
  };

  let currentTab = "ongoing";
  let detailAuctionId = null;
  let captchaExpected = 0;
  let detailReturnNav = "home";

  function activateNavForScreen(screenId) {
    const map = { home: "home", auctions: "home", favorites: "favorites", news: "news", account: "account" };
    const nav = map[screenId] || "home";
    els.navItems.forEach((b) => {
      b.classList.toggle("bottom-nav__item--active", b.dataset.nav === nav);
    });
  }

  function showOnlyScreen(elementId) {
    els.screens.forEach((s) => s.classList.remove("screen--active"));
    document.getElementById(elementId).classList.add("screen--active");
  }

  function goAuctions() {
    showOnlyScreen("screen-auctions");
    activateNavForScreen("auctions");
  }

  function goHomeScreen() {
    showOnlyScreen("screen-home");
    activateNavForScreen("home");
  }

  function openDetail(id) {
    const a = getAuctionById(id);
    if (!a) return;
    const active = document.querySelector(".screen.screen--active");
    const from = active && active.dataset.screen;
    if (from === "favorites") detailReturnNav = "favorites";
    else if (from === "auctions") detailReturnNav = "auctions";
    else detailReturnNav = "home";

    detailAuctionId = id;
    els.screens.forEach((s) => s.classList.remove("screen--active"));
    document.getElementById("screen-detail").classList.add("screen--active");
    els.navItems.forEach((b) => b.classList.remove("bottom-nav__item--active"));

    els.detailImage.src = a.image;
    els.detailImage.alt = a.title;
    els.detailTitle.textContent = a.title;
    els.detailPrice.textContent = fmtMoney(a.currentBid);
    els.detailBidDisplay.textContent = fmtMoney(a.currentBid);

    els.detailSpecs.innerHTML = "";
    Object.entries(a.specs).forEach(([k, v]) => {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      els.detailSpecs.appendChild(dt);
      els.detailSpecs.appendChild(dd);
    });

    const thumbs = a.gallery || [a.image];
    els.detailThumbs.innerHTML = "";
    thumbs.forEach((src, i) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      if (i === 0) img.classList.add("is-active");
      img.addEventListener("click", () => {
        els.detailThumbs.querySelectorAll("img").forEach((x) => x.classList.remove("is-active"));
        img.classList.add("is-active");
        els.detailImage.src = src;
      });
      els.detailThumbs.appendChild(img);
    });

    newCaptcha();
    els.captchaAnswer.value = "";
    if (a.status === "finished") {
      els.btnBid.disabled = true;
      els.btnBid.textContent = "ENCERRADO";
    } else {
      els.btnBid.disabled = false;
      els.btnBid.textContent = "DAR LANCE";
    }
  }

  function newCaptcha() {
    const a = Math.floor(Math.random() * 6) + 3;
    const b = Math.floor(Math.random() * 5) + 2;
    captchaExpected = a + b;
    els.captchaQ.textContent = `${a} + ${b}`;
  }

  let toastTimer;
  function showToast(msg) {
    clearTimeout(toastTimer);
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 2200);
  }

  function filterBySearch(items, q) {
    if (!q.trim()) return items;
    const low = q.toLowerCase();
    return items.filter(
      (a) =>
        a.title.toLowerCase().includes(low) ||
        (a.shortTitle && a.shortTitle.toLowerCase().includes(low))
    );
  }

  function renderFeatured() {
    const q = els.searchHome.value;
    let items = auctions.filter((a) => a.featured && a.status === "ongoing");
    items = filterBySearch(items, q);
    els.featuredList.innerHTML = "";
    items.forEach((a) => {
      const li = document.createElement("li");
      const left = Date.now() < a.endsAt ? a.endsAt - Date.now() : 0;
      li.innerHTML = `
        <button type="button" class="card" data-id="${a.id}">
          <img class="card__img" src="${a.image}" alt="" width="88" height="72" />
          <div class="card__body">
            <p class="card__title">${a.shortTitle || a.title}</p>
            <p class="card__meta">${a.bids} lances · ${timeLeft(left)}</p>
            <p class="card__price">${fmtMoney(a.currentBid)}</p>
          </div>
        </button>`;
      li.querySelector(".card").addEventListener("click", () => openDetail(a.id));
      els.featuredList.appendChild(li);
    });
  }

  function renderAuctionList() {
    const q = els.searchVehicles.value;
    let items = auctions.filter((a) => a.category === "veiculos" && a.status === currentTab);
    items = filterBySearch(items, q);
    els.auctionList.innerHTML = "";
    items.forEach((a) => {
      const li = document.createElement("li");
      const left = Date.now() < a.endsAt ? a.endsAt - Date.now() : 0;
      const favMark = isFav(a.id) ? "\u2605" : "\u2606";
      li.innerHTML = `
        <div class="card" style="position:relative;">
          <button type="button" class="card__fav" data-fav="${a.id}" aria-label="Favoritar">${favMark}</button>
          <img class="card__img" src="${a.image}" alt="" width="400" height="160" />
          <div class="card__body">
            <p class="card__title">${a.title}</p>
            <p class="card__time">${a.status === "ongoing" ? timeLeft(left) : "Finalizado"}</p>
            <p class="card__meta">${a.bids} lances</p>
            <button type="button" class="btn btn--primary btn-bid-card" data-id="${a.id}">DAR LANCE</button>
          </div>
        </div>`;
      const card = li.querySelector(".card");
      card.querySelector(".card__img").addEventListener("click", () => openDetail(a.id));
      card.querySelector(".card__title").addEventListener("click", () => openDetail(a.id));
      card.querySelector(".btn-bid-card").addEventListener("click", (e) => {
        e.stopPropagation();
        openDetail(a.id);
      });
      card.querySelector(".card__fav").addEventListener("click", (e) => toggleFav(a.id, e));
      els.auctionList.appendChild(li);
    });
  }

  function renderFavorites() {
    const items = auctions.filter((a) => isFav(a.id));
    els.favoritesList.innerHTML = "";
    els.favoritesEmpty.hidden = items.length > 0;
    items.forEach((a) => {
      const li = document.createElement("li");
      const left = Date.now() < a.endsAt ? a.endsAt - Date.now() : 0;
      li.innerHTML = `
        <button type="button" class="card" data-id="${a.id}">
          <span class="card__fav" style="pointer-events:none;">⭐</span>
          <img class="card__img" src="${a.image}" alt="" width="88" height="72" />
          <div class="card__body">
            <p class="card__title">${a.shortTitle || a.title}</p>
            <p class="card__time">${a.status === "ongoing" ? timeLeft(left) : "Finalizado"}</p>
            <p class="card__price">${fmtMoney(a.currentBid)}</p>
          </div>
        </button>`;
      li.querySelector(".card").addEventListener("click", () => openDetail(a.id));
      els.favoritesList.appendChild(li);
    });
  }

  function renderAllLists() {
    renderFeatured();
    renderAuctionList();
    renderFavorites();
    if (detailAuctionId) {
      const a = getAuctionById(detailAuctionId);
      if (a) {
        els.detailPrice.textContent = fmtMoney(a.currentBid);
        els.detailBidDisplay.textContent = fmtMoney(a.currentBid);
      }
    }
  }

  els.navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nav = btn.dataset.nav;
      detailAuctionId = null;
      els.screens.forEach((s) => s.classList.remove("screen--active"));
      if (nav === "home") {
        document.getElementById("screen-home").classList.add("screen--active");
      } else {
        document.getElementById("screen-" + nav).classList.add("screen--active");
      }
      els.navItems.forEach((b) => b.classList.toggle("bottom-nav__item--active", b === btn));
    });
  });

  els.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTab = btn.dataset.tab;
      els.tabBtns.forEach((b) => {
        b.classList.toggle("tabs__btn--active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      renderAuctionList();
    });
  });

  els.searchHome.addEventListener("input", renderFeatured);
  els.searchVehicles.addEventListener("input", renderAuctionList);

  els.detailBack.addEventListener("click", () => {
    detailAuctionId = null;
    if (detailReturnNav === "favorites") {
      showOnlyScreen("screen-favorites");
      activateNavForScreen("favorites");
    } else if (detailReturnNav === "auctions") {
      goAuctions();
    } else {
      goHomeScreen();
    }
  });

  els.btnBid.addEventListener("click", () => {
    const a = detailAuctionId ? getAuctionById(detailAuctionId) : null;
    if (!a || a.status === "finished") return;
    const ans = parseInt(els.captchaAnswer.value.trim(), 10);
    if (ans !== captchaExpected) {
      showToast("Confirme o cálculo corretamente.");
      newCaptcha();
      els.captchaAnswer.value = "";
      return;
    }
    a.currentBid += a.bidStep;
    a.bids += 1;
    showToast(`Lance de ${fmtMoney(a.bidStep)} registrado!`);
    newCaptcha();
    els.captchaAnswer.value = "";
    els.detailPrice.textContent = fmtMoney(a.currentBid);
    els.detailBidDisplay.textContent = fmtMoney(a.currentBid);
    renderAllLists();
  });

  els.fabAsk.addEventListener("click", () => {
    showToast("Em breve: chat com o leiloeiro.");
  });

  els.heroParticipe.addEventListener("click", () => {
    goAuctions();
  });

  document.querySelectorAll(".cat-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".cat-pill").forEach((p) => p.classList.remove("cat-pill--active"));
      pill.classList.add("cat-pill--active");
      if (pill.dataset.cat === "veiculos") goAuctions();
      else showToast("Categoria em demonstração — só veículos com listagem completa.");
    });
  });

  setInterval(renderAllLists, 1000);
  renderAllLists();
})();
