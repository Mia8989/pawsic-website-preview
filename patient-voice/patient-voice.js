/* PAWSIC Patient Voice: free sign-up and member check.
   Uses the same Make webhook as the other pawsic.org forms (creates the free membership and sends the welcome email).
   Off pawsic.org (review copies) nothing is sent: the flow is only simulated. */
(function () {
  /* Guide video: nothing loads from Vimeo until the visitor presses play. */
  document.querySelectorAll("button.pv-video").forEach(function (b) {
    b.addEventListener("click", function () {
      var box = document.createElement("div"), f = document.createElement("iframe");
      box.className = "pv-video";
      f.src = b.dataset.src + "&autoplay=1&playsinline=1";
      f.title = b.dataset.title;
      f.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      box.appendChild(f); b.replaceWith(box); f.focus();
    });
  });

  var HOOK = "https://hook.us2.make.com/5ltfh3hiv4o3r641md0gxkwc3i5do59i";
  var LIVE = /(^|\.)pawsic\.org$/.test(location.hostname);
  var join = document.getElementById("pv-join"), mem = document.getElementById("pv-member"), open = document.getElementById("pv-open");
  if (!join || !mem) return;
  function isMember() { try { return localStorage.getItem("pawsicFreeMember") === "1"; } catch (e) { return false; } }
  function say(form, msg, ok) { var s = form.querySelector(".pc-status"); s.className = "pc-status " + (ok ? "pc-ok" : "pc-error"); s.textContent = msg; }
  function unlock(form) {
    try { localStorage.setItem("pawsicFreeMember", "1"); } catch (e) {}
    say(form, "You're in. Opening your guide...", true);
    location.href = form.dataset.access;
  }
  function busy(form, on) { var b = form.querySelector(".pc-submit"); if (on) b.dataset.label = b.innerHTML; b.disabled = on; b.innerHTML = on ? "One moment..." : b.dataset.label; }
  /* Membership check only: nothing is created, logged or emailed. Gives up after 6 seconds. */
  function check(email) {
    if (!LIVE) return Promise.resolve(null);
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 6000);
    return fetch(HOOK, { method: "POST", signal: c.signal, body: new URLSearchParams({ email: email, returning: "yes", emailType: "check" }) })
      .then(function (r) { return r.json(); }).then(function (j) { clearTimeout(t); return !!(j && j.member === true); });
  }

  if (isMember()) {
    open.hidden = false; join.hidden = true;
    document.querySelectorAll(".pv-cta").forEach(function (a) { a.href = join.dataset.access; a.firstChild.textContent = "Open the Guide "; });
  }
  document.querySelectorAll("[data-show]").forEach(function (b) {
    b.addEventListener("click", function () {
      var on = document.getElementById(b.dataset.show), off = on === mem ? join : mem;
      if (off.elements.email.value) on.elements.email.value = off.elements.email.value;
      off.hidden = true; on.hidden = false; on.elements.email.focus();
    });
  });

  var iam = document.getElementById("pc-iam"), work = document.getElementById("pc-work");
  if (iam) {
    var sync = function () {
      var pro = iam.value === "Healthcare professional";
      work.hidden = !pro;
      work.querySelectorAll("input").forEach(function (i) { i.disabled = !pro; });
    };
    iam.addEventListener("change", sync); sync();
  }

  mem.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!mem.checkValidity()) { say(mem, "Please enter the email you use for PAWSIC."); mem.reportValidity(); return; }
    busy(mem, true);
    check(mem.elements.email.value).then(function (yes) {
      if (yes === false) { busy(mem, false); say(mem, "We couldn't find a PAWSIC membership for that email. Try the email you joined with, or join free below."); return; }
      unlock(mem);
    }).catch(function () { busy(mem, false); say(mem, "We couldn't check your membership just now. Please try again in a moment."); });
  });

  join.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!join.checkValidity()) { say(join, "Please fill in the required fields and tick the consent box."); join.reportValidity(); return; }
    var p = new URLSearchParams(), fd = new FormData(join);
    fd.forEach(function (v, k) { p.set(k, v); });   /* job title typed by a professional replaces the "I am a" choice */
    if (!p.get("organization")) p.set("organization", "Individual");
    p.set("newsletter", document.getElementById("pc-news").checked ? "yes" : "no");
    p.set("consent", "yes");
    busy(join, true);
    if (!LIVE) { setTimeout(function () { unlock(join); }, 400); return; }
    /* Existing members are let straight in, so their saved profile is not overwritten by this shorter form. */
    check(p.get("email")).catch(function () { return false; }).then(function (yes) {
      if (yes) { unlock(join); return; }
      var gone = false, go = function () { if (!gone) { gone = true; unlock(join); } };
      fetch(HOOK, { method: "POST", mode: "no-cors", body: p, keepalive: true }).then(go, function () { busy(join, false); gone = true; say(join, "We couldn't send your sign-up. Please check your connection and try again."); });
      setTimeout(go, 5000);
    });
  });
})();
