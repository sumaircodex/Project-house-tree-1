const STORE_KEY = "housetree-demo-state-v1";
const SESSION_KEY = "housetree-demo-session-v1";
const BASE_PATH = new URL(".", document.currentScript.src).pathname.replace(/\/$/, "");
const app = document.querySelector("#app");
const toast = document.querySelector("#toast");

function appUrl(path) {
  if (!BASE_PATH) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return normalizedPath === BASE_PATH || normalizedPath.startsWith(`${BASE_PATH}/`)
    ? normalizedPath
    : `${BASE_PATH}${normalizedPath}`;
}

function currentRoutePath() {
  let path = location.pathname;
  if (BASE_PATH && path === BASE_PATH) path = "/";
  else if (BASE_PATH && path.startsWith(`${BASE_PATH}/`)) path = path.slice(BASE_PATH.length);
  return path || "/";
}

const seedProperties = [
  {
    id: "ht-2026",
    reference: "HT-2026",
    title: "Sunlit family home in DHA",
    city: "Lahore",
    area: "DHA Phase 6",
    type: "House",
    purpose: "sale",
    price: 55000000,
    beds: 5,
    baths: 5,
    areaSqft: 3600,
    status: "active",
    ownerEmail: "owner@housetree.pk",
    ownerName: "HouseTree Demo Owner",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85",
    description: "A welcoming, light-filled family home with generous living spaces, a private garden and room to grow. Set on a quiet street with easy access to schools, parks and everyday essentials.",
    createdAt: "2026-02-14T09:00:00.000Z",
  },
  {
    id: "ht-2025",
    reference: "HT-2025",
    title: "Contemporary apartment with a view",
    city: "Islamabad",
    area: "F-10 Markaz",
    type: "Apartment",
    purpose: "sale",
    price: 28500000,
    beds: 3,
    baths: 3,
    areaSqft: 1850,
    status: "active",
    ownerEmail: "owner@housetree.pk",
    ownerName: "HouseTree Demo Owner",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    description: "A thoughtfully planned apartment with expansive windows, a modern kitchen and a quiet balcony overlooking the neighborhood.",
    createdAt: "2026-02-11T09:00:00.000Z",
  },
  {
    id: "ht-2024",
    reference: "HT-2024",
    title: "Modern home close to the coast",
    city: "Karachi",
    area: "DHA Phase 6",
    type: "House",
    purpose: "sale",
    price: 69500000,
    beds: 4,
    baths: 5,
    areaSqft: 3200,
    status: "under_offer",
    ownerEmail: "owner@housetree.pk",
    ownerName: "HouseTree Demo Owner",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85",
    description: "A modern, well-maintained home with open-plan interiors, a shaded terrace and a practical layout for everyday living.",
    createdAt: "2026-02-09T09:00:00.000Z",
  },
  {
    id: "ht-2023",
    reference: "HT-2023",
    title: "A calm corner in Bahria Town",
    city: "Rawalpindi",
    area: "Bahria Town Phase 7",
    type: "House",
    purpose: "rent",
    price: 165000,
    beds: 4,
    baths: 4,
    areaSqft: 2800,
    status: "active",
    ownerEmail: "owner@housetree.pk",
    ownerName: "HouseTree Demo Owner",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=85",
    description: "A comfortable rental home with bright rooms, useful storage and a peaceful outdoor space in a well-connected community.",
    createdAt: "2026-02-06T09:00:00.000Z",
  },
];

const localStore = {
  get() {
    const saved = localStorage.getItem(STORE_KEY);
    if (!saved) {
      return {
        users: [],
        properties: seedProperties,
        requests: [],
      };
    }
    const parsed = JSON.parse(saved);
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.properties) || !Array.isArray(parsed.requests)) {
      throw new Error("HouseTree browser data is invalid. Clear this site's local storage to restart the demo.");
    }
    return parsed;
  },
  save(data) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (error) {
      showToast("Your changes could not be saved in this browser. Check available storage and try again.", "error");
      throw error;
    }
  },
};

const firstVisit = localStorage.getItem(STORE_KEY) === null;
let store = localStore.get();
let toastTimer;

function currentUser() {
  const email = localStorage.getItem(SESSION_KEY);
  return store.users.find((user) => user.email === email) || null;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function money(value, purpose = "sale") {
  const formatted = new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
  return `Rs ${formatted}${purpose === "rent" ? " / month" : ""}`;
}

function displayStatus(status) {
  return ({
    active: "Active",
    under_offer: "Under offer",
    closed: "Deal closed",
    pending: "Pending",
    accepted: "Accepted",
    declined: "Declined",
    completed: "Completed",
  })[status] || status;
}

function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = `toast is-visible${type === "error" ? " is-error" : ""}`;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.className = "toast";
  }, 3600);
}

document.addEventListener("error", (event) => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.hasAttribute("data-image-fallback") || image.dataset.fallbackApplied) return;
  image.dataset.fallbackApplied = "true";
  image.src = appUrl("/logo/property-photo-unavailable.svg");
  image.alt = "Property photo unavailable";
}, true);

function brandMark() {
  return `<span class="brand-mark"><img src="/logo/housetree-logo.png" alt="HouseTree"></span>`;
}

function brand(extraClass = "") {
  return `<a class="brand ${extraClass}" href="/" data-route aria-label="HouseTree home">${brandMark()}</a>`;
}

function header() {
  const user = currentUser();
  const path = currentRoutePath().replace(/\/+$/, "") || "/";
  return `<header class="site-header">
    ${brand()}
    <nav class="main-nav" id="main-nav" aria-label="Main navigation">
      <a href="/properties" data-route ${path === "/properties" || path.startsWith("/properties/") ? 'aria-current="page"' : ""}>Properties</a>
      <a href="/agents" data-route ${path === "/agents" ? 'aria-current="page"' : ""}>Agents</a>
      <a href="/services" data-route ${path === "/services" ? 'aria-current="page"' : ""}>Services</a>
      <a href="/#how-it-works" data-route>How it works</a>
    </nav>
    <div class="header-right">
      ${user ? `<a class="text-link" href="/profile" data-route>My profile</a>` : `<a class="text-link" href="/login" data-route>Sign in</a>`}
      <a class="button button-small" href="${user ? "/properties/new" : "/register"}" data-route>${user ? "Post property" : "Create profile"}</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Open menu">☰</button>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="site-footer">
    <div class="container footer-inner">
      <div>
        ${brand("footer-brand")}
        <p>A transparent property marketplace connecting customers, property owners and agents.</p>
      </div>
      <div class="footer-column">
        <h2>Explore</h2>
        <div class="footer-links">
          <a href="/properties" data-route>All properties</a>
          <a href="/agents" data-route>Agent directory</a>
          <a href="/about" data-route>About HouseTree</a>
          <a href="/faq" data-route>FAQs</a>
        </div>
      </div>
      <div class="footer-column">
        <h2>For owners</h2>
        <div class="footer-links">
          <a href="/register" data-route>Create account</a>
          <a href="/properties/new" data-route>Post a property</a>
          <a href="/profile" data-route>Manage requests</a>
        </div>
      </div>
      <div class="footer-column">
        <h2>More</h2>
        <div class="footer-links">
          <a href="/services" data-route>Our services</a>
          <a href="/contact" data-route>Contact</a>
          <a href="/privacy" data-route>Privacy</a>
          <a href="/terms" data-route>Terms</a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container"><span>HouseTree property marketplace. Requests, status updates and property details in one place.</span><span>Prototype data is stored in this browser only.</span></div>
    </div>
  </footer>`;
}

function propertyCard(property) {
  const user = currentUser();
  const saved = user?.savedProperties?.includes(property.id) || false;
  return `<article class="property-card">
    <div class="property-image-wrap">
      <a href="/properties/${encodeURIComponent(property.id)}" data-route aria-label="View ${escapeHtml(property.title)}">
        <img class="property-image" src="${escapeHtml(property.image)}" alt="${escapeHtml(property.title)}" loading="lazy" data-image-fallback>
      </a>
      <span class="property-badge">${property.purpose === "rent" ? "For rent" : "For sale"}</span>
      ${user ? `<button class="favorite-button" type="button" data-action="favorite" data-id="${escapeHtml(property.id)}" aria-label="${saved ? "Remove from" : "Save to"} shortlist" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>` : ""}
    </div>
    <div class="property-content">
      <div class="property-meta"><span>${escapeHtml(property.reference || "HouseTree listing")}</span><span class="status-label status-${escapeHtml(property.status)}">${escapeHtml(displayStatus(property.status))}</span></div>
      <h3><a href="/properties/${encodeURIComponent(property.id)}" data-route>${escapeHtml(property.title)}</a></h3>
      <p class="property-location">${escapeHtml(property.area)}, ${escapeHtml(property.city)}</p>
      <div class="property-specs"><span>${escapeHtml(property.type)}</span><span>${Number(property.beds)} beds</span><span>${Number(property.baths)} baths</span><span>${Number(property.areaSqft).toLocaleString()} sq ft</span></div>
      <div class="property-bottom">
        <strong class="property-price">${money(property.price, property.purpose)}</strong>
        <a class="arrow-link" href="/properties/${encodeURIComponent(property.id)}" data-route>View details →</a>
      </div>
    </div>
  </article>`;
}

function propertyCards(properties) {
  return `<div class="property-grid">${properties.map(propertyCard).join("")}</div>`;
}

function homePage() {
  const featured = store.properties.filter((property) => property.status !== "closed").slice(0, 3);
  const spotlight = featured[0];
  return `<main id="main-content">
    <section class="hero">
      <div class="hero-inner">
        <div>
          <p class="eyebrow">Pakistan's transparent property workflow</p>
          <div class="hero-heading"><img class="hero-brand" src="/logo/housetree-logo.png" alt="HouseTree logo"><h1>Property deals,<br><span>made clear.</span></h1></div>
          <p class="hero-copy">Explore property listings, connect with owners and agents, and follow every request until the deal is officially closed.</p>
          <div class="hero-actions">
            <a class="button button-dark" href="/properties" data-route>Browse properties <span aria-hidden="true">→</span></a>
            <a class="button button-outline" href="/register" data-route>Create free profile</a>
          </div>
        </div>
        ${spotlight ? `<a class="hero-card" href="/properties/${encodeURIComponent(spotlight.id)}" data-route aria-label="View featured property: ${escapeHtml(spotlight.title)}">
          <div class="hero-card-image"><img src="${escapeHtml(spotlight.image)}" alt="" data-image-fallback></div>
          <div class="hero-card-top"><span class="pill">● ${escapeHtml(displayStatus(spotlight.status))} listing</span><span class="reference">${escapeHtml(spotlight.reference)}</span></div>
          <div class="hero-card-bottom"><div><strong>${escapeHtml(spotlight.title)}</strong><small>${escapeHtml(spotlight.type)} · ${spotlight.purpose === "rent" ? "For rent" : "For sale"} · ${escapeHtml(spotlight.city)}</small></div></div>
          <div class="status-card"><span>Current status</span><strong><i class="status-dot"></i> ${escapeHtml(displayStatus(spotlight.status))}</strong></div>
        </a>` : `<div class="hero-card hero-card-empty"><div class="hero-card-image"></div><div class="hero-card-bottom"><div><strong>No featured properties yet</strong><small>New listings will appear here.</small></div></div></div>`}
      </div>
    </section>
    ${featured.length ? `<section class="section"><div class="container">
      <div class="section-header-row"><div class="section-heading"><p class="section-kicker">Explore homes</p><h2>Find a place to grow.</h2><p>Browse current listings and follow the status before you make a move.</p></div><a class="button button-outline button-small" href="/properties" data-route>View all properties</a></div>
      ${propertyCards(featured)}
    </div></section>` : ""}
    <section class="section">
      <div class="container">
        <div class="section-heading"><p class="section-kicker">One marketplace, three roles</p><h2>Everything each person needs to move a deal forward.</h2></div>
        <div class="roles-grid">
          <article class="role-card"><span class="role-number">01</span><h3>Customers</h3><p>Shortlist homes, send visit requests and track every offer from one clear profile.</p><a class="arrow-link" href="/properties" data-route>Explore properties →</a></article>
          <article class="role-card"><span class="role-number">02</span><h3>Property owners</h3><p>Publish complete listings, review serious requests and close a deal with a visible final status.</p><a class="arrow-link" href="/properties/new" data-route>Post a property →</a></article>
          <article class="role-card"><span class="role-number">03</span><h3>Property agents</h3><p>Build a public professional profile, show your specialties and support buyers and owners.</p><a class="arrow-link" href="/agents" data-route>Meet the agents →</a></article>
        </div>
      </div>
    </section>
    <section class="section how-section" id="how-it-works">
      <div class="container">
        <div class="section-heading"><p class="section-kicker">How a deal closes</p><h2>No more guessing what happens next.</h2></div>
        <ol class="steps">
          <li><span class="step-number">1</span><p>Owner publishes full property details</p></li>
          <li><span class="step-number">2</span><p>Customer sends an offer or visit request</p></li>
          <li><span class="step-number">3</span><p>Owner accepts the right request</p></li>
          <li><span class="step-number">4</span><p>Finalized deal marks the post as closed</p></li>
        </ol>
      </div>
    </section>
    <section class="section"><div class="container section-heading"><p class="section-kicker">Ready when you are</p><h2>Your next move starts with a clear picture.</h2><p>Browse available properties or create a profile to manage your own listings and requests.</p><div class="hero-actions" style="margin-top:22px"><a class="button" href="/properties" data-route>Explore properties</a><a class="button button-outline" href="/register" data-route>Create free profile</a></div></div></section>
  </main>`;
}

function getPropertyFilters() {
  const params = new URLSearchParams(location.search);
  return {
    search: params.get("q") || "",
    purpose: params.get("purpose") || "all",
    city: params.get("city") || "all",
    type: params.get("type") || "all",
    status: params.get("status") || "all",
    sort: params.get("sort") || "newest",
  };
}

function propertiesPage() {
  const filters = getPropertyFilters();
  const cities = [...new Set(store.properties.map((property) => property.city))].sort();
  const types = [...new Set(store.properties.map((property) => property.type))].sort();
  const filtered = store.properties.filter((property) => {
    const query = filters.search.trim().toLowerCase();
    const matchesText = !query || `${property.title} ${property.city} ${property.area} ${property.type}`.toLowerCase().includes(query);
    return matchesText
      && (filters.purpose === "all" || property.purpose === filters.purpose)
      && (filters.city === "all" || property.city === filters.city)
      && (filters.type === "all" || property.type === filters.type)
      && (filters.status === "all" || property.status === filters.status);
  }).sort((left, right) => {
    if (filters.sort === "price-low") return left.price - right.price;
    if (filters.sort === "price-high") return right.price - left.price;
    return new Date(right.createdAt) - new Date(left.createdAt);
  });
  return `<main id="main-content">
    <section class="page-intro"><div class="container"><p class="eyebrow">Live marketplace</p><h1>Properties with a clear status.</h1><p>Active, under offer, or deal closed—see where every listing stands before you send a request.</p></div></section>
    <section class="listing-section"><div class="container">
      <form class="filter-panel" id="property-filters">
        <div class="field"><label for="filter-search">Search</label><input id="filter-search" name="q" value="${escapeHtml(filters.search)}" placeholder="City, area or property type"></div>
        <div class="field"><label for="filter-purpose">Looking to</label><select id="filter-purpose" name="purpose"><option value="all" ${filters.purpose === "all" ? "selected" : ""}>Buy or rent</option><option value="sale" ${filters.purpose === "sale" ? "selected" : ""}>Buy</option><option value="rent" ${filters.purpose === "rent" ? "selected" : ""}>Rent</option></select></div>
        <div class="field"><label for="filter-city">City</label><select id="filter-city" name="city"><option value="all">All cities</option>${cities.map((city) => `<option value="${escapeHtml(city)}" ${filters.city === city ? "selected" : ""}>${escapeHtml(city)}</option>`).join("")}</select></div>
        <div class="field"><label for="filter-type">Property type</label><select id="filter-type" name="type"><option value="all">All types</option>${types.map((type) => `<option value="${escapeHtml(type)}" ${filters.type === type ? "selected" : ""}>${escapeHtml(type)}</option>`).join("")}</select></div>
        <div class="field"><label for="filter-status">Deal status</label><select id="filter-status" name="status"><option value="all" ${filters.status === "all" ? "selected" : ""}>Any status</option><option value="active" ${filters.status === "active" ? "selected" : ""}>Active</option><option value="under_offer" ${filters.status === "under_offer" ? "selected" : ""}>Under offer</option><option value="closed" ${filters.status === "closed" ? "selected" : ""}>Deal closed</option></select></div>
        <div class="field"><label for="filter-sort">Sort by</label><select id="filter-sort" name="sort"><option value="newest" ${filters.sort === "newest" ? "selected" : ""}>Newest</option><option value="price-low" ${filters.sort === "price-low" ? "selected" : ""}>Price: low to high</option><option value="price-high" ${filters.sort === "price-high" ? "selected" : ""}>Price: high to low</option></select></div>
        <button class="button" type="submit">Search properties</button>
      </form>
      <div class="filter-summary"><h2>${filters.sort === "newest" ? "Latest listings" : "Properties sorted by price"}</h2><p>${filtered.length} ${filtered.length === 1 ? "property" : "properties"} found</p></div>
      ${filtered.length ? propertyCards(filtered) : `<div class="empty-state"><div class="empty-icon" aria-hidden="true">⌕</div><h2>No matching properties</h2><p>Try a different city or clear your filters. New owner and agent listings will appear here as soon as they are published.</p><button class="button button-outline" type="button" data-action="clear-filters">Clear filters</button></div>`}
    </div></section>
  </main>`;
}

function propertyDetailPage(id) {
  const property = store.properties.find((item) => item.id === id);
  if (!property) {
    return `<main id="main-content" class="listing-section"><div class="container"><div class="empty-state"><h1>Property not found</h1><p>This listing may have been removed or its link may be incorrect.</p><a class="button" href="/properties" data-route>Browse properties</a></div></div></main>`;
  }
  const user = currentUser();
  const saved = user?.savedProperties?.includes(property.id) || false;
  const alreadyRequested = store.requests.some((request) => request.propertyId === property.id && request.customerEmail === user?.email && request.status !== "declined");
  return `<main id="main-content" class="detail-section"><div class="container">
    <div class="breadcrumbs"><a href="/properties" data-route>Properties</a> / ${escapeHtml(property.city)} / ${escapeHtml(property.reference)}</div>
    <div class="detail-grid">
      <div>
        <div class="detail-gallery"><img src="${escapeHtml(property.image)}" alt="${escapeHtml(property.title)}" data-image-fallback></div>
        <div class="detail-main">
          <span class="status-label status-${escapeHtml(property.status)}">${escapeHtml(displayStatus(property.status))}</span>
          <h1>${escapeHtml(property.title)}</h1>
          <p class="property-location">${escapeHtml(property.area)}, ${escapeHtml(property.city)} · ${escapeHtml(property.reference)}</p>
          <p class="detail-description">${escapeHtml(property.description)}</p>
          <div class="detail-specs"><span>${escapeHtml(property.type)}</span><span>${Number(property.beds)} bedrooms</span><span>${Number(property.baths)} bathrooms</span><span>${Number(property.areaSqft).toLocaleString()} sq ft</span></div>
          <p class="form-note">Owner: ${escapeHtml(property.ownerName || "HouseTree member")}. Listing status is updated as requests move forward.</p>
        </div>
      </div>
      <aside class="request-card">
        <h2>Interested in this property?</h2><p>Send a visit request or make an offer. You can follow the response from your profile.</p>
        <div class="request-price">${money(property.price, property.purpose)}</div>
        ${property.status === "closed" ? `<div class="empty-state"><p>This deal is closed. Browse other available properties.</p><a href="/properties" class="arrow-link" data-route>See other listings →</a></div>` : alreadyRequested ? `<div class="dashboard-empty">You already have an open request for this property. Track its status in your profile.</div><a class="button button-full" href="/profile" data-route style="margin-top:14px">View my requests</a>` : `<form class="form-stack" id="request-form" data-property-id="${escapeHtml(property.id)}">
          <div class="field"><label for="request-type">Request type</label><select id="request-type" name="type"><option value="visit">Schedule a visit</option><option value="offer">Make an offer</option></select></div>
          <div class="field" id="offer-field" hidden><label for="offer-amount">Your offer (PKR)</label><input id="offer-amount" name="offerAmount" type="number" min="1000" step="1000" placeholder="Enter your offer"></div>
          <div class="field"><label for="request-message">Message</label><textarea id="request-message" name="message" maxlength="500" placeholder="Share a little about what you need"></textarea></div>
          <button class="button button-full" type="submit">Send request</button>
        </form>`}
        ${user ? `<button class="button button-outline button-full" type="button" data-action="favorite" data-id="${escapeHtml(property.id)}" aria-pressed="${saved}" style="margin-top:12px">${saved ? "♥ Saved to shortlist" : "♡ Save to shortlist"}</button>` : `<p class="form-note">You'll need a free profile to send a request or save this listing. <a href="/login?next=${encodeURIComponent(currentRoutePath())}" data-route>Sign in</a> or <a href="/register?next=${encodeURIComponent(currentRoutePath())}" data-route>create a profile</a>.</p>`}
      </aside>
    </div>
  </div></main>`;
}

function authPage(mode) {
  const registering = mode === "register";
  const requestedNext = new URLSearchParams(location.search).get("next") || "/profile";
  const redirect = requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("\\")
    ? requestedNext
    : "/profile";
  return `<main id="main-content" class="auth-wrap"><section class="auth-card">
    ${brandMark()}
    <h1>${registering ? "Create your profile" : "Welcome back"}</h1>
    <p>${registering ? "Choose your role now. Your dashboard will adapt to what you need." : "Sign in to manage your profile, listings and requests."}</p>
    <form class="form-stack" id="${registering ? "register-form" : "login-form"}" data-next="${escapeHtml(redirect)}">
      ${registering ? `<div class="field"><label for="auth-name">Full name</label><input id="auth-name" name="name" autocomplete="name" placeholder="Your full name" required minlength="2"></div>` : ""}
      <div class="field"><label for="auth-email">Email address</label><input id="auth-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div>
      <div class="field"><label for="auth-password">Password</label><input id="auth-password" name="password" type="password" autocomplete="${registering ? "new-password" : "current-password"}" placeholder="${registering ? "At least 8 characters" : "Your password"}" minlength="${registering ? "8" : "1"}" required></div>
      ${registering ? `<div class="field"><label for="auth-role">I am joining as</label><select id="auth-role" name="role"><option value="customer">Customer — I am looking for property</option><option value="owner">Owner — I want to list property</option><option value="agent">Agent — I manage property deals</option></select></div>` : ""}
      <p class="form-error" id="auth-error" aria-live="polite"></p>
      <button class="button button-full" type="submit">${registering ? "Create account" : "Sign in"}</button>
    </form>
    ${registering ? `<p class="auth-switch">Already registered? <a href="/login?next=${encodeURIComponent(redirect)}" data-route>Sign in</a></p>` : `<p class="auth-switch">New to HouseTree? <a href="/register?next=${encodeURIComponent(redirect)}" data-route>Create an account</a></p><div class="demo-note"><strong>Demo owner account</strong><br>Email: owner@housetree.pk<br>Password: HousetreeDemo26!</div>`}
    <p class="form-note">This prototype stores demo profiles and activity in this browser only. It is not connected to a production authentication service.</p>
  </section></main>`;
}

function propertyFormPage() {
  const user = currentUser();
  if (user.role === "customer") {
    return `<main id="main-content" class="listing-section"><div class="container"><div class="empty-state"><h1>Property posting is for owners and agents</h1><p>Your profile is set up as a customer. If you also own or manage a property, create a separate owner or agent profile to publish listings.</p><a class="button" href="/profile" data-route>Go to my profile</a></div></div></main>`;
  }
  return `<main id="main-content" class="listing-section"><div class="container" style="max-width:850px">
    <div class="listing-form-wrap"><p class="section-kicker">Create a listing</p><h1>Share your property.</h1><p>Add complete and accurate details so customers can make informed requests.</p>
      <form class="form-grid" id="property-form">
        <div class="field span-two"><label for="listing-title">Listing title</label><input id="listing-title" name="title" maxlength="100" placeholder="e.g. Bright family home in DHA" required></div>
        <div class="field"><label for="listing-type">Property type</label><select id="listing-type" name="type"><option>House</option><option>Apartment</option><option>Plot</option><option>Commercial</option></select></div>
        <div class="field"><label for="listing-purpose">Listing type</label><select id="listing-purpose" name="purpose"><option value="sale">For sale</option><option value="rent">For rent</option></select></div>
        <div class="field"><label for="listing-city">City</label><input id="listing-city" name="city" maxlength="60" placeholder="Lahore" required></div>
        <div class="field"><label for="listing-area">Area / neighborhood</label><input id="listing-area" name="area" maxlength="100" placeholder="DHA Phase 6" required></div>
        <div class="field"><label for="listing-price">Price (PKR)</label><input id="listing-price" name="price" type="number" min="1000" step="1000" required></div>
        <div class="field"><label for="listing-area-sqft">Area (sq ft)</label><input id="listing-area-sqft" name="areaSqft" type="number" min="1" step="1" required></div>
        <div class="field"><label for="listing-beds">Bedrooms</label><input id="listing-beds" name="beds" type="number" min="0" max="30" value="3" required></div>
        <div class="field"><label for="listing-baths">Bathrooms</label><input id="listing-baths" name="baths" type="number" min="0" max="30" value="2" required></div>
        <div class="field span-two"><label for="listing-image">Image URL</label><input id="listing-image" name="image" type="url" placeholder="https://example.com/property.jpg"><span class="form-note">Optional. Use an image URL that you have permission to publish.</span></div>
        <div class="field span-two"><label for="listing-description">Description</label><textarea id="listing-description" name="description" maxlength="1200" placeholder="Describe the property, its condition and nearby amenities." required></textarea></div>
        <div class="span-two"><label class="checkbox-row"><input name="confirm-details" type="checkbox" required><span>I confirm I am authorized to publish this property and its details are accurate.</span></label></div>
        <div class="span-two"><p class="form-error" id="listing-error" aria-live="polite"></p><button class="button" type="submit">Publish property</button></div>
      </form>
    </div>
  </div></main>`;
}

function agentCard(user) {
  const name = escapeHtml(user.name);
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
  const specialties = (user.specialties || []).filter(Boolean);
  return `<article class="agent-card">
    <span class="agent-avatar" aria-hidden="true">${initials}</span>
    <h3>${name}</h3>
    <p>${escapeHtml(user.city || "Pakistan")} · ${Number(user.experience || 0)} years' experience</p>
    <p>${escapeHtml(user.bio || "A HouseTree property professional ready to help you navigate your next move.")}</p>
    ${specialties.length ? `<div class="specialties">${specialties.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
    <a class="arrow-link" href="mailto:${encodeURIComponent(user.email).replace(/%40/gi, "@")}">Contact agent →</a>
  </article>`;
}

function agentsPage() {
  const agents = store.users.filter((user) => user.role === "agent" && user.publicProfile);
  return `<main id="main-content">
    <section class="page-intro"><div class="container"><p class="eyebrow">Professional directory</p><h1>Find the right property agent.</h1><p>Compare location expertise, specialties and experience before starting a conversation.</p></div></section>
    <section class="listing-section"><div class="container">
      ${agents.length ? `<div class="property-grid">${agents.map(agentCard).join("")}</div>` : `<div class="directory-empty"><h2>Agent profiles are coming soon</h2><p>Registered agents can publish their professional details from My Profile.</p><a class="button button-outline button-small" href="/register" data-route style="margin:22px auto 0">Join as an agent</a></div>`}
    </div></section>
  </main>`;
}

function contentPage({ kicker, title, intro, content }) {
  return `<main id="main-content">
    <section class="page-intro"><div class="container"><p class="eyebrow">${kicker}</p><h1>${title}</h1><p>${intro}</p></div></section>
    <section class="content-section"><div class="container">${content}</div></section>
  </main>`;
}

function aboutPage() {
  return contentPage({
    kicker: "About HouseTree",
    title: "Property decisions should feel clear.",
    intro: "HouseTree brings buyers, renters, owners and property professionals together around better information and visible next steps.",
    content: `<div class="content-grid">
      <article class="content-card content-card-feature"><p class="section-kicker">Our purpose</p><h2>A more straightforward way to move.</h2><p>Finding a home or managing a listing can involve too many unanswered questions. HouseTree gives each listing a clear status and keeps requests together, so people can make their next decision with more confidence.</p></article>
      <article class="content-card"><h2>Built for every side</h2><p>Customers can explore and shortlist properties. Owners can publish listings and review incoming requests. Agents can share their areas of expertise with the community.</p></article>
      <article class="content-card"><h2>Clarity over pressure</h2><p>Useful property details, transparent request updates and a simple workflow help everyone understand what has happened and what comes next.</p></article>
    </div>
    <div class="content-cta"><div><h2>Start with the information you need.</h2><p>Explore current listings or meet the professionals on HouseTree.</p></div><div class="hero-actions"><a class="button" href="/properties" data-route>Browse properties</a><a class="button button-outline" href="/agents" data-route>Find an agent</a></div></div>`,
  });
}

function servicesPage() {
  return contentPage({
    kicker: "HouseTree services",
    title: "One place for your next property move.",
    intro: "Explore, list and manage property activity with tools designed around buyers, renters, owners and agents.",
    content: `<div class="content-grid content-grid-three">
      <article class="content-card"><span class="role-number">01 · FIND</span><h2>Explore properties</h2><p>Search listings by city, property type and whether you want to buy or rent. Review the details and current status before contacting the owner.</p><a class="arrow-link" href="/properties" data-route>Browse available listings →</a></article>
      <article class="content-card"><span class="role-number">02 · LIST</span><h2>Publish a property</h2><p>Owners and agents can create a listing with location, price, property details and a description, then keep its status up to date.</p><a class="arrow-link" href="/properties/new" data-route>Post a property →</a></article>
      <article class="content-card"><span class="role-number">03 · CONNECT</span><h2>Work with an agent</h2><p>Discover public agent profiles, compare their specialties and reach out directly to discuss the help you need.</p><a class="arrow-link" href="/agents" data-route>View agent directory →</a></article>
      <article class="content-card"><span class="role-number">04 · TRACK</span><h2>Follow every request</h2><p>Send an offer or arrange a visit, then check your profile to see updates. Owners can review and respond to requests from their dashboard.</p><a class="arrow-link" href="/register" data-route>Create a profile →</a></article>
    </div>`,
  });
}

function faqPage() {
  return contentPage({
    kicker: "Help center",
    title: "Frequently asked questions.",
    intro: "A few quick answers about listings, requests and how this HouseTree prototype works.",
    content: `<div class="faq-list">
      <details class="faq-item"><summary>How do I find a property?</summary><p>Open Properties and use the search, location and listing filters. Select a listing to see its full details and current status.</p></details>
      <details class="faq-item"><summary>How can I contact an owner?</summary><p>Create a customer profile, open a listing and send a visit request or offer. You can follow the response from your profile dashboard.</p></details>
      <details class="faq-item"><summary>Who can publish a listing?</summary><p>Profiles registered as an owner or agent can publish a property. Sign in, choose Post a property and complete the listing form.</p></details>
      <details class="faq-item"><summary>Can I update the status of my listing?</summary><p>Yes. From your profile, owners and agents can update a listing to Under offer or mark a completed deal as closed.</p></details>
      <details class="faq-item"><summary>Are accounts and listings stored online?</summary><p>No. This is a prototype. Profile and activity data are stored in the browser's local storage on this device and are not sent to a HouseTree service.</p></details>
      <details class="faq-item"><summary>Is a listing or agent independently verified?</summary><p>This prototype does not independently verify property ownership, listing details or agent credentials. Always check important information yourself before making a decision.</p></details>
    </div>
    <div class="content-cta"><div><h2>Still deciding what to do next?</h2><p>Browse the marketplace or learn how a request moves forward.</p></div><div class="hero-actions"><a class="button" href="/properties" data-route>Explore properties</a><a class="button button-outline" href="/#how-it-works" data-route>How it works</a></div></div>`,
  });
}

function contactPage() {
  return contentPage({
    kicker: "Contact",
    title: "How can we help you move forward?",
    intro: "Choose the path that best matches what you need. HouseTree is currently a browser-based prototype, not a staffed support service.",
    content: `<div class="content-grid content-grid-three">
      <article class="content-card"><h2>Looking for a home?</h2><p>Browse properties, check each listing's status and send the owner a request from the property page.</p><a class="arrow-link" href="/properties" data-route>Find a property →</a></article>
      <article class="content-card"><h2>Need to manage a listing?</h2><p>Create or sign in to an owner or agent profile to publish properties and review incoming requests.</p><a class="arrow-link" href="/register" data-route>Create a profile →</a></article>
      <article class="content-card"><h2>Need a professional?</h2><p>Explore public agent profiles and use the contact option on a profile to start a conversation.</p><a class="arrow-link" href="/agents" data-route>Meet the agents →</a></article>
    </div>
    <p class="prototype-notice"><strong>Prototype notice:</strong> Messages and property activity are not monitored by a support team. Do not enter sensitive personal or financial information.</p>`,
  });
}

function privacyPage() {
  return contentPage({
    kicker: "Privacy information",
    title: "Your data in this prototype.",
    intro: "HouseTree demo accounts and marketplace activity stay in the local browser storage on the device where you use the site.",
    content: `<div class="policy-copy">
      <section><h2>What is stored</h2><p>If you create a profile, add a listing, save a property or send a request, this prototype stores that information in your browser's local storage. It is not sent to a HouseTree server.</p></section>
      <section><h2>Where it is stored</h2><p>Data remains in the browser profile on this device. Clearing site data or using a different browser or device may remove or make that data unavailable.</p></section>
      <section><h2>Passwords and sensitive information</h2><p>Do not use a real or reused password. This prototype is not a production account service and does not provide production-grade account recovery or privacy controls. Do not submit financial details or sensitive personal information.</p></section>
      <section><h2>External content</h2><p>Property images and web fonts may be loaded from third-party services. Their availability and handling are governed by those services, not by this prototype.</p></section>
      <section><h2>Prototype scope</h2><p>This page describes the behavior of the current demo only. It is not a substitute for a formal privacy notice for a production service.</p></section>
    </div>`,
  });
}

function termsPage() {
  return contentPage({
    kicker: "Terms of use",
    title: "Use the demo with care.",
    intro: "These notes explain the limits of this HouseTree prototype. It is provided for demonstration, not as a live property marketplace.",
    content: `<div class="policy-copy">
      <section><h2>Demonstration only</h2><p>Listings, profiles and activity in this prototype may be sample data or information entered by a visitor. They are not confirmed offers, availability statements or professional endorsements.</p></section>
      <section><h2>Check details independently</h2><p>HouseTree does not verify ownership, property condition, pricing, agent credentials or legal status in this demo. Independently confirm all material information before arranging a visit or making a commitment.</p></section>
      <section><h2>No transaction service</h2><p>The prototype does not process payments, provide legal or financial advice, or complete property transactions. A request or status change in the demo is not a binding agreement.</p></section>
      <section><h2>Your use of the demo</h2><p>Use only information you are comfortable storing in this browser. You are responsible for keeping your device and browser data secure.</p></section>
      <section><h2>Availability</h2><p>This demonstration is provided as-is and may change or become unavailable without notice.</p></section>
    </div>`,
  });
}

function requestItem(request, ownerView = false) {
  const property = store.properties.find((item) => item.id === request.propertyId);
  const customer = store.users.find((item) => item.email === request.customerEmail);
  const otherParty = ownerView ? (customer?.name || request.customerEmail) : (property?.ownerName || "Property owner");
  const canRespond = ownerView && request.status === "pending";
  return `<article class="dashboard-item">
    <div class="dashboard-item-main"><strong>${escapeHtml(property?.title || "Property listing removed")}</strong><small>${escapeHtml(request.type === "offer" ? `Offer: ${money(request.offerAmount)}` : "Visit request")} · ${escapeHtml(otherParty)} · ${escapeHtml(new Date(request.createdAt).toLocaleDateString())}</small><div class="property-meta" style="justify-content:start;margin:8px 0 0"><span class="status-label status-${escapeHtml(request.status)}">${escapeHtml(displayStatus(request.status))}</span></div>${request.message ? `<p class="form-note" style="margin-top:8px">${escapeHtml(request.message)}</p>` : ""}</div>
    <div class="dashboard-item-actions">
      ${canRespond ? `<button class="button button-small" type="button" data-action="request-status" data-id="${escapeHtml(request.id)}" data-status="accepted">Accept</button><button class="button button-outline button-small" type="button" data-action="request-status" data-id="${escapeHtml(request.id)}" data-status="declined">Decline</button>` : ""}
      ${property ? `<a class="button button-outline button-small" href="/properties/${encodeURIComponent(property.id)}" data-route>View listing</a>` : ""}
    </div>
  </article>`;
}

function dashboardPage() {
  const user = currentUser();
  const owned = store.properties.filter((property) => property.ownerEmail === user.email);
  const saved = store.properties.filter((property) => user.savedProperties?.includes(property.id));
  const received = store.requests.filter((request) => request.ownerEmail === user.email);
  const sent = store.requests.filter((request) => request.customerEmail === user.email);
  const roleLabel = ({ customer: "Customer", owner: "Property owner", agent: "Property agent" })[user.role];
  return `<main id="main-content" class="dashboard"><div class="container">
    <div class="dashboard-header"><div><p class="section-kicker">${escapeHtml(roleLabel)} dashboard</p><h1>Welcome, ${escapeHtml(user.name.split(" ")[0])}.</h1><p>Manage your profile, listings and property requests in one place.</p></div>${user.role !== "customer" ? `<a class="button" href="/properties/new" data-route>+ Post a property</a>` : `<a class="button" href="/properties" data-route>Browse properties</a>`}</div>
    <div class="dashboard-grid">
      <section class="dashboard-panel"><h2>My property listings <span class="form-note">(${owned.length})</span></h2>
        ${owned.length ? `<div class="dashboard-list">${owned.map((property) => `<article class="dashboard-item"><div class="dashboard-item-main"><strong>${escapeHtml(property.title)}</strong><small>${escapeHtml(property.area)}, ${escapeHtml(property.city)} · ${money(property.price, property.purpose)}</small><div style="margin-top:7px"><span class="status-label status-${escapeHtml(property.status)}">${escapeHtml(displayStatus(property.status))}</span></div></div><div class="dashboard-item-actions"><a class="button button-outline button-small" href="/properties/${encodeURIComponent(property.id)}" data-route>View</a>${property.status !== "closed" ? `<button class="button button-outline button-small" type="button" data-action="listing-status" data-id="${escapeHtml(property.id)}" data-status="${property.status === "active" ? "under_offer" : "closed"}">${property.status === "active" ? "Mark under offer" : "Close deal"}</button>` : ""}</div></article>`).join("")}</div>` : `<div class="dashboard-empty">You haven't published a property yet. Add your first listing to help customers find their next home.</div>`}
      </section>
      <section class="dashboard-panel"><h2>Requests received <span class="form-note">(${received.length})</span></h2>
        ${received.length ? `<div class="dashboard-list">${received.map((request) => requestItem(request, true)).join("")}</div>` : `<div class="dashboard-empty">Requests for your properties will appear here. Keep your listings up to date so customers know where each deal stands.</div>`}
      </section>
      <section class="dashboard-panel"><h2>My requests <span class="form-note">(${sent.length})</span></h2>
        ${sent.length ? `<div class="dashboard-list">${sent.map((request) => requestItem(request)).join("")}</div>` : `<div class="dashboard-empty">When you send an offer or schedule a visit, you can follow the response here.</div>`}
      </section>
      <section class="dashboard-panel"><h2>Saved properties <span class="form-note">(${saved.length})</span></h2>
        ${saved.length ? `<div class="dashboard-list">${saved.map((property) => `<article class="dashboard-item"><div class="dashboard-item-main"><strong>${escapeHtml(property.title)}</strong><small>${escapeHtml(property.area)}, ${escapeHtml(property.city)} · ${money(property.price, property.purpose)}</small></div><div class="dashboard-item-actions"><a class="button button-outline button-small" href="/properties/${encodeURIComponent(property.id)}" data-route>View</a><button class="button button-outline button-small" type="button" data-action="favorite" data-id="${escapeHtml(property.id)}">Remove</button></div></article>`).join("")}</div>` : `<div class="dashboard-empty">Save homes from the property listings and they will be collected here for easy comparison.</div>`}
      </section>
      <section class="dashboard-panel dashboard-panel-wide"><h2>My profile</h2>
        <form class="inline-form" id="profile-form">
          <div class="field"><label for="profile-name">Full name</label><input id="profile-name" name="name" value="${escapeHtml(user.name)}" required minlength="2"></div>
          <div class="field"><label for="profile-city">City</label><input id="profile-city" name="city" value="${escapeHtml(user.city || "")}" placeholder="Your city"></div>
          ${user.role === "agent" ? `<div class="field"><label for="profile-experience">Years of experience</label><input id="profile-experience" name="experience" type="number" min="0" max="60" value="${Number(user.experience || 0)}"></div><div class="field"><label for="profile-specialties">Specialties</label><input id="profile-specialties" name="specialties" value="${escapeHtml((user.specialties || []).join(", "))}" placeholder="Residential, rentals, Lahore"></div><div class="field span-two"><label for="profile-bio">Professional bio</label><textarea id="profile-bio" name="bio" maxlength="500" placeholder="Share your experience and the areas you serve">${escapeHtml(user.bio || "")}</textarea></div><label class="checkbox-row span-two"><input name="publicProfile" type="checkbox" ${user.publicProfile ? "checked" : ""}><span>Show my professional profile in the public agent directory.</span></label>` : ""}
          <div class="span-two"><p class="form-error" id="profile-error" aria-live="polite"></p><button class="button button-small" type="submit">Save profile</button><button class="button button-outline button-small" type="button" data-action="signout" style="margin-left:8px">Sign out</button></div>
        </form>
      </section>
    </div>
  </div></main>`;
}

function render() {
  let path = currentRoutePath().replace(/\/+$/, "") || "/";
  if (path === "/index.html") path = "/";
  if ((path === "/properties/new" || path === "/profile") && !currentUser()) {
    history.replaceState({}, "", appUrl(`/login?next=${encodeURIComponent(path)}`));
    path = "/login";
  }
  let page;
  if (path === "/") page = homePage();
  else if (path === "/properties") page = propertiesPage();
  else if (path === "/properties/new") page = propertyFormPage();
  else if (path.startsWith("/properties/")) page = propertyDetailPage(decodeURIComponent(path.slice("/properties/".length)));
  else if (path === "/agents") page = agentsPage();
  else if (path === "/about") page = aboutPage();
  else if (path === "/services") page = servicesPage();
  else if (path === "/faq") page = faqPage();
  else if (path === "/contact") page = contactPage();
  else if (path === "/privacy") page = privacyPage();
  else if (path === "/terms") page = termsPage();
  else if (path === "/register" || path === "/login") page = authPage(path.slice(1));
  else if (path === "/profile") page = dashboardPage();
  else page = `<main id="main-content" class="listing-section"><div class="container"><div class="empty-state"><h1>Page not found</h1><p>The page you requested doesn't exist.</p><a class="button" href="/" data-route>Return home</a></div></div></main>`;
  app.innerHTML = `${header()}${page}${footer()}`;
  for (const link of app.querySelectorAll('a[data-route]')) {
    link.href = appUrl(link.getAttribute("href"));
  }
  for (const image of app.querySelectorAll('img[src^="/"]')) {
    image.src = appUrl(image.getAttribute("src"));
  }
  document.title = pageTitle(path);
}

function pageTitle(path) {
  if (path === "/") return "HouseTree | Property deals made clear";
  if (path === "/properties") return "Browse properties | HouseTree";
  if (path === "/agents") return "Property agent directory | HouseTree";
  if (path === "/about") return "About HouseTree | Property deals made clear";
  if (path === "/services") return "Property services | HouseTree";
  if (path === "/faq") return "Frequently asked questions | HouseTree";
  if (path === "/contact") return "Contact HouseTree | Property help";
  if (path === "/privacy") return "Privacy information | HouseTree";
  if (path === "/terms") return "Terms of use | HouseTree";
  if (path === "/profile") return "My profile | HouseTree";
  if (path === "/register") return "Create your profile | HouseTree";
  if (path === "/login") return "Sign in | HouseTree";
  if (path === "/properties/new") return "Post a property | HouseTree";
  if (path.startsWith("/properties/")) {
    const id = decodeURIComponent(path.slice("/properties/".length));
    const property = store.properties.find((item) => item.id === id);
    if (property) return `${property.title} | HouseTree`;
  }
  return "Property details | HouseTree";
}

function navigate(url, scroll = true) {
  history.pushState({}, "", appUrl(url));
  render();
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

function saveStore() {
  localStore.save(store);
}

function randomId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function hex(bytes) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function passwordHash(password, salt) {
  if (!window.crypto?.subtle) {
    throw new Error("Secure password hashing is unavailable in this browser. Open the site on localhost or HTTPS.");
  }
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: new TextEncoder().encode(salt),
    iterations: 120000,
    hash: "SHA-256",
  }, keyMaterial, 256);
  return hex(new Uint8Array(bits));
}

function setFormError(id, message) {
  const element = document.getElementById(id);
  if (element) element.textContent = message;
}

async function submitAuth(form, registering) {
  const values = new FormData(form);
  const email = String(values.get("email")).trim().toLowerCase();
  const password = String(values.get("password"));
  const errorId = "auth-error";
  setFormError(errorId, "");
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    if (registering) {
      if (store.users.some((user) => user.email === email)) {
        setFormError(errorId, "An account with this email already exists. Sign in instead.");
        return;
      }
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      const user = {
        id: randomId("user"),
        name: String(values.get("name")).trim(),
        email,
        role: String(values.get("role")),
        salt,
        passwordHash: await passwordHash(password, salt),
        city: "",
        savedProperties: [],
        createdAt: new Date().toISOString(),
      };
      store.users.push(user);
      saveStore();
      localStorage.setItem(SESSION_KEY, user.email);
      navigate(form.dataset.next || "/profile");
      showToast("Your HouseTree profile is ready.");
      return;
    }
    const user = store.users.find((item) => item.email === email);
    const hash = user ? await passwordHash(password, user.salt) : "";
    if (!user || hash !== user.passwordHash) {
      setFormError(errorId, "Email or password is incorrect. Check your details and try again.");
      return;
    }
    localStorage.setItem(SESSION_KEY, user.email);
    navigate(form.dataset.next || "/profile");
    showToast(`Welcome back, ${user.name.split(" ")[0]}.`);
  } catch (error) {
    setFormError(errorId, error.message || "Your account could not be saved. Please try again.");
  } finally {
    if (form.isConnected) submitButton.disabled = false;
  }
}

function setListingStatus(propertyId, status) {
  const user = currentUser();
  const property = store.properties.find((item) => item.id === propertyId);
  if (!user || !property || property.ownerEmail !== user.email) {
    showToast("You can only update listings published from your profile.", "error");
    return;
  }
  property.status = status;
  saveStore();
  render();
  showToast(`Listing status updated to ${displayStatus(status).toLowerCase()}.`);
}

function setRequestStatus(requestId, status) {
  const user = currentUser();
  const request = store.requests.find((item) => item.id === requestId);
  if (!user || !request || request.ownerEmail !== user.email || request.status !== "pending") {
    showToast("This request is no longer available to update.", "error");
    return;
  }
  request.status = status;
  request.updatedAt = new Date().toISOString();
  if (status === "accepted" && request.type === "offer") {
    const property = store.properties.find((item) => item.id === request.propertyId);
    if (property) property.status = "under_offer";
  }
  saveStore();
  render();
  showToast(`Request ${status}.`);
}

document.addEventListener("click", (event) => {
  const routeLink = event.target.closest("a[data-route]");
  if (routeLink && !event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) {
    event.preventDefault();
    const url = new URL(routeLink.href);
    navigate(`${url.pathname}${url.search}${url.hash}`);
    if (url.hash) {
      requestAnimationFrame(() => document.querySelector(url.hash)?.scrollIntoView({ behavior: "smooth" }));
    }
    return;
  }

  const action = event.target.closest("[data-action]");
  if (!action) return;
  const { action: actionName, id } = action.dataset;
  if (actionName === "favorite") {
    const user = currentUser();
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(currentRoutePath())}`);
      return;
    }
    user.savedProperties ||= [];
    if (user.savedProperties.includes(id)) {
      user.savedProperties = user.savedProperties.filter((savedId) => savedId !== id);
      showToast("Removed from your shortlist.");
    } else {
      user.savedProperties.push(id);
      showToast("Saved to your shortlist.");
    }
    saveStore();
    render();
  } else if (actionName === "listing-status") {
    setListingStatus(id, action.dataset.status);
  } else if (actionName === "request-status") {
    setRequestStatus(id, action.dataset.status);
  } else if (actionName === "clear-filters") {
    navigate("/properties");
  } else if (actionName === "signout") {
    localStorage.removeItem(SESSION_KEY);
    navigate("/");
    showToast("You have signed out.");
  }
});

document.addEventListener("change", (event) => {
  if (event.target.id === "request-type") {
    const offerField = document.querySelector("#offer-field");
    if (offerField) offerField.hidden = event.target.value !== "offer";
  }
});

document.addEventListener("click", (event) => {
  const toggle = event.target.closest(".menu-toggle");
  if (!toggle) return;
  const nav = document.querySelector("#main-nav");
  const open = toggle.getAttribute("aria-expanded") !== "true";
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  toggle.textContent = open ? "×" : "☰";
  nav.classList.toggle("is-open", open);
});

document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (form.id === "property-filters") {
    event.preventDefault();
    const values = new FormData(form);
    const params = new URLSearchParams();
    for (const key of ["q", "purpose", "city", "type", "status", "sort"]) {
      const value = String(values.get(key) || "").trim();
      if (value && value !== "all") params.set(key, value);
    }
    navigate(`/properties${params.size ? `?${params.toString()}` : ""}`, false);
  } else if (form.id === "register-form" || form.id === "login-form") {
    event.preventDefault();
    await submitAuth(form, form.id === "register-form");
  } else if (form.id === "property-form") {
    event.preventDefault();
    const user = currentUser();
    if (!user || !["owner", "agent"].includes(user.role)) {
      setFormError("listing-error", "Sign in with an owner or agent profile to publish properties.");
      return;
    }
    const values = new FormData(form);
    const title = String(values.get("title")).trim();
    const image = String(values.get("image")).trim();
    const property = {
      id: randomId("property"),
      reference: `HT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      title,
      city: String(values.get("city")).trim(),
      area: String(values.get("area")).trim(),
      type: String(values.get("type")),
      purpose: String(values.get("purpose")),
      price: Number(values.get("price")),
      beds: Number(values.get("beds")),
      baths: Number(values.get("baths")),
      areaSqft: Number(values.get("areaSqft")),
      status: "active",
      ownerEmail: user.email,
      ownerName: user.name,
      image: image || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
      description: String(values.get("description")).trim(),
      createdAt: new Date().toISOString(),
    };
    if (!Number.isFinite(property.price) || property.price <= 0 || !Number.isFinite(property.areaSqft) || property.areaSqft <= 0) {
      setFormError("listing-error", "Enter a valid price and property area.");
      return;
    }
    store.properties.unshift(property);
    saveStore();
    navigate(`/properties/${encodeURIComponent(property.id)}`);
    showToast("Your property is now live.");
  } else if (form.id === "request-form") {
    event.preventDefault();
    const user = currentUser();
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(currentRoutePath())}`);
      return;
    }
    const property = store.properties.find((item) => item.id === form.dataset.propertyId);
    if (!property || property.status === "closed" || property.ownerEmail === user.email) {
      showToast("This property is not available for a request from your account.", "error");
      return;
    }
    const values = new FormData(form);
    const type = String(values.get("type"));
    const offerAmount = Number(values.get("offerAmount") || 0);
    if (type === "offer" && (!Number.isFinite(offerAmount) || offerAmount <= 0)) {
      showToast("Enter a valid offer amount.", "error");
      return;
    }
    store.requests.unshift({
      id: randomId("request"),
      propertyId: property.id,
      ownerEmail: property.ownerEmail,
      customerEmail: user.email,
      type,
      offerAmount: type === "offer" ? offerAmount : null,
      message: String(values.get("message") || "").trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    saveStore();
    render();
    showToast("Your request has been sent. Track its status from your profile.");
  } else if (form.id === "profile-form") {
    event.preventDefault();
    const user = currentUser();
    if (!user) return navigate("/login");
    const values = new FormData(form);
    user.name = String(values.get("name")).trim();
    user.city = String(values.get("city") || "").trim();
    if (user.role === "agent") {
      user.experience = Number(values.get("experience") || 0);
      user.specialties = String(values.get("specialties") || "").split(",").map((item) => item.trim()).filter(Boolean).slice(0, 8);
      user.bio = String(values.get("bio") || "").trim();
      user.publicProfile = values.has("publicProfile");
    }
    saveStore();
    render();
    showToast("Your profile has been updated.");
  }
});

window.addEventListener("popstate", render);

async function startApp() {
  if (firstVisit) {
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const demoOwner = {
      id: "demo-owner",
      name: "HouseTree Demo Owner",
      email: "owner@housetree.pk",
      role: "owner",
      salt,
      passwordHash: await passwordHash("HousetreeDemo26!", salt),
      city: "Lahore",
      savedProperties: [],
      createdAt: new Date().toISOString(),
    };
    store.users.push(demoOwner);
    saveStore();
  }
  render();
}

startApp().catch((error) => {
  console.error("HouseTree could not initialize its local demo data.", error);
  app.innerHTML = `<main class="auth-wrap"><section class="auth-card"><h1>HouseTree couldn't start</h1><p>${escapeHtml(error.message || "The local demo data could not be initialized.")}</p><p class="form-note">Check your browser storage settings and reload the page.</p></section></main>`;
});
