/* Android build only: personal details that must not ship in the public web build.
   app/assets/index.html loads this file; web/ and dist/ never do. */
(function () {
  if (window.K && window.K.APP) { window.K.APP.phone = '+201095979616'; }
})();
