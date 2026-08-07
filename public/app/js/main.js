/* ==========================================================================
   main.js - Shared frontend logic
   AI-Based Smart Irrigation Recommendation System
   NOTE: Frontend only. Every request goes to a Python Flask REST backend.
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. API CONFIGURATION
   Change API_BASE_URL to the address of your Flask server.
   Example Flask run: flask run --port 5000  ->  http://127.0.0.1:5000/api
   -------------------------------------------------------------------------- */
const API_CONFIG = {
  BASE_URL: "http://127.0.0.1:5000/api",
  ENDPOINTS: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    DASHBOARD_STATS: "/dashboard/stats",
    DASHBOARD_CHARTS: "/dashboard/charts",
    PREDICT: "/predict",
    PREDICTION_RESULT: "/predict/result",
    HISTORY: "/history",
    HISTORY_DOWNLOAD: "/history/download",
    ADMIN_STATS: "/admin/stats",
    ADMIN_USERS: "/admin/users",
    CONTACT: "/contact",
  },
};

/* --------------------------------------------------------------------------
   2. GENERIC API HELPER
   Wraps fetch() with JSON headers + optional bearer token from localStorage.
   Returns parsed JSON, throws an Error with the server message on failure.
   -------------------------------------------------------------------------- */
const Api = {
  token() {
    return localStorage.getItem("sirs_token") || "";
  },

  url(endpoint) {
    return API_CONFIG.BASE_URL + endpoint;
  },

  async request(endpoint, { method = "GET", body = null, headers = {} } = {}) {
    const options = {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(Api.token() ? { Authorization: "Bearer " + Api.token() } : {}),
        ...headers,
      },
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(Api.url(endpoint), options);
    let data = null;
    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }
    if (!response.ok) {
      throw new Error((data && (data.message || data.error)) || "Request failed (" + response.status + ")");
    }
    return data;
  },

  get(endpoint) {
    return Api.request(endpoint, { method: "GET" });
  },

  post(endpoint, body) {
    return Api.request(endpoint, { method: "POST", body });
  },
};

/* --------------------------------------------------------------------------
   3. SMALL UI UTILITIES
   -------------------------------------------------------------------------- */
const UI = {
  /* Inline alert inside a container element */
  alert(containerId, message, type = "danger") {
    const box = document.getElementById(containerId);
    if (!box) return;
    box.innerHTML =
      '<div class="alert alert-' + type + ' py-2 px-3 mb-3" role="alert">' +
      '<i class="fa-solid fa-circle-info me-2"></i>' + message + "</div>";
  },

  clearAlert(containerId) {
    const box = document.getElementById(containerId);
    if (box) box.innerHTML = "";
  },

  /* Toggle a button into a loading state */
  loading(button, isLoading, loadingText = "Please wait...") {
    if (!button) return;
    if (isLoading) {
      button.dataset.originalHtml = button.innerHTML;
      button.disabled = true;
      button.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2"></span>' + loadingText;
    } else {
      button.disabled = false;
      if (button.dataset.originalHtml) button.innerHTML = button.dataset.originalHtml;
    }
  },

  /* Write a value into an element, keep it empty-safe */
  setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value === null || value === undefined ? "" : value;
  },
};

/* --------------------------------------------------------------------------
   4. NAVBAR + SCROLL BEHAVIOUR
   -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.querySelector(".navbar-agri");
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", function () {
    if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 20);
    if (backToTop) backToTop.classList.toggle("show", window.scrollY > 400);
  });

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Highlight the current page in the navbar */
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".navbar-agri .nav-link").forEach(function (link) {
    if (link.getAttribute("href") === current) link.classList.add("active");
  });
}

/* --------------------------------------------------------------------------
   5. SCROLL REVEAL ANIMATION
   -------------------------------------------------------------------------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach(function (item, index) {
    item.style.transitionDelay = (index % 4) * 90 + "ms";
    observer.observe(item);
  });
}

/* --------------------------------------------------------------------------
   6. PASSWORD SHOW / HIDE TOGGLES
   Markup: <button class="toggle-password" data-target="password">
   -------------------------------------------------------------------------- */
function initPasswordToggles() {
  document.querySelectorAll(".toggle-password").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.innerHTML = show
        ? '<i class="fa-solid fa-eye-slash"></i>'
        : '<i class="fa-solid fa-eye"></i>';
    });
  });
}

/* --------------------------------------------------------------------------
   7. LOGIN FORM  ->  POST /api/auth/login
   -------------------------------------------------------------------------- */
function initLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    event.stopPropagation();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;

    const button = form.querySelector('button[type="submit"]');
    UI.clearAlert("loginAlert");
    UI.loading(button, true, "Signing in...");

    const payload = {
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value,
      remember: document.getElementById("rememberMe").checked,
    };

    try {
      const data = await Api.post(API_CONFIG.ENDPOINTS.LOGIN, payload);
      if (data && data.token) localStorage.setItem("sirs_token", data.token);
      if (data && data.user) localStorage.setItem("sirs_user", JSON.stringify(data.user));
      window.location.href = "dashboard.html";
    } catch (error) {
      UI.alert("loginAlert", error.message, "danger");
    } finally {
      UI.loading(button, false);
    }
  });
}

/* --------------------------------------------------------------------------
   8. REGISTRATION FORM  ->  POST /api/auth/register
   -------------------------------------------------------------------------- */
function initRegisterForm() {
  const form = document.getElementById("registerForm");
  if (!form) return;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    event.stopPropagation();
    form.classList.add("was-validated");

    const password = document.getElementById("password");
    const confirm = document.getElementById("confirmPassword");

    /* Client-side match check before hitting the Flask API */
    confirm.setCustomValidity(password.value === confirm.value ? "" : "mismatch");
    if (!form.checkValidity()) {
      if (password.value !== confirm.value) {
        UI.alert("registerAlert", "Passwords do not match.", "danger");
      }
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    UI.clearAlert("registerAlert");
    UI.loading(button, true, "Creating account...");

    const payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      password: password.value,
    };

    try {
      await Api.post(API_CONFIG.ENDPOINTS.REGISTER, payload);
      UI.alert("registerAlert", "Account created successfully. Redirecting to login...", "success");
      setTimeout(function () {
        window.location.href = "login.html";
      }, 1200);
    } catch (error) {
      UI.alert("registerAlert", error.message, "danger");
    } finally {
      UI.loading(button, false);
    }
  });
}

/* --------------------------------------------------------------------------
   9. CONTACT FORM  ->  POST /api/contact
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    event.stopPropagation();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;

    const button = form.querySelector('button[type="submit"]');
    UI.clearAlert("contactAlert");
    UI.loading(button, true, "Sending...");

    const payload = {
      name: document.getElementById("cName").value.trim(),
      email: document.getElementById("cEmail").value.trim(),
      subject: document.getElementById("cSubject").value.trim(),
      message: document.getElementById("cMessage").value.trim(),
    };

    try {
      await Api.post(API_CONFIG.ENDPOINTS.CONTACT, payload);
      UI.alert("contactAlert", "Your message has been sent. We will reply soon.", "success");
      form.reset();
      form.classList.remove("was-validated");
    } catch (error) {
      UI.alert("contactAlert", error.message, "danger");
    } finally {
      UI.loading(button, false);
    }
  });
}

/* --------------------------------------------------------------------------
   10. LOGOUT
   -------------------------------------------------------------------------- */
function initLogout() {
  document.querySelectorAll("[data-logout]").forEach(function (el) {
    el.addEventListener("click", async function (event) {
      event.preventDefault();
      try {
        await Api.post(API_CONFIG.ENDPOINTS.LOGOUT, {});
      } catch (e) {
        /* ignore network errors while signing out */
      }
      localStorage.removeItem("sirs_token");
      localStorage.removeItem("sirs_user");
      window.location.href = "login.html";
    });
  });
}

/* --------------------------------------------------------------------------
   11. FOOTER YEAR
   -------------------------------------------------------------------------- */
function initYear() {
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
}

/* --------------------------------------------------------------------------
   BOOTSTRAP THE PAGE
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  initNavbar();
  initReveal();
  initPasswordToggles();
  initLoginForm();
  initRegisterForm();
  initContactForm();
  initLogout();
  initYear();
});
