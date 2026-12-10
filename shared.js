/* Storage stays local to each planner. Keep the legacy value for older links. */
const Planner = {
  read(key, legacyKey) {
    try { const current = localStorage.getItem(key);
    if (current !== null || !legacyKey) return current;
    const legacy = localStorage.getItem(legacyKey);
    if (legacy !== null) {
      try { localStorage.setItem(key, legacy); } catch {}
    }
    return legacy; } catch { this.storageStatus(false); return null; }
  },
  write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); this.storageStatus(true); } catch { this.storageStatus(false); } }
};

Planner.share = async function (text, fallback) {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({text});
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  await fallback();
};

Planner.storageStatus = function (saved) {
  const status = document.getElementById("storageStatus");
  if (status) status.textContent = saved ? "Tersimpan otomatis" : "Penyimpanan perangkat tidak tersedia";
};
Planner.targetError = function (raw, unit, grouped = false) {
  const value = raw.trim();
  if (!value) return "Isi jumlah " + unit + ".";
  if (value.startsWith("-")) return "Jumlah " + unit + " tidak boleh negatif.";
  const valid = grouped ? /^(?:\d+|\d{1,3}([.,])\d{3}(?:\1\d{3})*)$/ : /^\d+$/;
  if (!valid.test(value)) return "Gunakan bilangan bulat untuk " + unit + ".";
  if (Number(value.replace(/[.,]/g, "")) > 9999999) return "Maksimum 9.999.999 " + unit + ".";
  return "";
};
Planner.requestLinks = function (container, message, title, withWhatsApp) {
  const link = (label, url) => {
    const a = document.createElement("a");
    a.className = "btn channel";
    a.textContent = label;
    a.href = url();
    a.addEventListener("click", () => { a.href = url(); });
    container.append(a);
    return a;
  };
  link("Email", () => "mailto:?subject=" + encodeURIComponent(title()) + "&body=" + encodeURIComponent(message()));
  if (withWhatsApp) {
    const wa = link("WhatsApp", () => "https://wa.me/?text=" + encodeURIComponent(message()));
    wa.target = "_blank"; wa.rel = "noopener noreferrer";
  }
};
document.addEventListener("DOMContentLoaded", () => {
  const guide = document.querySelector("details.guide");
  if (guide) {
    const key = "mppPlanner." + (document.querySelector(".dc-main") ? "dc" : "mwh") + ".guide";
    const saved = Planner.read(key);
    guide.open = saved === null || saved === "true";
    if (saved === null) Planner.write(key, false);
    const initial = guide.open;
    let previous = initial;
    guide.addEventListener("toggle", () => {
      if (guide.open !== previous) Planner.write(key, guide.open);
      previous = guide.open;
    });
  }
});
document.addEventListener("keydown", e => {
  if (e.key !== "Tab") return;
  const dialog = document.querySelector("#settingsConfirmBackdrop.open .dialog") || document.querySelector(".backdrop.open .dialog");
  if (!dialog) return;
  const controls = [...dialog.querySelectorAll("button,input,select,textarea,a[href],summary,[tabindex]")].filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
  if (!controls.length) return;
  const first = controls[0], last = controls.at(-1), active = document.activeElement;
  if (!dialog.contains(active) || active === (e.shiftKey ? first : last)) {
    e.preventDefault(); (e.shiftKey ? last : first).focus();
  }
});
