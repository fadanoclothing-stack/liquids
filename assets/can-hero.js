/* ============================================================
   Can Hero Carousel — vanilla JS, no dependencies.
   Initializes every element carrying [data-can-hero].
   ============================================================ */
(function () {
  'use strict';

  var SLIDE_MS = 1000; // keep in sync with the transform transition in can-hero.css

  /* ----- helpers ----- */

  function hexA(hex, a) {
    var h = String(hex || '#000').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function gradient(glow, deep) {
    return 'radial-gradient(46% 40% at 67% 60%, ' + hexA(glow, 0.45) + ' 0%, rgba(0,0,0,0) 70%),' +
           'radial-gradient(95% 85% at 42% 40%, ' + glow + ' 0%, ' + deep + ' 58%, #04060b 100%)';
  }

  /* Placeholder can artwork, used until a real product image is set. */
  function placeholderSVG(accent, flavor, brand, uid) {
    accent = accent || '#d92b2b';
    var words = String(brand || 'ICE TEA').toUpperCase().trim().split(/\s+/).slice(0, 3);
    var bodyId = 'chcB' + uid, shadeId = 'chcS' + uid;
    var brandText = '';
    for (var w = 0; w < words.length; w++) {
      brandText += '<text x="52" y="' + (218 + w * 44) + '" font-size="30" font-weight="700" letter-spacing="11" fill="#23262b" font-family="inherit">' + words[w] + '</text>';
    }
    var star = '';
    for (var s = 0; s < 3; s++) {
      star += '<rect x="-2.5" y="-13" width="5" height="26" rx="2.5" fill="' + accent + '" transform="rotate(' + (s * 60) + ')"/>';
    }
    return '<svg viewBox="0 0 240 560" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + bodyId + '" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#666d78"/><stop offset=".13" stop-color="#a7adb6"/>' +
          '<stop offset=".32" stop-color="#e8ebef"/><stop offset=".5" stop-color="#ffffff"/>' +
          '<stop offset=".68" stop-color="#dbdee3"/><stop offset=".87" stop-color="#969ca6"/>' +
          '<stop offset="1" stop-color="#585e68"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + shadeId + '" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="rgba(0,0,0,.45)"/><stop offset=".28" stop-color="rgba(0,0,0,0)"/>' +
          '<stop offset=".72" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.45)"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<ellipse cx="120" cy="34" rx="76" ry="14" fill="#aeb3bc"/>' +
      '<ellipse cx="120" cy="31" rx="76" ry="13" fill="#d9dce1"/>' +
      '<ellipse cx="120" cy="32" rx="60" ry="9" fill="#c0c4cb"/>' +
      '<rect x="105" y="23" width="30" height="9" rx="4.5" fill="#989ea8"/>' +
      '<path d="M46 40 L33 96 Q20 106 20 132 L20 506 Q20 552 66 552 L174 552 Q220 552 220 506 L220 132 Q220 106 207 96 L194 40 Z" fill="url(#' + bodyId + ')"/>' +
      '<path d="M46 40 L33 96 Q20 106 20 132 L20 506 Q20 552 66 552 L174 552 Q220 552 220 506 L220 132 Q220 106 207 96 L194 40 Z" fill="url(#' + shadeId + ')"/>' +
      /* tea-bag icon */
      '<rect x="52" y="130" width="34" height="42" rx="6" fill="none" stroke="' + accent + '" stroke-width="3.5"/>' +
      '<line x1="69" y1="130" x2="69" y2="112" stroke="' + accent + '" stroke-width="3"/>' +
      '<rect x="62" y="102" width="14" height="11" rx="2" fill="none" stroke="' + accent + '" stroke-width="3"/>' +
      /* right column icons: pause / star / equals */
      '<rect x="166" y="122" width="6" height="24" rx="1.5" fill="' + accent + '"/>' +
      '<rect x="177" y="122" width="6" height="24" rx="1.5" fill="' + accent + '"/>' +
      '<g transform="translate(174,196)">' + star + '</g>' +
      '<rect x="163" y="248" width="22" height="6" rx="1.5" fill="' + accent + '"/>' +
      '<rect x="163" y="259" width="22" height="6" rx="1.5" fill="' + accent + '"/>' +
      brandText +
      '<text x="52" y="392" font-size="13" letter-spacing="2.5" fill="#8f959f" font-family="inherit">Flavor</text>' +
      '<text x="52" y="424" font-size="28" font-weight="800" fill="' + accent + '" font-family="inherit">' + (flavor || '') + '</text>' +
      '<text x="52" y="474" font-size="11" letter-spacing="3.5" fill="#767c86" font-family="inherit">NO ADDED SUGAR</text>' +
    '</svg>';
  }

  var POS = ['center', 'right', 'left', 'farright', 'farleft'];

  /* ----- component ----- */

  function CanHero(root) {
    this.root = root;
    this.cans = [].slice.call(root.querySelectorAll('.chc-can'));
    this.titles = [].slice.call(root.querySelectorAll('.chc-title'));
    this.descs = [].slice.call(root.querySelectorAll('.chc-desc'));
    this.bgs = [root.querySelector('.chc-bg-a'), root.querySelector('.chc-bg-b')];
    this.curEl = root.querySelector('.chc-count-cur');
    this.totEl = root.querySelector('.chc-count-total');
    this.n = this.cans.length;
    this.i = (parseInt(root.getAttribute('data-start') || '0', 10) || 0) % Math.max(this.n, 1);
    this.busy = false;
    this.inView = true;
    this.bgFront = 0;

    if (!this.n) return;
    this.build();
    this.bind();

    var self = this;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { self.root.classList.add('is-in'); });
    });
  }

  CanHero.prototype = {

    build: function () {
      var self = this, uid = 0;
      [].forEach.call(this.root.querySelectorAll('.chc-ph'), function (el) {
        el.innerHTML = placeholderSVG(
          el.getAttribute('data-accent'),
          el.getAttribute('data-flavor'),
          el.getAttribute('data-brand'),
          (self.root.id || 'x') + (uid++)
        );
      });

      this.cans.forEach(function (can, k) {
        var slot = self.slotFor(k);
        can._slot = slot;
        can.classList.add('chc-pos-' + slot);
      });
      this.titles.forEach(function (t, k) {
        t.classList.add(k === self.i ? 'is-active' : 'is-exit-r');
      });
      if (this.descs[this.i]) this.descs[this.i].classList.add('is-active');

      this.bgs[0].style.backgroundImage = this.gradientFor(this.i);
      if (this.totEl) this.totEl.textContent = String(this.n);
      if (this.curEl) this.curEl.textContent = String(this.i + 1);
      if (this.n < 2) {
        [].forEach.call(this.root.querySelectorAll('.chc-arrow, .chc-counter'), function (el) {
          el.style.display = 'none';
        });
      }
    },

    gradientFor: function (k) {
      var can = this.cans[k];
      return gradient(
        can.getAttribute('data-glow') || '#1c3a5e',
        can.getAttribute('data-deep') || '#081326'
      );
    },

    slotFor: function (k) {
      var rel = (k - this.i + this.n) % this.n;
      if (rel === 0) return 'center';
      if (rel === 1) return 'right';
      if (rel === this.n - 1) return 'left';
      return rel <= this.n / 2 ? 'farright' : 'farleft';
    },

    setSlot: function (can, slot, animate) {
      POS.forEach(function (p) { can.classList.remove('chc-pos-' + p); });
      if (!animate) can.classList.add('chc-no-trans');
      can.classList.add('chc-pos-' + slot);
      if (!animate) {
        void can.offsetWidth; /* flush so the next class change animates */
        can.classList.remove('chc-no-trans');
      }
      can._slot = slot;
    },

    go: function (dir) {
      if (this.busy || this.n < 2) return;
      this.busy = true;
      var self = this;
      var prev = this.i;
      this.i = (this.i + dir + this.n) % this.n;

      /* cans */
      this.cans.forEach(function (can, k) {
        var oldSlot = can._slot;
        var slot = self.slotFor(k);
        var oldFar = oldSlot.indexOf('far') === 0;
        var nowFar = slot.indexOf('far') === 0;
        if (oldFar && nowFar) {
          self.setSlot(can, slot, false);
        } else if (oldFar) {
          /* entering the stage: snap to the side it should come from, then animate in */
          self.setSlot(can, dir > 0 ? 'farright' : 'farleft', false);
          self.setSlot(can, slot, true);
        } else if (nowFar) {
          /* leaving the stage: always exit through the trailing side */
          self.setSlot(can, dir > 0 ? 'farleft' : 'farright', true);
        } else {
          self.setSlot(can, slot, true);
        }
      });

      /* giant title */
      var tOld = this.titles[prev], tNew = this.titles[this.i];
      tOld.classList.remove('is-active');
      tOld.classList.add(dir > 0 ? 'is-exit-l' : 'is-exit-r');
      tNew.classList.add('chc-no-trans');
      tNew.classList.remove('is-active', 'is-exit-l', 'is-exit-r');
      tNew.classList.add(dir > 0 ? 'is-exit-r' : 'is-exit-l');
      void tNew.offsetWidth;
      tNew.classList.remove('chc-no-trans');
      tNew.classList.remove('is-exit-l', 'is-exit-r');
      tNew.classList.add('is-active');

      /* description + features */
      if (this.descs[prev]) this.descs[prev].classList.remove('is-active');
      if (this.descs[this.i]) this.descs[this.i].classList.add('is-active');

      /* background crossfade */
      var back = 1 - this.bgFront;
      this.bgs[back].style.backgroundImage = this.gradientFor(this.i);
      this.bgs[back].style.opacity = '1';
      this.bgs[this.bgFront].style.opacity = '0';
      this.bgFront = back;

      /* counter roll */
      this.setCounter(this.i + 1);

      clearTimeout(this._busyT);
      this._busyT = setTimeout(function () { self.busy = false; }, SLIDE_MS + 40);
      this.restartAutoplay();
    },

    setCounter: function (num) {
      var el = this.curEl, self = this;
      if (!el) return;
      el.classList.add('chc-roll-out');
      clearTimeout(this._cntT);
      this._cntT = setTimeout(function () {
        el.textContent = String(num);
        el.classList.remove('chc-roll-out');
        el.classList.add('chc-roll-prep');
        void el.offsetWidth;
        el.classList.remove('chc-roll-prep');
      }, 200);
    },

    bind: function () {
      var self = this, root = this.root;

      [].forEach.call(root.querySelectorAll('.chc-next'), function (b) {
        b.addEventListener('click', function () { self.go(1); });
      });
      [].forEach.call(root.querySelectorAll('.chc-prev'), function (b) {
        b.addEventListener('click', function () { self.go(-1); });
      });

      /* swipe */
      root.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button, a')) return;
        self._sx = e.clientX; self._sy = e.clientY; self._sw = true;
      });
      window.addEventListener('pointerup', function (e) {
        if (!self._sw) return;
        self._sw = false;
        var dx = e.clientX - self._sx, dy = e.clientY - self._sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) self.go(dx < 0 ? 1 : -1);
      });

      /* arrow keys while the hero is on screen */
      document.addEventListener('keydown', function (e) {
        if (!self.inView) return;
        if (e.key === 'ArrowRight') self.go(1);
        else if (e.key === 'ArrowLeft') self.go(-1);
      });

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          self.inView = entries[0].isIntersecting;
          self.restartAutoplay();
        }, { threshold: 0.35 }).observe(root);
      }

      /* optional autoplay */
      this.autoplayMs = parseInt(root.getAttribute('data-autoplay') || '0', 10) || 0;
      root.addEventListener('pointerenter', function () { self.hover = true; });
      root.addEventListener('pointerleave', function () { self.hover = false; });
      this.restartAutoplay();
    },

    restartAutoplay: function () {
      var self = this;
      clearInterval(this._apT);
      if (!this.autoplayMs || this.n < 2) return;
      this._apT = setInterval(function () {
        if (self.inView && !self.hover && !document.hidden) self.go(1);
      }, Math.max(this.autoplayMs, 2500));
    }
  };

  function init() {
    [].forEach.call(document.querySelectorAll('[data-can-hero]'), function (el) {
      if (!el._canHero) el._canHero = new CanHero(el);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* re-init when Shopify theme editor re-renders the section */
  document.addEventListener('shopify:section:load', init);
})();
