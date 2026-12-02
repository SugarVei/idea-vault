/* Dala homepage choreography and WebGL shaders, adapted for static paths and offline playback. */
(self.webpackChunkunseen=self.webpackChunkunseen||[]).push([[156], {
    2601: function (e, t, n) {
      "use strict";
      (n(3948), n(285));
      var i = n(1138),
        r = n(7542),
        o = n.n(r);
      const s = window.navigator.userAgent,
        a = o()(s),
        l = s.match(/(iPad)/) || ("MacIntel" === navigator.platform && navigator.maxTouchPoints > 1);
      var u = {
        html: document.documentElement,
        body: document.body,
        window: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio },
        mq: {
          smMax: window.matchMedia("(max-width: 767px)"),
          xs: window.matchMedia("(min-width: 415px)"),
          sm: window.matchMedia("(min-width: 768px)"),
          md: window.matchMedia("(min-width: 1024px)"),
          lg: window.matchMedia("(min-width: 1366px)"),
          xlg: window.matchMedia("(min-width: 1921px)"),
          "4k": window.matchMedia("(min-width: 3840px)"),
        },
        pointer: { default: new i.F(), gl: new i.F(), glNormalized: new i.F(), isDragging: !1 },
        components: {},
        keys: { UP: 38, DOWN: 40, ENTER: 13, ESC: 27, HOME: 36, END: 35 },
        cookieNoticeAccepted: !1,
        sectionName: "home",
        sectionIndex: 0,
        sectionProgress: 0,
        isTablet: l,
        isMobile: a.features.mobile && !l,
        isDesktop: !a.features.mobile && !l,
        ASS: null,
        AssetLoader: null,
        enableLogs: new URLSearchParams(window.location.search).has("logs"),
      };
      function c() {
        if (!(this instanceof c)) return new c();
        ((this.size = 0),
          (this.uid = 0),
          (this.selectors = []),
          (this.selectorObjects = {}),
          (this.indexes = Object.create(this.indexes)),
          (this.activeIndexes = []));
      }
      var h = window.document.documentElement,
        d =
          h.matches ||
          h.webkitMatchesSelector ||
          h.mozMatchesSelector ||
          h.oMatchesSelector ||
          h.msMatchesSelector;
      ((c.prototype.matchesSelector = function (e, t) {
        return d.call(e, t);
      }),
        (c.prototype.querySelectorAll = function (e, t) {
          return t.querySelectorAll(e);
        }),
        (c.prototype.indexes = []));
      var f = /^#((?:[\w\u00c0-\uFFFF\-]|\\.)+)/g;
      c.prototype.indexes.push({
        name: "ID",
        selector: function (e) {
          var t;
          if ((t = e.match(f))) return t[0].slice(1);
        },
        element: function (e) {
          if (e.id) return [e.id];
        },
      });
      var m = /^\.((?:[\w\u00c0-\uFFFF\-]|\\.)+)/g;
      c.prototype.indexes.push({
        name: "CLASS",
        selector: function (e) {
          var t;
          if ((t = e.match(m))) return t[0].slice(1);
        },
        element: function (e) {
          var t = e.className;
          if (t) {
            if ("string" == typeof t) return t.split(/\s/);
            if ("object" == typeof t && "baseVal" in t) return t.baseVal.split(/\s/);
          }
        },
      });
      var p,
        v = /^((?:[\w\u00c0-\uFFFF\-]|\\.)+)/g;
      (c.prototype.indexes.push({
        name: "TAG",
        selector: function (e) {
          var t;
          if ((t = e.match(v))) return t[0].toUpperCase();
        },
        element: function (e) {
          return [e.nodeName.toUpperCase()];
        },
      }),
        (c.prototype.indexes.default = {
          name: "UNIVERSAL",
          selector: function () {
            return !0;
          },
          element: function () {
            return [!0];
          },
        }),
        (p =
          "function" == typeof window.Map
            ? window.Map
            : (function () {
                function e() {
                  this.map = {};
                }
                return (
                  (e.prototype.get = function (e) {
                    return this.map[e + " "];
                  }),
                  (e.prototype.set = function (e, t) {
                    this.map[e + " "] = t;
                  }),
                  e
                );
              })()));
      var g =
        /((?:\((?:\([^()]+\)|[^()]+)+\)|\[(?:\[[^\[\]]*\]|['"][^'"]*['"]|[^\[\]'"]+)+\]|\\.|[^ >+~,(\[\\]+)+|[>+~])(\s*,\s*)?((?:.|\r|\n)*)/g;
      function x(e, t) {
        var n,
          i,
          r,
          o,
          s,
          a,
          l = (e = e.slice(0).concat(e.default)).length,
          u = t,
          c = [];
        do {
          if ((g.exec(""), (r = g.exec(u)) && ((u = r[3]), r[2] || !u)))
            for (n = 0; n < l; n++)
              if ((s = (a = e[n]).selector(r[1]))) {
                for (i = c.length, o = !1; i--; )
                  if (c[i].index === a && c[i].key === s) {
                    o = !0;
                    break;
                  }
                o || c.push({ index: a, key: s });
                break;
              }
        } while (r);
        return c;
      }
      function y(e, t) {
        var n, i, r;
        for (n = 0, i = e.length; n < i; n++) if (((r = e[n]), t.isPrototypeOf(r))) return r;
      }
      function D(e, t) {
        return e.id - t.id;
      }
      ((c.prototype.logDefaultIndexUsed = function () {}),
        (c.prototype.add = function (e, t) {
          var n,
            i,
            r,
            o,
            s,
            a,
            l,
            u,
            c = this.activeIndexes,
            h = this.selectors,
            d = this.selectorObjects;
          if ("string" == typeof e) {
            for (
              d[(n = { id: this.uid++, selector: e, data: t }).id] = n, l = x(this.indexes, e), i = 0;
              i < l.length;
              i++
            )
              ((o = (u = l[i]).key),
                (s = y(c, (r = u.index))) || (((s = Object.create(r)).map = new p()), c.push(s)),
                r === this.indexes.default && this.logDefaultIndexUsed(n),
                (a = s.map.get(o)) || ((a = []), s.map.set(o, a)),
                a.push(n));
            (this.size++, h.push(e));
          }
        }),
        (c.prototype.remove = function (e, t) {
          if ("string" == typeof e) {
            var n,
              i,
              r,
              o,
              s,
              a,
              l,
              u,
              c = this.activeIndexes,
              h = (this.selectors = []),
              d = this.selectorObjects,
              f = {},
              m = 1 === arguments.length;
            for (n = x(this.indexes, e), r = 0; r < n.length; r++)
              for (i = n[r], o = c.length; o--; )
                if (((a = c[o]), i.index.isPrototypeOf(a))) {
                  if ((l = a.map.get(i.key)))
                    for (s = l.length; s--; )
                      (u = l[s]).selector !== e || (!m && u.data !== t) || (l.splice(s, 1), (f[u.id] = !0));
                  break;
                }
            for (r in f) (delete d[r], this.size--);
            for (r in d) h.push(d[r].selector);
          }
        }),
        (c.prototype.queryAll = function (e) {
          if (!this.selectors.length) return [];
          var t,
            n,
            i,
            r,
            o,
            s,
            a,
            l,
            u = {},
            c = [],
            h = this.querySelectorAll(this.selectors.join(", "), e);
          for (t = 0, i = h.length; t < i; t++)
            for (o = h[t], n = 0, r = (s = this.matches(o)).length; n < r; n++)
              (u[(l = s[n]).id]
                ? (a = u[l.id])
                : ((a = { id: l.id, selector: l.selector, data: l.data, elements: [] }),
                  (u[l.id] = a),
                  c.push(a)),
                a.elements.push(o));
          return c.sort(D);
        }),
        (c.prototype.matches = function (e) {
          if (!e) return [];
          var t,
            n,
            i,
            r,
            o,
            s,
            a,
            l,
            u,
            c,
            h,
            d = this.activeIndexes,
            f = {},
            m = [];
          for (t = 0, r = d.length; t < r; t++)
            if ((l = (a = d[t]).element(e)))
              for (n = 0, o = l.length; n < o; n++)
                if ((u = a.map.get(l[n])))
                  for (i = 0, s = u.length; i < s; i++)
                    !f[(h = (c = u[i]).id)] &&
                      this.matchesSelector(e, c.selector) &&
                      ((f[h] = !0), m.push(c));
          return m.sort(D);
        }));
      const b = {},
        _ = {},
        w = ["mouseenter", "mouseleave", "pointerenter", "pointerleave"];
      function S(e) {
        void 0 === _[e] && (_[e] = []);
      }
      function E(e) {
        return "string" == typeof e ? document.querySelectorAll(e) : e;
      }
      function P(e) {
        let t = (function (e, t) {
          const n = [];
          let i = t;
          do {
            if (1 !== i.nodeType) break;
            const t = e.matches(i);
            t.length && n.push({ delegatedTarget: i, stack: t });
          } while ((i = i.parentElement));
          return n;
        })(b[e.type], e.target);
        if (t.length)
          for (let n = 0; n < t.length; n++)
            for (let i = 0; i < t[n].stack.length; i++)
              -1 !== w.indexOf(e.type)
                ? (C(e, t[n].delegatedTarget), e.target === t[n].delegatedTarget && t[n].stack[i].data(e))
                : (C(e, t[n].delegatedTarget), t[n].stack[i].data(e));
      }
      function C(e, t) {
        Object.defineProperty(e, "currentTarget", { configurable: !0, enumerable: !0, get: () => t });
      }
      function T(e) {
        return JSON.parse(JSON.stringify(e));
      }
      var F = new (class {
        bindAll(e, t) {
          void 0 === t && (t = Object.getOwnPropertyNames(Object.getPrototypeOf(e)));
          for (let n = 0; n < t.length; n++) e[t[n]] = e[t[n]].bind(e);
        }
        on(e, t, n, i) {
          const r = e.split(" ");
          for (let e = 0; e < r.length; e++)
            if ("function" != typeof t || void 0 !== n)
              if ((t.nodeType && 1 === t.nodeType) || t === window || t === document)
                t.addEventListener(r[e], n, i);
              else {
                t = E(t);
                for (let o = 0; o < t.length; o++) t[o].addEventListener(r[e], n, i);
              }
            else (S(r[e]), _[r[e]].push(t));
        }
        delegate(e, t, n) {
          const i = e.split(" ");
          for (let e = 0; e < i.length; e++) {
            let r = b[i[e]];
            (void 0 === r &&
              ((r = new c()),
              (b[i[e]] = r),
              -1 !== w.indexOf(i[e])
                ? document.addEventListener(i[e], P, !0)
                : document.addEventListener(i[e], P)),
              r.add(t, n));
          }
        }
        off(e, t, n, i) {
          const r = e.split(" ");
          for (let e = 0; e < r.length; e++) {
            if (void 0 === t) {
              _[r[e]] = [];
              continue;
            }
            if ("function" == typeof t) {
              S(r[e]);
              for (let n = 0; n < _[r[e]].length; n++) _[r[e]][n] === t && _[r[e]].splice(n, 1);
              continue;
            }
            const o = b[r[e]];
            if (void 0 === o || (o.remove(t, n), 0 !== o.size))
              if (void 0 === t.removeEventListener) {
                t = E(t);
                for (let o = 0; o < t.length; o++) t[o].removeEventListener(r[e], n, i);
              } else t.removeEventListener(r[e], n, i);
            else
              (delete b[r[e]],
                -1 !== w.indexOf(r[e])
                  ? document.removeEventListener(r[e], P, !0)
                  : document.removeEventListener(r[e], P));
          }
        }
        emit(e, ...t) {
          !(function (e, t) {
            if (_[e]) for (let n = 0; n < _[e].length; n++) _[e][n](...t);
          })(e, t);
        }
        debugDelegated() {
          return T(b);
        }
        debugBus() {
          return T(_);
        }
      })();
      var A = { p8: window.gsap, ZP: window.gsap };
      function M(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class O {
        static detectTouchDevice() {
          "ontouchstart" in document.documentElement && ((u.isTouch = !0), u.html.classList.add("is-touch"));
        }
        static enableMousemove() {
          void 0 === O.enabled.mousemove &&
            ((O.enabled.mousemove = !0),
            F.on("mousemove touchmove", window, O.handleMousemove, { passive: !0 }));
        }
        static enableResize(e = !1) {
          void 0 === O.enabled.resize &&
            ((O.enabled.resize = !0),
            e
              ? F.on(
                  "resize",
                  window,
                  (function (e, t) {
                    let n = null;
                    return function () {
                      clearTimeout(n);
                      const i = arguments,
                        r = this;
                      n = setTimeout(function () {
                        e.apply(r, i);
                      }, t);
                    };
                  })((e) => O.handleResize(e), e),
                )
              : F.on("resize", window, O.handleResize));
        }
        static enableRAF(e = !1) {
          void 0 === O.enabled.raf &&
            ((O.enabled.raf = !0),
            e
              ? ((O.currentRafId = null), A.ZP.ticker.add(O.handleRaf))
              : (O.currentRafId = window.requestAnimationFrame(O.handleRaf)));
        }
        static enableDrag() {
          void 0 === O.enabled.drag &&
            ((O.enabled.drag = !0),
            F.on("mousedown touchstart", window, O.handleMousedown),
            F.on("mouseup touchend", window, O.handleMouseup));
        }
        static handleMousemove(e) {
          if (
            ((u.pointer.default.x = e.changedTouches ? e.changedTouches[0].clientX : e.clientX),
            (u.pointer.default.y = e.changedTouches ? e.changedTouches[0].clientY : e.clientY),
            u.pointer.gl.set(u.pointer.default.x - u.window.w / 2, -u.pointer.default.y + u.window.h / 2),
            u.pointer.glNormalized.set(
              (u.pointer.default.x / u.window.w) * 2 - 1,
              (-u.pointer.default.y / u.window.h) * 2 + 1,
            ),
            e.changedTouches ? F.emit(O.TOUCHMOVE, e) : F.emit(O.MOUSEMOVE, e),
            u.pointer.isDragging)
          ) {
            const t = {
              deltaX: u.pointer.default.x - O.dragInfo.px,
              deltaY: u.pointer.default.y - O.dragInfo.py,
              startX: O.dragInfo.x,
              startY: O.dragInfo.y,
            };
            (F.emit(e.changedTouches ? O.TOUCHDRAG : O.MOUSEDRAG, e, t),
              (O.dragInfo.px = u.pointer.default.x),
              (O.dragInfo.py = u.pointer.default.y));
          }
        }
        static handleMousedown(e) {
          (O.handleMousemove(e),
            (u.pointer.isDragging = !0),
            (O.dragInfo.x = O.dragInfo.px = u.pointer.default.x),
            (O.dragInfo.y = O.dragInfo.py = u.pointer.default.y),
            F.emit(O.POINTERDOWN, e));
        }
        static handleMouseup(e) {
          ((u.pointer.isDragging = !1),
            O.handleMousemove(e),
            (O.dragInfo = { x: 0, y: 0, px: 0, py: 0 }),
            F.emit(O.POINTERUP, e));
        }
        static handleResize(e) {
          ((u.window.w = window.innerWidth),
            (u.window.h = window.innerHeight),
            u.html.style.setProperty("--vh", "".concat(0.01 * u.window.h, "px")),
            F.emit(O.RESIZE, e));
        }
        static handleRaf(e) {
          ((O.previousTime = O.currentTime),
            (O.currentTime = e),
            (O.deltaTime = O.currentTime - O.previousTime),
            F.emit(O.RAF, e),
            null !== O.currentRafId && (O.currentRafId = window.requestAnimationFrame(O.handleRaf)));
        }
      }
      (M(O, "MOUSEMOVE", "global:mousemove"),
        M(O, "TOUCHMOVE", "global:touchmove"),
        M(O, "MOUSEDRAG", "global:mousedrag"),
        M(O, "TOUCHDRAG", "global:touchdrag"),
        M(O, "POINTERMOVE", "".concat(O.MOUSEMOVE, " ").concat(O.TOUCHMOVE)),
        M(O, "POINTERDRAG", "".concat(O.TOUCHDRAG, " ").concat(O.MOUSEDRAG)),
        M(O, "POINTERDOWN", "global:pointerdown"),
        M(O, "POINTERUP", "global:pointerup"),
        M(O, "RAF", "global:raf"),
        M(O, "RESIZE", "global:resize"),
        M(O, "currentRafId", null),
        M(O, "currentTime", null),
        M(O, "previousTime", null),
        M(O, "deltaTime", null),
        M(O, "enabled", {}),
        M(O, "dragInfo", { x: 0, y: 0, px: 0, py: 0 }));
      class L {
        constructor() {
          var e, t, n;
          ((n = (e) => {
            let t = 0;
            const n = this.callbacks.length;
            for (; t < n; t++) this.callbacks[t].cb(e);
          }),
            (t = "fire") in (e = this)
              ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
              : (e[t] = n),
            (this.callbacks = []),
            F.on("global:raf", this.fire));
        }
        add(e, t) {
          (this.callbacks.push({ index: t, cb: e }), this.callbacks.sort(this.sort));
        }
        remove(e) {
          for (let t = 0; t < this.callbacks.length; t++)
            this.callbacks[t].cb === e && this.callbacks.splice(t, 1);
        }
        sort(e, t) {
          return e.index > t.index ? 1 : -1;
        }
      }
      var I = n(4212),
        R = n.n(I);
      function k(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class z {
        static withScrollTrigger(e, t) {
          return (
            (this.scrollTrigger = e),
            this.gsap || (this.gsap = t),
            this.gsap && this.gsap.registerPlugin(e),
            this
          );
        }
        static useGsapRaf(e) {
          return ((this.params.disableRaf = !0), (this.usesGsapRaf = !0), this.gsap || (this.gsap = e), this);
        }
        static config(e) {
          return (Object.assign(this.params, e), this);
        }
        static create() {
          void 0 === this.params.disableResize &&
            (O.enabled.resize || this.scrollTrigger) &&
            (this.params.disableResize = !0);
          const e = new (R())(this.params);
          return (
            this.usesGsapRaf && this.gsap.ticker.add(e.update),
            !0 === this.params.disableResize &&
              O.enabled.resize &&
              !this.scrollTrigger &&
              F.on(O.RESIZE, () => {
                e.resize({ width: u.window.w, height: u.window.h });
              }),
            this.scrollTrigger && this.configureScrollTrigger(e),
            e
          );
        }
        static configureScrollTrigger(e) {
          (this.scrollTrigger.addEventListener("refresh", () => {
            e.resize({ width: u.window.w, height: u.window.h });
          }),
            this.scrollTrigger.defaults({ scroller: e.containerElement }),
            this.scrollTrigger.scrollerProxy(e.containerElement, {
              scrollTop(t) {
                return arguments.length ? e.scrollTo(t) : e.currentPos;
              },
              getBoundingClientRect: () => ({ top: 0, left: 0, width: u.window.w, height: u.window.h }),
            }));
        }
      }
      (k(z, "params", {}), k(z, "gsap", null), k(z, "usesGsapRaf", !1), k(z, "scrollTrigger", null));
      var U = { Z: window.ScrollTrigger };
      var le = window.SplitText;
      function ue(e, t = document) {
        const n = t.querySelectorAll(e);
        return Array.prototype.slice.call(n);
      }
      function ce(e, t) {
        var n = Object.keys(e);
        if (Object.getOwnPropertySymbols) {
          var i = Object.getOwnPropertySymbols(e);
          (t &&
            (i = i.filter(function (t) {
              return Object.getOwnPropertyDescriptor(e, t).enumerable;
            })),
            n.push.apply(n, i));
        }
        return n;
      }
      function he(e) {
        for (var t = 1; t < arguments.length; t++) {
          var n = null != arguments[t] ? arguments[t] : {};
          t % 2
            ? ce(Object(n), !0).forEach(function (t) {
                de(e, t, n[t]);
              })
            : Object.getOwnPropertyDescriptors
              ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n))
              : ce(Object(n)).forEach(function (t) {
                  Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
                });
        }
        return e;
      }
      function de(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      function fe(e, t) {
        var n = Object.keys(e);
        if (Object.getOwnPropertySymbols) {
          var i = Object.getOwnPropertySymbols(e);
          (t &&
            (i = i.filter(function (t) {
              return Object.getOwnPropertyDescriptor(e, t).enumerable;
            })),
            n.push.apply(n, i));
        }
        return n;
      }
      function me(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      var pe = {
        splitCharsWipeUpIn: {
          name: "splitCharsWipeUpIn",
          extendTimeline: !0,
          effect: (e, t) => {
            const n = [],
              i = [];
            if (t.children) {
              for (let r = 0; r < e.length; r++) {
                const o = new le(e[r].querySelectorAll(t.children), {
                  type: "lines",
                  linesClass: "split-line js-split-line",
                });
                (n.push(o), i.push(o.lines));
              }
              delete t.children;
            } else {
              const t = new le(e, { type: "lines", linesClass: "split-line js-split-line" });
              (n.push(t), i.push(t.lines));
            }
            const r = [];
            for (let e = 0; e < i.length; e++)
              for (let t = 0; t < i[e].length; t++) {
                const n = i[e][t].innerHTML,
                  o = document.createElement("div");
                ((o.innerHTML = n),
                  (i[e][t].style.overflow = "hidden"),
                  (i[e][t].innerHTML = ""),
                  i[e][t].appendChild(o),
                  r.push(o));
              }
            const o = [],
              s = [],
              a = [];
            for (let e = 0; e < i[0].length; e++) {
              const t = new le(i[e], { type: "chars", charsClass: "js-chars" });
              (n.push(t), o.push(t.chars));
              const r = ue(".js-chars", i[0][e]);
              let a;
              ((a = e > 0 ? r.length + s[e - 1] : r.length), s.push(a));
            }
            ((t.duration = t.duration || 1.5), (t.delay = t.delay || 0));
            for (let e = 0; e < o[0].length; e++) {
              const n = e + 1,
                i = s.reduce(function (e, t) {
                  return e >= n ? e : t;
                }),
                r = 0.035 * s.indexOf(i) + 0.025 * e + t.delay;
              a.push(r);
            }
            return A.ZP.from(
              o[0],
              he(
                he({}, t),
                {},
                {
                  stagger: function (e) {
                    return a[e];
                  },
                },
              ),
            );
          },
          defaults: { y: "100%", ease: "expo.out" },
        },
        splitTextRotateIn: {
          name: "splitTextRotateIn",
          extendTimeline: !0,
          effect: (e, t) => {
            const n = [],
              i = [];
            if (t.children) {
              for (let r = 0; r < e.length; r++) {
                const o = new le(e[r].querySelectorAll(t.children), { type: "lines" });
                (n.push(o), i.push(o.lines));
              }
              delete t.children;
            } else {
              const t = new le(e, { type: "lines" });
              (n.push(t), i.push(t.lines));
            }
            const r = [];
            for (let e = 0; e < i.length; e++)
              for (let t = 0; t < i[e].length; t++) {
                const n = i[e][t].innerHTML,
                  o = document.createElement("div");
                ((o.innerHTML = n),
                  (i[e][t].style.overflow = "hidden"),
                  (i[e][t].innerHTML = ""),
                  i[e][t].appendChild(o),
                  r.push(o));
              }
            const o = A.ZP.from(
              r,
              (function (e) {
                for (var t = 1; t < arguments.length; t++) {
                  var n = null != arguments[t] ? arguments[t] : {};
                  t % 2
                    ? fe(Object(n), !0).forEach(function (t) {
                        me(e, t, n[t]);
                      })
                    : Object.getOwnPropertyDescriptors
                      ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n))
                      : fe(Object(n)).forEach(function (t) {
                          Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
                        });
                }
                return e;
              })({ rotate: t.rotation }, t),
            );
            return (
              (o._onResize = () => {
                for (let e = 0; e < n.length; e++) n[e].revert();
              }),
              o
            );
          },
          defaults: {
            duration: 1.5,
            y: "120%",
            transformOrigin: "0 0",
            stagger: { each: 0.1, ease: "power1.in" },
            ease: "power3.out",
          },
          resize: !0,
        },
      };
      function ve(e) {
        return Function('"use strict";return (' + e + ")")();
      }
      var ge = n(2043);
      function xe(e, t) {
        var n = Object.keys(e);
        if (Object.getOwnPropertySymbols) {
          var i = Object.getOwnPropertySymbols(e);
          (t &&
            (i = i.filter(function (t) {
              return Object.getOwnPropertyDescriptor(e, t).enumerable;
            })),
            n.push.apply(n, i));
        }
        return n;
      }
      function ye(e) {
        for (var t = 1; t < arguments.length; t++) {
          var n = null != arguments[t] ? arguments[t] : {};
          t % 2
            ? xe(Object(n), !0).forEach(function (t) {
                De(e, t, n[t]);
              })
            : Object.getOwnPropertyDescriptors
              ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n))
              : xe(Object(n)).forEach(function (t) {
                  Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
                });
        }
        return e;
      }
      function De(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class be {
        constructor() {
          (De(this, "onResize", () => {
            for (let e = 0; e < this.resizeTweens.length; e++) {
              const t = this.resizeTweens[e].tween.progress();
              (this.resizeTweens[e].tween.scrollTrigger && this.resizeTweens[e].tween.scrollTrigger.kill(),
                this.resizeTweens[e].tween.kill(),
                this.resizeTweens[e].tween._onResize && this.resizeTweens[e].tween._onResize(),
                0 === t &&
                  (this.resizeTweens[e].tween = A.ZP.effects[this.resizeTweens[e].preset](
                    this.resizeTweens[e].tweenEl,
                    ye({}, this.resizeTweens[e].from),
                  )));
            }
          }),
            (this.fromAttr = "animate-from"),
            (this.toAttr = "animate-to"),
            (this.mqAttr = "animate-mq"),
            (this.els = []),
            (this.resizeTweens = []),
            (this.mirrorGlProps = {
              x: "position.x",
              y: "position.y",
              z: "position.z",
              rotationX: "rotation.x",
              rotationY: "rotation.y",
              rotationZ: "rotation.z",
            }),
            F.on(O.RESIZE, this.onResize),
            this.registerGsapPlugins(),
            this.registerGsapEffects());
        }
        build() {
          const e = document.querySelectorAll("[".concat(this.fromAttr, "], [").concat(this.toAttr, "]")),
            t = e.length;
          for (let n = 0; n < t; n++) {
            if (
              e[n].attributes[this.mqAttr] &&
              "" !== e[n].attributes[this.mqAttr].value &&
              !u.mq[e[n].attributes[this.mqAttr].value].matches
            )
              continue;
            if (
              e[n].attributes[this.fromAttr] &&
              "" === e[n].attributes[this.fromAttr].value &&
              e[n].attributes[this.toAttr] &&
              "" === e[n].attributes[this.toAttr].value
            )
              continue;
            let t = { uniforms: {} };
            const i = {
                ease: "none",
                duration: 1.5,
                scrollTrigger: { trigger: e[n], horizontal: u.ASS.isHorizontal, once: !0 },
              },
              r = e[n].getBoundingClientRect();
            let o,
              s = e[n],
              a = !1,
              l = !1;
            if (
              e[n].attributes[this.fromAttr] &&
              ((a = ve("{".concat(e[n].attributes[this.fromAttr].value, "}"))),
              e[n].hasAttribute("dom2webgl"))
            ) {
              const e = this.parseGlPropsFrom(a, t, r);
              ((a = e.from), (t = e.glProps));
            }
            if (
              (e[n].attributes[this.toAttr] &&
                ((l = ye(ye({}, i), ve("{".concat(e[n].attributes[this.toAttr].value, "}")))),
                e[n].hasAttribute("dom2webgl") && (l = this.parseGlPropsTo(l, r))),
              (l.stagger || a.stagger) && (s = e[n].children),
              (i.scrollTrigger = Object.assign(i.scrollTrigger, a.scrollTrigger)),
              delete a.scrollTrigger,
              !s.length &&
                s.hasAttribute("dom2webgl") &&
                (s._glProps || (s._glProps = t),
                i.scrollTrigger.pin &&
                  (this.updateGlPropsPinPos(i, s),
                  (i.scrollTrigger.onUpdate = () => {
                    this.updateGlPropsPinPos(i, s);
                  }))),
              a && a.preset)
            ) {
              const e = a.preset;
              (delete a.preset,
                pe[e].defaults.scrollTrigger &&
                  (i.scrollTrigger = Object.assign(i.scrollTrigger, pe[e].defaults.scrollTrigger)),
                (a.scrollTrigger = i.scrollTrigger));
              const t = ye({}, a);
              ((o = A.ZP.effects[e](s, a)),
                pe[e].resize && this.resizeTweens.push({ tween: o, preset: e, tweenEl: s, from: t }));
            } else
              a && l
                ? ((l = Object.assign(i, l)), (o = A.ZP.fromTo(s, a, l)))
                : !l && a
                  ? ((a = Object.assign(i, a)), (o = A.ZP.from(s, a)))
                  : ((l = Object.assign(i, l)), (o = A.ZP.to(s, l)));
            (o.scrollTrigger && o.scrollTrigger.disable(), o.pause(), this.els.push({ el: e[n], tween: o }));
          }
        }
        enable() {
          for (let e = 0; e < this.els.length; e++)
            this.els[e].tween.scrollTrigger &&
              (this.els[e].tween.scrollTrigger.enable(),
              this.els[e].tween.scrollTrigger &&
                this.els[e].tween.scrollTrigger.isActive &&
                !this.els[e].tween.scrollTrigger.vars.scrub &&
                this.els[e].tween.restart(!0));
        }
        parseGlPropsFrom(e, t, n) {
          ((e.glProps = {}),
            Object.prototype.hasOwnProperty.call(e, "uniforms") &&
              ((e.glProps.uniforms = ye({}, e.uniforms)),
              (t.uniforms = ye({}, e.uniforms)),
              delete e.uniforms));
          for (const i in e)
            if (Object.prototype.hasOwnProperty.call(this.mirrorGlProps, i)) {
              const r = this.parseMirroredValue(i, e[i], n);
              ((e.glProps[this.mirrorGlProps[i]] = r), (t[this.mirrorGlProps[i]] = r));
            }
          return { from: e, glProps: t };
        }
        parseGlPropsTo(e, t) {
          ((e.glProps = {}),
            Object.prototype.hasOwnProperty.call(e, "uniforms") &&
              ((e.glProps.uniforms = ye({}, e.uniforms)), delete e.uniforms));
          for (const n in e)
            if (Object.prototype.hasOwnProperty.call(this.mirrorGlProps, n)) {
              const i = this.parseMirroredValue(n, e[n], t);
              e.glProps[this.mirrorGlProps[n]] = i;
            }
          return e;
        }
        parseMirroredValue(e, t, n) {
          if ("string" == typeof t && t.includes("%")) {
            t = ("x" === e ? n.width : n.height) * parseFloat(t) * 0.01;
          }
          return (e.includes("rotation") && (t = ge.Id(t)), t);
        }
        updateGlPropsPinPos(e, t) {
          e.scrollTrigger.horizontal
            ? (t._glProps["position.x"] = A.ZP.getProperty(t, "x"))
            : (t._glProps["position.y"] = A.ZP.getProperty(t, "y"));
        }
        registerGsapEffects() {
          for (const e in pe) A.ZP.registerEffect(pe[e]);
        }
        registerGsapPlugins() {
          (A.ZP.registerPlugin(U.Z),
            A.ZP.registerPlugin({
              name: "glProps",
              init(e, t) {
                for (const n in t)
                  if ("object" != typeof t[n]) this.add(e._glProps, n, e._glProps[n], t[n]);
                  else
                    for (const i in t[n])
                      (this.add(e._glProps[n], i, e._glProps[n][i], t[n][i]), this._props.push(i));
              },
            }));
        }
        destroy() {
          for (let e = 0; e < this.els.length; e++)
            (this.els[e].tween.scrollTrigger && this.els[e].tween.scrollTrigger.kill(!1),
              this.els[e].tween && this.els[e].tween.kill());
          ((this.els = []), (this.resizeTweens = []));
        }
      }
      var _e = n(3360),
        we = n(9398),
        Se = n(2854),
        Ee = n(5643),
        Pe = n(3278);
      function Ce(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class Te {
        constructor(e = "AssetsProgress") {
          (Ce(this, "load", ({ element: e = document.body, progress: t = !0 } = {}) => {
            e && ((this.element = e), this.addFonts(), this.addMedia());
            let n = 0;
            if (t)
              for (let e = 0; e < this.promisesToLoad.length; e++)
                this.promisesToLoad[e].then(() => {
                  (n++, this.progressCallback((100 * n) / this.promisesToLoad.length));
                });
            return (
              (this.loaded = new Promise((e) => {
                Promise.all(this.promisesToLoad).then(() => {
                  (this.reset(), e());
                });
              })),
              this.loaded
            );
          }),
            Ce(this, "progressCallback", (e) => {
              F.emit(this.progressEventName, { percent: Math.ceil(e) });
            }),
            Ce(this, "add", (e) => (this.promisesToLoad.push(e), e)),
            Ce(this, "addMedia", () => {
              const e = this.element.querySelectorAll('img:not([loading="lazy"])');
              for (let t = 0; t < e.length; t++) this.addImage(e[t]);
              const t = this.element.querySelectorAll("video:not([lazy])");
              for (let e = 0; e < t.length; e++)
                this.add(
                  new Promise((n) => {
                    ((t[e].crossOrigin = ""),
                      t[e].addEventListener("canplaythrough", function i() {
                        (t[e].removeEventListener("canplaythrough", i),
                          t[e].addEventListener("timeupdate", function i() {
                            (t[e].removeEventListener("timeupdate", i), t[e].pause(), n());
                          }));
                      }),
                      t[e].addEventListener("error", n),
                      "" === t[e].src && t[e].dataset.src && (t[e].src = t[e].dataset.src),
                      t[e].load(),
                      t[e].play());
                  }),
                );
            }),
            Ce(this, "addFonts", () => {
              (document.fonts && this.add(document.fonts.ready),
                !this.fontsLoaded &&
                  window.Typekit &&
                  this.add(
                    new Promise((e) => {
                      window.Typekit.load({
                        active: () => {
                          ((this.fontsLoaded = !0), e());
                        },
                      });
                    }),
                  ));
            }),
            Ce(
              this,
              "loadJson",
              (e) => (
                this.jsons[e] ||
                  (this.jsons[e] = this.add(
                    new Promise((t, n) => {
                      fetch(e, { headers: { "Content-Type": "application/json" } }).then((n) => {
                        if (!n.ok) throw new Error("Network response was not ok for request: ", e);
                        t(n.json());
                      }, n);
                    }),
                  )),
                this.jsons[e]
              ),
            ),
            Ce(
              this,
              "loadGltf",
              (e) => (
                this.gltfs[e] ||
                  (this.gltfs[e] = this.add(
                    new Promise((t, n) => {
                      u.TaskScheduler.enqueueTask(() => {
                        this.gltfLoader.load(
                          e,
                          (e) => {
                            t(e);
                          },
                          void 0,
                          n,
                        );
                      });
                    }),
                  )),
                this.gltfs[e]
              ),
            ),
            Ce(
              this,
              "loadTexture",
              (e) => (
                this.textures[e] ||
                  (this.textures[e] = this.add(
                    new Promise((t, n) => {
                      this.textureLoader.load(
                        e,
                        (e) => {
                          u.TaskScheduler.enqueueTask(() => {
                            t(u.Gl.generateTexture(e));
                          });
                        },
                        void 0,
                        n,
                      );
                    }),
                  )),
                this.textures[e]
              ),
            ),
            Ce(this, "reset", () => {
              this.promisesToLoad = [];
            }),
            (this.promisesToLoad = []),
            (this.fontsLoaded = !1),
            (this.loaded = !1),
            (this.progressEventName = e),
            (this.jsons = {}),
            (this.gltfs = {}),
            (this.textures = {}),
            (this.ktxTextures = {}),
            (this.textureLoader = new Pe.d()),
            (this.ktxLoader = new Ee.a()),
            this.ktxLoader.setTranscoderPath("".concat(u.assetsUrl, "basis/")),
            (this.exrLoader = new _e.I()),
            (this.gltfLoader = new we.E()),
            (this.dracoLoader = new Se._()),
            this.dracoLoader.setDecoderPath("".concat(u.assetsUrl, "draco/")),
            this.gltfLoader.setDRACOLoader(this.dracoLoader));
        }
        addImage(e) {
          return this.add(
            new Promise((t) => {
              e.complete && 0 !== e.naturalWidth
                ? t(e)
                : (e.addEventListener("load", () => {
                    t(e);
                  }),
                  e.addEventListener("error", () => {
                    t(e);
                  }));
            }),
          );
        }
        loadKtxTexture(e) {
          return (
            this.ktxTextures[e] ||
              (this.ktxTextures[e] = this.add(
                new Promise((t, n) => {
                  this.ktxLoader.load(
                    e,
                    (e) => {
                      u.TaskScheduler.enqueueTask(() => {
                        t(u.Gl.generateTexture(e));
                      });
                    },
                    void 0,
                    n,
                  );
                }),
              )),
            this.ktxTextures[e]
          );
        }
      }
      n(6337);
      function Fe(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class Ae extends IntersectionObserver {
        constructor(e = {}, t, n) {
          (super((...e) => this.handler(...e), e),
            Fe(this, "handler", (e, t) => {
              for (let t = 0; t < e.length; t++)
                for (let n = 0; n < this.els.length; n++)
                  this.els[n].el === e[t].target &&
                    ((this.els[n].bcr = e[t].boundingClientRect),
                    this.eventName && F.emit(this.eventName, this.els[n]),
                    e[t].isIntersecting
                      ? (this.els[n].enter && this.els[n].enter(this.els[n].el, this.els[n].params || null),
                        (this.visibleEls[n] = this.els[n]))
                      : (this.els[n].leave && this.els[n].leave(this.els[n].el, this.els[n].params || null),
                        (this.visibleEls[n] = !1)));
              this.fireFirstObservation &&
                ((this.firstObservationFired = !0), F.emit("firstObservation", this.els));
            }),
            Fe(this, "reset", () => {
              (this.disconnect(), (this.els = []), (this.visibleEls = []), (this.firstObservationFired = !1));
            }),
            (this.eventName = t),
            (this.fireFirstObservation = n),
            (this.firstObservationFired = !1),
            (this.els = []),
            (this.visibleEls = []));
        }
      }
      var Me = n(2250),
        Oe = n(3977),
        Le = n(1661),
        Ie = n(6454),
        Re = n(8478),
        ke = n(4164);
      class ze {
        constructor() {
          var e, t, n;
          ((n = (e) => {
            if (!e || this.resources.has(e)) return e;
            if (Array.isArray(e)) return (e.forEach((e) => this.track(e)), e);
            if (((e.dispose || e instanceof Re.T) && this.resources.add(e), e instanceof Re.T))
              (this.track(e.geometry), this.track(e.material), this.track(e.children));
            else if (e instanceof ke.F) {
              for (const t of Object.values(e)) t instanceof Oe.x && this.track(t);
              if (e.uniforms)
                for (const t of Object.values(e.uniforms))
                  if (t) {
                    const e = t.value;
                    (e instanceof Oe.x || Array.isArray(e)) && this.track(e);
                  }
            }
            return e;
          }),
            (t = "track") in (e = this)
              ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
              : (e[t] = n),
            (this.resources = new Set()));
        }
        untrack(e) {
          if (!e || !this.resources.has(e)) return e;
          if (Array.isArray(e)) return (e.forEach((e) => this.untrack(e)), e);
          if ((this.resources.delete(e), e instanceof Re.T))
            (this.untrack(e.geometry), this.untrack(e.material), this.untrack(e.children));
          else if (e instanceof ke.F) {
            for (const t of Object.values(e)) t instanceof Oe.x && this.untrack(t);
            if (e.uniforms)
              for (const t of Object.values(e.uniforms))
                if (t) {
                  const e = t.value;
                  (e instanceof Oe.x || Array.isArray(e)) && this.untrack(e);
                }
          }
        }
        dispose() {
          for (const e of this.resources)
            (e instanceof Re.T && e.parent && e.parent.remove(e), e.dispose && e.dispose());
          this.resources.clear();
        }
      }
      var Ue = A,
        Be = n(6173);
      function Ne(e, t, n) {
        const i = (t, n) => {
          "style" !== t
            ? "classList" !== t
              ? e.setAttribute(t, !0 === n ? t : n)
              : Ve(e, n)
            : Object.assign(e.style, n);
        };
        if ("object" == typeof t) for (const n in t) !1 !== t[n] ? i(n, t[n]) : e.removeAttribute(n);
        else {
          if (void 0 === n) return e.getAttribute(t);
          if (!1 === n) return void e.removeAttribute(t);
          i(t, n);
        }
      }
      function Ve(e, t) {
        Array.isArray(t)
          ? e.classList.add(...t)
          : "string" != typeof t
            ? (t.add && Ve(e, t.add),
              t.remove &&
                (function (e, t) {
                  if (Array.isArray(t)) return void e.classList.remove(...t);
                  "string" == typeof t && e.classList.remove(...t.split(" "));
                })(e, t.remove))
            : e.classList.add(...t.split(" "));
      }
      var Ge = n(2010),
        We = n(1898),
        He = n(6881);
      function qe(e, t) {
        var n = Object.keys(e);
        if (Object.getOwnPropertySymbols) {
          var i = Object.getOwnPropertySymbols(e);
          (t &&
            (i = i.filter(function (t) {
              return Object.getOwnPropertyDescriptor(e, t).enumerable;
            })),
            n.push.apply(n, i));
        }
        return n;
      }
      function Ye(e) {
        for (var t = 1; t < arguments.length; t++) {
          var n = null != arguments[t] ? arguments[t] : {};
          t % 2
            ? qe(Object(n), !0).forEach(function (t) {
                Ze(e, t, n[t]);
              })
            : Object.getOwnPropertyDescriptors
              ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n))
              : qe(Object(n)).forEach(function (t) {
                  Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
                });
        }
        return e;
      }
      function Ze(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class $e extends Ge.Z {
        constructor(e) {
          (super(),
            (this.options = Ye({ name: "", domEl: null, targetScene: null, assetType: null }, e)),
            this.options.item && ((this.item = this.options.item), this.add(this.item)),
            (this.name = this.options.name),
            (this.domEl = this.options.domEl),
            (this.domEl._webGLItem = this),
            (this.assetType = this.options.assetType),
            (this.pbbox = new We.Z()),
            (this.bbox = new We.Z()),
            (this.pixelScale = new i.F()),
            (this.offsetPosition = new He.P()),
            (this.originalPosition = new He.P()),
            (this.originalRotation = new He.P()),
            (this.visible = !1),
            (this.animateProps = !1));
        }
        calcPixelScale() {
          (this.bbox.setFromObject(this.item),
            this.pixelScale.set(-this.bbox.min.x + this.bbox.max.x, -this.bbox.min.y + this.bbox.max.y));
        }
        syncDomSize() {
          ((this.widthPx = this.domEl.clientWidth),
            (this.heightPx = this.domEl.clientHeight),
            this.item.scale.set(this.widthPx, this.heightPx, 1),
            "image" === this.assetType &&
              (this.item.material.uniforms.u_size &&
                (this.item.material.uniforms.u_size.value = [this.widthPx, this.heightPx]),
              this.item.material.uniforms.u_imageSize &&
                (this.item.material.uniforms.u_imageSize.value = [
                  this.domEl.naturalWidth,
                  this.domEl.naturalHeight,
                ])));
        }
        build() {
          "image" === this.assetType &&
            ((this.item.material.uniforms.u_texture.value.needsUpdate = !0),
            u.WebGL.renderer.initTexture(this.item.material.uniforms.u_texture.value));
        }
        mapAnimateProps() {
          if (this.domEl._glProps) {
            this.animateProps = Ye({}, this.domEl._glProps);
            for (const e in this.animateProps)
              if (((this.animateProps[e] = {}), "uniforms" === e))
                for (const t in this.domEl._glProps.uniforms)
                  ((this.animateProps[e][t] = {}),
                    (this.animateProps[e][t].target = this.item.material.uniforms[t]),
                    (this.animateProps[e][t].property = "value"));
              else {
                const t = e.split(".");
                ((this.animateProps[e].target = t.length > 1 ? this.item[t[0]] : this.item),
                  (this.animateProps[e].property = t[1] || t[0]));
              }
          }
        }
        animate(e, t) {
          const n = u.Dom2Webgl.axis;
          if (
            ((this.position[n] = u.Dom2Webgl.operations[u.Dom2Webgl.operator](this.originalPosition[n], e)),
            this.animateProps)
          )
            for (const t in this.animateProps)
              if ("uniforms" !== t)
                t === "position." + n
                  ? (this.position[n] = u.Dom2Webgl.operations[u.Dom2Webgl.operator](
                      this.originalPosition[n],
                      e,
                      this.domEl._glProps[t],
                    ))
                  : (this.animateProps[t].target[this.animateProps[t].property] = this.domEl._glProps[t]);
              else
                for (const e in this.animateProps[t])
                  this.animateProps[t][e].target[this.animateProps[t][e].property] =
                    this.domEl._glProps[t][e];
        }
        onAfterPositionSync() {}
        enter() {}
        leave() {}
        destroy() {
          this.domEl._webGLItem = null;
        }
      }
      var Xe = n(4595),
        Ke = n(3662),
        Qe = n(1516),
        Je = n(5920),
        et = n(5785),
        tt = n(6249),
        nt = n(8069);
      function it(e, t = document) {
        return t.querySelector(e);
      }
      var rt = (e) => -1 * Math.cos(e * (Math.PI / 2)) + 1,
        ot = (e) => -0.5 * (Math.cos(Math.PI * e) - 1);
      var st = {
          Pyramid: class extends $e {
            constructor(e) {
              var t, n, i;
              (super(e),
                (i = () => {
                  if (this.entered) return;
                  this.entered = !0;
                  const e = ge.Qy(2, 2.5);
                  Ue.ZP.timeline({
                    onComplete: () => {
                      this.enterComplete = !0;
                    },
                  })
                    .to(this.animPos, {
                      x: 0,
                      y: 0,
                      z: 0,
                      scalar: 0,
                      duration: e,
                      delay: 0.2,
                      ease: window.gsap.parseEase("elastic.out(0.8,1.2)"),
                    })
                    .call(
                      () => {
                        this.textTl.play();
                      },
                      null,
                      0.8 * e,
                    );
                }),
                (n = "enter") in (t = this)
                  ? Object.defineProperty(t, n, { value: i, enumerable: !0, configurable: !0, writable: !0 })
                  : (t[n] = i),
                (this.options = e),
                (this.color = Ne(this.domEl, "material-color")),
                (this.assets = { textures: {} }),
                (this.dom = { text: this.domEl.nextElementSibling }),
                (this.speed = parseInt(Ne(this.domEl, "parallax-speed"))),
                (this.parallax = 200));
            }
            build() {
              const e = [-1, 1];
              ((this.randFlipA = e[ge.rO(0, 1)]),
                (this.randFlipB = e[ge.rO(0, 1)]),
                (this.material = new Be.v({ color: Number(this.color) })),
                (this.item = u.WebGL.assets.models.piramed_thinner.scene.children[0].clone()),
                (this.item.material = this.material),
                this.item.rotation.set(
                  ge.Qy(ge.Id(0), ge.Id(45)),
                  ge.Qy(ge.Id(0), ge.Id(45)),
                  ge.Qy(ge.Id(0), ge.Id(45)),
                ),
                (this.animPos = { x: Ne(this.domEl, "start-x"), y: 3e3, z: -1e4, scalar: 1 }),
                (this.rotationSpeed = {
                  x: ge.Qy(5e-4, 0.0015),
                  y: ge.Qy(5e-4, 0.0015),
                  z: ge.Qy(5e-4, 0.0015),
                }),
                (this.textTl = Ue.ZP.timeline({ immediateRender: !0, paused: !0 }).splitTextRotateIn(
                  this.dom.text,
                  { duration: 1, children: "div" },
                  0,
                )),
                this.add(this.item));
            }
            syncDomSize() {
              (super.syncDomSize(),
                this.item.scale.setScalar(
                  Math.min(this.widthPx / this.pixelScale.x, this.heightPx / this.pixelScale.y),
                ));
            }
            animate(e, t) {
              super.animate(e, t);
              const n = ge.ZZ(ge.uZ(u.sectionProgress, 5.2, 6.5), 5.2, 6.5, 0, 1),
                i = -this.speed * this.parallax * n;
              this.item &&
                ((this.item.rotation.x += this.rotationSpeed.x + 0.04 * this.animPos.scalar),
                (this.item.rotation.y += this.rotationSpeed.y + 0.04 * this.animPos.scalar),
                (this.item.rotation.z += this.rotationSpeed.z + 0.04 * this.animPos.scalar),
                this.enterComplete
                  ? ((this.item.position.y = i),
                    (this.dom.text.style.transform = "translateY(".concat(
                      this.speed * this.parallax * n,
                      "px)",
                    )))
                  : ((this.item.position.x =
                      this.animPos.x +
                      1200 *
                        Math.cos(-1 * (this.animPos.scalar - 1) * 2 * this.animPos.scalar + 1e3) *
                        this.animPos.scalar),
                    (this.item.position.y =
                      i +
                      this.animPos.y +
                      1e3 *
                        Math.sin(-1 * (this.animPos.scalar - 1) * 2 * this.animPos.scalar + 1e3) *
                        this.animPos.scalar),
                    (this.item.position.z = this.animPos.z),
                    (this.dom.text.style.transform = "translateY(".concat(
                      this.speed * this.parallax * n,
                      "px)",
                    ))));
            }
            dispose() {
              super.dispose();
            }
          },
          SearchBar: class extends $e {
            constructor(e) {
              (super(e),
                (this.options = e),
                (this.dom = {
                  startBar: it(".js-search-bar-start"),
                  endBar: it(".js-search-bar-end"),
                  section: it(".js-search-bar-section"),
                  startHead: it(".js-search-bar-start-head"),
                  endHead: it(".js-search-bar-end-head"),
                  endCta: it(".js-search-bar-end-cta"),
                }),
                (this.startMin = 4.9),
                (this.startMax = 5.2),
                (this.endMin = 9.6),
                (this.endMax = 10),
                (this.isFullScreenSize = !1),
                (this.assets = { textures: {} }));
            }
            build() {
              ((this.widthPx = this.domEl.clientWidth),
                (this.heightPx = this.domEl.clientHeight),
                (this.item = new Ie.K(
                  this.roundedRect(
                    (-this.widthPx / this.heightPx) * 0.5,
                    -0.5,
                    this.widthPx / this.heightPx,
                    1,
                    0.2,
                  ),
                  new Xe.j({
                    uniforms: {
                      uResolution: { value: new i.F(u.window.w * u.window.dpr, u.window.h * u.window.dpr) },
                      uBlurScale: { value: 0.7 },
                      uNoiseScale: { value: 0.001 },
                      uTime: { value: 0 },
                      uPosA: { value: { x: -0.5, y: -0.5 } },
                      uColorA: { value: new Ke.I(272673) },
                      uScaleA: { value: 0.5 },
                      uPosB: { value: { x: 0.5, y: 0.5 } },
                      uColorB: { value: new Ke.I(1313075) },
                      uScaleB: { value: 0.5 },
                      uNoiseTexture: { value: u.WebGL.assets.textures.noise },
                      uAlpha: { value: 0 },
                      uCoordScale: { value: 1 },
                    },
                    vertexShader:
                      "#define GLSLIFY 1\nvarying vec2 vUv;\n\nvoid main () {\n    vUv = uv;\n    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1 );\n}",
                    fragmentShader:
                      "//\n// Description : Array and textureless GLSL 2D simplex noise function.\n//      Author : Ian McEwan, Ashima Arts.\n//  Maintainer : ijm\n//     Lastmod : 20110822 (ijm)\n//     License : Copyright (C) 2011 Ashima Arts. All rights reserved.\n//               Distributed under the MIT License. See LICENSE file.\n//               https://github.com/ashima/webgl-noise\n//\n\nvec3 mod289(vec3 x) {\n  return x - floor(x * (1.0 / 289.0)) * 289.0;\n}\n\nvec2 mod289(vec2 x) {\n  return x - floor(x * (1.0 / 289.0)) * 289.0;\n}\n\nvec3 permute(vec3 x) {\n  return mod289(((x*34.0)+1.0)*x);\n}\n\nfloat snoise(vec2 v)\n  {\n  const vec4 C = vec4(0.211324865405187,  // (3.0-sqrt(3.0))/6.0\n                      0.366025403784439,  // 0.5*(sqrt(3.0)-1.0)\n                     -0.577350269189626,  // -1.0 + 2.0 * C.x\n                      0.024390243902439); // 1.0 / 41.0\n// First corner\n  vec2 i  = floor(v + dot(v, C.yy) );\n  vec2 x0 = v -   i + dot(i, C.xx);\n\n// Other corners\n  vec2 i1;\n  //i1.x = step( x0.y, x0.x ); // x0.x > x0.y ? 1.0 : 0.0\n  //i1.y = 1.0 - i1.x;\n  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);\n  // x0 = x0 - 0.0 + 0.0 * C.xx ;\n  // x1 = x0 - i1 + 1.0 * C.xx ;\n  // x2 = x0 - 1.0 + 2.0 * C.xx ;\n  vec4 x12 = x0.xyxy + C.xxzz;\n  x12.xy -= i1;\n\n// Permutations\n  i = mod289(i); // Avoid truncation effects in permutation\n  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))\n    + i.x + vec3(0.0, i1.x, 1.0 ));\n\n  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);\n  m = m*m ;\n  m = m*m ;\n\n// Gradients: 41 points uniformly over a line, mapped onto a diamond.\n// The ring size 17*17 = 289 is close to a multiple of 41 (41*7 = 287)\n\n  vec3 x = 2.0 * fract(p * C.www) - 1.0;\n  vec3 h = abs(x) - 0.5;\n  vec3 ox = floor(x + 0.5);\n  vec3 a0 = x - ox;\n\n// Normalise gradients implicitly by scaling m\n// Approximation of: m *= inversesqrt( a0*a0 + h*h );\n  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );\n\n// Compute final noise value at P\n  vec3 g;\n  g.x  = a0.x  * x0.x  + h.x  * x0.y;\n  g.yz = a0.yz * x12.xz + h.yz * x12.yw;\n  return 130.0 * dot(m, g);\n}\n\n#ifndef PI\n#define PI 3.141592653589793\n#endif\n\nfloat sineInOut(float t) {\n  return -0.5 * (cos(PI * t) - 1.0);\n}\n\n#ifndef PI\n#define PI 3.141592653589793\n#endif\n\nprecision highp float;\n#define GLSLIFY 1\n\nvarying vec2 vUv;\n\nuniform float uTime;\nuniform sampler2D uNoiseTexture;\nuniform float uBlurScale;\nuniform float uNoiseScale;\nuniform vec2 uPosA;\nuniform vec3 uColorA;\nuniform float uScaleA;\nuniform vec2 uPosB;\nuniform vec3 uColorB;\nuniform float uScaleB;\nuniform float uAlpha;\nuniform float uCoordScale;\n\nfloat circle(vec2 circle_pos, vec2 coord, float rad, float blur) {\n    float dist = distance(circle_pos, coord);\n    return smoothstep(rad + blur, rad - blur, dist);\n}\n\nvoid main() {\n    vec2 uv = vUv;\n    vec2 coord = vUv * uCoordScale;\n    // coord.y *= 1.5;\n    // coord.y -= 0.25;\n    vec4 noiseColor = texture2D(uNoiseTexture, (uv * uNoiseScale) + (uTime * 0.01));\n    vec4 finalColor;\n\n    float noiseA = noiseColor.r;\n    float noiseB = noiseColor.b;\n\n    vec2 posA = uPosA;\n    posA.x *= (noiseA * 0.1) + 1.0;\n    posA.y *= (noiseB * 0.1) + 1.0;\n\n    float mixAmountA = circle(posA, coord, uScaleA * noiseA, uBlurScale);\n    vec4 spotColorA = vec4(uColorA, 1.0);\n    vec4 bgColorA = vec4( vec3( 0.0 ), mixAmountA );\n    finalColor += mix(bgColorA, spotColorA, mixAmountA);\n\n    vec2 posB = uPosB;\n    posB.x *= noiseB;\n    posB.y *= noiseA;\n\n    float mixAmountB = circle(posB, coord, uScaleB * noiseB, uBlurScale);\n    vec4 spotColorB = vec4(uColorB, 1.0);\n    vec4 bgColorB = vec4( vec3( 0.0 ), mixAmountB );\n\n    finalColor += mix(bgColorB, spotColorB, mixAmountB);\n\n    finalColor *= uAlpha;\n\n\tgl_FragColor = finalColor;\n}",
                  }),
                )),
                (this.edges = new Qe.T(this.item.geometry)),
                (this.outline = new Je.e(this.edges, new et.n({ color: 16777215 }))),
                this.item.add(this.outline),
                this.add(this.item),
                (this.dom.endHead.style.transform = "translateY(-".concat(u.window.h, "%)")),
                (this.dom.endHead.style.opacity = 0),
                (this.dom.endCta.style.transform = "translateY(".concat(u.window.h, "%)")),
                (this.dom.endCta.style.opacity = 0));
            }
            syncDomSize() {
              ((this.widthPx = this.domEl.clientWidth),
                (this.heightPx = this.domEl.clientHeight),
                (this.screenToHeightRatio = (u.window.h / this.heightPx) * 1.1),
                (this.scaleBase = this.heightPx / this.pixelScale.y),
                (this.maxScreenScalar = this.scaleBase * (this.screenToHeightRatio + 1)),
                this.item.scale.set(this.heightPx / this.pixelScale.y, this.heightPx / this.pixelScale.y, 1),
                (this.sectionHeight = this.dom.section.getBoundingClientRect().height),
                (this.startBarTop = this.dom.startBar.getBoundingClientRect().top - u.ASS.currentPos),
                (this.endBarTop = this.dom.endBar.getBoundingClientRect().top - u.ASS.currentPos),
                (this.endBarScrollOffset = this.startBarTop - this.endBarTop));
            }
            roundedRect(e, t, n, i, r) {
              const o = new tt.b();
              return (
                o.moveTo(e, t + r),
                o.lineTo(e, t + i - r),
                o.quadraticCurveTo(e, t + i, e + r, t + i),
                o.lineTo(e + n - r, t + i),
                o.quadraticCurveTo(e + n, t + i, e + n, t + i - r),
                o.lineTo(e + n, t + r),
                o.quadraticCurveTo(e + n, t, e + n - r, t),
                o.lineTo(e + r, t),
                o.quadraticCurveTo(e, t, e, t + r),
                new nt.o(o)
              );
            }
            round(e) {
              return Number(Math.round(e + "e4") + "e-4");
            }
            animate(e, t) {
              if (!this.item) return;
              this.item.material.uniforms.uTime.value = t;
              const n = u.sectionProgress >= this.startMin,
                i = u.sectionProgress >= this.endMax,
                r = this.round(
                  rt(
                    ge.ZZ(
                      ge.uZ(u.sectionProgress, this.startMin, this.startMax),
                      this.startMin,
                      this.startMax,
                      0,
                      1,
                    ),
                  ),
                );
              if (r < 1) {
                ((this.isFullScreenSize = !1),
                  (this.item.material.uniforms.uCoordScale.value = r * (this.heightPx / u.window.w + 1)),
                  (this.item.material.uniforms.uAlpha.value = ge.uZ(r, 0, 1)));
                const n = this.screenToHeightRatio * r + 1,
                  i = this.scaleBase * n;
                this.item.scale.set(i, i, 1);
                const o = ge.ZZ(1 - r, 0.1, 1, 0, 1),
                  s = this.sectionHeight * (0.5 * (this.startMax - this.startMin)) * r;
                return (
                  (this.dom.startHead.style.transform = "translateY(-".concat(s, "%) scale(").concat(n, ")")),
                  (this.dom.startHead.style.opacity = o),
                  void super.animate(e + s, t)
                );
              }
              const o = this.round(
                ot(ge.ZZ(ge.uZ(u.sectionProgress, this.endMin, this.endMax), this.endMin, this.endMax, 1, 0)),
              );
              if (o < 1) {
                ((this.isFullScreenSize = !1),
                  (this.item.material.uniforms.uCoordScale.value = o * (this.heightPx / u.window.w + 1)),
                  (this.item.material.uniforms.uAlpha.value = ge.uZ(o, 0, 1)));
                const n = this.screenToHeightRatio * o + 1,
                  i = this.scaleBase * n;
                this.item.scale.set(i, i, 1);
                const r = ge.ZZ(1 - o, 0.5, 1, 0, 1),
                  s = -0.5 * this.sectionHeight * o;
                return (
                  (this.dom.endHead.style.transform = "translateY(".concat(s, "%) scale(").concat(n, ")")),
                  (this.dom.endHead.style.opacity = "".concat(r)),
                  (this.dom.endHead.style.backdropFilter = "blur(".concat(20 * o, "px)")),
                  (this.dom.endCta.style.transform = "translateY(".concat(s, "%) scale(").concat(n, ")")),
                  (this.dom.endCta.style.opacity = "".concat(r)),
                  (this.dom.endCta.style.backdropFilter = "blur(".concat(20 * o, "px)")),
                  void super.animate(e - this.endBarScrollOffset + s, t)
                );
              }
              !n ||
                i ||
                this.isFullScreenSize ||
                (this.item.scale.set(this.maxScreenScalar, this.maxScreenScalar, 1),
                (this.isFullScreenSize = !0));
            }
            dispose() {
              super.dispose();
            }
          },
        },
        at = n(4078);
      const lt = new at.B(),
        ut = new Xe.j({
          uniforms: { u_texture: { value: null } },
          vertexShader:
            "#define GLSLIFY 1\nvarying vec2 vUv;\n\nvoid main () {\n    vUv = uv;\n    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1 );\n}",
          fragmentShader:
            "precision highp float;\n#define GLSLIFY 1\n\nvarying vec2 vUv;\n\nuniform sampler2D u_texture;\n\nvoid main() {\n    vec2 uv = vUv;\n    vec4 texColor = texture2D(u_texture, uv);\n\tgl_FragColor = texColor;\n}",
        });
      function ct(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class ht {
        constructor() {
          (ct(this, "onRaf", (e) => {
            ((this.currentPos = -u.ASS.currentPos), this.animateDomEls(e));
          }),
            ct(this, "onElIntersect", (e) => {
              !this.firstObservation && e.updateSize && ((e.updateSize = !1), this.updateDom2Webgl(e));
            }),
            ct(this, "onFirstObservation", (e) => {
              if (this.firstObservation) {
                this.firstObservation = !1;
                for (let t = 0; t < e.length; t++)
                  (this.webGLItems[e[t].params.webglEl].mapAnimateProps(),
                    (this.webGLItems[e[t].params.webglEl].visible = !0),
                    this.updateDom2Webgl(e[t]),
                    (e[t].updateSize = !1));
              }
            }),
            ct(this, "onResize", () => {
              for (let e = 0; e < u.Dom2WebglObserver.els.length; e++)
                (u.Dom2WebglObserver.unobserve(u.Dom2WebglObserver.els[e].el),
                  this.webGLItems[u.Dom2WebglObserver.els[e].params.webglEl].syncDomSize(),
                  u.Dom2WebglObserver.observe(u.Dom2WebglObserver.els[e].el));
              ((this.firstObservation = !0),
                (u.Dom2WebglObserver.firstObservationFired = !0),
                this.updateAxis());
            }),
            (this.selector = "dom2webgl"),
            this.updateAxis(),
            (this.resourceTracker = new ze()),
            (this.components = st),
            F.on("global:resize", this.onResize),
            F.on("dom2webgl", this.onElIntersect),
            F.on("firstObservation", this.onFirstObservation),
            u.RAFCollection.add(this.onRaf, 3));
        }
        build() {
          this.els = [];
          const e = document.querySelectorAll("[".concat(this.selector, "]"));
          ((this.visibleEls = u.Dom2WebglObserver.visibleEls),
            (this.webGLItems = {}),
            (this.componentIds = {}),
            (this.firstObservation = !0));
          const t = e.length;
          for (let n = 0; n < t; n++) {
            if (null === e[n].offsetParent && 0 === e[n].offsetWidth && 0 === e[n].offsetHeight) continue;
            let t;
            const i = e[n].attributes[this.selector].value,
              r = { el: e[n], updateSize: !0, params: {} };
            if (e[n] instanceof HTMLImageElement || e[n] instanceof HTMLVideoElement) t = this.addImage(e[n]);
            else {
              if (!i.includes("c:")) continue;
              {
                const e = i.substring(2);
                if (!this.components[e]) continue;
                t = this.addComponent(e, i, r);
              }
            }
            ((r.params.webglEl = t),
              this.els.push(e[n]),
              this.webGLItems[t].enter && (r.enter = this.webGLItems[t].enter),
              this.webGLItems[t].leave && (r.leave = this.webGLItems[t].leave),
              u.Dom2WebglObserver.els.push(r));
          }
        }
        addComponent(e, t, n) {
          const i = t + this.componentIdGen(e);
          return (
            (this.webGLItems[i] = new this.components[e]({
              name: i,
              domEl: n.el,
              assetType: "component",
              elObj: n,
            })),
            this.resourceTracker.track(this.webGLItems[i]),
            i
          );
        }
        componentIdGen(e) {
          return (this.componentIds[e] || (this.componentIds[e] = 0), this.componentIds[e]++);
        }
        addImage(e) {
          const t = e.attributes.dom2webgl.value,
            n = e instanceof HTMLVideoElement ? new Me.f(e) : new Oe.x(e);
          ((n.generateMipmaps = !1), (n.minFilter = n.magFilter = Le.wem));
          const i = ut.clone();
          i.uniforms.u_texture.value = n;
          const r = new Ie.K(lt, i);
          return (
            (this.webGLItems[t] = new $e({ item: r, name: t, domEl: e, assetType: "image" })),
            this.resourceTracker.track(this.webGLItems[t]),
            t
          );
        }
        enable() {
          for (const e in this.webGLItems)
            (u.Dom2WebglObserver.observe(this.webGLItems[e].domEl),
              this.webGLItems[e].build && this.webGLItems[e].build(),
              this.webGLItems[e].calcPixelScale(),
              this.webGLItems[e].syncDomSize(),
              this.webGLItems[e].options.scene
                ? (this.webGLItems[e].options.scene.add(this.webGLItems[e]),
                  (this.webGLItems[e].frustumCulled = !1))
                : u.WebGL.scene.add(this.webGLItems[e]));
        }
        animateDomEls(e) {
          for (const t in this.webGLItems) this.webGLItems[t].animate(this.currentPos, e);
        }
        updateDom2Webgl(e) {
          const t =
              e.el._glProps && e.el._glProps["position.x"] ? parseFloat(e.el._glProps["position.x"]) : 0,
            n = e.el._glProps && e.el._glProps["position.y"] ? parseFloat(e.el._glProps["position.y"]) : 0,
            i =
              -u.window.w / 2 +
              (e.bcr.x + e.bcr.width / 2) -
              t -
              (u.ASS.isHorizontal ? this.currentPos : 0) +
              this.webGLItems[e.params.webglEl].offsetPosition.x,
            r =
              u.window.h / 2 -
              e.bcr.y -
              e.bcr.height / 2 +
              n +
              (u.ASS.isHorizontal ? 0 : this.currentPos) +
              this.webGLItems[e.params.webglEl].offsetPosition.y;
          ((this.webGLItems[e.params.webglEl].position.x = i),
            (this.webGLItems[e.params.webglEl].position.y = r),
            this.webGLItems[e.params.webglEl].originalPosition.copy(
              this.webGLItems[e.params.webglEl].position.clone(),
            ),
            this.webGLItems[e.params.webglEl].onAfterPositionSync());
        }
        updateAxis() {
          (([this.operator, this.axis] = u.isHorizontalScroll ? ["+", "x"] : ["-", "y"]),
            (this.operations = { "+": (e, t, n) => e + t + (n || 0), "-": (e, t, n) => e - t - (n || 0) }));
        }
        reset() {
          this.resourceTracker.dispose();
          for (const e in this.webGLItems) this.webGLItems[e].destroy();
        }
      }
      n(1817);
      let dt;
      function ft(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      dt = Symbol.iterator;
      class mt {
        constructor(e) {
          if (
            (ft(this, "components", []),
            ft(this, "args", []),
            ft(this, "negationSelector", null),
            void 0 === e.selector)
          )
            throw new Error(
              'The component "'.concat(
                e.name,
                '" does not implement the selector property, or it is not available statically',
              ),
            );
          this.Component = e;
        }
        init(e = document) {
          const t = ue(this.Component.selector, e);
          this.components = [];
          for (let e = 0; e < t.length; e++)
            (null !== this.negationSelector && !1 !== t[e].matches(this.negationSelector)) ||
              this.components.push(new this.Component(t[e], ...this.args));
          return this;
        }
        with(...e) {
          return ((this.args = [...e]), this);
        }
        not(e) {
          return ((this.negationSelector = e), this);
        }
        make(e, ...t) {
          const n = new this.Component(e, ...t);
          return (this.components.push(n), n);
        }
        get(e = null) {
          return null !== e && this.components[e] ? this.components[e] : this.components;
        }
        forEach(e) {
          for (let t = 0; t < this.components.length; t++) e(this.components[t]);
          return this;
        }
        callAll(e, ...t) {
          for (let n = 0; n < this.components.length; n++) this.components[n][e](...t);
          return this;
        }
        destroy() {
          return (this.callAll("destroy"), this);
        }
        [dt]() {
          return this.components.values();
        }
      }
      class pt {
        static init() {
          (document.location.hash &&
            pt.focus(document.getElementById(window.location.hash.replace("#", "")), !0),
            F.on("hashchange", window, () => {
              pt.focus(document.getElementById(window.location.hash.replace("#", "")), !0);
            }));
        }
        static isFocusable(e) {
          return (
            Element.prototype.matches || (Element.prototype.matches = Element.prototype.msMatchesSelector),
            e.matches("input:not([disabled]), a, button, textarea, select, iframe, object, [tabindex]")
          );
        }
        static focusTrapElement(e) {
          const t = e.parentNode,
            n = document.createElement("div");
          (n.setAttribute("data-focus-trap", "pre"), n.setAttribute("tabindex", "0"));
          const i = document.createElement("div");
          (i.setAttribute("data-focus-trap", "post"),
            i.setAttribute("tabindex", "0"),
            F.on("focus", i, () => this.focusFirstChild(e)),
            F.on("focus", n, () => this.focusLastChild(e)),
            t.insertBefore(n, e),
            t.insertBefore(i, e.nextSibling));
        }
        static focusFirstChild(e) {
          for (let t = 0; t < e.children.length; t++) {
            const n = e.children[t];
            if (pt.focus(n) || pt.focusFirstChild(n)) return !0;
          }
          return !1;
        }
        static focusLastChild(e) {
          for (let t = e.children.length - 1; t >= 0; t--) {
            const n = e.children[t];
            if (pt.focus(n) || pt.focusLastChild(n)) return !0;
          }
          return !1;
        }
        static focus(e, t = !1) {
          if (null == e) return !1;
          !0 === t &&
            !1 === pt.isFocusable(e) &&
            (e.setAttribute("tabindex", "-1"),
            F.on("blur", e, pt.removeTabIndex),
            F.on("focusout", e, pt.removeTabIndex));
          try {
            e.focus();
          } catch (e) {}
          return document.activeElement === e;
        }
        static removeTabIndex() {
          (this.removeAttribute("tabindex"),
            F.off("blur", this, pt.removeTabIndex),
            F.off("focusout", this, pt.removeTabIndex));
        }
      }
      var vt,
        gt,
        xt,
        yt = pt;
      function Dt(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class bt {
        constructor(e) {
          (Dt(this, "el", null), (this.el = e));
        }
        destroy() {}
      }
      Dt(bt, "selector", null);
      class _t extends bt {
        constructor(e) {
          (super(e), console.log("Constructed ".concat(this.name), this.el));
        }
        destroy() {}
      }
      function wt(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      ((xt = ".js-example-selector"),
        (gt = "selector") in (vt = _t)
          ? Object.defineProperty(vt, gt, { value: xt, enumerable: !0, configurable: !0, writable: !0 })
          : (vt[gt] = xt));
      class St extends bt {
        constructor(e) {
          (super(e),
            wt(this, "onScroll", (e) => {
              if (e > 1) return ((this.isCompact = !0), void this.shrink());
              ((this.isCompact = !1), this.grow());
            }),
            wt(this, "revealLogoText", () => {
              if (!this.isCompact || this.isHiding) return;
              Ue.ZP.timeline({
                onStart: () => {
                  this.isAnimating = !0;
                },
                onComplete: () => {
                  this.isAnimating = !1;
                },
              }).fromTo(
                this.dom.logoText,
                { y: this.logoTextTranslateValue },
                { y: 0, duration: 1, ease: "expo.out", stagger: 0.05 },
                0,
              );
            }),
            wt(this, "hideLogoText", () => {
              if (!this.isCompact || this.isRevealing) return;
              Ue.ZP.timeline({
                onStart: () => {
                  this.isAnimating = !0;
                },
                onComplete: () => {
                  this.isAnimating = !1;
                },
              })
                .to(
                  this.dom.logoText,
                  { y: -this.logoTextTranslateValue, duration: 1, ease: "expo.out", stagger: 0.05 },
                  0,
                )
                .set(this.dom.logoText, { y: this.logoTextTranslateValue }, ">");
            }),
            wt(this, "onRaf", () => {}),
            wt(this, "onResize", () => {
              ((this.logoTextTranslateValue =
                Math.ceil(this.dom.logoTextGroup.getBoundingClientRect().height) + 5),
                this.removeEvents(),
                this.addEvents(),
                u.mq.sm.matches
                  ? (this.shrink(), (this.isCompact = !0))
                  : (this.grow(), (this.isCompact = !1)));
            }),
            (this.dom = {
              el: this.el,
              inner: it(".js-header-inner", this.el),
              background: it(".js-header-bg", this.el),
              logo: it(".js-header-logo", this.el),
              logoText: ue(".js-header-logo-text", this.el),
              logoTextGroup: it(".js-header-logo-text-group", this.el),
            }),
            (this.logoTextTranslateValue =
              Math.ceil(this.dom.logoTextGroup.getBoundingClientRect().height) + 10),
            (this.isRevealing = !1),
            (this.isHiding = !1),
            (this.logoAnimating = !1),
            (this.logoHidden = !1),
            this.addEvents());
        }
        addEvents() {
          (F.on(O.RESIZE, this.onResize),
            u.ASS.on("scroll", this.onScroll),
            F.on("mouseenter", this.dom.logo, this.revealLogoText),
            F.on("mouseleave", this.dom.logo, this.hideLogoText));
        }
        removeEvents() {
          (F.off(O.RESIZE, this.onResize),
            u.ASS.off("scroll", this.onScroll),
            F.off("mouseenter", this.dom.logo, this.revealLogoText),
            F.off("mouseleave", this.dom.logo, this.hideLogoText));
        }
        shrink() {
          var e;
          this.logoAnimating ||
            this.logoHidden ||
            ((this.logoAnimating = !0),
            (this.logoHidden = !0),
            null === (e = this.growTl) || void 0 === e || e.kill(),
            (this.shrinkTl = Ue.ZP.timeline()
              .to(this.dom.background, { scaleY: 1, duration: 1, ease: "expo.out" }, 0)
              .to(this.dom.inner, { y: 0, duration: 1, ease: "expo.out" }, 0)
              .to(
                this.dom.logoText,
                {
                  y: -this.logoTextTranslateValue,
                  duration: 1,
                  ease: "expo.out",
                  stagger: 0.05,
                  onComplete: () => {
                    this.logoAnimating = !1;
                  },
                },
                0,
              )
              .set(this.dom.logoText, { y: this.logoTextTranslateValue + 10 }, ">")));
        }
        grow() {
          var e;
          this.logoHidden &&
            ((this.logoAnimating = !0),
            (this.logoHidden = !1),
            null === (e = this.shrinkTl) || void 0 === e || e.kill(),
            (this.growTl = Ue.ZP.timeline({})
              .to(this.dom.inner, { y: u.mq.sm.matches ? "1rem" : 0, duration: 1, ease: "expo.out" }, 0)
              .to(this.dom.background, { scaleY: 0, duration: 1, ease: "expo.out" }, 0)
              .to(
                this.dom.logoText,
                {
                  y: 0,
                  duration: 1,
                  ease: "expo.out",
                  stagger: 0.05,
                  onComplete: () => {
                    this.logoAnimating = !1;
                  },
                },
                0,
              )));
        }
        destroy() {
          this.removeEvents();
        }
      }
      function Et(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      (wt(St, "selector", ".js-header"), wt(St, "isCompact", !1));
      class Pt extends bt {
        constructor(e) {
          (super(e),
            Et(this, "onMousenterNavLink", (e) => {
              u.isTouch ||
                (e.currentTarget.classList.contains("js-nav-link") && (this.targetLink = e.currentTarget),
                (Ne(this.targetLink, "anchor-link") &&
                  Ne(this.targetLink, "anchor-link") === this.activeSection) ||
                  ((this.targetLinkChars = ue(".js-nav-link-chars", this.targetLink)),
                  (this.hoverItemIndex = this.dom.links.indexOf(this.targetLink)),
                  (this.hoverTl = this.itemHoverTimelines[this.hoverItemIndex]),
                  this.hoverTl.isActive() || this.hoverTl.restart()));
            }),
            Et(this, "onMouseleaveNavLink", (e) => {
              ((this.targetLink = null),
                (this.hoverTl = null),
                (this.clickTl = null),
                (this.targetLinkChars = null));
            }),
            Et(this, "onPointerDown", (e) => {
              u.isTouch &&
                e.currentTarget.classList.contains("js-nav-link") &&
                (this.targetLink = e.currentTarget);
              const t = Ne(this.targetLink, "anchor-link");
              t !== this.activeSection &&
                null !== it('[anchor-target="'.concat(t, '"]')) &&
                ((this.clickItemIndex = this.dom.links.indexOf(this.targetLink)),
                (this.clickTl = this.itemClickTimelines[this.clickItemIndex]),
                this.clickTl.isActive() || this.clickTl.restart());
            }),
            Et(this, "navigateTo", (e) => {
              e.preventDefault();
              const t = Ne(e.currentTarget, "anchor-link"),
                n = it('[anchor-target="'.concat(t, '"]'));
              if (!n) return void (t && (window.location = e.currentTarget.href || e.target.href || "/"));
              const i = u.ASS.controller.ease;
              ((u.ASS.controller.ease = 1),
                u.mq.sm.matches || this.close(),
                Ue.ZP.timeline()
                  .set(this.dom.spinnerSVG, { scale: 0, rotation: 0 })
                  .set(this.dom.mask, { pointerEvents: "auto" })
                  .to(this.dom.mask, { duration: 0.5, ease: "expo.in" }, 0)
                  .to(this.dom.maskBg, { autoAlpha: 1, duration: 0.5, ease: "expo.in" }, 0)
                  .to(this.dom.spinnerSVG, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.in" }, 0.2)
                  .to(this.dom.spinnerSVG, { rotate: 90, repeat: 2, duration: 1, ease: "quad.inOut" }, 0.2)
                  .call(
                    () => {
                      window.dalaStudy.navigate(u.ASS, n, true);
                    },
                    null,
                    1,
                  )
                  .to(this.dom.spinnerSVG, { autoAlpha: 0, scale: 0, duration: 0.5, ease: "expo.in" }, 2)
                  .to(this.dom.mask, { duration: 0.5, ease: "expo.out" }, 2.3)
                  .to(this.dom.maskBg, { autoAlpha: 0, duration: 0.5, ease: "expo.out" }, 2.3)
                  .set(this.dom.mask, { pointerEvents: "none" })
                  .call(() => {
                    u.ASS.controller.ease = i;
                  }));
            }),
            Et(this, "updateActiveItem", () => {
              this.activeSection !== u.sectionName &&
                ((this.activeSection = u.sectionName),
                this.items.forEach((e) => {
                  e.el.classList[e.name === u.sectionName ? "add" : "remove"]("isActive");
                }));
            }),
            Et(this, "toggle", () => {
              this.isMobileOpen ? this.close() : this.open();
            }),
            Et(this, "splitNavItemChars", () => {
              this.dom.items.forEach((e) => {
                this.split = new le(it(".js-nav-link", e), {
                  type: "chars",
                  charsClass: "nav__link__chars js-nav-link-chars pointer-events-none",
                });
              });
            }),
            Et(this, "onRaf", () => {}),
            Et(this, "onResize", () => {
              (this.removeEvents(),
                this.addEvents(),
                u.mq.sm.matches || this.isMobileOpen
                  ? (Ue.ZP.set(this.dom.headerItems, { autoAlpha: 1 }),
                    (this.dom.list.style.pointerEvents = "auto"))
                  : (Ue.ZP.set(this.dom.headerItems, { autoAlpha: 0 }),
                    (this.dom.list.style.pointerEvents = "none")));
            }));
          const t = it(".js-nav-toggle");
          ((this.dom = {
            el: this.el,
            toggle: t,
            crossIcon: it(".js-nav-toggle-cross", t),
            burgerIcon: it(".js-nav-toggle-burger", t),
            background: it(".js-nav-bg", this.el),
            list: it(".js-nav-list", this.el),
            items: ue(".js-nav-item"),
            headerItems: ue(".js-nav-item", this.el),
            links: ue(".js-nav-link"),
            mask: it(".js-nav-transition-mask"),
            maskBg: it(".js-nav-transition-mask-bg"),
            anchorLinks: ue("[anchor-link]"),
          }),
            (this.dom.spinner = it(".js-nav-transition-mask-spinner", this.dom.mask)),
            (this.dom.spinnerSVG = it(".js-nav-transition-mask-spinner-svg", this.dom.mask)),
            (this.activeSection = null),
            (this.items = []),
            this.dom.items.forEach((e) => {
              this.items.push({ el: e, name: Ne(e, "section-name") });
            }),
            (this.itemHoverTimelines = []),
            (this.itemClickTimelines = []),
            this.addEvents(),
            this.splitNavItemChars(),
            this.buildHoverTimelines(),
            this.buildClickTimelines());
        }
        addEvents() {
          (F.on(O.RESIZE, this.onResize),
            F.on("click", this.dom.toggle, this.toggle),
            F.on("section:enter", this.updateActiveItem),
            F.on("click", this.dom.anchorLinks, this.navigateTo),
            F.on("mouseenter", this.dom.links, this.onMousenterNavLink),
            F.on("mouseleave", this.dom.links, this.onMouseleaveNavLink),
            F.on("mousedown touchstart", this.dom.links, this.onPointerDown));
        }
        buildHoverTimelines() {
          this.dom.links.forEach((e) => {
            const t = ue(".js-nav-link-chars", e),
              n = Ue.ZP.timeline({ paused: !0 }).fromTo(
                t,
                { yPercent: 0, ease: "power1.out" },
                {
                  yPercent: -15,
                  duration: 0.25,
                  ease: "power1.out",
                  stagger: { each: 0.035, yoyo: !0, repeat: 1 },
                },
                0,
              );
            this.itemHoverTimelines.push(n);
          });
        }
        buildClickTimelines() {
          this.dom.links.forEach((e) => {
            const t = ue(".js-nav-link-chars", e),
              n = Ue.ZP.timeline({ paused: !0 })
                .set(t, { textShadow: "0 1.68rem", ease: "none" }, 0)
                .to(t, { yPercent: -100, duration: 0.5, ease: "power1.out", stagger: 0.035 }, 0)
                .set(t, { yPercent: 0, textShadow: "none", ease: "none" });
            this.itemClickTimelines.push(n);
          });
        }
        removeEvents() {
          (F.off(O.RESIZE, this.onResize),
            F.off("click", this.dom.toggle, this.toggle),
            F.off("section:enter", this.updateActiveItem),
            F.off("click", this.dom.anchorLinks, this.navigateTo),
            F.off("mouseenter", this.dom.links, this.onMousenterNavLink),
            F.off("mouseleave", this.dom.links, this.onMouseleaveNavLink),
            F.off("mousedown touchstart", this.dom.links, this.onPointerDown));
        }
        open() {
          var e;
          ((this.isMobileOpen = !0),
            (this.dom.crossIcon.style.display = "block"),
            (this.dom.burgerIcon.style.display = "none"),
            (this.dom.list.style.pointerEvents = "auto"),
            null === (e = this.closeTl) || void 0 === e || e.kill(),
            (this.showTl = Ue.ZP.timeline()
              .to(this.dom.background, { scaleY: 1, duration: 1, ease: "expo.out" }, 0)
              .to(
                this.dom.headerItems,
                { autoAlpha: 1, duration: 1, ease: "expo.out", stagger: { amount: 0.17, from: "start" } },
                0.2,
              )));
        }
        close() {
          var e;
          ((this.isMobileOpen = !1),
            (this.dom.crossIcon.style.display = "none"),
            (this.dom.burgerIcon.style.display = "block"),
            (this.dom.list.style.pointerEvents = "none"),
            null === (e = this.showTl) || void 0 === e || e.kill(),
            (this.closeTl = Ue.ZP.timeline()
              .to(
                this.dom.headerItems,
                { autoAlpha: 0, duration: 1, ease: "expo.out", stagger: { amount: 0.17, from: "end" } },
                0,
              )
              .to(this.dom.background, { scaleY: 0, duration: 1, ease: "expo.out" }, 0.2)));
        }
        destroy() {
          this.removeEvents();
        }
      }
      (Et(Pt, "selector", ".js-nav"), Et(Pt, "isMobileOpen", !1));
      var Ct = n(3460),
        Tt = n(66),
        Ft = n(1051),
        At = n(7365),
        Mt = n(2114);
      var Ot = {
          images: [],
          textures: [
            { id: "cone_scale", url: "images/sc-33.png" },
            { id: "cone_color", url: "images/cd-33.png" },
            { id: "cone_position_exr", url: "images/pos-33.exr" },
            { id: "sprite", url: "images/dof-2k-10.jpg" },
            { id: "noise", url: "images/gradient-noise.jpg" },
            { id: "grain", url: "images/noise.jpg" },
          ],
          sounds: [],
          videos: [],
          models: [
            { id: "piramed_thinner", url: "models/py-lod7.glb" },
            { id: "piramed", url: u.isDesktop ? "models/py-lod7.glb" : "models/py-monbile.glb" },
            { id: "piramed_back", url: "models/py-lod1.glb" },
            { id: "piramed_medium", url: "models/py-lod2.glb" },
            { id: "piramed_front", url: "models/py-lod3.glb" },
          ],
          jsons: [],
          fontTextures: [],
          fonts: [],
        },
        Lt = (n(9575), n(4197), n(3824), n(7936)),
        It = n(9203),
        Rt = n(7092),
        kt = n(4758);
      function zt(e, t, n) {
        return Math.min(Math.max(e, t), n);
      }
      function Ut(e, t, n, i, r) {
        return ((e - t) / (n - t)) * (r - i) + i;
      }
      class jt extends Be.v {
        constructor(e = { customUniforms: [], onBeforeCompile: (e) => {} }) {
          const { customUniforms, ...materialOptions } = e;
          (super(materialOptions),
            (this._customUniforms = customUniforms),
            (this.onBeforeCompile = e.onBeforeCompile),
            this._setup());
        }
        get customUniforms() {
          return this._customUniforms;
        }
        _setup() {}
      }
      class Bt extends Xe.j {
        constructor({
          customUniforms: e = {},
          near: t = 0.1,
          far: n = 13,
          transparent: i = !1,
          onBeforeCompile: r = (e) => {},
        } = {}) {
          let o =
              "#define GLSLIFY 1\nvarying vec2 vUv;\nvarying float vViewZDepth;\n\nvoid main() {\n  #include <begin_vertex>\n  #include <project_vertex>\n  vViewZDepth = - mvPosition.z;\n  vUv = uv;\n}",
            s =
              "#define GLSLIFY 1\nvarying float vViewZDepth;\nvarying vec2 vUv;\n\nvoid main() {\n  float color = 1.0 - smoothstep( u_near, u_far, vViewZDepth );\n  gl_FragColor = vec4( vec3( color ), 1.0 );\n}";
          ((e.u_near = { type: "float", value: t }), (e.u_far = { type: "float", value: n }));
          const a = {};
          (Object.keys(e).forEach((t) => {
            ((a["".concat(t)] = e[t]),
              (o = "uniform ".concat(e[t].type, " ").concat(t, ";\n") + o),
              (s = "uniform ".concat(e[t].type, " ").concat(t, ";\n") + s));
          }),
            super({ transparent: i, uniforms: a, vertexShader: o, fragmentShader: s }),
            (this._customUniforms = e),
            (this.onBeforeCompile = r),
            this._setup());
        }
        get customUniforms() {
          return this._customUniforms;
        }
        _setup() {}
      }
      function Nt(e, t) {
        const n = (e.fov * Math.PI) / 180,
          i = 2 * Math.tan(n / 2) * Math.abs(t);
        return { width: i * e.aspect, height: i };
      }
      var Vt =
          "#define GLSLIFY 1\nmat4 rotationMatrix(vec3 axis, float angle)\n{\n    axis = normalize(axis);\n    float s = sin(angle);\n    float c = cos(angle);\n    float oc = 1.0 - c;\n    \n    return mat4(oc * axis.x * axis.x + c,           oc * axis.x * axis.y - axis.z * s,  oc * axis.z * axis.x + axis.y * s,  0.0,\n                oc * axis.x * axis.y + axis.z * s,  oc * axis.y * axis.y + c,           oc * axis.y * axis.z - axis.x * s,  0.0,\n                oc * axis.z * axis.x - axis.y * s,  oc * axis.y * axis.z + axis.x * s,  oc * axis.z * axis.z + c,           0.0,\n                0.0,                                0.0,                                0.0,                                1.0);\n}\n",
        Gt =
          "#define GLSLIFY 1\nmat4 rotMat = rotationMatrix(vec3(a_angle.x, a_angle.y, a_angle.z), mod(a_angle.w * u_time * 0.15, 3.1416 * 2.));\nvec4 mvPosition = vec4( transformed, 1.0 );\n\nv_color = a_color;\n\n#ifdef USE_INSTANCING\n  mat4 instanceMat = instanceMatrix;\n\n  float zFactor = map(instanceMat[3][2], 0., 9., 0.5, 0.2);\n\n  instanceMat[3][0] = instanceMat[3][0] * u_resolution.x * zFactor - u_mouse.x * a_param.x + sin(u_time * a_param.w * 0.5) * a_param.y * 0.15;\n  instanceMat[3][1] = instanceMat[3][1] * u_resolution.y * zFactor - u_mouse.y * a_param.x + cos(u_time * a_param.w * 0.5) * a_param.z * 0.15;\n  instanceMat[3][2] = instanceMat[3][2];\n\n  instanceMat[0][0] = instanceMat[0][0] * u_scale;\n  instanceMat[1][1] = instanceMat[1][1] * u_scale;\n  instanceMat[2][2] = instanceMat[2][2] * u_scale;\n\n  instanceMat *= rotMat;\n\n\tmvPosition = instanceMat * mvPosition;\n#endif\n\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;",
        Wt =
          "#define GLSLIFY 1\nfloat map(float value, float min1, float max1, float min2, float max2) {\n  return min2 + (value - min1) * (max2 - min2) / (max1 - min1);\n}\n";
      class Ht extends Re.T {
        constructor() {
          (super(),
            (this._params = { basePosition: new He.P() }),
            (this._mouseTg = { x: 0, y: 0 }),
            (this._easing = 0.1),
            (this._nb = 250),
            (this._loaded = !1));
        }
        _setupGeometry() {
          u.WebGL.assets.models.piramed.scene.traverse((e) => {
            "Mesh" === e.type && (this._geometry = e.geometry.clone());
          });
        }
        _setupMaterial() {
          this._material = new jt({
            color: new Ke.I("white"),
            vertexColors: !0,
            transparent: !0,
            customUniforms: [
              { id: "u_time", type: "float", value: 0 },
              { id: "u_scale", type: "float", value: 1 },
              { id: "u_resolution", type: "vec2", value: new i.F() },
              { id: "u_mouse", type: "vec2", value: new i.F() },
            ],
            onBeforeCompile: function (e) {
              for (let t = 0; t < this._customUniforms.length; t++) {
                const n = this._customUniforms[t];
                ((e.uniforms[n.id] = n),
                  (e.vertexShader = "uniform ".concat(n.type, " ").concat(n.id, ";\n") + e.vertexShader),
                  (e.fragmentShader = "uniform ".concat(n.type, " ").concat(n.id, ";\n") + e.fragmentShader));
              }
              ((e.vertexShader = Vt + e.vertexShader),
                (e.vertexShader = Wt + e.vertexShader),
                (e.vertexShader = "attribute vec4 a_param;\n" + e.vertexShader),
                (e.vertexShader = "attribute vec4 a_angle;\n" + e.vertexShader),
                (e.vertexShader = "attribute vec4 a_color;\n" + e.vertexShader),
                (e.vertexShader = "varying vec4 v_color;\n" + e.vertexShader),
                (e.vertexShader = e.vertexShader.replace("#include <project_vertex>", Gt)),
                (e.vertexShader = e.vertexShader.replace(
                  "#include <worldpos_vertex>",
                  "#define GLSLIFY 1\n#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION )\n\tvec4 worldPosition = vec4( transformed, 1.0 );\n\t#ifdef USE_INSTANCING\n\t\tworldPosition = instanceMat * worldPosition;\n\t#endif\n\tworldPosition = modelMatrix * worldPosition;\n#endif",
                )),
                (e.fragmentShader = "varying vec4 v_color;\n" + e.fragmentShader),
                (e.fragmentShader = e.fragmentShader.replace(
                  "#include <output_fragment>",
                  "#define GLSLIFY 1\nvec3 col = v_color.rgb;\n\n#ifdef OPAQUE\ndiffuseColor.a = 1.0;\n#endif\n// https://github.com/mrdoob/three.js/pull/22425\n#ifdef USE_TRANSMISSION\ndiffuseColor.a *= transmissionAlpha + 0.1;\n#endif\noutgoingLight.rgb = col.rgb;\ndiffuseColor.a *= v_color.a;\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );",
                )));
            },
          });
        }
        _setupMesh() {
          this._mesh = new Lt.S(this._geometry, this._material, this._nb);
          const e = new It.y(),
            t = new He.P(),
            n = new Rt._(),
            r = new He.P(),
            o = new Float32Array(4 * this._nb),
            s = new Float32Array(4 * this._nb),
            a = new Float32Array(4 * this._nb),
            l = [
              { r: 93, g: 57, b: 154 },
              { r: 186, g: 136, b: 43 },
              { r: 40, g: 116, b: 100 },
              { r: 164, g: 148, b: 175 },
            ];
          for (let i = 0; i < this._nb; i++) {
            const c = 2 * Math.random() - 1,
              h = 2 * Math.random() - 1,
              d = 9 * Math.random(),
              f = u.mq.sm.matches ? 0.075 : 0.05;
            (t.set(c, h, d),
              r.set(f, f, f),
              e.compose(t, n, r),
              this._mesh.setMatrixAt(i, e),
              e.identity(),
              (o[4 * i] = l[i % 4].r / 255),
              (o[4 * i + 1] = l[i % 4].g / 255),
              (o[4 * i + 2] = l[i % 4].b / 255),
              (o[4 * i + 3] = Math.random()),
              (s[4 * i] = 2 * Math.random() - 1),
              (s[4 * i + 1] = 2 * Math.random() - 1),
              (s[4 * i + 2] = 2 * Math.random() - 1),
              (s[4 * i + 3] = 2 * Math.random() - 1 * Math.PI),
              (a[4 * i] = Math.random()),
              (a[4 * i + 1] = Math.random()),
              (a[4 * i + 2] = Math.random()),
              (a[4 * i + 3] = Math.random()));
          }
          (this._geometry.setAttribute("a_param", new kt.l(a, 4)),
            this._geometry.setAttribute("a_color", new kt.l(o, 4)),
            this._geometry.setAttribute("a_angle", new kt.l(s, 4)),
            (this._depthMaterial = new Bt({
              transparent: !0,
              customUniforms: {
                u_time: { type: "float", value: 0 },
                u_scale: { type: "float", value: 1 },
                u_resolution: { type: "vec2", value: new i.F() },
                u_mouse: { type: "vec2", value: new i.F() },
              },
              onBeforeCompile: function (e) {
                ((e.vertexShader = Vt + e.vertexShader),
                  (e.vertexShader = Wt + e.vertexShader),
                  (e.vertexShader = "attribute vec4 a_param;\n" + e.vertexShader),
                  (e.vertexShader = "attribute vec4 a_angle;\n" + e.vertexShader),
                  (e.vertexShader = "attribute vec4 a_color;\n" + e.vertexShader),
                  (e.vertexShader = "varying vec4 v_color;\n" + e.vertexShader),
                  (e.vertexShader = e.vertexShader.replace("#include <project_vertex>", Gt)));
              },
            })),
            (this._mesh.customDepthMaterial = this._depthMaterial),
            this.add(this._mesh));
        }
        onMousemove(e) {
          ((this._mouseTg.x = e.x), (this._mouseTg.y = e.y));
        }
        onAssetsLoaded() {
          ((this._loaded = !0), this._setupGeometry(), this._setupMaterial(), this._setupMesh());
        }
        resize({ camera: e }) {
          this._loaded &&
            ((this._pSize = Nt(e, 9.9)),
            this._material.customUniforms[2].value.set(this._pSize.width, this._pSize.height),
            this._depthMaterial.customUniforms.u_resolution.value.set(this._pSize.width, this._pSize.height));
        }
        update(e) {
          this._loaded &&
            ((this._material.customUniforms[0].value = e),
            (this._depthMaterial.customUniforms.u_time.value = e),
            this._updateMouse(),
            u.mq.sm.matches && this._updatePosition());
        }
        _updateMouse() {
          ((this._material.customUniforms[3].value.x +=
            (0.25 * this._mouseTg.x - this._material.customUniforms[3].value.x) * this._easing),
            (this._material.customUniforms[3].value.y +=
              (0.25 * this._mouseTg.y - this._material.customUniforms[3].value.y) * this._easing),
            (this._depthMaterial.customUniforms.u_mouse.value.x +=
              (0.25 * this._mouseTg.x - this._depthMaterial.customUniforms.u_mouse.value.x) * this._easing),
            (this._depthMaterial.customUniforms.u_mouse.value.y +=
              (0.25 * this._mouseTg.y - this._depthMaterial.customUniforms.u_mouse.value.y) * this._easing));
        }
        _updatePosition() {
          const e = u.sectionProgress,
            t =
              zt(Ut(e, 0, 1, 2, -5), -5, 1) +
              zt(Ut(e, 1.25, 1.5, 0, 5), 0, 5) -
              zt(Ut(e, 2.7, 3, 0, 5), 0, 5) +
              zt(Ut(e, 3.3, 3.5, 0, 5), 0, 9) -
              zt(Ut(e, 4.5, 5, 0, 5), 0, 4);
          ((this._params.basePosition.x = 0.25 * t),
            (this.position.x += (this._params.basePosition.x - this.position.x) * this._easing));
        }
      }
      n(2472);
      var qt = n(3993),
        Yt = n(8549),
        Zt = n(4302);
      class $t {
        constructor({
          width: e = 256,
          height: t = 256,
          format: n = Le.wk1,
          type: i = Le.VzW,
          minFilter: r = Le.TyD,
          magFilter: o = Le.TyD,
          depthBuffer: s = !1,
          stencilBuffer: a = !1,
          generateMipmaps: l = !1,
          material: u,
          debug: c = !1,
        }) {
          this.simulation = u;
          const h = {
            wrapS: Le.uWy,
            wrapT: Le.uWy,
            minFilter: r,
            magFilter: o,
            format: n,
            type: i,
            stencilBuffer: a,
            depthBuffer: s,
            generateMipmaps: l,
          };
          ((this._read = new Zt.d(e, t, h)), (this._write = new Zt.d(e, t, h)), c && this.debug());
        }
        swap() {
          const e = this._read;
          ((this._read = this._write), (this._write = e));
        }
        setSize(e, t) {
          (this._read.setSize(e, t), this._write.setSize(e, t));
        }
        debug() {
          ((this.debug1 = new Ie.K(new at.B(4, 4), new Be.v({ map: this._read.texture }))),
            (this.debug1.renderOrder = 1),
            (this.debug2 = new Ie.K(new at.B(1.4, 1.4), new Be.v({ map: this._write.texture }))),
            (this.debug2.renderOrder = 2),
            this.debug1.position.set(0, 2.5, 1),
            this.debug2.position.set(0, 0, 0),
            u.WebGL.add(this.debug1));
        }
        get read() {
          return this._read;
        }
        get write() {
          return this._write;
        }
      }
      var Xt = n(9046),
        Kt = n(140),
        Qt = n(3131);
      class Jt extends Re.T {
        constructor({
          positions: e = new Float32Array([-0.5, -0.5, 1.5, -0.5, -0.5, 1.5]),
          uvs: t = new Float32Array([0, 0, 2, 0, 0, 2]),
          material: n = new Yt.F({
            uniforms: { t_diffuse: { value: null } },
            vertexShader:
              "precision highp float;\n#define GLSLIFY 1\n\nuniform mat4 projectionMatrix;\nuniform mat4 modelMatrix;\nuniform mat4 viewMatrix;\nuniform mat4 modelViewMatrix;\n\nattribute lowp vec2 position;\nattribute lowp vec2 uv;\n\nvarying vec2 vUv;\n\nvoid main() {\n\n  vUv = uv;\n\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 0., 1.);\n}\n",
            fragmentShader:
              "precision highp float;\n#define GLSLIFY 1\n\nuniform sampler2D t_diffuse;\n\nvarying vec2 vUv;\n\nvoid main() {\n\n  vec4 texture = texture2D(t_diffuse, vUv);\n\n  vec3 color = texture.rgb;\n  float alpha = texture.a;\n\n  gl_FragColor = vec4(color, alpha);\n}\n",
          }),
          texture: i = null,
          scene: r = !1,
        } = {}) {
          (super(),
            (this._geometry = new Xt.u()),
            this._geometry.setAttribute("position", new Kt.Tl(e, 2)),
            this._geometry.setAttribute("uv", new Kt.Tl(t, 2)),
            i && ((n.uniforms.t_diffuse = { value: i }), (n.uniforms.t_diffuse.value.needsUpdate = !0)),
            (this._material = n),
            (this._mesh = new Ie.K(this._geometry, this._material)),
            // This post-processing triangle lives in clip space; it has no 3D bounding sphere.
            (this._mesh.frustumCulled = false),
            this.add(this._mesh),
            r &&
              ((this._camera = this.addOrthographicCamera({ width: 1, height: 1, near: 0, far: 1 })),
              (this._scene = this.addScene()),
              this._scene.add(this)));
        }
        addOrthographicCamera({
          width: e = window.innerWidth,
          height: t = window.innerHeight,
          near: n = 0,
          far: i = 100,
        } = {}) {
          return new Qt.i(e / -2, e / 2, t / 2, t / -2, n, i);
        }
        addScene({ scene: e = new At.x() } = {}) {
          return e;
        }
        get geometry() {
          return this._geometry;
        }
        get material() {
          return this._material;
        }
        set material(e) {
          ((this._material = e), (this._mesh.material = this._material));
        }
        get customDepthMaterial() {
          return this._mesh.customDepthMaterial;
        }
        set customDepthMaterial(e) {
          this._mesh.customDepthMaterial = e;
        }
        get scene() {
          return this._scene;
        }
        get camera() {
          return this._camera;
        }
      }
      var en =
          "#define GLSLIFY 1\nmat4 rotationMatrix(vec3 axis, float angle)\n{\n    axis = normalize(axis);\n    float s = sin(angle);\n    float c = cos(angle);\n    float oc = 1.0 - c;\n    \n    return mat4(oc * axis.x * axis.x + c,           oc * axis.x * axis.y - axis.z * s,  oc * axis.z * axis.x + axis.y * s,  0.0,\n                oc * axis.x * axis.y + axis.z * s,  oc * axis.y * axis.y + c,           oc * axis.y * axis.z - axis.x * s,  0.0,\n                oc * axis.z * axis.x - axis.y * s,  oc * axis.y * axis.z + axis.x * s,  oc * axis.z * axis.z + c,           0.0,\n                0.0,                                0.0,                                0.0,                                1.0);\n}\n\nmat3 calcLookAtMatrix(vec3 origin, vec3 target, float roll) {\n  vec3 rr = vec3(sin(roll), cos(roll), 0.0);\n  vec3 ww = normalize(target - origin);\n  vec3 uu = normalize(cross(ww, rr));\n  vec3 vv = normalize(cross(uu, ww));\n\n  return mat3(uu, vv, ww);\n}\n",
        tn =
          "#define GLSLIFY 1\n// mat4 rotMat = rotationMatrix(vec3(0., 0., a_angle.z), a_angle.w);\nvec4 mvPosition = vec4( transformed, 1.0 );\n\n// // Show Animation -----\n// float d = 0.00005;\n// float showVal = min(1., max(0., (u_show * (1. + d * (u_length - 1.))) - d * a_order));\n// showVal = qinticInOut(showVal);\n// float radius = mix(u_factor + a_random.x * 3., u_factor, showVal) + u_explode * a_random.y;\n\nvec3 pos = texture2D(t_position, a_id).xyz;\nvec3 basePos = pos;\n\n// pos.x = (pos.x - 0.5) * 2. * radius;\n// pos.y = (pos.y - 0.5) * 2. * radius;\n// pos.z = (pos.z - 0.5) * 2. * radius;\n\n// vec3 pos2 = texture2D(t_position, vec2(a_id.x + 0.5, a_id.y)).xyz;\n// pos2.x = (pos2.x - 0.5) * 2. * radius;\n// pos2.y = (pos2.y - 0.5) * 2. * radius;\n// pos2.z = (pos2.z - 0.5) * 2. * radius;\n\n// vec3 pos3 = texture2D(t_position, vec2(a_id.x, a_id.y + 0.5)).xyz;\n// pos3.x = (pos3.x - 0.5) * 2. * radius;\n// pos3.y = (pos3.y - 0.5) * 2. * radius;\n// pos3.z = (pos3.z - 0.5) * 2. * radius;\n\n// vec3 pos4 = texture2D(t_position, vec2(a_id.x + 0.5, a_id.y + 0.5)).xyz;\n// pos4.x = (pos4.x - 0.5) * 2. * radius;\n// pos4.y = (pos4.y - 0.5) * 2. * radius;\n// pos4.z = (pos4.z - 0.5) * 2. * radius;\n\n// pos = mix(pos, pos2, u_progress);\n// pos = mix(pos, pos3, max(0., u_progress - 1.));\n// pos = mix(pos, pos4, max(0., u_progress - 2.));\n\npos = texture2D(t_simulation, vec2(a_id.x * 2., a_id.y * 2.)).xyz;\n// vec3 basePos = pos;\n\n// Mouse Animation -----\nvec4 mPos = vec4(pos, 1.);\nmPos *= rotationMatrix(vec3(1., 0., 0.), u_rotation.x * -1.);\nmPos *= rotationMatrix(vec3(0., 1., 0.), u_rotation.y * -1.);\nmPos *= rotationMatrix(vec3(0., 0., 1.), u_rotation.z * -1.);\nmPos.y -= 1.;\nmPos.x += u_offset.x;\nmPos.y += u_offset.y;\nvec2 resolution = mix(\n  u_resolution - u_resolution * 0.5,\n  u_resolution2 - u_resolution2 * 0.5,\n  min(1., max(0., u_progress2))\n);\nvec2 m = u_mouse * vec2(1., 1.);\nfloat dist = smoothstep( 1.25 + abs(max(u_delta.x, u_delta.y)), 0., distance(mPos.xy, m * resolution)); \npos.x += dist * sin(u_time * a_random.y) * (a_random.z*0.35 + u_delta.x) * abs( u_explode - 1.);\npos.y += dist * cos(u_time * a_random.y) * (a_random.z* 0.35 + u_delta.y) * abs( u_explode - 1.);\n\n// pos.x += m.x * 0.05;\n// pos.y += m.y * 0.05;\n\n// Offset Position -----\n// pos += u_offset;\n\n// Mouse Animation -----\n// vec4 fake_frag_coord  = mvPosition * vec4(pos, 1.);\n// fake_frag_coord.xyz /= fake_frag_coord.w;\n// fake_frag_coord.w = 1.0 / fake_frag_coord.w;\n// fake_frag_coord.xyz *= vec3 (0.5) + vec3 (0.5);\n// fake_frag_coord.xy  *= u_resolution.xy * 0.5; \n// fake_frag_coord.xy  *= vec2(-1., 1.); \n\n// // Mouse Animation -----\n// vec4 mPos = vec4(pos.xy, 1., 1.);\n// mPos.y -= 1.;\n// mPos.xy += u_offset.xy;\n// // mPos *= rotationMatrix(vec3(1., 0., 0.), u_rotation.x);\n// // mPos *= rotationMatrix(vec3(0., 1., 0.), u_rotation.y);\n// // mPos *= rotationMatrix(vec3(0., 0., 1.), u_rotation.z);\n// vec4 tFluid = texture2D( t_fluid, (mPos.xy + u_resolution * 0.5) / u_resolution );\n// // pos.x += tFluid.r * 0.025;\n// // pos.x -= tFluid.b * 0.025;\n// pos.z -= tFluid.r * 0.01;\n\n// vec2 resolution = u_resolution * 0.5;\n// vec2 m = resolution * u_mouse * vec2(1., 1.);\n// float dist = smoothstep(2., 0., distance(pos.xy + u_offset.xy, m));\n// pos *= max(1., 1. + dist * 0.1 + dist * abs(sin(basePos.y * 120. + u_time * 0.5)) * 0.1);\n\nfloat n = snoise(pos * u_amplitude);\n// float n2 = snoise(pos * u_amplitude2 + u_time * 0.2);\nmat4 rotMat = rotationMatrix(vec3(1., 0., 1.), n);\n// mat4 rotMat2 = rotationMatrix(vec3(0., 1., 0.), mod(u_time * a_random.x * 2., 3.1416 * 2.));\nmat4 rotMat2 = rotationMatrix(vec3(0., 1., 1.), mod(n + u_time, 3.1416 * 2.));\n\nfloat scale = texture2D(t_scale, a_id).x * u_scale;\nfloat scale2 = texture2D(t_scale, vec2(a_id.x + 0.5, a_id.y)).x * u_scale;\nfloat scale3 = texture2D(t_scale, vec2(a_id.x, a_id.y + 0.5)).x * u_scale;\nfloat scale4 = texture2D(t_scale, vec2(a_id.x + 0.5, a_id.y + 0.5)).x * u_scale;\nscale = mix(scale, scale2, u_progress);\nscale = mix(scale, scale3, max(0., u_progress - 1.));\nscale = mix(scale, scale4, max(0., u_progress - 2.));\n\nscale += dist * 0.75 * abs( u_explode - 1.);\n\n#ifdef USE_INSTANCING\n  mat4 instanceMat = instanceMatrix;\n\n  instanceMat[3][0] = instanceMat[3][0] + pos.x;\n  instanceMat[3][1] = instanceMat[3][1] + pos.y;\n  instanceMat[3][2] = instanceMat[3][2] + pos.z;\n\n  mat4 rotMat3 = mat4(calcLookAtMatrix(vec3(instanceMat[3][0] + u_offset.x, instanceMat[3][1] + u_offset.y, instanceMat[3][2]), cameraPosition, 0.));\n\n  // instanceMat[0][0] = instanceMat[0][0] * smoothstep(0., 1., scale);\n  // instanceMat[1][1] = instanceMat[1][1] * smoothstep(0., 1., scale);\n  // instanceMat[2][2] = instanceMat[2][2] * smoothstep(0., 1., scale);\n\n  instanceMat[0][0] = instanceMat[0][0] * scale;\n  instanceMat[1][1] = instanceMat[1][1] * scale;\n  instanceMat[2][2] = instanceMat[2][2] * scale;\n\n  // instanceMat *= rotMat;\n  if (u_mobileRotation > 0.) {\n    instanceMat *= rotMat3;\n  } else {\n    instanceMat *= rotMat2;\n  }\n\n\tmvPosition = instanceMat * mvPosition;\n  // mvPosition.xyz += u_offset;\n#endif\n\n// Offset Position -----\nmat4 modViewMatrix = modelViewMatrix;\nmodViewMatrix[3][0] += u_offset.x;\nmodViewMatrix[3][1] += u_offset.y;\nmodViewMatrix *= rotationMatrix(vec3(1., 0., 0.), u_rotation.x);\nmodViewMatrix *= rotationMatrix(vec3(0., 1., 0.), u_rotation.y);\nmodViewMatrix *= rotationMatrix(vec3(0., 0., 1.), u_rotation.z);\n\nmvPosition = modViewMatrix * mvPosition;\n\n// mat4 testMatrix = modelMatrix;\n// testMatrix[3][0] += u_offset.x;\n// testMatrix *= rotationMatrix(vec3(0., 1., 0.), u_rotation);\n\n// mvPosition2 = testMatrix * mvPosition2;\n\nv_pos = mvPosition.xyz;\nv_pos.z += 10.;\n\n// // Mouse Animation -----\n// vec2 resolution = u_resolution * 0.5;\n// vec2 m = u_mouse * vec2(1., 1.);\n// // float dist = smoothstep(.1, 0., distance(mvPosition.xy / resolution, m));\n// float dist = step(distance(mvPosition.xy / resolution, m), .1);\n// mvPosition.x += dist * sin(u_time * a_random.y) * a_random.z;\n// mvPosition.y += dist * cos(u_time * a_random.y) * a_random.z;\n// // mvPosition.z += dist * cos(u_time * a_random.y) * a_random.z;\n// // mvPosition.z += dist * abs(sin(basePos.y * 120. + u_time * 0.5)) * 1.5;\n\n// vec4 tFluid = texture2D( t_fluid, (mvPosition.xy + vec2(1.) ) * 0.5);\n// mvPosition.x += tFluid.r * 0.01;\n// mvPosition.x -= tFluid.b * 0.01;\n// pos.y += tFluid.g * 0.01;\n// mvPosition.z += tFluid.r * 0.05;\n\ngl_Position = projectionMatrix * mvPosition;\n\nv_id = a_id;\nv_hover = dist;",
        nn =
          "#define GLSLIFY 1\n//\n// Description : Array and textureless GLSL 2D/3D/4D simplex \n//               noise functions.\n//      Author : Ian McEwan, Ashima Arts.\n//  Maintainer : stegu\n//     Lastmod : 20201014 (stegu)\n//     License : Copyright (C) 2011 Ashima Arts. All rights reserved.\n//               Distributed under the MIT License. See LICENSE file.\n//               https://github.com/ashima/webgl-noise\n//               https://github.com/stegu/webgl-noise\n// \n\nvec3 mod289(vec3 x) {\n  return x - floor(x * (1.0 / 289.0)) * 289.0;\n}\n\nvec4 mod289(vec4 x) {\n  return x - floor(x * (1.0 / 289.0)) * 289.0;\n}\n\nvec4 permute(vec4 x) {\n     return mod289(((x*34.0)+10.0)*x);\n}\n\nvec4 taylorInvSqrt(vec4 r)\n{\n  return 1.79284291400159 - 0.85373472095314 * r;\n}\n\nfloat snoise(vec3 v)\n  { \n  const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;\n  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);\n\n// First corner\n  vec3 i  = floor(v + dot(v, C.yyy) );\n  vec3 x0 =   v - i + dot(i, C.xxx) ;\n\n// Other corners\n  vec3 g = step(x0.yzx, x0.xyz);\n  vec3 l = 1.0 - g;\n  vec3 i1 = min( g.xyz, l.zxy );\n  vec3 i2 = max( g.xyz, l.zxy );\n\n  //   x0 = x0 - 0.0 + 0.0 * C.xxx;\n  //   x1 = x0 - i1  + 1.0 * C.xxx;\n  //   x2 = x0 - i2  + 2.0 * C.xxx;\n  //   x3 = x0 - 1.0 + 3.0 * C.xxx;\n  vec3 x1 = x0 - i1 + C.xxx;\n  vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y\n  vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y\n\n// Permutations\n  i = mod289(i); \n  vec4 p = permute( permute( permute( \n             i.z + vec4(0.0, i1.z, i2.z, 1.0 ))\n           + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) \n           + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));\n\n// Gradients: 7x7 points over a square, mapped onto an octahedron.\n// The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)\n  float n_ = 0.142857142857; // 1.0/7.0\n  vec3  ns = n_ * D.wyz - D.xzx;\n\n  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)\n\n  vec4 x_ = floor(j * ns.z);\n  vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)\n\n  vec4 x = x_ *ns.x + ns.yyyy;\n  vec4 y = y_ *ns.x + ns.yyyy;\n  vec4 h = 1.0 - abs(x) - abs(y);\n\n  vec4 b0 = vec4( x.xy, y.xy );\n  vec4 b1 = vec4( x.zw, y.zw );\n\n  //vec4 s0 = vec4(lessThan(b0,0.0))*2.0 - 1.0;\n  //vec4 s1 = vec4(lessThan(b1,0.0))*2.0 - 1.0;\n  vec4 s0 = floor(b0)*2.0 + 1.0;\n  vec4 s1 = floor(b1)*2.0 + 1.0;\n  vec4 sh = -step(h, vec4(0.0));\n\n  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;\n  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;\n\n  vec3 p0 = vec3(a0.xy,h.x);\n  vec3 p1 = vec3(a0.zw,h.y);\n  vec3 p2 = vec3(a1.xy,h.z);\n  vec3 p3 = vec3(a1.zw,h.w);\n\n//Normalise gradients\n  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));\n  p0 *= norm.x;\n  p1 *= norm.y;\n  p2 *= norm.z;\n  p3 *= norm.w;\n\n// Mix final noise value\n  vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);\n  m = m * m;\n  return 105.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), \n                                dot(p2,x2), dot(p3,x3) ) );\n  }",
        rn =
          "#define GLSLIFY 1\nfloat qinticOut(float t) {\n  // return 1.0 - (pow(t - 1.0, 5.0));\n  return 1.0 - pow(1.0 - t , 5.0);\n  // return 1.0 - ((t - 1.0)*(t - 1.0)*(t - 1.0)*(t - 1.0)*(t - 1.0));\n}\n",
        on =
          "#define GLSLIFY 1\nfloat qinticInOut(float x)\n{\n  //  x < 0.5 ? 16 * x * x * x * x * x : 1 - pow(-2 * x + 2, 5) / 2;\n  float inValue = 16.0 * x * x * x * x * x;\n  float outValue = 1.0 - pow(-2.0 * x + 2.0, 5.0) / 2.0;\n  return step(inValue , 0.5) * inValue + step(0.5,outValue) * outValue;\n}\n",
        sn =
          "precision highp float;\n#define GLSLIFY 1\n\nuniform mat4 projectionMatrix;\nuniform mat4 modelMatrix;\nuniform mat4 viewMatrix;\nuniform mat4 modelViewMatrix;\n\nattribute lowp vec2 position;\nattribute highp vec2 uv;\n\nvarying vec2 vUv;\n\nvoid main() {\n\n  vUv = uv;\n\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 0., 1.);\n}\n";
      class an extends Re.T {
        constructor({ fluid: e = null } = {}) {
          (super(),
            (this._nb = u.isMobile ? 7e3 : 1e4),
            (this._loaded = !1),
            (this.objectVisible = !0),
            (this.active = !1),
            (this._hasRendered = !1),
            (this._posRT = null),
            (this._easing = 0.1),
            (this._factor = u.isMobile ? 2.5 : 4.35),
            (this._scale = u.isMobile ? 1.2 : 1.55),
            (this._m = { x: 0, y: 0 }),
            (this._mTg = { x: 0, y: 0 }),
            (this._mPr = { x: 0, y: 0 }),
            (this._mDelta = { x: 0, y: 0 }),
            (this.royYEnd = u.isMobile ? 5.8 : 6),
            (this._params = {
              pr: 0,
              baseRotation: new He.P(0, -0.25 * Math.PI, 0),
              basePosition: new He.P(),
            }),
            (this._position1 = new He.P(0, -1.19, 0)),
            this.position.copy(this._position1),
            (this._fluid = e));
        }
        _setupFBO() {
          const e = new Uint8Array(4e4);
          u.WebGL.renderer.readRenderTargetPixels(this._posRT, 0, 0, 100, 100, e);
          const t = new Uint8Array(4e4);
          u.WebGL.renderer.readRenderTargetPixels(this._posRT, 100, 0, 100, 100, t);
          const n = new Uint8Array(4e4);
          u.WebGL.renderer.readRenderTargetPixels(this._posRT, 0, 100, 100, 100, n);
          const r = new Uint8Array(4e4);
          u.WebGL.renderer.readRenderTargetPixels(this._posRT, 100, 100, 100, 100, r);
          const o = new Uint8Array(4e4);
          u.WebGL.renderer.readRenderTargetPixels(this._posRT, 0, 0, 100, 100, o);
          const s = [],
            a = [],
            l = [],
            c = [],
            h = [];
          {
            let t = 0;
            for (let n = 0; n < e.length; n += 4)
              (s.push({ x: e[n], y: e[n + 1], z: e[n + 2], index: t, order: null }), t++);
            s.sort((e, t) => t.y - e.y);
            for (let e = 0; e < s.length; e++) s[e].order = e;
            s.sort((e, t) => e.index - t.index);
          }
          {
            let e = 0;
            for (let n = 0; n < t.length; n += 4) (a.push({ x: t[n], index: e, order: null }), e++);
            a.sort((e, t) => e.x - t.x);
            for (let e = 0; e < a.length; e++) a[e].order = e;
            a.sort((e, t) => e.index - t.index);
          }
          {
            let e = 0;
            for (let t = 0; t < n.length; t += 4) (l.push({ x: n[t], index: e, order: null }), e++);
            l.sort((e, t) => t.x - e.x);
            for (let e = 0; e < l.length; e++) l[e].order = e;
            l.sort((e, t) => e.index - t.index);
          }
          {
            let e = 0;
            for (let t = 0; t < r.length; t += 4) (c.push({ y: r[t + 1], index: e, order: null }), e++);
            c.sort((e, t) => t.y - e.y);
            for (let e = 0; e < c.length; e++) c[e].order = e;
            c.sort((e, t) => e.index - t.index);
          }
          {
            let e = 0;
            for (let t = 0; t < o.length; t += 4) (h.push({ y: o[t + 1], index: e, order: null }), e++);
            h.sort((e, t) => e.y - t.y);
            for (let e = 0; e < h.length; e++) h[e].order = e;
            h.sort((e, t) => e.index - t.index);
          }
          const d = 100,
            f = 100,
            m = new Float32Array(4e4);
          ((this._tParams = new qt.I(m, d, f, Le.wk1, Le.VzW, Le.xfE, Le.rpg, Le.rpg, Le.TyD, Le.TyD, 0)),
            (this._tParams.generateMipmaps = !1));
          const p = new Float32Array(4e4);
          ((this._tParams2 = new qt.I(p, d, f, Le.wk1, Le.VzW, Le.xfE, Le.rpg, Le.rpg, Le.TyD, Le.TyD, 0)),
            (this._tParams2.generateMipmaps = !1));
          const v = new Float32Array(4e4);
          ((this._tParams3 = new qt.I(v, d, f, Le.wk1, Le.VzW, Le.xfE, Le.rpg, Le.rpg, Le.TyD, Le.TyD, 0)),
            (this._tParams3.generateMipmaps = !1));
          for (let e = 0; e < this._nb; e++)
            ((this._tParams.image.data[4 * e] = e % 2 == 0 ? Math.random() : -1 * Math.random()),
              (this._tParams.image.data[4 * e + 1] = Math.floor(e / 100) / 200 + 0.0025),
              (this._tParams.image.data[4 * e + 2] = s[e].order),
              (this._tParams.image.data[4 * e + 3] = 2e-4 * Math.random() - 1e-4),
              (this._tParams2.image.data[4 * e] = a[e].order),
              (this._tParams2.image.data[4 * e + 1] = l[e].order),
              (this._tParams2.image.data[4 * e + 2] = c[e].order),
              (this._tParams2.image.data[4 * e + 3] = h[e].order),
              (this._tParams3.image.data[4 * e] = 1 + 5 * Math.random()),
              (this._tParams3.image.data[4 * e + 1] = 2 * Math.random() - 1),
              (this._tParams3.image.data[4 * e + 2] = Ut(s[e].x, 0, 256, -1, 1)),
              (this._tParams3.image.data[4 * e + 3] = 0));
          ((this._tParams.needsUpdate = !0),
            (this._tParams2.needsUpdate = !0),
            (this._tParams3.needsUpdate = !0),
            (this._fboPos = new $t({ width: 200, height: 200, type: u.isDesktop ? Le.VzW : Le.cLu })),
            (this._fboSpring = new $t({ width: 200, height: 200, type: u.isDesktop ? Le.VzW : Le.cLu })),
            (this._simulationPos = new Jt({
              material: new Yt.F({
                uniforms: {
                  t_position: { value: null },
                  t_velocity: { value: null },
                  t_params: { value: this._tParams },
                  t_params2: { value: this._tParams2 },
                  t_pos: { value: null },
                  t_oPos: { value: null },
                  u_show: { value: 0 },
                  u_length: { value: this._nb },
                  u_explode: { value: 0 },
                  u_factor: { value: this._factor },
                  u_progress: { value: 0 },
                  u_rendered: { value: 0 },
                },
                vertexShader: sn,
                fragmentShader:
                  "precision highp float;\n#define GLSLIFY 1\n\nuniform sampler2D t_position;\nuniform sampler2D t_oPos;\nuniform sampler2D t_velocity;\nuniform sampler2D t_params;\nuniform sampler2D t_params2;\n\nuniform float u_factor;\nuniform float u_length;\nuniform float u_show;\nuniform float u_explode;\nuniform float u_progress;\nuniform float u_rendered;\n\nvarying vec2 vUv;\n\nfloat qinticInOut(float x)\n{\n  //  x < 0.5 ? 16 * x * x * x * x * x : 1 - pow(-2 * x + 2, 5) / 2;\n  float inValue = 16.0 * x * x * x * x * x;\n  float outValue = 1.0 - pow(-2.0 * x + 2.0, 5.0) / 2.0;\n  return step(inValue , 0.5) * inValue + step(0.5,outValue) * outValue;\n}\n\nvoid main() {\n  vec4 tOpos = texture2D(t_oPos, vUv);\n  vec3 pos = tOpos.xyz;\n\n  if (u_rendered > 0.) {\n    vec4 tVelocity = texture2D(t_velocity, vUv);\n    pos += tVelocity.xyz;\n\n  } else {\n    vec4 tParams = texture2D(t_params, vUv);\n    vec4 tParams2 = texture2D(t_params2, vUv);\n\n    // Show Animation -----\n    float d = 0.00005;\n    float d2 = 0.0005;\n    float showVal = min(1., max(0., (u_show * (1. + d * (u_length - 1.))) - d * tParams.z));\n    showVal = qinticInOut(showVal);\n    // float radius = mix(u_factor + tParams.x * 3., u_factor, showVal) + u_explode * tParams.y;\n    float radius = mix(u_factor + tParams.x * 3., u_factor, showVal) + min(1., max(0., (u_explode * (u_length - 1.)) - d2 * tParams2.w));\n\n    pos = texture2D(t_position, vec2(vUv.x * 0.5, vUv.y * 0.5)).xyz;\n    vec3 basePos = pos;\n\n    pos.x = (pos.x - 0.5) * 2. * radius;\n    pos.y = (pos.y - 0.5) * 2. * radius;\n    pos.z = (pos.z - 0.5) * 2. * radius;\n\n    vec3 pos2 = texture2D(t_position, vec2(vUv.x * 0.5 + 0.5, vUv.y * 0.5)).xyz;\n    pos2.x = (pos2.x - 0.5) * 2. * radius;\n    pos2.y = (pos2.y - 0.5) * 2. * radius;\n    pos2.z = (pos2.z - 0.5) * 2. * radius;\n\n    vec3 pos3 = texture2D(t_position, vec2(vUv.x * 0.5, vUv.y * 0.5 + 0.5)).xyz;\n    pos3.x = (pos3.x - 0.5) * 2. * radius;\n    pos3.y = (pos3.y - 0.5) * 2. * radius;\n    pos3.z = (pos3.z - 0.5) * 2. * radius;\n\n    vec3 pos4 = texture2D(t_position, vec2(vUv.x * 0.5 + 0.5, vUv.y * 0.5 + 0.5)).xyz;\n    pos4.x = (pos4.x - 0.5) * 2. * radius;\n    pos4.y = (pos4.y - 0.5) * 2. * radius;\n    pos4.z = (pos4.z - 0.5) * 2. * radius;\n\n    pos = mix(pos, pos2, u_progress);\n    pos = mix(pos, pos3, max(0., u_progress - 1.));\n    pos = mix(pos, pos4, max(0., u_progress - 2.));\n  }\n\n  gl_FragColor = vec4(pos, 1.);\n}\n",
              }),
              scene: !0,
            })),
            (this._simulationPos.material.uniforms.t_position.value =
              u.WebGL.assets.textures.cone_position_exr),
            (this._simulationPos.material.uniforms.t_position.value.minFilter =
              this._simulationPos.material.uniforms.t_position.value.magFilter =
                Le.TyD),
            (this._simulationPos.material.uniforms.t_position.value.flipY = !0),
            (this._simulationPos.material.uniforms.t_position.value.needsUpdate = !0),
            (this._simulationPos.material.needsUpdate = !0),
            (this._simulationSpring = new Jt({
              material: new Yt.F({
                uniforms: {
                  t_position: { value: null },
                  t_oTarget: { value: null },
                  t_params: { value: this._tParams },
                  t_params2: { value: this._tParams2 },
                  t_params3: { value: this._tParams3 },
                  t_velocity: { value: null },
                  t_oVelocity: { value: null },
                  u_show: { value: 0 },
                  u_length: { value: this._nb },
                  u_explode: { value: 0 },
                  u_factor: { value: this._factor },
                  u_progress: { value: 0 },
                  u_spring: { value: 0.006 },
                  u_friction: { value: 0.892 },
                  u_resolution: { value: new i.F() },
                  u_rendered: { value: 0 },
                },
                vertexShader: sn,
                fragmentShader:
                  "precision highp float;\n#define GLSLIFY 1\n\nuniform sampler2D t_oTarget;\nuniform sampler2D t_position;\nuniform sampler2D t_oVelocity;\nuniform sampler2D t_params;\nuniform sampler2D t_params2;\nuniform sampler2D t_params3;\n\nuniform vec2 u_resolution;\nuniform float u_factor;\nuniform float u_length;\nuniform float u_show;\nuniform float u_explode;\nuniform float u_progress;\nuniform float u_spring;\nuniform float u_friction;\nuniform float u_rendered;\nuniform float u_delay;\n\nvarying vec2 vUv;\n\nfloat qinticInOut(float x)\n{\n  //  x < 0.5 ? 16 * x * x * x * x * x : 1 - pow(-2 * x + 2, 5) / 2;\n  float inValue = 16.0 * x * x * x * x * x;\n  float outValue = 1.0 - pow(-2.0 * x + 2.0, 5.0) / 2.0;\n  return step(inValue , 0.5) * inValue + step(0.5,outValue) * outValue;\n}\n\nvoid main() {\n  float vx = 0.;\n  float vy = 0.;\n  float vz = 0.;\n\n  if (u_rendered > 0.) {\n    vec4 tParams = texture2D(t_params, vUv);\n    vec4 tParams2 = texture2D(t_params2, vUv);\n    vec4 tParams3 = texture2D(t_params3, vUv);\n\n    // Show Animation -----\n    float d = 0.00005;\n    float d3 = 0.00015;\n    float showVal = min(1., max(0., (u_show * (1. + d * (u_length - 1.))) - d * tParams.z));\n    showVal = qinticInOut(showVal);\n    // float radius = mix(u_factor + tParams.x * 3., u_factor, showVal) + u_explode * tParams.y;\n    // float radius = mix(u_factor + tParams.x * 3., u_factor, showVal) + min(1., max(0., u_explode * (1. + d3 * (u_length - 1.)) - d3 * tParams2.w)) * 6.;\n    float radius = mix(u_factor + tParams.x * 3., u_factor, showVal);\n\n    vec3 pos = texture2D(t_position, vec2(vUv.x * 0.5, vUv.y * 0.5)).xyz;\n    vec3 basePos = pos;\n\n    pos.x = (pos.x - 0.5) * 2. * radius;\n    pos.y = (pos.y - 0.5) * 2. * radius;\n    pos.z = (pos.z - 0.5) * 2. * radius;\n\n    vec3 pos2 = texture2D(t_position, vec2(vUv.x * 0.5 + 0.5, vUv.y * 0.5)).xyz;\n    pos2.x = (pos2.x - 0.5) * 2. * radius;\n    pos2.y = (pos2.y - 0.5) * 2. * radius;\n    pos2.z = (pos2.z - 0.5) * 2. * radius;\n\n    vec3 pos3 = texture2D(t_position, vec2(vUv.x * 0.5, vUv.y * 0.5 + 0.5)).xyz;\n    pos3.x = (pos3.x - 0.5) * 2. * radius;\n    pos3.y = (pos3.y - 0.5) * 2. * radius;\n    pos3.z = (pos3.z - 0.5) * 2. * radius;\n\n    vec3 pos4 = texture2D(t_position, vec2(vUv.x * 0.5 + 0.5, vUv.y * 0.5 + 0.5)).xyz;\n    pos4.x = (pos4.x - 0.5) * 2. * radius;\n    pos4.y = (pos4.y - 0.5) * 2. * radius;\n    pos4.z = (pos4.z - 0.5) * 2. * radius;\n\n    // vec3 pos5 = tParams3.xyz;\n    // pos5.xy *= u_resolution * 2.;\n\n    // vec3 pos5 = tParams3.xyz;\n    // pos5.xyz *= vec3(u_resolution * 2., u_resolution.x * 2.);\n\n    float d2 = 0.0005;\n    float d4 = u_delay; // 0.000025 for mobile and 0.0005 for dekstop\n    pos = mix(pos, pos2, min(1., max(0., ((u_progress * (1. + d4 * (u_length - 1.))) - d4 * tParams2.x))));\n    pos = mix(pos, pos3, min(1., max(0., ((max(0., u_progress - 1.) * (1. + d2 * (u_length - 1.))) - d2 * tParams2.y))));\n    pos = mix(pos, pos4, min(1., max(0., ((max(0., u_progress - 2.) * (1. + d4 * (u_length - 1.))) - d4 * tParams2.z))));\n    pos = mix(pos, pos * tParams3.x, min(1., max(0., u_explode * (1. + d3 * (u_length - 1.)) - d3 * tParams2.w)));\n\n    vec4 tOtarget = texture2D(t_oTarget, vUv);\n    vec4 tOVelocity = texture2D(t_oVelocity, vUv);\n\n    float spring = u_spring + tParams.w;\n    float friction = u_friction;\n\n    float dx = pos.x - tOtarget.x;\n    float dy = pos.y - tOtarget.y;\n    float dz = pos.z - tOtarget.z;\n\n    float ax = dx * spring;\n    float ay = dy * spring;\n    float az = dz * spring;\n\n    vx = tOVelocity.x + ax;\n    vy = tOVelocity.y + ay;\n    vz = tOVelocity.z + az;\n\n    vx *= friction;\n    vy *= friction;\n    vz *= friction;\n  }\n\n  gl_FragColor = vec4(vec3(vx, vy, vz), 1.);\n}\n",
              }),
              scene: !0,
            })),
            (this._simulationSpring.material.uniforms.t_position.value =
              u.WebGL.assets.textures.cone_position_exr),
            (this._simulationSpring.material.uniforms.t_position.value.minFilter =
              this._simulationSpring.material.uniforms.t_position.value.magFilter =
                Le.TyD),
            (this._simulationSpring.material.uniforms.t_position.value.flipY = !0),
            (this._simulationSpring.material.uniforms.t_position.value.needsUpdate = !0),
            (this._simulationSpring.material.needsUpdate = !0));
        }
        _setupGeometry() {
          u.WebGL.assets.models.piramed.scene.traverse((e) => {
            "Mesh" === e.type && (this._geometry = e.geometry.clone());
          });
        }
        _setupMaterial() {
          ((this._material = new jt({
            transparent: !0,
            customUniforms: [
              { id: "t_position", type: "sampler2D", value: null },
              { id: "t_scale", type: "sampler2D", value: null },
              { id: "t_color", type: "sampler2D", value: null },
              { id: "u_factor", type: "float", value: this._factor },
              { id: "u_time", type: "float", value: 0 },
              { id: "u_scale", type: "float", value: this._scale },
              { id: "u_amplitude", type: "float", value: 0.619 },
              { id: "u_colorFactor", type: "float", value: 1.3 },
              { id: "u_show", type: "float", value: 0 },
              { id: "u_length", type: "float", value: this._nb },
              { id: "u_mouse", type: "vec2", value: new i.F(0, 0) },
              { id: "u_resolution", type: "vec2", value: new i.F(u.window.w, u.window.h) },
              { id: "u_offset", type: "vec3", value: new He.P(0, 0, 0) },
              { id: "u_explode", type: "float", value: 0 },
              { id: "u_progress", type: "float", value: 0 },
              { id: "u_rotation", type: "vec3", value: new He.P() },
              { id: "u_amplitude2", type: "float", value: 0.5 },
              { id: "t_simulation", type: "sampler2D", value: null },
              {
                id: "t_fluid",
                type: "sampler2D",
                value: this._fluid ? this._fluid.density.read.texture : null,
              },
              { id: "u_resolution2", type: "vec2", value: new i.F() },
              { id: "u_progress2", type: "float", value: 0 },
              { id: "u_delta", type: "vec2", value: new i.F() },
              { id: "u_delay", type: "vec2", value: u.isMobile ? 25e-6 : 5e-4 },
              { id: "u_mobileRotation", type: "float", value: u.isDesktop ? 0 : 1 * Math.PI },
            ],
            onBeforeCompile: function (e) {
              for (let t = 0; t < this._customUniforms.length; t++) {
                const n = this._customUniforms[t];
                ((e.uniforms[n.id] = n),
                  (e.vertexShader = "uniform ".concat(n.type, " ").concat(n.id, ";\n") + e.vertexShader),
                  (e.fragmentShader = "uniform ".concat(n.type, " ").concat(n.id, ";\n") + e.fragmentShader));
              }
              ((e.vertexShader = nn + e.vertexShader),
                (e.vertexShader = on + e.vertexShader),
                (e.vertexShader = en + e.vertexShader),
                (e.vertexShader = rn + e.vertexShader),
                (e.vertexShader = "attribute vec4 a_random;\n" + e.vertexShader),
                (e.vertexShader = "attribute vec4 a_angle;\n" + e.vertexShader),
                (e.vertexShader = "attribute vec2 a_id;\n" + e.vertexShader),
                (e.vertexShader = "varying vec2 v_id;\n" + e.vertexShader),
                (e.vertexShader = "varying vec3 v_pos;\n" + e.vertexShader),
                (e.vertexShader = "varying float v_hover;\n" + e.vertexShader),
                (e.vertexShader = "attribute float a_order;\n" + e.vertexShader),
                (e.vertexShader = "attribute float a_index;\n" + e.vertexShader),
                (e.vertexShader = e.vertexShader.replace("#include <project_vertex>", tn)),
                (e.vertexShader = e.vertexShader.replace(
                  "#include <worldpos_vertex>",
                  "#define GLSLIFY 1\n#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION )\n\tvec4 worldPosition = vec4( transformed, 1.0 );\n\t#ifdef USE_INSTANCING\n\t\tworldPosition = instanceMat * worldPosition;\n\t#endif\n\tworldPosition = modelMatrix * worldPosition;\n#endif",
                )),
                (e.fragmentShader = "varying vec3 v_pos;\n" + e.fragmentShader),
                (e.fragmentShader = "varying vec2 v_id;\n" + e.fragmentShader),
                (e.fragmentShader = "varying float v_hover;\n" + e.fragmentShader),
                (e.fragmentShader = e.fragmentShader.replace(
                  "#include <output_fragment>",
                  "#define GLSLIFY 1\nvec3 col = texture2D(t_color, v_id).xyz;\nvec3 col2 = texture2D(t_color, vec2(v_id.x + 0.5, v_id.y)).xyz;\nvec3 col3 = texture2D(t_color, vec2(v_id.x, v_id.y + 0.5)).xyz;\nvec3 col4 = texture2D(t_color, vec2(v_id.x + 0.5, v_id.y + 0.5)).xyz;\ncol = mix(col, col2, u_progress);\ncol = mix(col, col3, max(0., u_progress - 1.));\ncol = mix(col, col4, max(0., u_progress - 2.));\n// col += v_hover * 0.5;\ncol = mix(col, vec3(0.45), max(0., v_hover - u_explode) * abs( u_explode - 1.));\n\n#ifdef OPAQUE\ndiffuseColor.a = 1.0;\n#endif\n// https://github.com/mrdoob/three.js/pull/22425\n#ifdef USE_TRANSMISSION\ndiffuseColor.a *= transmissionAlpha + 0.1;\n#endif\noutgoingLight.rgb = col.rgb * u_colorFactor;\n// outgoingLight.rgb = vec3(smoothstep(-7., 5., v_pos.z));\n// outgoingLight.rgb = vec3(step(1., v_pos.y / (u_resolution.y * 0.5)));\n// outgoingLight.rgb = vec3(v_pos.x / (u_resolution.x * 0.5));\n// outgoingLight.rgb = vec3(v_pos.y / (u_resolution.y * 0.5));\n// float alpha = diffuseColor.a * mix(smoothstep(-8., 5., v_pos.z), 1., u_explode);\nfloat alpha = diffuseColor.a * smoothstep(-4.5, 4., v_pos.z);\ngl_FragColor = vec4( outgoingLight, alpha );",
                )));
            },
          })),
            (this._material.customUniforms[0].value = u.WebGL.assets.textures.cone_position_exr),
            (this._material.customUniforms[1].value = u.WebGL.assets.textures.cone_scale),
            (this._material.customUniforms[2].value = u.WebGL.assets.textures.cone_color),
            (this._material.customUniforms[0].value.minFilter =
              this._material.customUniforms[0].value.magFilter =
                Le.TyD),
            (this._material.customUniforms[0].value.flipY = !0),
            (this._material.customUniforms[0].value.needsUpdate = !0),
            (this._material.customUniforms[1].value.minFilter =
              this._material.customUniforms[0].value.magFilter =
                Le.TyD),
            (this._material.customUniforms[1].value.flipY = !1),
            (this._material.customUniforms[1].value.needsUpdate = !0),
            (this._material.customUniforms[2].value.minFilter =
              this._material.customUniforms[0].value.magFilter =
                Le.TyD),
            (this._material.customUniforms[2].value.flipY = !1),
            (this._material.customUniforms[2].value.needsUpdate = !0),
            (this._material.needsUpdate = !0));
        }
        _setupMesh() {
          this._mesh = new Lt.S(this._geometry, this._material, this._nb);
          const e = new It.y(),
            t = new He.P(),
            n = new Rt._(),
            r = new He.P(),
            o = new Float32Array(4 * this._nb),
            s = new Float32Array(4 * this._nb),
            a = new Float32Array(2 * this._nb),
            l = new Float32Array(this._nb),
            c = new Float32Array(this._nb);
          let h = 0;
          for (let i = 0; i < this._nb; i++) {
            const d = 0,
              f = 0,
              m = 0,
              p = 0.1;
            (t.set(d, f, m),
              r.set(p, p, p),
              e.compose(t, n, r),
              this._mesh.setMatrixAt(i, e),
              e.identity(),
              (a[2 * i] = (i % 100) / 200 + 0.0025),
              (a[2 * i + 1] = Math.floor(h / 100) / 200 + 0.0025),
              (s[4 * i] = Math.random()),
              (s[4 * i + 1] = Math.random()),
              (s[4 * i + 2] = Math.random()),
              (s[4 * i + 3] = Math.random()),
              (l[i] = i),
              (c[i] = 0),
              (o[4 * i] = i % 2 == 0 ? Math.random() : -1 * Math.random()),
              (o[4 * i + 1] = 0.8 * Math.random() + 0.2),
              (o[4 * i + 2] = u.isMobile ? 0.5 * Math.random() : 0.5 * Math.random() + 0.5),
              (o[4 * i + 3] = 0),
              h++);
          }
          (this._geometry.setAttribute("a_index", new kt.l(l, 1)),
            this._geometry.setAttribute("a_order", new kt.l(c, 1)),
            this._geometry.setAttribute("a_id", new kt.l(a, 2)),
            this._geometry.setAttribute("a_angle", new kt.l(s, 4)),
            this._geometry.setAttribute("a_random", new kt.l(o, 4)),
            (this._depthMaterial = new Bt({
              transparent: !0,
              customUniforms: {
                t_position: { type: "sampler2D", value: this._material.customUniforms[0].value },
                t_scale: { type: "sampler2D", value: this._material.customUniforms[1].value },
                t_color: { type: "sampler2D", value: this._material.customUniforms[2].value },
                u_factor: { type: "float", value: this._factor },
                u_time: { type: "float", value: 0 },
                u_scale: { type: "float", value: this._scale },
                u_amplitude: { type: "float", value: 0.619 },
                u_colorFactor: { type: "float", value: 1.3 },
                u_show: { type: "float", value: 0 },
                u_length: { type: "float", value: this._nb },
                u_mouse: { type: "vec2", value: new i.F(0, 0) },
                u_resolution: { type: "vec2", value: new i.F(u.window.w, u.window.h) },
                u_offset: { type: "vec3", value: new He.P(0, 0, 0) },
                u_explode: { type: "float", value: 0 },
                u_progress: { type: "float", value: 0 },
                u_rotation: { type: "vec3", value: new He.P() },
                u_amplitude2: { type: "float", value: 0.5 },
                t_simulation: { type: "sampler2D", value: null },
                t_fluid: { type: "sampler2D", value: this._fluid ? this._fluid.density.read.texture : null },
                u_resolution2: { type: "vec2", value: new i.F() },
                u_progress2: { type: "float", value: 0 },
                u_delta: { type: "vec2", value: new i.F() },
                u_mobileRotation: { type: "float", value: u.isDesktop ? 1 * Math.PI : 0 },
              },
              onBeforeCompile: function (e) {
                ((e.vertexShader = nn + e.vertexShader),
                  (e.vertexShader = on + e.vertexShader),
                  (e.vertexShader = en + e.vertexShader),
                  (e.vertexShader = rn + e.vertexShader),
                  (e.vertexShader = "attribute vec4 a_random;\n" + e.vertexShader),
                  (e.vertexShader = "attribute vec4 a_angle;\n" + e.vertexShader),
                  (e.vertexShader = "attribute vec2 a_id;\n" + e.vertexShader),
                  (e.vertexShader = "varying vec2 v_id;\n" + e.vertexShader),
                  (e.vertexShader = "varying vec3 v_pos;\n" + e.vertexShader),
                  (e.vertexShader = "varying float v_hover;\n" + e.vertexShader),
                  (e.vertexShader = "attribute float a_order;\n" + e.vertexShader),
                  (e.vertexShader = "attribute float a_index;\n" + e.vertexShader),
                  (e.vertexShader = e.vertexShader.replace("#include <project_vertex>", tn)));
              },
            })),
            (this._mesh.customDepthMaterial = this._depthMaterial),
            this.add(this._mesh));
        }
        activate({ delay: e = 0 } = {}) {
          if (!this.active) {
            const t = 3;
            (A.p8.killTweensOf(this._simulationPos.material.uniforms.u_show),
              A.p8.to(this._simulationPos.material.uniforms.u_show, {
                value: 1,
                duration: t,
                ease: "Power0.easeNone",
                delay: e,
              }),
              A.p8.killTweensOf(this._simulationSpring.material.uniforms.u_show),
              A.p8.to(this._simulationSpring.material.uniforms.u_show, {
                value: 1,
                duration: t,
                ease: "Power0.easeNone",
                delay: e,
              }),
              A.p8.killTweensOf(this._material.customUniforms[8]),
              A.p8.to(this._material.customUniforms[8], {
                value: 1,
                duration: t,
                ease: "Power0.easeNone",
                delay: e,
              }),
              A.p8.killTweensOf(this._depthMaterial.customUniforms.u_show),
              A.p8.to(this._depthMaterial.customUniforms.u_show, {
                value: 1,
                duration: t,
                ease: "Power0.easeNone",
                delay: e,
              }),
              A.p8.killTweensOf(this._params.baseRotation),
              A.p8.to(this._params.baseRotation, { y: 0, duration: t, ease: "Power2.easeOut", delay: e }),
              (this.active = !0));
          }
        }
        deactivate({ delay: e = 0 } = {}) {
          this.active &&
            (A.p8.killTweensOf(this._material.customUniforms[8]),
            A.p8.to(this._material.customUniforms[8], {
              value: 3,
              duration: 3,
              ease: "Power0.easeNone",
              delay: e,
            }),
            A.p8.killTweensOf(this._depthMaterial.customUniforms.u_show),
            A.p8.to(this._depthMaterial.customUniforms.u_show, {
              value: 3,
              duration: 3,
              ease: "Power0.easeNone",
              delay: e,
            }),
            (this.active = !1));
        }
        setProgess(e) {}
        onMousedown(e) {
          ((this._mTg = e),
            (this._mPr.x = this._mTg.x),
            (this._mPr.y = this._mTg.y),
            (this._mDelta.x = 0),
            (this._mDelta.y = 0));
        }
        onMousemove(e) {
          ((this._mTg = e),
            u.isMobile
              ? ((this._mDelta.x = zt(50 * (this._mTg.x - this._mPr.x), -0.1, 0.1)),
                (this._mDelta.y = zt(50 * (this._mTg.y - this._mPr.y), -0.1, 0.1)))
              : ((this._mDelta.x = zt(50 * (this._mTg.x - this._mPr.x), -2, 2)),
                (this._mDelta.y = zt(50 * (this._mTg.y - this._mPr.y), -2, 2))),
            (this._mPr.x = this._mTg.x),
            (this._mPr.y = this._mTg.y));
        }
        onMouseleave() {
          ((this._mDelta.x = 0), (this._mDelta.y = 0));
        }
        onAssetsLoaded({ renderTarget: e } = {}) {
          ((this._posRT = e),
            this._setupFBO(),
            this._setupGeometry(),
            this._setupMaterial(),
            this._setupMesh(),
            (this._loaded = !0));
        }
        resize({ camera: e } = {}) {
          this._material &&
            ((this._pSize = Nt(e, 10)),
            (this._pSize2 = Nt(e, 6.5)),
            (this._material.customUniforms[11].value.x = this._pSize.width),
            (this._material.customUniforms[11].value.y = this._pSize.height),
            (this._depthMaterial.customUniforms.u_resolution.value.x = this._pSize.width),
            (this._depthMaterial.customUniforms.u_resolution.value.y = this._pSize.height),
            this._simulationSpring.material.uniforms.u_resolution.value.set(
              this._pSize.width,
              this._pSize.height,
            ),
            (this._material.customUniforms[19].value.x = this._pSize2.width),
            (this._material.customUniforms[19].value.y = this._pSize2.height),
            (this._depthMaterial.customUniforms.u_resolution2.value.x = this._pSize2.width),
            (this._depthMaterial.customUniforms.u_resolution2.value.y = this._pSize2.height));
        }
        update(e) {
          this._loaded &&
            ((this._material.customUniforms[4].value = e),
            (this._depthMaterial.customUniforms.u_time.value = e),
            (this._material.customUniforms[18].value = this._fluid ? this._fluid.density.read.texture : null),
            (this._depthMaterial.customUniforms.t_fluid.value = this._fluid
              ? this._fluid.density.read.texture
              : null),
            this._updateRotation(),
            this._updateMouse(),
            u.isMobile ? this._updateMobilePosition() : this._updatePosition(),
            this._updateFBO());
        }
        _updateFBO() {
          this._hasRendered
            ? ((this._simulationSpring.material.uniforms.t_oTarget.value = this._fboPos.read.texture),
              u.WebGL.renderer.setRenderTarget(this._fboSpring.write),
              u.WebGL.renderer.render(this._simulationSpring.scene, this._simulationSpring.camera),
              this._fboSpring.swap(),
              (this._simulationSpring.material.uniforms.t_oVelocity.value = this._fboSpring.read.texture),
              (this._simulationSpring.material.uniforms.t_velocity.value = this._fboSpring.write.texture),
              (this._simulationPos.material.uniforms.t_velocity.value = this._fboSpring.write.texture),
              u.WebGL.renderer.setRenderTarget(this._fboPos.write),
              u.WebGL.renderer.render(this._simulationPos.scene, this._simulationPos.camera),
              this._fboPos.swap(),
              (this._simulationPos.material.uniforms.t_oPos.value = this._fboPos.read.texture),
              (this._simulationPos.material.uniforms.t_pos.value = this._fboPos.write.texture),
              (this._material.customUniforms[17].value = this._fboPos.write.texture),
              (this._depthMaterial.customUniforms.t_simulation.value = this._fboPos.write.texture))
            : (u.WebGL.renderer.setRenderTarget(this._fboPos.write),
              u.WebGL.renderer.render(this._simulationPos.scene, this._simulationPos.camera),
              this._fboPos.swap(),
              (this._simulationPos.material.uniforms.t_oPos.value = this._fboPos.read.texture),
              (this._simulationPos.material.uniforms.t_pos.value = this._fboPos.write.texture),
              (this._material.customUniforms[17].value = this._fboPos.write.texture),
              (this._depthMaterial.customUniforms.t_simulation.value = this._fboPos.write.texture),
              u.WebGL.renderer.setRenderTarget(this._fboSpring.write),
              u.WebGL.renderer.render(this._simulationSpring.scene, this._simulationSpring.camera),
              this._fboSpring.swap(),
              (this._simulationSpring.material.uniforms.t_oVelocity.value = this._fboSpring.read.texture),
              (this._simulationSpring.material.uniforms.t_velocity.value = this._fboSpring.write.texture),
              (this._simulationPos.material.uniforms.u_rendered.value = 1),
              (this._simulationSpring.material.uniforms.u_rendered.value = 1),
              (this._hasRendered = !0));
        }
        _updateRotation() {
          const e = u.sectionProgress,
            t =
              zt(Ut(e, 0, 1, 0, 0.5 * -Math.PI), 0.5 * -Math.PI, 0) +
              zt(Ut(e, 2.7, 3, 0, 0.5 * Math.PI), 0, 0.5 * Math.PI) +
              zt(Ut(e, 3.3, 3.5, 0, 0.25 * Math.PI), 0, 0.25 * Math.PI) -
              zt(Ut(e, 4.5, 5, 0, 1.25 * Math.PI), 0, 1.25 * Math.PI) +
              zt(Ut(e, 5.7, this.royYEnd, 0, Math.PI), 0, Math.PI),
            n = zt(Ut(e, 2.7, 3, 0, -0.489), -0.489, 0) + zt(Ut(e, 3.3, 3.5, 0, 0.6), 0, 0.6);
          ((this._material.customUniforms[15].value.x +=
            (0 - this._material.customUniforms[15].value.x) * (0.75 * this._easing)),
            (this._material.customUniforms[15].value.y +=
              (t - this._material.customUniforms[15].value.y) * (0.75 * this._easing)),
            (this._material.customUniforms[15].value.z +=
              (n - this._material.customUniforms[15].value.z) * (0.75 * this._easing)),
            (this._depthMaterial.customUniforms.u_rotation.value.x +=
              (0 - this._depthMaterial.customUniforms.u_rotation.value.x) * (0.75 * this._easing)),
            (this._depthMaterial.customUniforms.u_rotation.value.y +=
              (t - this._depthMaterial.customUniforms.u_rotation.value.y) * (0.75 * this._easing)),
            (this._depthMaterial.customUniforms.u_rotation.value.z +=
              (n - this._depthMaterial.customUniforms.u_rotation.value.z) * (0.75 * this._easing)),
            (this.rotation.y = this._params.baseRotation.y));
        }
        _updateMouse() {
          ((this._mDelta.x += (0 - this._mDelta.x) * this._easing),
            (this._mDelta.y += (0 - this._mDelta.y) * this._easing),
            (this._material.customUniforms[10].value.x +=
              (this._mTg.x - this._material.customUniforms[10].value.x) * (0.75 * this._easing)),
            (this._material.customUniforms[10].value.y +=
              (this._mTg.y - this._material.customUniforms[10].value.y) * (0.75 * this._easing)),
            (this._depthMaterial.customUniforms.u_mouse.value.x +=
              (this._mTg.x - this._depthMaterial.customUniforms.u_mouse.value.x) * (0.75 * this._easing)),
            (this._depthMaterial.customUniforms.u_mouse.value.y +=
              (this._mTg.y - this._depthMaterial.customUniforms.u_mouse.value.y) * (0.75 * this._easing)),
            (this._material.customUniforms[21].value.x +=
              (this._mDelta.x - this._material.customUniforms[21].value.x) * (0.75 * this._easing)),
            (this._material.customUniforms[21].value.y +=
              (this._mDelta.y - this._material.customUniforms[21].value.y) * (0.75 * this._easing)),
            (this._depthMaterial.customUniforms.u_delta.value.x +=
              (this._mDelta.x - this._depthMaterial.customUniforms.u_delta.value.x) * (0.75 * this._easing)),
            (this._depthMaterial.customUniforms.u_delta.value.y +=
              (this._mDelta.y - this._depthMaterial.customUniforms.u_delta.value.y) * (0.75 * this._easing)));
        }
        _updatePosition() {
          const e = u.sectionProgress,
            t =
              zt(Ut(e, 0, 1, 3, -4.5), -4.5, 3) +
              zt(Ut(e, 1.25, 1.5, 0.905, 5), 0.905, 5) -
              zt(Ut(e, 2.8, 3, 0.905, 3), 0.905, 3) +
              zt(Ut(e, 3.3, 3.5, 0.905, 6), 0.905, 6) -
              zt(Ut(e, 4.5, 5, 0.905, 5), 0.905, 4);
          this._params.basePosition.x = t + 0 * this._material.customUniforms[10].value.x;
          const n =
            zt(Ut(e, 2.7, 3, 0, 0.5), 0, 0.5) -
            zt(Ut(e, 3.3, 3.5, 0, 0.5), 0, 0.5) +
            zt(Ut(e, 5.7, 6, 0, 1.75), 0, 1.75);
          this._params.basePosition.y = n + 0 * this._material.customUniforms[10].value.y;
          const i =
            zt(Ut(e, 1.1, 2.2, 0, 1), 0, 1) -
            zt(Ut(e, 2.8, 3, 0, 1), 0, 1) +
            zt(Ut(e, 4.5, 5, 0, 1), 0, 1) -
            zt(Ut(e, 5.7, 6, 0, 1), 0, 1);
          ((this._material.customUniforms[13].value +=
            (i - this._material.customUniforms[13].value) * this._easing),
            (this._simulationPos.material.uniforms.u_explode.value +=
              (i - this._simulationPos.material.uniforms.u_explode.value) * this._easing),
            (this._simulationSpring.material.uniforms.u_explode.value +=
              (i - this._simulationSpring.material.uniforms.u_explode.value) * this._easing));
          const r =
            this._factor +
            zt(Ut(e, 0, 1, 0, 1), 0, 1) -
            zt(Ut(e, 1.25, 1.5, 0, 1), 0, 1) +
            zt(Ut(e, 3.3, 3.5, 0, 0.3), 0, 0.3) -
            zt(Ut(e, 5.7, 6, 0, 1), 0, 1);
          ((this._material.customUniforms[3].value +=
            (r - this._material.customUniforms[3].value) * this._easing),
            (this._simulationPos.material.uniforms.u_factor.value +=
              (r - this._simulationPos.material.uniforms.u_factor.value) * this._easing),
            (this._simulationSpring.material.uniforms.u_factor.value +=
              (r - this._simulationPos.material.uniforms.u_factor.value) * this._easing));
          const o =
            zt(Ut(e, 2.7, 3, 0, 1), 0, 1) + zt(Ut(e, 3.3, 3.5, 0, 1), 0, 1) + zt(Ut(e, 5.7, 6, 0, 1), 0, 1);
          ((this._material.customUniforms[14].value +=
            (o - this._material.customUniforms[14].value) * this._easing),
            (this._simulationPos.material.uniforms.u_progress.value +=
              (o - this._simulationPos.material.uniforms.u_progress.value) * this._easing),
            (this._simulationSpring.material.uniforms.u_progress.value +=
              (o - this._simulationSpring.material.uniforms.u_progress.value) * this._easing));
          const s =
            zt(Ut(e, 0, 1, 0, 1), 0, 1) -
            zt(Ut(e, 2.7, 3, 0, 1), 0, 1) +
            zt(Ut(e, 3, 3.5, 0, 1), 0, 1) -
            zt(Ut(e, 5.5, 5.5, 0, 1), 0, 1);
          ((this._material.customUniforms[20].value +=
            (s - this._material.customUniforms[20].value) * this._easing),
            (this._depthMaterial.customUniforms.u_progress2.value +=
              (s - this._depthMaterial.customUniforms.u_progress2.value) * this._easing),
            (this._material.customUniforms[12].value.x +=
              (this._params.basePosition.x - this._material.customUniforms[12].value.x) * this._easing),
            (this._material.customUniforms[12].value.y +=
              (this._params.basePosition.y - this._material.customUniforms[12].value.y) * this._easing),
            (this._depthMaterial.customUniforms.u_offset.value.x +=
              (this._params.basePosition.x - this._depthMaterial.customUniforms.u_offset.value.x) *
              this._easing),
            (this._depthMaterial.customUniforms.u_offset.value.y +=
              (this._params.basePosition.y - this._depthMaterial.customUniforms.u_offset.value.y) *
              this._easing));
        }
        _updateMobilePosition() {
          const e = u.sectionProgress,
            t =
              zt(Ut(e, 0, 1, 1.5, 0), 0, 1.5) +
              zt(Ut(e, 1.25, 1.5, 0, 0), 0, 0) -
              zt(Ut(e, 2.8, 3, 0, 0), 0, 0) +
              zt(Ut(e, 3.3, 3.5, 0, 0), 0, 0) -
              zt(Ut(e, 4.5, 5, 0, 0), 0, 0);
          this._params.basePosition.x = t + 0.052 * this._material.customUniforms[10].value.x;
          this._params.basePosition.y = 2 + 0 * this._material.customUniforms[10].value.y;
          const n =
            zt(Ut(e, 1.4, 1.7, 0, 1), 0, 1) -
            zt(Ut(e, 2.7, 3, 0, 1), 0, 1) +
            zt(Ut(e, 4.5, 5, 0, 1), 0, 1) -
            zt(Ut(e, 5.7, 5.8, 0, 1), 0, 1);
          ((this._material.customUniforms[13].value +=
            (n - this._material.customUniforms[13].value) * this._easing),
            (this._simulationPos.material.uniforms.u_explode.value +=
              (n - this._simulationPos.material.uniforms.u_explode.value) * this._easing),
            (this._simulationSpring.material.uniforms.u_explode.value +=
              (n - this._simulationSpring.material.uniforms.u_explode.value) * this._easing));
          const i =
            zt(Ut(e, 2.7, 3, 0, 1), 0, 1) + zt(Ut(e, 3.3, 3.5, 0, 1), 0, 1) + zt(Ut(e, 5.7, 5.8, 0, 1), 0, 1);
          ((this._material.customUniforms[14].value +=
            (i - this._material.customUniforms[14].value) * this._easing),
            (this._simulationPos.material.uniforms.u_progress.value +=
              (i - this._simulationPos.material.uniforms.u_progress.value) * this._easing),
            (this._simulationSpring.material.uniforms.u_progress.value +=
              (i - this._simulationSpring.material.uniforms.u_progress.value) * this._easing),
            (this._material.customUniforms[12].value.x +=
              (this._params.basePosition.x - this._material.customUniforms[12].value.x) * this._easing),
            (this._material.customUniforms[12].value.y +=
              (this._params.basePosition.y - this._material.customUniforms[12].value.y) * this._easing),
            (this._depthMaterial.customUniforms.u_offset.value.x +=
              (this._params.basePosition.x - this._depthMaterial.customUniforms.u_offset.value.x) *
              this._easing),
            (this._depthMaterial.customUniforms.u_offset.value.y +=
              (this._params.basePosition.y - this._depthMaterial.customUniforms.u_offset.value.y) *
              this._easing));
        }
      }
      var ln = n(3967),
        un = n(4458),
        cn = n(6682),
        hn = n(8304);
      const dn = {
        defines: { RINGS: 4, SAMPLES: 6 },
        uniforms: {
          textureWidth: { value: 1 },
          textureHeight: { value: 1 },
          focalDepth: { value: 1.2 },
          focalLength: { value: 35 },
          fstop: { value: 0.9 },
          tColor: { value: null },
          tDepth: { value: null },
          maxblur: { value: 1 },
          showFocus: { value: 0 },
          manualdof: { value: 0 },
          vignetting: { value: 0 },
          depthblur: { value: 0 },
          threshold: { value: 0.5 },
          gain: { value: 2 },
          bias: { value: 0.5 },
          fringe: { value: 0.7 },
          znear: { value: 0.1 },
          zfar: { value: 100 },
          noise: { value: 1 },
          dithering: { value: 1e-4 },
          pentagon: { value: 0 },
          shaderFocus: { value: 0 },
          focusCoords: { value: new i.F() },
        },
        vertexShader:
          "#define GLSLIFY 1\nvarying vec2 vUv;\n\nvoid main() {\n\n  vUv = uv;\n  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n\n}",
        fragmentShader:
          "#define GLSLIFY 1\n#include <common>\n\nvarying vec2 vUv;\n\nuniform sampler2D tColor;\nuniform sampler2D tDepth;\nuniform float textureWidth;\nuniform float textureHeight;\n\nuniform float focalDepth;  //focal distance value in meters, but you may use autofocus option below\nuniform float focalLength; //focal length in mm\nuniform float fstop; //f-stop value\nuniform bool showFocus; //show debug focus point and focal range (red = focal point, green = focal range)\n\n/*\nmake sure that these two values are the same for your camera, otherwise distances will be wrong.\n*/\n\nuniform float znear; // camera clipping start\nuniform float zfar; // camera clipping end\n\n//------------------------------------------\n//user variables\n\nconst int samples = SAMPLES; //samples on the first ring\nconst int rings = RINGS; //ring count\n\nconst int maxringsamples = rings * samples;\n\nuniform bool manualdof; // manual dof calculation\nfloat ndofstart = 1.0; // near dof blur start\nfloat ndofdist = 2.0; // near dof blur falloff distance\nfloat fdofstart = 1.0; // far dof blur start\nfloat fdofdist = 3.0; // far dof blur falloff distance\n\nfloat CoC = 0.03; //circle of confusion size in mm (35mm film = 0.03mm)\n\nuniform bool vignetting; // use optical lens vignetting\n\nfloat vignout = 1.3; // vignetting outer border\nfloat vignin = 0.0; // vignetting inner border\nfloat vignfade = 22.0; // f-stops till vignete fades\n\nuniform bool shaderFocus;\n// disable if you use external focalDepth value\n\nuniform vec2 focusCoords;\n// autofocus point on screen (0.0,0.0 - left lower corner, 1.0,1.0 - upper right)\n// if center of screen use vec2(0.5, 0.5);\n\nuniform float maxblur;\n//clamp value of max blur (0.0 = no blur, 1.0 default)\n\nuniform float threshold; // highlight threshold;\nuniform float gain; // highlight gain;\n\nuniform float bias; // bokeh edge bias\nuniform float fringe; // bokeh chromatic aberration / fringing\n\nuniform bool noise; //use noise instead of pattern for sample dithering\n\nuniform float dithering;\n\nuniform bool depthblur; // blur the depth buffer\nfloat dbsize = 1.25; // depth blur size\n\n/*\nnext part is experimental\nnot looking good with small sample and ring count\nlooks okay starting from samples = 4, rings = 4\n*/\n\nuniform bool pentagon; //use pentagon as bokeh shape?\nfloat feather = 0.4; //pentagon shape feather\n\n//------------------------------------------\n\nfloat penta(vec2 coords) {\n  //pentagonal shape\n  float scale = float(rings) - 1.3;\n  vec4  HS0 = vec4( 1.0,         0.0,         0.0,  1.0);\n  vec4  HS1 = vec4( 0.309016994, 0.951056516, 0.0,  1.0);\n  vec4  HS2 = vec4(-0.809016994, 0.587785252, 0.0,  1.0);\n  vec4  HS3 = vec4(-0.809016994,-0.587785252, 0.0,  1.0);\n  vec4  HS4 = vec4( 0.309016994,-0.951056516, 0.0,  1.0);\n  vec4  HS5 = vec4( 0.0        ,0.0         , 1.0,  1.0);\n\n  vec4  one = vec4( 1.0 );\n\n  vec4 P = vec4((coords),vec2(scale, scale));\n\n  vec4 dist = vec4(0.0);\n  float inorout = -4.0;\n\n  dist.x = dot( P, HS0 );\n  dist.y = dot( P, HS1 );\n  dist.z = dot( P, HS2 );\n  dist.w = dot( P, HS3 );\n\n  dist = smoothstep( -feather, feather, dist );\n\n  inorout += dot( dist, one );\n\n  dist.x = dot( P, HS4 );\n  dist.y = HS5.w - abs( P.z );\n\n  dist = smoothstep( -feather, feather, dist );\n  inorout += dist.x;\n\n  return clamp( inorout, 0.0, 1.0 );\n}\n\nfloat bdepth(vec2 coords) {\n  // Depth buffer blur\n  float d = 0.0;\n  float kernel[9];\n  vec2 offset[9];\n\n  vec2 wh = vec2(1.0/textureWidth,1.0/textureHeight) * dbsize;\n\n  offset[0] = vec2(-wh.x,-wh.y);\n  offset[1] = vec2( 0.0, -wh.y);\n  offset[2] = vec2( wh.x -wh.y);\n\n  offset[3] = vec2(-wh.x,  0.0);\n  offset[4] = vec2( 0.0,   0.0);\n  offset[5] = vec2( wh.x,  0.0);\n\n  offset[6] = vec2(-wh.x, wh.y);\n  offset[7] = vec2( 0.0,  wh.y);\n  offset[8] = vec2( wh.x, wh.y);\n\n  kernel[0] = 1.0/16.0;   kernel[1] = 2.0/16.0;   kernel[2] = 1.0/16.0;\n  kernel[3] = 2.0/16.0;   kernel[4] = 4.0/16.0;   kernel[5] = 2.0/16.0;\n  kernel[6] = 1.0/16.0;   kernel[7] = 2.0/16.0;   kernel[8] = 1.0/16.0;\n\n  for( int i=0; i<9; i++ ) {\n    float tmp = texture2D(tDepth, coords + offset[i]).r;\n    d += tmp * kernel[i];\n  }\n\n  return d;\n}\n\nvec3 color(vec2 coords,float blur) {\n  //processing the sample\n\n  vec3 col = vec3(0.0);\n  vec2 texel = vec2(1.0/textureWidth,1.0/textureHeight);\n\n  col.r = texture2D(tColor,coords + vec2(0.0,1.0)*texel*fringe*blur).r;\n  col.g = texture2D(tColor,coords + vec2(-0.866,-0.5)*texel*fringe*blur).g;\n  col.b = texture2D(tColor,coords + vec2(0.866,-0.5)*texel*fringe*blur).b;\n\n  vec3 lumcoeff = vec3(0.299,0.587,0.114);\n  float lum = dot(col.rgb, lumcoeff);\n  float thresh = max((lum-threshold)*gain, 0.0);\n  return col+mix(vec3(0.0),col,thresh*blur);\n}\n\nvec3 debugFocus(vec3 col, float blur, float depth) {\n  float edge = 0.002*depth; //distance based edge smoothing\n  float m = clamp(smoothstep(0.0,edge,blur),0.0,1.0);\n  float e = clamp(smoothstep(1.0-edge,1.0,blur),0.0,1.0);\n\n  col = mix(col,vec3(1.0,0.5,0.0),(1.0-m)*0.6);\n  col = mix(col,vec3(0.0,0.5,1.0),((1.0-e)-(1.0-m))*0.2);\n\n  return col;\n}\n\nfloat linearize(float depth) {\n  return -zfar * znear / (depth * (zfar - znear) - zfar);\n}\n\nfloat vignette() {\n  float dist = distance(vUv.xy, vec2(0.5,0.5));\n  dist = smoothstep(vignout+(fstop/vignfade), vignin+(fstop/vignfade), dist);\n  return clamp(dist,0.0,1.0);\n}\n\nfloat gather(float i, float j, int ringsamples, inout vec3 col, float w, float h, float blur) {\n  float rings2 = float(rings);\n  float step = PI*2.0 / float(ringsamples);\n  float pw = cos(j*step)*i;\n  float ph = sin(j*step)*i;\n  float p = 1.0;\n  if (pentagon) {\n    p = penta(vec2(pw,ph));\n  }\n  col += color(vUv.xy + vec2(pw*w,ph*h), blur) * mix(1.0, i/rings2, bias) * p;\n  return 1.0 * mix(1.0, i /rings2, bias) * p;\n}\n\nvoid main() {\n  //scene depth calculation\n\n  float depth = linearize(texture2D(tDepth,vUv.xy).x);\n\n  // Blur depth?\n  if ( depthblur ) {\n    depth = linearize(bdepth(vUv.xy));\n  }\n\n  //focal plane calculation\n\n  float fDepth = focalDepth;\n\n  if (shaderFocus) {\n\n    fDepth = linearize(texture2D(tDepth,focusCoords).x);\n\n  }\n\n  // dof blur factor calculation\n\n  float blur = 0.0;\n\n  if (manualdof) {\n    float a = depth-fDepth; // Focal plane\n    float b = (a-fdofstart)/fdofdist; // Far DoF\n    float c = (-a-ndofstart)/ndofdist; // Near Dof\n    blur = (a>0.0) ? b : c;\n  } else {\n    float f = focalLength; // focal length in mm\n    float d = fDepth*1000.0; // focal plane in mm\n    float o = depth*1000.0; // depth in mm\n\n    float a = (o*f)/(o-f);\n    float b = (d*f)/(d-f);\n    float c = (d-f)/(d*fstop*CoC);\n\n    blur = abs(a-b)*c;\n  }\n\n  blur = clamp(blur,0.0,1.0);\n\n  // calculation of pattern for dithering\n\n  vec2 noise = vec2(rand(vUv.xy), rand( vUv.xy + vec2( 0.4, 0.6 ) ) )*dithering*blur;\n\n  // getting blur x and y step factor\n\n  float w = (1.0/textureWidth)*blur*maxblur+noise.x;\n  float h = (1.0/textureHeight)*blur*maxblur+noise.y;\n\n  // calculation of final color\n\n  vec3 col = vec3(0.0);\n\n  if(blur < 0.05) {\n    //some optimization thingy\n    col = texture2D(tColor, vUv.xy).rgb;\n  } else {\n    col = texture2D(tColor, vUv.xy).rgb;\n    float s = 1.0;\n    int ringsamples;\n\n    for (int i = 1; i <= rings; i++) {\n      /*unboxstart*/\n      ringsamples = i * samples;\n\n      for (int j = 0 ; j < maxringsamples ; j++) {\n        if (j >= ringsamples) break;\n        s += gather(float(i), float(j), ringsamples, col, w, h, blur);\n      }\n      /*unboxend*/\n    }\n\n    col /= s; //divide by sample count\n  }\n\n  if (showFocus) {\n    col = debugFocus(col, blur, depth);\n  }\n\n  if (vignetting) {\n    col *= vignette();\n  }\n\n  gl_FragColor.rgb = col;\n  gl_FragColor.a = 1.0;\n}",
      };
      class fn extends hn.w {
        constructor(
          e,
          t,
          {
            focalDepth: n = 1,
            focalLength: r = 35,
            fstop: o = 0.9,
            maxblur: s = 1,
            showFocus: a = 0,
            manualdof: l = 0,
            vignetting: u = 0,
            depthblur: c = 0,
            threshold: h = 0.5,
            gain: d = 2,
            bias: f = 0.5,
            fringe: m = 0.7,
            znear: p = 0.1,
            zfar: v = 100,
            noise: g = 1,
            dithering: x = 1e-4,
            pentagon: y = 0,
            shaderFocus: D = 0,
            focusCoords: b = new i.F(),
            width: _ = window.innerWidth,
            height: w = window.innerHeight,
          } = {},
        ) {
          (super(),
            (this.scene = e),
            (this.camera = t),
            (this.renderTargetDepth = new Zt.d(_, w, { minFilter: Le.wem, magFilter: Le.wem })),
            (this.renderTargetDepth.texture.name = "BokehPass.depth"),
            (this.materialDepth = new Mt.l()),
            (this.materialDepth.depthPacking = Le.mSO),
            (this.materialDepth.blending = Le.jFi),
            void 0 === dn && console.error("BokehPass relies on BokehShader"));
          const S = dn,
            E = cn.rD.clone(S.uniforms);
          ((E.tDepth.value = this.renderTargetDepth.texture),
            (E.textureWidth.value = _),
            (E.textureHeight.value = w),
            (E.focalDepth.value = n),
            (E.focalLength.value = r),
            (E.fstop.value = o),
            (E.maxblur.value = s),
            (E.showFocus.value = a),
            (E.manualdof.value = l),
            (E.vignetting.value = u),
            (E.depthblur.value = c),
            (E.threshold.value = h),
            (E.gain.value = d),
            (E.bias.value = f),
            (E.fringe.value = m),
            (E.znear.value = p),
            (E.zfar.value = v),
            (E.noise.value = g),
            (E.dithering.value = x),
            (E.pentagon.value = y),
            (E.shaderFocus.value = D),
            (E.focusCoords.value = b),
            (this.materialBokeh = new Xe.j({
              defines: Object.assign({}, S.defines),
              uniforms: E,
              vertexShader: S.vertexShader,
              fragmentShader: S.fragmentShader,
            })),
            (this.uniforms = E),
            (this.needsSwap = !0),
            (this.fsQuad = new hn.T(this.materialBokeh)),
            (this._oldClearColor = new Ke.I()));
        }
        setSize(e, t) {
          ((this.uniforms.textureWidth.value = e), (this.uniforms.textureHeight.value = t));
        }
        render(e, t, n) {
          (this.scene.traverse((e) => {
            "Mesh" === e.type &&
              (void 0 !== e.customDepthMaterial
                ? ((e._material = e.material), (e.material = e.customDepthMaterial))
                : ((e._material = e.material), (e.material = this.materialDepth)));
          }),
            e.getClearColor(this._oldClearColor));
          const i = e.getClearAlpha(),
            r = e.autoClear;
          ((e.autoClear = !1),
            e.setClearColor(0),
            e.setClearAlpha(1),
            e.setRenderTarget(this.renderTargetDepth),
            e.clear(),
            e.render(this.scene, this.camera),
            (this.uniforms.tColor.value = n.texture),
            (this.uniforms.znear.value = this.camera.near),
            (this.uniforms.zfar.value = this.camera.far),
            this.renderToScreen
              ? (e.setRenderTarget(null), this.fsQuad.render(e))
              : (e.setRenderTarget(t), e.clear(), this.fsQuad.render(e)),
            this.scene.traverse((e) => {
              "Mesh" === e.type && ((e.material = e._material), (e._material = null));
            }),
            e.setClearColor(this._oldClearColor),
            e.setClearAlpha(i),
            (e.autoClear = r));
        }
      }
      var mn = n(5484),
        pn = n(1264),
        vn = n(7531);
      class gn {
        constructor({ scene: e, camera: t, scene2: n, camera2: r, renderer: o, texture: s } = {}) {
          ((this._scene = e),
            (this._camera = t),
            (this._scene2 = n),
            (this._camera2 = r),
            (this._renderer = o),
            (this._renderScene = new un.C(e, t)),
            (this._renderScene2 = new un.C(n, r)),
            (this._renderScene2.clear = !1),
            (this._renderScene2.clearDepth = !0),
            (this._bloomPass = new mn.m(new i.F(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85)),
            (this._bloomPass.threshold = Number(0.159)),
            (this._bloomPass.strength = Number(0.4)),
            (this._bloomPass.radius = Number(1)),
            (this._bokehApertureF = 1e-5),
            (this._bokehPass = new fn(e, t, {
              focalDepth: 0.125,
              focalLength: 27,
              fstop: 2509,
              maxblur: 10,
              gain: 0,
              bias: 0,
              rings: 4,
              samples: 6,
              znear: t.near,
              zfar: t.far,
              width: u.window.w,
              height: u.window.h,
            })),
            (this._vignettePass = new vn.T(pn.E)),
            (this._vignettePass.uniforms.offset.value = 0.3),
            (this._vignettePass.uniforms.darkness.value = 4),
            (this._renderer.toneMappingExposure = Math.pow(1, 5)),
            (this._composer = new ln.xC(o)),
            this._composer.addPass(this._renderScene),
            this._composer.addPass(this._renderScene2),
            this._composer.addPass(this._bloomPass),
            u.isDesktop && this._composer.addPass(this._bokehPass),
            this._composer.addPass(this._vignettePass));
        }
        resize(e, t) {
          this._composer.setSize(e, t);
        }
        update({ delta: e } = {}) {
          ((this._renderScene2.clear = !1),
            (this._renderScene2.clearDepth = !0),
            this._composer.render({ delta: e }));
        }
      }
      class xn {
        constructor({
          width: e = 256,
          height: t = 256,
          format: n = Le.wk1,
          type: i = Le.ywz,
          minFilter: r = Le.wem,
          magFilter: o = Le.wem,
          depthBuffer: s = !0,
          generateMipmaps: a = !1,
          stencilBuffer: l = !1,
          stageID: u = "fbo-".concat(Math.random()),
          debug: c = !1,
        } = {}) {
          const h = {
            wrapS: Le.uWy,
            wrapT: Le.uWy,
            minFilter: r,
            magFilter: o,
            format: n,
            type: i,
            stencilBuffer: l,
            depthBuffer: s,
            generateMipmaps: a,
          };
          ((this._fbo = new Zt.d(e, t, h)), c && this.debug());
        }
        setSize(e, t) {
          this._fbo.setSize(e, t);
        }
        dispose() {
          this._fbo.dispose();
        }
        get renderTarget() {
          return this._fbo;
        }
        get texture() {
          return this._fbo.texture;
        }
      }
      class yn extends Re.T {
        constructor() {
          (super(), (this.objectVisible = !0), this._setupMesh());
        }
        _setupMesh() {
          ((this._mesh = new Jt({
            material: new Yt.F({
              uniforms: {
                t_noise: { value: null },
                u_show: { value: 0 },
                u_alpha: { value: u.window.dpr >= 2 ? 0.138 : 0.149 },
                u_bright: { value: u.window.dpr >= 2 ? 0.185 : 0.252 },
                u_scale: { value: u.window.dpr >= 2 ? 1.072 : 1.366 },
                u_time: { value: 0 },
              },
              transparent: !0,
              vertexShader:
                "precision highp float;\n#define GLSLIFY 1\n\nuniform mat4 projectionMatrix;\nuniform mat4 modelMatrix;\nuniform mat4 viewMatrix;\nuniform mat4 modelViewMatrix;\n\nattribute lowp vec2 position;\nattribute lowp vec2 uv;\n\nvarying vec2 vUv;\n\nvoid main() {\n\n  vUv = uv;\n\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 0., 1.);\n}\n",
              fragmentShader:
                "precision highp float;\n#define GLSLIFY 1\n\nuniform sampler2D t_noise;\n\nuniform float u_show;\nuniform float u_bright;\nuniform float u_alpha;\nuniform float u_scale;\nuniform float u_time;\n\nvarying vec2 vUv;\n\nfloat random (vec2 st) {\n    return fract(sin(dot(st.xy,\n                         vec2(12.9898,78.233)))*\n        43758.5453123);\n}\n\nfloat pattern() {\n  float s = sin( 0.5 ), c = cos( 0.5 );\n  vec2 center = vec2(random(vUv + u_time));\n  vec2 tex = vUv * vec2(4096, 4096) * u_scale - center;\n  vec2 point = vec2( c * tex.x - s * tex.y, s * tex.x + c * tex.y );\n  return ( sin( point.x ) * sin( point.y ) ) * 4.0;\n}\n\nvoid main() {\n  // vec4 tNoise = texture2D(t_noise, vUv * u_scale);\n\n  // // vec3 color = vec3(0.);\n  // // float dist = distance(vec2(0.5), vUv) * 2.;\n  // // float alpha = smoothstep(u_show - 0.1, u_show + 0.1, dist);\n\n  // // gl_FragColor = vec4(color, alpha);\n\n  // vec4 black = vec4(0., 0., 0., 1.);\n  // vec4 grain = vec4(tNoise.rgb * u_bright, u_alpha);\n  // float dist = distance(vec2(0.5), vUv) * 2.;\n  // vec4 color = mix(grain, black, smoothstep(u_show - 0.1, u_show + 0.1, dist));\n\n  // gl_FragColor = vec4(color, alpha);\n\n  float dist = distance(vec2(0.5), vUv) * 2.;\n\n  vec4 black = vec4(0., 0., 0., 1.);\n  float rand = random(gl_FragCoord.xy * 0.01 * u_scale + u_time * 0.01);\n  // float distVignette = smoothstep(0.5, 0.9, dist);\n  // vec4 grain = mix(vec4(rand, rand, rand, u_alpha), vec4(0., 0., 0., 1.), distVignette);\n  // vec4 grain = vec4(rand, rand, rand, u_alpha);\n  float pat = pattern();\n  vec4 grain = vec4(pat, pat, pat, u_alpha);\n  grain.rgb *= u_bright;\n\n  vec4 color = mix(grain, black, smoothstep(u_show - 0.1, u_show + 0.1, dist));\n\n  gl_FragColor = color;\n}\n",
            }),
          })),
            (this._depthMaterial = new Be.v({ opacity: 0, transparent: !0 })),
            (this._mesh.customDepthMaterial = this._depthMaterial),
            this.add(this._mesh));
        }
        show({ delay: e = 0 } = {}) {
          this.objectVisible ||
            (A.p8.killTweensOf(this._mesh.material.uniforms.u_show),
            A.p8.to(this._mesh.material.uniforms.u_show, {
              duration: 2,
              value: 0,
              ease: "Power2.easeInOut",
              delay: e,
              onComplete: () => {
                ((this.objectVisible = !0), (this.visible = !0));
              },
            }));
        }
        hide({ delay: e = 0 } = {}) {
          this.objectVisible &&
            (A.p8.killTweensOf(this._mesh.material.uniforms.u_show),
            A.p8.to(this._mesh.material.uniforms.u_show, {
              duration: 2,
              value: 1,
              ease: "Power2.easeInOut",
              delay: e,
              onComplete: () => {
                this.objectVisible = !1;
              },
            }));
        }
        onAssetsLoaded() {
          ((this._mesh.material.uniforms.t_noise.value = u.WebGL.assets.textures.grain),
            (this._mesh.material.uniforms.t_noise.value.needsUpdate = !0),
            (this._mesh.material.needsUpdate = !0));
        }
        resize() {}
        update(e) {
          this._mesh.material.uniforms.u_time.value = e;
        }
      }
      function Dn(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class bn {
        constructor() {
          (Dn(this, "onResize", () => {
            this.resize();
          }),
            Dn(this, "onRaf", (e) => {
              ((this.globalUniforms.uTime.value = e),
                this._updateCamera(),
                this._layer.update(e),
                this._cones.update(e),
                this._frontCones.update(e),
                this._composer.update({ delta: O.deltaTime }));
            }),
            (this.dom = { canvas: document.getElementById("canvas") }),
            (this.textureLoader = new Pe.d()),
            (this.cubeTextureLoader = new Ct.c()),
            (this._m = { x: 0, y: 0 }),
            this.setup(),
            this.loadGlobalAssets(),
            this.addEvents(),
            this.particleSceneTest());
        }
        setup() {
          let e = 1;
          ((e = u.isMobile ? 2 : 1),
            (this.renderer = new Tt.C({
              alpha: !1,
              antialias: !1,
              canvas: this.dom.canvas,
              powerPreference: "high-performance",
              stencil: !1,
            })),
            this.renderer.setPixelRatio(e),
            this.renderer.setSize(u.window.w, u.window.h));
          const t = (2 * Math.atan(u.window.h / 2 / 2e3) * 180) / Math.PI;
          ((this.camera = new Ft.c(t, u.window.w / u.window.h, 1, 1e4)),
            this.camera.position.set(0, 0, 2e3),
            (this.camera.aspect = u.window.w / u.window.h),
            this.camera.updateProjectionMatrix(),
            (this.scene = new At.x()));
          ((this.particleCamera = new Ft.c(50, u.window.w / u.window.h, 0.1, 30)),
            this.particleCamera.position.set(0, 0, 10),
            (this.particleCamera.aspect = u.window.w / u.window.h),
            this.particleCamera.setFocalLength(35),
            this.particleCamera.updateProjectionMatrix(),
            (this.particleScene = new At.x()),
            (this.materialDepth = new Mt.l()),
            (this.materialDepth.depthPacking = Le.mSO),
            (this.materialDepth.blending = Le.jFi),
            u.AssetLoader.ktxLoader.detectSupport(this.renderer),
            (this._fboMain = new xn({ width: window.innerWidth, height: window.innerHeight })),
            (this._composer = new gn({
              scene: this.particleScene,
              camera: this.particleCamera,
              scene2: this.scene,
              camera2: this.camera,
              renderer: this.renderer,
              texture: this._fboMain.texture,
            })),
            (this.globalUniforms = {
              uTime: { value: 0 },
              uResolution: {
                value: new i.F(
                  u.window.w * this.renderer.getPixelRatio(),
                  u.window.h * this.renderer.getPixelRatio(),
                ),
              },
            }));
        }
        particleSceneTest() {
          ((this._fbo = new xn({
            width: 200,
            height: 200,
            minFilter: Le.TyD,
            magFilter: Le.TyD,
            depthBuffer: !1,
          })),
            (this._layer = new yn({ texture: this._fboMain.texture })),
            this._layer.position.set(0, 0, 9.6),
            this.particleScene.add(this._layer),
            (this._cones = new an()),
            this.particleScene.add(this._cones),
            (this._frontCones = new Ht()),
            this._frontCones.position.set(0, 0, 0.1),
            this.particleScene.add(this._frontCones),
            this.resize());
        }
        loadGlobalAssets() {
          this.assets = { models: {}, textures: {}, cubeTextures: {} };
          const e = Ot.textures.length + Ot.models.length;
          let t = 0;
          for (let n = 0; n < Ot.textures.length; n++) {
            const i = Ot.textures[n];
            u.AssetLoader.add(
              new Promise((n) => {
                "png" === i.url.split(".").pop() || "jpg" === i.url.split(".").pop()
                  ? this.textureLoader.load(window.dalaStudy.asset(i.url), (r) => {
                      (this.renderer.initTexture(r),
                        (this.assets.textures["".concat(i.id)] = r),
                        t++,
                        e === t && this.onAssetsLoaded(),
                        n());
                    })
                  : "exr" === i.url.split(".").pop() &&
                    u.AssetLoader.exrLoader.load(window.dalaStudy.asset(i.url), (r, o) => {
                      (this.renderer.initTexture(r),
                        (this.assets.textures["".concat(i.id)] = r),
                        t++,
                        e === t && this.onAssetsLoaded(),
                        n());
                    });
              }),
            );
          }
          for (let n = 0; n < Ot.models.length; n++) {
            const i = Ot.models[n];
            u.AssetLoader.add(
              new Promise((n) => {
                u.AssetLoader.gltfLoader.load(window.dalaStudy.asset(i.url), (r) => {
                  ((this.assets.models["".concat(i.id)] = r), t++, e === t && this.onAssetsLoaded(), n());
                });
              }),
            );
          }
        }
        addEvents() {
          (F.on(O.RESIZE, this.onResize),
            F.on(O.POINTERDOWN, this.onMousedown.bind(this)),
            F.on(O.POINTERMOVE, this.onMousemove.bind(this)),
            u.RAFCollection.add(this.onRaf, 99));
        }
        resize() {
          const e = u.window.w,
            t = u.window.h;
          (this.renderer.setSize(e, t),
            (this.camera.fov = (2 * Math.atan(u.window.h / 2 / this.camera.position.z) * 180) / Math.PI),
            (this.camera.aspect = e / t),
            this.camera.updateProjectionMatrix(),
            (this.particleCamera.fov = 50),
            (this.particleCamera.aspect = e / t),
            this.particleCamera.updateProjectionMatrix(),
            this.globalUniforms.uResolution.value.set(
              u.window.w * this.renderer.getPixelRatio(),
              u.window.h * this.renderer.getPixelRatio(),
            ),
            this._layer.resize(),
            this._cones.resize({ camera: this.particleCamera }),
            this._composer.resize(e, t),
            this._frontCones.resize({ camera: this.particleCamera }));
        }
        onMousedown(e) {
          const t = e.changedTouches ? e.targetTouches[0] : e;
          void 0 !== t &&
            void 0 !== t.clientX &&
            ((this._m.x = 2 * (t.clientX / window.innerWidth - 0.5)),
            (this._m.y = -2 * (t.clientY / window.innerHeight - 0.5)),
            this._cones.onMousedown(this._m));
        }
        onMousemove(e) {
          const t = e.changedTouches ? e.targetTouches[0] : e;
          void 0 !== t &&
            void 0 !== t.clientX &&
            ((this._m.x = 2 * (t.clientX / window.innerWidth - 0.5)),
            (this._m.y = -2 * (t.clientY / window.innerHeight - 0.5)),
            this._cones.onMousemove(this._m),
            this._frontCones.onMousemove(this._m));
        }
        onMouseleave() {
          this._cones.onMouseleave();
        }
        onAssetsLoaded() {
          ((u.WebGL.assets.textures.cone_position_exr.minFilter =
            u.WebGL.assets.textures.cone_position_exr.magFilter =
              Le.TyD),
            (u.WebGL.assets.textures.cone_position_exr.flipY = !0),
            (u.WebGL.assets.textures.cone_position_exr.needsUpdate = !0),
            (this._bigTriangle = new Jt({ texture: u.WebGL.assets.textures.cone_position_exr, scene: !0 })),
            this.renderer.setRenderTarget(this._fbo.renderTarget),
            this.renderer.render(this._bigTriangle.scene, this._bigTriangle.camera),
            this._cones.onAssetsLoaded({ renderTarget: this._fbo.renderTarget }),
            this._frontCones.onAssetsLoaded(),
            this._layer.onAssetsLoaded(),
            this.resize());
        }
        onEnterSite() {
          (this._layer.hide({ delay: 0 }), this._cones.activate({ delay: 0 }));
        }
        _updateCamera() {
          const e = -0.075 * this._m.x,
            t = 0.05 * this._m.y;
          ((this.particleCamera.rotation.y += 0.1 * (e - this.particleCamera.rotation.y)),
            (this.particleCamera.rotation.x += 0.1 * (t - this.particleCamera.rotation.x)));
        }
      }
      function _n(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class wn extends bt {
        constructor(e, t) {
          (super(e),
            _n(this, "onResize", () => {
              ((this.bcr = this.el.getBoundingClientRect()), (this.bcrTop = this.bcr.top + u.ASS.currentPos));
            }),
            _n(this, "onRaf", () => {
              u.sectionIndex === this.id &&
                (u.sectionProgress =
                  u.sectionIndex + Math.abs((u.ASS.currentPos - this.bcrTop) / this.bcr.height));
            }),
            _n(this, "enter", () => {
              (this.entered || (this.entered = !0),
                (u.sectionIndex = this.id),
                (u.sectionName = this.name),
                this.addEvents(),
                F.emit("section:enter"));
            }),
            _n(this, "leave", () => {
              this.entered && ((this.entered = !0), this.removeEvents());
            }),
            _n(this, "destroy", () => {
              this.removeEvents();
            }),
            (this.id = t),
            (this.name = Ne(this.el, "section-name")),
            (this.bcr = this.el.getBoundingClientRect()),
            this.onResize(),
            this.observe());
        }
        observe() {
          (u.sectionObserver.observe(this.el),
            (this.elObj = {
              el: this.el,
              enter: this.enter,
              leave: this.leave,
              destroy: this.destroy,
              bcr: this.bcr,
            }),
            u.sectionObserver.els.push(this.elObj));
        }
        addEvents() {
          (F.on(O.RAF, this.onRaf), F.on(O.RESIZE, this.onResize));
        }
        removeEvents() {
          (F.off(O.RAF, this.onRaf), F.off(O.RESIZE, this.onResize));
        }
        ease(e) {
          return 0 === e
            ? 0
            : 1 === e
              ? 1
              : e < 0.5
                ? Math.pow(2, 20 * e - 10) / 2
                : (2 - Math.pow(2, -20 * e + 10)) / 2;
        }
      }
      _n(wn, "selector", ".js-section");
      class Sn {
        constructor() {
          (!(function (e, t, n) {
            t in e
              ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
              : (e[t] = n);
          })(this, "onResize", () => {
            for (let e = 0; e < u.sectionObserver.els.length; e++)
              (u.sectionObserver.unobserve(u.sectionObserver.els[e].el), u.sectionObserver.els[e].destroy());
            ((u.sectionObserver.els = []), this.build());
          }),
            this.build(),
            this.addEvents());
        }
        build() {
          ((this.sections = ue(".js-section")),
            (this.components = []),
            this.sections.forEach((e, t) => {
              this.components.push(new wn(e, t));
            }),
            Object.assign(u.components, { sections: this.components }));
        }
        addEvents() {
          F.on(O.RESIZE, this.onResize);
        }
      }
      function En(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class Pn extends bt {
        constructor(e) {
          (super(e),
            En(this, "previous", () => {
              if (this.allowAnimation) {
                if (u.isTouch) {
                  Ue.ZP.timeline({ yoyo: !0, repeat: 1 })
                    .fromTo(
                      this.dom.prevBtnBg,
                      { scale: 1 },
                      { scale: 1.1, ease: "expo.inOut", duration: 0.6 },
                      0,
                    )
                    .fromTo(
                      this.dom.prevBtnHover,
                      { scale: 0 },
                      { scale: 1.1, ease: "expo.inOut", duration: 0.6 },
                      0,
                    );
                }
                ((this.allowAnimation = !1),
                  this.activeIndex--,
                  this.activeIndex === -this.itemCount &&
                    ((this.activeIndex = 0),
                    this.setActiveSlide(this.itemCount + this.centerIndexOffset + 1, !0),
                    Ue.ZP.set(this.dom.slideContainer, {
                      x: this.translateBase - this.translateIncriment * (this.activeIndex + 1),
                    })),
                  (this.previousTl = Ue.ZP.timeline().to(this.dom.slideContainer, {
                    x: this.translateBase - this.translateIncriment * this.activeIndex,
                  })),
                  this.setActiveSlide(this.activeIndex + (this.itemCount + this.centerIndexOffset)));
              }
            }),
            En(this, "next", () => {
              if (this.allowAnimation) {
                if (u.isTouch) {
                  Ue.ZP.timeline({ yoyo: !0, repeat: 1 })
                    .fromTo(
                      this.dom.nextBtnBg,
                      { scale: 1 },
                      { scale: 1.1, ease: "expo.inOut", duration: 0.6 },
                      0,
                    )
                    .fromTo(
                      this.dom.nextBtnHover,
                      { scale: 0 },
                      { scale: 1.1, ease: "expo.inOut", duration: 0.6 },
                      0,
                    );
                }
                ((this.allowAnimation = !1),
                  this.activeIndex++,
                  this.activeIndex === this.itemCount &&
                    ((this.activeIndex = 0),
                    this.setActiveSlide(this.itemCount + this.centerIndexOffset - 1, !0),
                    Ue.ZP.set(this.dom.slideContainer, {
                      x: this.translateBase - this.translateIncriment * (this.activeIndex - 1),
                    })),
                  (this.previousTl = Ue.ZP.timeline().to(this.dom.slideContainer, {
                    x: this.translateBase - this.translateIncriment * this.activeIndex,
                  })),
                  this.setActiveSlide(this.activeIndex + (this.itemCount + this.centerIndexOffset)));
              }
            }),
            En(this, "onResize", () => {
              this.reset();
            }),
            (this.dom = {
              slideContainer: it(".js-slides", this.el),
              slides: ue(".js-slide", this.el),
              prevBtn: it(".js-slider-prev"),
              prevBtnHover: it(".js-slider-prev-hover", this.el),
              nextBtn: it(".js-slider-next"),
              nextBtnHover: it(".js-slider-next-hover", this.el),
              contentEls: ue(".js-slide-content"),
            }),
            (this.itemCount = 3),
            (this.activeIndex = 0),
            (this.allowAnimation = !0),
            (this.contentTimelines = {}),
            this.reset(),
            this.addEvents());
        }
        addEvents() {
          (F.on("click", this.dom.prevBtn, this.previous),
            F.on("click", this.dom.nextBtn, this.next),
            F.on(O.RESIZE, this.onResize));
        }
        reset() {
          ((this.slides = []),
            (this.content = {}),
            this.dom.contentEls.forEach((e) => {
              this.content[Ne(e, "slide-id")] = e;
            }),
            this.dom.slides.forEach((e) => {
              const t = Ne(e, "slide-id"),
                n = this.content[t],
                i = this.contentTimelines[t] ? this.contentTimelines[t] : this.buildContentTimelines(n);
              this.slides.push({
                slide: e,
                image: it(".js-slide-image", e),
                content: { el: n, inTl: i.inTl, outTl: i.outTl },
              });
            }),
            (this.itemBcr = this.slides[0].slide.getBoundingClientRect()),
            (this.imageBcr = this.slides[0].image.getBoundingClientRect()),
            (this.centerIndexOffset = u.mq.md.matches ? 2 : 1),
            (this.centerPositionOffset = u.mq.md.matches ? 0.5 * this.imageBcr.width : 0.18 * u.window.w),
            (this.translateIncriment = this.itemBcr.width),
            (this.translateBase = -(this.translateIncriment * this.itemCount + this.centerPositionOffset)),
            (this.dom.slideContainer.style.transform = "translateX(".concat(this.translateBase, "px)")),
            this.setActiveSlide(this.itemCount + this.centerIndexOffset),
            (this.activeIndex = 0),
            u.isTouch
              ? (this.dom.prevBtn.classList.remove("hover-enabled"),
                this.dom.nextBtn.classList.remove("hover-enabled"))
              : (this.dom.prevBtn.classList.add("hover-enabled"),
                this.dom.nextBtn.classList.add("hover-enabled")));
        }
        setActiveSlide(e, t = !1) {
          var n, i;
          const r = this.slides[e],
            o = t ? "set" : "to";
          (null === (n = this.activeContentInTl) || void 0 === n || n.kill(),
            null === (i = this.activeContentOuTl) || void 0 === i || i.kill(),
            (this.setActiveTl = Ue.ZP.timeline()),
            this.activeSlide &&
              (this.setActiveTl[o](
                this.activeSlide.image,
                { scale: 1, filter: "grayscale(1) brightness(0.1)", duration: 0.5, ease: "quad.out" },
                0,
              )[o](this.activeSlide.slide, { autoAlpha: 0.9, duration: 0.5, ease: "quad.out" }, 0),
              t ||
                ((this.activeContentInTl.outTl = this.activeSlide.content.outTl),
                this.activeSlide.content.outTl.progress(0),
                this.activeSlide.content.outTl.paused(!1),
                this.setActiveTl.add(this.activeSlide.content.outTl, 0))),
            (this.activeSlide = r),
            this.setActiveTl[o](r.slide, { autoAlpha: 1, duration: 0.5, ease: "quad.out" }, 0)
              .call(
                () => {
                  this.allowAnimation = !0;
                },
                null,
                0.5,
              )
              [o](
                r.image,
                { scale: 1.2, filter: "grayscale(0) brightness(1)", duration: 0.5, ease: "quad.out" },
                0,
              ),
            t ||
              ((this.activeContentInTl = r.content.inTl),
              r.content.inTl.progress(0),
              r.content.inTl.paused(!1),
              this.setActiveTl.add(r.content.inTl, 0.2)));
        }
        buildContentTimelines(e) {
          const t = it(".js-role", e),
            n = it(".js-name", e),
            i = ue(".js-social-icon", e),
            r = Ue.ZP.timeline({ immediateRender: !0, paused: !0 })
              .splitCharsWipeUpIn(t, { duration: 0.7 }, 0)
              .splitCharsWipeUpIn(n, { duration: 0.7 }, 0.5),
            o = [];
          (r.getChildren().forEach((e) => {
            o.push(e.targets());
          }),
            r
              .set(e.parentElement, { pointerEvents: "auto" }, 0)
              .to(i, { scale: 1, duration: 0.7, stagger: 0.2, ease: "expo.out" }, 1));
          const s = {
            inTl: r,
            outTl: Ue.ZP.timeline({ immediateRender: !0, paused: !0 })
              .set(e.parentElement, { pointerEvents: "none" })
              .to(o, { y: "-110%", ease: "expo.out", duration: 0.7 }, 0)
              .to(i, { scale: 0, stagger: 0.1, duration: 0.7, ease: "expo.out" }, 0),
          };
          return ((this.contentTimelines[Ne(e, "slide-id")] = s), s);
        }
      }
      function Cn(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      En(Pn, "selector", ".js-slider");
      class Tn {
        constructor() {
          (Cn(this, "onCriticalAnimationEnd", () => {
            ((this.criticalAnimationEnded = !0),
              100 === this.currentProgress
                ? this.expeditedOutTl.play()
                : ((this.dom.progress.style.visibility = "visible"),
                  (this.dom.progress.style.opacity = 1),
                  (this.counterIsVisible = !0)));
          }),
            Cn(this, "onAssetsProgress", ({ percent: e }) => {
              this.currentProgress = e;
              let t = 0;
              (this.slowProgressInterval && clearInterval(this.slowProgressInterval),
                (this.slowProgressInterval = setInterval(() => {
                  t >= 3 || 100 === this.currentProgress
                    ? clearInterval(this.slowProgressInterval)
                    : ((this.currentProgress += 1), this.updateProgressCounter(), t++);
                }, 250)),
                100 === this.currentProgress &&
                  this.criticalAnimationEnded &&
                  (clearInterval(this.slowProgressInterval), this.standardOutTl.play()),
                this.counterIsVisible && this.updateProgressCounter());
            }),
            Cn(
              this,
              "enterSite",
              () => (
                (this.revealed = new Promise((e) => {
                  this.revealedResolve = e;
                })),
                (this.skip || false) && this.revealedResolve(),
                this.revealed
              ),
            ));
          const e = document.querySelector(".js-site-loader");
          ((this.dom = {
            el: e,
            spinner: it(".js-site-loader-spinner", e),
            spinnerSVG: it(".js-site-loader-spinner-svg", e),
            progress: it(".js-site-loader-progress", e),
            progressDigits: ue(".js-site-loader-progress-digit", e),
            loadingText: it(".js-site-loader-loading-text", e),
            completedText: it(".js-site-loader-completed-text span", e),
            heading: ue(".js-site-loader-heading-text", e),
            ellipsis: ue(".js-site-loader-ellipses-wrapper", e),
            text: ue(".js-site-loader-text span", e),
          }),
            (this.skip = Boolean(location.hash) || new URLSearchParams(window.location.search).has("skiploader")),
            this.skip || false
              ? A.ZP.set(this.dom.el, { autoAlpha: 0, pointerEvents: "none" })
              : this.build(),
            (this.currentProgress = 0));
        }
        build() {
          (this.buildTimelines(), this.addEvents());
        }
        addEvents() {
          (F.on("AssetsProgress", this.onAssetsProgress),
            "matrix(1, 0, 0, 1, 0, 0)" ===
            getComputedStyle(this.dom.loadingText).getPropertyValue("transform")
              ? this.onCriticalAnimationEnd()
              : this.dom.heading[0].addEventListener("animationend", this.onCriticalAnimationEnd));
        }
        updateProgressCounter() {
          const e = Array.from(this.currentProgress.toString()).map(Number).reverse();
          ((this.dom.progressDigits[2].textContent = e[0]),
            (this.dom.progressDigits[1].textContent = e[1]),
            (this.dom.progressDigits[0].textContent = e[2]));
        }
        buildTimelines() {
          ((this.expeditedOutTl = A.ZP.timeline({
            paused: !0,
            immediateRender: !0,
            delay: 0.5,
            onStart: () => {
              (this.dom.heading[0].removeEventListener("animationend", this.onCriticalAnimationEnd),
                F.off("AssetsProgress", this.onAssetsProgress),
                this.dom.el.classList.add("loaded"));
            },
            onComplete: () => {
              (this.expeditedOutTl.kill(), this.standardOutTl.kill());
            },
          })
            .to(this.dom.loadingText, { yPercent: -110, rotate: 5, ease: "expo.out", duration: 2 }, 0)
            .set(this.dom.ellipsis, { autoAlpha: 0 }, 0)
            .to(
              this.dom.heading,
              { yPercent: -120, rotate: 2, ease: "expo.out", duration: 2, stagger: 0.1 },
              0,
            )
            .set(
              this.dom.spinnerSVG,
              {
                transform: "scale(1)",
                animationName: "scaleDown",
                animationFillMode: "forwards",
                animationDirection: "normal",
                animationDuration: "0.4s",
                animationDelay: "0",
              },
              0,
            )
            .to(this.dom.completedText, { y: 0, rotate: 0, duration: 0.5, ease: "power1.out" }, 0)
            .to(this.dom.el, { autoAlpha: 0, ease: "none", duration: 0.5 }, 0.5)
            .call(
              () => {
                (this.revealedResolve(), F.emit("siteloader:hide"));
              },
              null,
              "<",
            )),
            (this.standardOutTl = A.ZP.timeline({
              paused: !0,
              immediateRender: !0,
              onStart: () => {
                (this.dom.heading[0].removeEventListener("animationend", this.onCriticalAnimationEnd),
                  F.off("AssetsProgress", this.onAssetsProgress),
                  this.dom.el.classList.add("loaded"));
              },
              onComplete: () => {
                (this.expeditedOutTl.kill(), this.standardOutTl.kill());
              },
            })
              .to(this.dom.loadingText, { yPercent: -110, rotate: 5, ease: "expo.out", duration: 2 }, 0)
              .set(this.dom.ellipsis, { autoAlpha: 0 }, 0)
              .to(
                this.dom.heading,
                { yPercent: -120, rotate: 2, ease: "expo.out", duration: 2, stagger: 0.15 },
                0,
              )
              .set(
                this.dom.spinnerSVG,
                {
                  transform: "scale(1)",
                  animationName: "scaleDown",
                  animationFillMode: "forwards",
                  animationDirection: "normal",
                  animationDuration: "0.4s",
                  animationDelay: "0",
                },
                0,
              )
              .to(this.dom.progress, { autoAlpha: 0, duration: 0.5, ease: "power1.out" }, 0.2)
              .to(this.dom.completedText, { y: 0, rotate: 0, duration: 0.5, ease: "power1.out" }, 0.2)
              .to(this.dom.el, { autoAlpha: 0, ease: "none", duration: 0.5 }, 1)
              .call(
                () => {
                  (this.revealedResolve(), F.emit("siteloader:hide"));
                },
                null,
                "<",
              )));
        }
      }
      function Fn(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
            : (e[t] = n),
          e
        );
      }
      class An extends bt {
        constructor(e) {
          (super(e),
            Fn(this, "hostname", null),
            Fn(this, "includeSubDomains", !1),
            Fn(this, "toggleBtn", null),
            Fn(this, "onClick", () => {
              window.dalaStudy.acceptNotice();
              this.updateStore();
              this.hide();
            }),
            null === this.hostname && (this.hostname = window.location.hostname),
            (this.toggleBtn = it(".js-cookie-notice-toggle", this.el)),
            this.updateStore(),
            !1 === u.cookieNoticeAccepted
              ? (F.on("click", this.toggleBtn, this.onClick), this.show())
              : this.hide());
        }
        hide() {
          (this.el.classList.remove("is-open"), (this.el.style.display = "none"));
        }
        show() {
          (this.el.classList.add("is-open"), this.el.classList.remove("d-none"));
        }
        updateStore() {
          ((u.cookieNoticeAccepted = window.dalaStudy.noticeAccepted()),
            !0 === u.cookieNoticeAccepted && F.emit("cookienotice:accepted"));
        }
      }
      (Fn(An, "selector", ".js-cookie-notice"),
        (history.scrollRestoration = "manual"),
        
        F.on("DOMContentLoaded", window, function () {
          (O.detectTouchDevice(),
            O.enableMousemove(),
            O.enableRAF(!0),
            O.enableResize(),
            O.enableDrag(),
            u.html.style.setProperty("--vh", "".concat(0.01 * u.window.h, "px")),
            (u.RAFCollection = new L()),
            (u.ASS = z
              .config({ scrollbarStyles: !1, disableRaf: !0, touchScrollType: "scrollTop" })
              .withScrollTrigger(U.Z, A.ZP)
              .create()),
            u.RAFCollection.add(u.ASS.update, 0),
            (u.ScrollAnimations = new be()),
            (u.AssetLoader = new Te()),
            (u.WebGL = window.dalaStudy.createRenderer(() => new bn())),
            u.WebGL && u.mq.sm.matches &&
              ((u.Dom2WebglObserver = new Ae({ rootMargin: "0% 0% 0% 0%" }, "dom2webgl", !0)),
              (u.Dom2Webgl = new ht())),
            (u.sectionObserver = new Ae({ rootMargin: "0% 0% -99.999% 0%" }, !1, !1)),
            (u.SiteLoader = new Tn()),
            (u.components = Object.assign(u.components, {
              examples: new mt(_t).init(),
              headers: new mt(St).init(),
              sliders: new mt(Pn).init(),
              navigations: new mt(Pt).init(),
              cookieNotice: new mt(An).init(),
            })),
            (u.sectionManager = new Sn()),
            u.AssetLoader.load().then(() => {
              (u.Dom2Webgl && u.Dom2Webgl.enable(),
                u.ScrollAnimations.build(),
                u.SiteLoader.enterSite().then(() => {
                  (u.ScrollAnimations.enable(),
                    u.ASS.enable(),
                    (u.ASS.controller.ease = 0.075),
                    u.WebGL?.onEnterSite(),
                    window.dalaStudy.ready(u.ASS),
                    document
                      .querySelectorAll('img[loading="lazy"]')
                      .forEach((e) => e.removeAttribute("loading")));
                }));
            }),
            u.Dom2Webgl && u.Dom2Webgl.build(),
            yt.init());
        }));
    }
},function(require){require(2601);require(7030)}]);
