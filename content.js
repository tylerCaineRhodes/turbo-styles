const STYLE_ID = "turbo-styles-ext";

function injectStyles(css) {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);
}

function removeStyles() {
  document.getElementById(STYLE_ID)?.remove();
}

function onStreamRender() {
  document
    .querySelectorAll("turbo-cable-stream-source[connected]")
    .forEach((el) => {
      el.classList.remove("turbo-receiving");
      void el.offsetWidth;
      el.classList.add("turbo-receiving");
    });
}

function enable(css) {
  injectStyles(css);
  document.addEventListener("turbo:before-stream-render", onStreamRender);
}

function disable() {
  removeStyles();
  document.removeEventListener("turbo:before-stream-render", onStreamRender);
}

fetch(chrome.runtime.getURL("styles.css"))
  .then((r) => r.text())
  .then((css) => {
    chrome.storage.sync.get({ enabled: true }, ({ enabled }) => {
      if (enabled) enable(css);
    });

    chrome.storage.onChanged.addListener(({ enabled }) => {
      if (!enabled) return;
      enabled.newValue ? enable(css) : disable();
    });
  });
