/* Applies the saved theme (light/dark) before the page is drawn,
   so there is no flash of the wrong colors. Loaded in <head> without defer. */
(function () {
  var saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {
    // localStorage can be blocked (e.g. some private modes), ignore
  }
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = saved || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);
})();
