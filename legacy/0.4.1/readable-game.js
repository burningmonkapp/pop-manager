const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "assets/browserAll-Bc_BjrVL.js",
      "assets/CanvasPool-B9GJ9aeL.js",
      "assets/getPo2TextureFromSource-_t1A7Ais.js",
      "assets/canvasUtils-De7KxJPK.js",
      "assets/init-D0j6AYxq.js",
      "assets/webworkerAll-B6I-tRUF.js",
      "assets/WebGPURenderer-CvFpR5eM.js",
      "assets/WebGPURenderer-CF55Ktb9.js",
      "assets/getTextureBatchBindGroup-CbVChWny.js",
      "assets/RenderTargetSystem-gFrjkq_8.js",
      "assets/getTexelRangeRects-B8CAZpyb.js",
      "assets/WebGLRenderer-BStZIlXN.js",
      "assets/WebGLRenderer-CuQERm85.js",
      "assets/CanvasRenderer-BeQ87WL1.js",
      "assets/CanvasRenderer-BhyaMR_f.js",
    ]),
) => i.map((i) => d[i]);
import {
  B as e,
  C as t,
  E as n,
  H as r,
  K as i,
  Q as a,
  U as o,
  Y as s,
  Z as c,
  ct as l,
  it as u,
  lt as d,
  nt as f,
  ot as p,
  q as m,
  st as h,
  t as g,
  tt as _,
  v,
  w as y,
  x as b,
  y as x,
  z as S,
} from "./CanvasPool-B9GJ9aeL.js";
import { t as C } from "./getPo2TextureFromSource-_t1A7Ais.js";
import {
  D as ee,
  E as w,
  f as te,
  u as ne,
} from "./RenderTargetSystem-gFrjkq_8.js";
import { t as re } from "./canvasUtils-De7KxJPK.js";
import {
  a as ie,
  i as ae,
  n as T,
  o as oe,
  r as se,
  s as ce,
} from "./CanvasRenderer-BhyaMR_f.js";
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
  new MutationObserver((e) => {
    for (let t of e)
      if (t.type === `childList`)
        for (let e of t.addedNodes)
          e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    let t = {};
    return (
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t
    );
  }
  function n(e) {
    if (e.ep) return;
    e.ep = !0;
    let n = t(e);
    fetch(e.href, n);
  }
})();
var le = `modulepreload`,
  ue = function (e) {
    return `/` + e;
  },
  de = {},
  fe = function (e) {
    return e.pathname.endsWith(`.css`);
  },
  pe = function (e, t, n) {
    if (t in e) return e[t];
    let r = n();
    if (!r) {
      e[t] = void 0;
      return;
    }
    let i = r.then(
      () => {
        e[t] = void 0;
      },
      (n) => {
        throw ((e[t] = void 0), n);
      },
    );
    return ((e[t] = i), i);
  },
  me = function (e, t, n) {
    let r = Promise.resolve();
    if (t && t.length > 0) {
      let e,
        i = document.querySelector(`meta[property=csp-nonce]`),
        a = i?.nonce || i?.getAttribute(`nonce`);
      function o(e) {
        return Promise.all(
          e.map((e) =>
            Promise.resolve(e).then(
              (e) => ({ status: `fulfilled`, value: e }),
              (e) => ({ status: `rejected`, reason: e }),
            ),
          ),
        );
      }
      function s(e) {
        return import.meta.resolve
          ? new URL(import.meta.resolve(e))
          : new URL(e, import.meta.url);
      }
      r = o(
        t
          .map((t) => {
            t = ue(t, n);
            let r = s(t),
              i = fe(r);
            return pe(de, r.href, () => {
              if (e === void 0) {
                e = { all: new Set(), styles: new Set() };
                let t = document.getElementsByTagName(`link`);
                for (let n = t.length - 1; n >= 0; n--) {
                  let r = t[n];
                  (e.all.add(r.href),
                    r.rel === `stylesheet` && e.styles.add(r.href));
                }
              }
              if ((i ? e.styles : e.all).has(r.href)) return;
              let t = document.createElement(`link`);
              if (
                ((t.rel = i ? `stylesheet` : le),
                i || (t.as = `script`),
                (t.crossOrigin = ``),
                (t.href = r.href),
                a && t.setAttribute(`nonce`, a),
                document.head.appendChild(t),
                i)
              )
                return new Promise((e, n) => {
                  (t.addEventListener(`load`, e),
                    t.addEventListener(`error`, () =>
                      n(Error(`Unable to preload CSS for ${r}`)),
                    ));
                });
            });
          })
          .filter((e) => e !== void 0),
      );
    }
    function i(e) {
      let t = new Event(`vite:preloadError`, { cancelable: !0 });
      if (((t.payload = e), window.dispatchEvent(t), !t.defaultPrevented))
        throw e;
    }
    return r.then((t) => {
      for (let e of t || []) e.status === `rejected` && i(e.reason);
      return e().catch(i);
    });
  },
  he = {
    extension: { type: l.Environment, name: `browser`, priority: -1 },
    test: () => !0,
    load: async () => {
      await me(
        () => import(`./browserAll-Bc_BjrVL.js`),
        __vite__mapDeps([0, 1, 2, 3, 4]),
      );
    },
  },
  ge = {
    extension: { type: l.Environment, name: `webworker`, priority: 0 },
    test: () => typeof self < `u` && self.WorkerGlobalScope !== void 0,
    load: async () => {
      await me(
        () => import(`./webworkerAll-B6I-tRUF.js`),
        __vite__mapDeps([5, 2, 1, 3, 4]),
      );
    },
  },
  _e;
function ve(e) {
  return (
    _e === void 0 &&
      (_e = (() => {
        let t = {
          stencil: !0,
          failIfMajorPerformanceCaveat:
            e ?? ee.defaultOptions.failIfMajorPerformanceCaveat,
        };
        try {
          if (!b.get().getWebGLRenderingContext()) return !1;
          let e = b.get().createCanvas().getContext(`webgl`, t),
            n = !!e?.getContextAttributes()?.stencil;
          if (e) {
            let t = e.getExtension(`WEBGL_lose_context`);
            t && t.loseContext();
          }
          return ((e = null), n);
        } catch {
          return !1;
        }
      })()),
    _e
  );
}
var ye;
async function be(e = {}) {
  return (
    ye === void 0 &&
      (ye = await (async () => {
        let t = b.get().getNavigator().gpu;
        if (!t) return !1;
        try {
          return (await (await t.requestAdapter(e)).requestDevice(), !0);
        } catch {
          return !1;
        }
      })()),
    ye
  );
}
var xe = [`webgl`, `webgpu`, `canvas`];
async function Se(e) {
  let t = [];
  e.preference
    ? Array.isArray(e.preference)
      ? (t = e.preference.slice())
      : (t.push(e.preference),
        xe.forEach((n) => {
          n !== e.preference && t.push(n);
        }))
    : (t = xe.slice());
  let n,
    r = {};
  for (let i = 0; i < t.length; i++) {
    let a = t[i];
    if (a === `webgpu` && (await be())) {
      let { WebGPURenderer: t } = await me(
        async () => {
          let { WebGPURenderer: e } = await import(
            `./WebGPURenderer-CvFpR5eM.js`
          );
          return { WebGPURenderer: e };
        },
        __vite__mapDeps([6, 7, 1, 8, 9, 10]),
      );
      ((n = t), (r = { ...e, ...e.webgpu }));
      break;
    }
    if (
      a === `webgl` &&
      ve(
        e.failIfMajorPerformanceCaveat ??
          ee.defaultOptions.failIfMajorPerformanceCaveat,
      )
    ) {
      let { WebGLRenderer: t } = await me(
        async () => {
          let { WebGLRenderer: e } = await import(
            `./WebGLRenderer-BStZIlXN.js`
          );
          return { WebGLRenderer: e };
        },
        __vite__mapDeps([11, 12, 1, 9, 10]),
      );
      ((n = t), (r = { ...e, ...e.webgl }));
      break;
    }
    if (a === `canvas`) {
      let { CanvasRenderer: t } = await me(
        async () => {
          let { CanvasRenderer: e } = await import(
            `./CanvasRenderer-BeQ87WL1.js`
          );
          return { CanvasRenderer: e };
        },
        __vite__mapDeps([13, 14, 1, 9, 3, 8]),
      );
      ((n = t), (r = { ...e, ...e.canvasOptions }));
      break;
    }
  }
  if ((delete r.webgpu, delete r.webgl, delete r.canvasOptions, !n))
    throw Error(`No available renderer for the current environment`);
  let i = new n();
  return (await i.init(r), i);
}
var Ce = class {
  static init(e) {
    (Object.defineProperty(this, "resizeTo", {
      configurable: !0,
      set(e) {
        (globalThis.removeEventListener(`resize`, this.queueResize),
          (this._resizeTo = e),
          e &&
            (globalThis.addEventListener(`resize`, this.queueResize),
            this.resize()));
      },
      get() {
        return this._resizeTo;
      },
    }),
      (this.queueResize = () => {
        this._resizeTo &&
          (this._cancelResize(),
          (this._resizeId = requestAnimationFrame(() => this.resize())));
      }),
      (this._cancelResize = () => {
        this._resizeId &&= (cancelAnimationFrame(this._resizeId), null);
      }),
      (this.resize = () => {
        if (!this._resizeTo) return;
        this._cancelResize();
        let e, t;
        if (this._resizeTo === globalThis.window)
          ((e = globalThis.innerWidth), (t = globalThis.innerHeight));
        else {
          let { clientWidth: n, clientHeight: r } = this._resizeTo;
          ((e = n), (t = r));
        }
        (this.renderer.resize(e, t), this.render());
      }),
      (this._resizeId = null),
      (this._resizeTo = null),
      (this.resizeTo = e.resizeTo || null));
  }
  static destroy() {
    (globalThis.removeEventListener(`resize`, this.queueResize),
      this._cancelResize(),
      (this._cancelResize = null),
      (this.queueResize = null),
      (this.resizeTo = null),
      (this.resize = null));
  }
};
Ce.extension = l.Application;
var we = class {
  static init(e) {
    ((e = Object.assign({ autoStart: !0, sharedTicker: !1 }, e)),
      Object.defineProperty(this, "ticker", {
        configurable: !0,
        set(e) {
          (this._ticker && this._ticker.remove(this.render, this),
            (this._ticker = e),
            e && e.add(this.render, this, x.LOW));
        },
        get() {
          return this._ticker;
        },
      }),
      (this.stop = () => {
        this._ticker.stop();
      }),
      (this.start = () => {
        this._ticker.start();
      }),
      (this._ticker = null),
      (this.ticker = e.sharedTicker ? v.shared : new v()),
      e.autoStart && this.start());
  }
  static destroy() {
    if (this._ticker) {
      let e = this._ticker;
      ((this.ticker = null), e.destroy());
    }
  }
};
((we.extension = l.Application), d.add(Ce), d.add(we));
var Te = class e {
  constructor(...e) {
    ((this.stage = new y()),
      e[0] !== void 0 &&
        c(
          a,
          `Application constructor options are deprecated, please use Application.init() instead.`,
        ));
  }
  async init(t) {
    ((t = { ...t }),
      (this.stage ||= new y()),
      (this.renderer = await Se(t)),
      e._plugins.forEach((e) => {
        e.init.call(this, t);
      }));
  }
  render() {
    this.renderer.render({ container: this.stage });
  }
  get canvas() {
    return this.renderer.canvas;
  }
  get view() {
    return (
      c(
        a,
        `Application.view is deprecated, please use Application.canvas instead.`,
      ),
      this.renderer.canvas
    );
  }
  get screen() {
    return this.renderer.screen;
  }
  get domContainerRoot() {
    return this.renderer.renderPipes.dom?._domElement;
  }
  destroy(t = !1, n = !1) {
    let r = e._plugins.slice(0);
    (r.reverse(),
      r.forEach((e) => {
        e.destroy.call(this);
      }),
      this.stage.destroy(n),
      (this.stage = null),
      this.renderer.destroy(t),
      (this.renderer = null));
  }
};
Te._plugins = [];
var Ee = Te;
(d.handleByList(l.Application, Ee._plugins), d.add(w));
var De = class extends t {
  constructor(e, t) {
    let {
      text: n,
      resolution: r,
      style: i,
      anchor: a,
      width: o,
      height: s,
      roundPixels: c,
      ...l
    } = e;
    (super({ ...l }),
      (this.batched = !0),
      (this._resolution = null),
      (this._autoResolution = !0),
      (this._didTextUpdate = !0),
      (this._styleClass = t),
      (this.text = n ?? ``),
      (this.style = i),
      (this.resolution = r ?? null),
      (this.allowChildren = !1),
      (this._anchor = new h({
        _onUpdate: () => {
          this.onViewUpdate();
        },
      })),
      a && (this.anchor = a),
      (this.roundPixels = c ?? !1),
      o !== void 0 && (this.width = o),
      s !== void 0 && (this.height = s));
  }
  get anchor() {
    return this._anchor;
  }
  set anchor(e) {
    typeof e == `number` ? this._anchor.set(e) : this._anchor.copyFrom(e);
  }
  set text(e) {
    ((e = e.toString()),
      this._text !== e && ((this._text = e), this.onViewUpdate()));
  }
  get text() {
    return this._text;
  }
  set resolution(e) {
    ((this._autoResolution = e === null),
      (this._resolution = e),
      this.onViewUpdate());
  }
  get resolution() {
    return this._resolution;
  }
  get style() {
    return this._style;
  }
  set style(e) {
    ((e ||= {}),
      this._style?.off(`update`, this.onViewUpdate, this),
      (this._style =
        e instanceof this._styleClass ? e : new this._styleClass(e)),
      this._style.on(`update`, this.onViewUpdate, this),
      this.onViewUpdate());
  }
  get width() {
    return Math.abs(this.scale.x) * this.bounds.width;
  }
  set width(e) {
    this._setWidth(e, this.bounds.width);
  }
  get height() {
    return Math.abs(this.scale.y) * this.bounds.height;
  }
  set height(e) {
    this._setHeight(e, this.bounds.height);
  }
  getSize(e) {
    return (
      (e ||= {}),
      (e.width = Math.abs(this.scale.x) * this.bounds.width),
      (e.height = Math.abs(this.scale.y) * this.bounds.height),
      e
    );
  }
  setSize(e, t) {
    (typeof e == `object`
      ? ((t = e.height ?? e.width), (e = e.width))
      : (t ??= e),
      e !== void 0 && this._setWidth(e, this.bounds.width),
      t !== void 0 && this._setHeight(t, this.bounds.height));
  }
  containsPoint(e) {
    let t = this.bounds.width,
      n = this.bounds.height,
      r = -t * this.anchor.x,
      i = 0;
    return (
      e.x >= r &&
      e.x <= r + t &&
      ((i = -n * this.anchor.y), e.y >= i && e.y <= i + n)
    );
  }
  onViewUpdate() {
    (this.didViewUpdate || (this._didTextUpdate = !0), super.onViewUpdate());
  }
  destroy(e = !1) {
    (this._style?.off(`update`, this.onViewUpdate, this),
      super.destroy(e),
      (this.owner = null),
      (this._bounds = null),
      (this._anchor = null),
      (typeof e == `boolean` ? e : e?.style) && this._style.destroy(e),
      (this._style = null),
      (this._text = null));
  }
  get styleKey() {
    return `${this._text}:${this._style.styleKey}:${this._resolution}`;
  }
};
function Oe(e, t) {
  let n = e[0] ?? {};
  return (
    (typeof n == `string` || e[1]) &&
      (c(a, `use new ${t}({ text: "hi!", style }) instead`),
      (n = { text: n, style: e[1] })),
    n
  );
}
var E = null,
  D = null;
function ke(e, t) {
  (E ||
    ((E = b.get().createCanvas(256, 128)),
    (D = E.getContext(`2d`, { willReadFrequently: !0 })),
    (D.globalCompositeOperation = `copy`),
    (D.globalAlpha = 1)),
    (E.width < e || E.height < t) && ((E.width = s(e)), (E.height = s(t))));
}
function Ae(e, t, n) {
  for (let r = 0, i = 4 * n * t; r < t; ++r, i += 4)
    if (e[i + 3] !== 0) return !1;
  return !0;
}
function je(e, t, n, r, i) {
  let a = 4 * t;
  for (let t = r, o = r * a + 4 * n; t <= i; ++t, o += a)
    if (e[o + 3] !== 0) return !1;
  return !0;
}
function Me(...e) {
  let t = e[0];
  t.canvas || (t = { canvas: e[0], resolution: e[1] });
  let { canvas: n } = t,
    r = Math.min(t.resolution ?? 1, 1),
    i = t.width ?? n.width,
    a = t.height ?? n.height,
    o = t.output;
  if ((ke(i, a), !D)) throw TypeError(`Failed to get canvas 2D context`);
  D.drawImage(n, 0, 0, i, a, 0, 0, i * r, a * r);
  let s = D.getImageData(0, 0, i, a).data,
    c = 0,
    l = 0,
    u = i - 1,
    d = a - 1;
  for (; l < a && Ae(s, i, l);) ++l;
  if (l === a) return f.EMPTY;
  for (; Ae(s, i, d);) --d;
  for (; je(s, i, c, l, d);) ++c;
  for (; je(s, i, u, l, d);) --u;
  return (
    ++u,
    ++d,
    (D.globalCompositeOperation = `source-over`),
    D.strokeRect(c, l, u - c, d - l),
    (D.globalCompositeOperation = `copy`),
    (o ??= new f()),
    o.set(c / r, l / r, (u - c) / r, (d - l) / r),
    o
  );
}
var Ne = class {
  constructor(e = 0, t = 0, n = !1) {
    ((this.first = null),
      (this.items = Object.create(null)),
      (this.last = null),
      (this.max = e),
      (this.resetTtl = n),
      (this.size = 0),
      (this.ttl = t));
  }
  clear() {
    return (
      (this.first = null),
      (this.items = Object.create(null)),
      (this.last = null),
      (this.size = 0),
      this
    );
  }
  delete(e) {
    if (this.has(e)) {
      let t = this.items[e];
      (delete this.items[e],
        this.size--,
        t.prev !== null && (t.prev.next = t.next),
        t.next !== null && (t.next.prev = t.prev),
        this.first === t && (this.first = t.next),
        this.last === t && (this.last = t.prev));
    }
    return this;
  }
  entries(e = this.keys()) {
    let t = Array(e.length);
    for (let n = 0; n < e.length; n++) {
      let r = e[n];
      t[n] = [r, this.get(r)];
    }
    return t;
  }
  evict(e = !1) {
    if (e || this.size > 0) {
      let e = this.first;
      (delete this.items[e.key],
        --this.size === 0
          ? ((this.first = null), (this.last = null))
          : ((this.first = e.next), (this.first.prev = null)));
    }
    return this;
  }
  expiresAt(e) {
    let t;
    return (this.has(e) && (t = this.items[e].expiry), t);
  }
  get(e) {
    let t = this.items[e];
    if (t !== void 0) {
      if (this.ttl > 0 && t.expiry <= Date.now()) {
        this.delete(e);
        return;
      }
      return (this.moveToEnd(t), t.value);
    }
  }
  has(e) {
    return e in this.items;
  }
  moveToEnd(e) {
    this.last !== e &&
      (e.prev !== null && (e.prev.next = e.next),
      e.next !== null && (e.next.prev = e.prev),
      this.first === e && (this.first = e.next),
      (e.prev = this.last),
      (e.next = null),
      this.last !== null && (this.last.next = e),
      (this.last = e),
      this.first === null && (this.first = e));
  }
  keys() {
    let e = Array(this.size),
      t = this.first,
      n = 0;
    for (; t !== null;) ((e[n++] = t.key), (t = t.next));
    return e;
  }
  setWithEvicted(e, t, n = this.resetTtl) {
    let r = null;
    if (this.has(e)) this.set(e, t, !0, n);
    else {
      this.max > 0 &&
        this.size === this.max &&
        ((r = { ...this.first }), this.evict(!0));
      let n = (this.items[e] = {
        expiry: this.ttl > 0 ? Date.now() + this.ttl : this.ttl,
        key: e,
        prev: this.last,
        next: null,
        value: t,
      });
      (++this.size === 1 ? (this.first = n) : (this.last.next = n),
        (this.last = n));
    }
    return r;
  }
  set(e, t, n = !1, r = this.resetTtl) {
    let i = this.items[e];
    return (
      n || i !== void 0
        ? ((i.value = t),
          n === !1 &&
            r &&
            (i.expiry = this.ttl > 0 ? Date.now() + this.ttl : this.ttl),
          this.moveToEnd(i))
        : (this.max > 0 && this.size === this.max && this.evict(!0),
          (i = this.items[e] =
            {
              expiry: this.ttl > 0 ? Date.now() + this.ttl : this.ttl,
              key: e,
              prev: this.last,
              next: null,
              value: t,
            }),
          ++this.size === 1 ? (this.first = i) : (this.last.next = i),
          (this.last = i)),
      this
    );
  }
  values(e = this.keys()) {
    let t = Array(e.length);
    for (let n = 0; n < e.length; n++) t[n] = this.get(e[n]);
    return t;
  }
};
function Pe(e = 1e3, t = 0, n = !1) {
  if (isNaN(e) || e < 0) throw TypeError(`Invalid max value`);
  if (isNaN(t) || t < 0) throw TypeError(`Invalid ttl value`);
  if (typeof n != `boolean`) throw TypeError(`Invalid resetTtl value`);
  return new Ne(e, t, n);
}
function Fe(e) {
  return !!e.tagStyles && Object.keys(e.tagStyles).length > 0;
}
function Ie(e) {
  return e.includes(`<`);
}
function Le(e, t) {
  return e.clone().assign(t);
}
function Re(e, t) {
  let n = [],
    r = t.tagStyles;
  if (!Fe(t) || !Ie(e)) return (n.push({ text: e, style: t }), n);
  let i = [t],
    a = [],
    o = ``,
    s = 0;
  for (; s < e.length;) {
    let t = e[s];
    if (t === `<`) {
      let c = e.indexOf(`>`, s);
      if (c === -1) {
        ((o += t), s++);
        continue;
      }
      let l = e.indexOf(`<`, s + 1);
      if (l !== -1 && l < c) {
        ((o += t), s++);
        continue;
      }
      let u = e.slice(s + 1, c);
      if (u.startsWith(`/`)) {
        let t = u.slice(1).trim();
        if (a.length > 0 && a[a.length - 1] === t) {
          (o.length > 0 &&
            (n.push({ text: o, style: i[i.length - 1] }), (o = ``)),
            i.pop(),
            a.pop(),
            (s = c + 1));
          continue;
        }
        ((o += e.slice(s, c + 1)), (s = c + 1));
        continue;
      }
      {
        let t = u.trim();
        if (r[t]) {
          o.length > 0 &&
            (n.push({ text: o, style: i[i.length - 1] }), (o = ``));
          let e = i[i.length - 1],
            l = Le(e, r[t]);
          (i.push(l), a.push(t), (s = c + 1));
          continue;
        }
        ((o += e.slice(s, c + 1)), (s = c + 1));
        continue;
      }
    }
    ((o += t), s++);
  }
  return (o.length > 0 && n.push({ text: o, style: i[i.length - 1] }), n);
}
var ze = new Set([10, 13]),
  Be = new Set([
    9, 32, 8192, 8193, 8194, 8195, 8196, 8197, 8198, 8200, 8201, 8202, 8287,
    12288,
  ]),
  Ve = new Set([45, 8208, 8211, 8212, 173]),
  He = /(\r\n|\r|\n)/,
  Ue = /(?:\r\n|\r|\n)/;
function We(e) {
  return typeof e == `string` && ze.has(e.charCodeAt(0));
}
function O(e, t) {
  return typeof e == `string` && Be.has(e.charCodeAt(0));
}
function Ge(e) {
  return typeof e == `string` && Ve.has(e.charCodeAt(0));
}
function Ke(e) {
  return e === `normal` || e === `pre-line`;
}
function qe(e) {
  return e === `normal`;
}
function k(e) {
  if (typeof e != `string`) return ``;
  let t = e.length - 1;
  for (; t >= 0 && O(e[t]);) t--;
  return t < e.length - 1 ? e.slice(0, t + 1) : e;
}
function Je(e) {
  let t = [],
    n = [];
  if (typeof e != `string`) return t;
  for (let r = 0; r < e.length; r++) {
    let i = e[r],
      a = e[r + 1];
    O(i, a) || We(i)
      ? (n.length > 0 && (t.push(n.join(``)), (n.length = 0)),
        i === `\r` &&
        a ===
          `
`
          ? (t.push(`\r
`),
            r++)
          : t.push(i))
      : (n.push(i),
        Ge(i) && a && !O(a) && !We(a) && (t.push(n.join(``)), (n.length = 0)));
  }
  return (n.length > 0 && t.push(n.join(``)), t);
}
function Ye(e, t, n, r) {
  let i = n(e),
    a = [];
  for (let n = 0; n < i.length; n++) {
    let o = i[n],
      s = o,
      c = 1;
    for (; i[n + c];) {
      let a = i[n + c];
      if (!r(s, a, e, n, t)) ((o += a), (s = a), c++);
      else break;
    }
    ((n += c - 1), a.push(o));
  }
  return a;
}
var Xe = /\r\n|\r|\n/g;
function Ze(e, t, n, r, i, a, o, s, c) {
  let l = Re(e, t);
  if (qe(t.whiteSpace))
    for (let e = 0; e < l.length; e++) {
      let t = l[e];
      l[e] = { text: t.text.replace(Xe, ` `), style: t.style };
    }
  let u = [],
    d = [];
  for (let e of l) {
    let t = e.text.split(He);
    for (let n = 0; n < t.length; n++) {
      let r = t[n];
      r ===
        `\r
` ||
      r === `\r` ||
      r ===
        `
`
        ? (u.push(d), (d = []))
        : r.length > 0 && d.push({ text: r, style: e.style });
    }
  }
  (d.length > 0 || u.length === 0) && u.push(d);
  let f = n ? Qe(u, t, r, a, s, c) : u,
    p = [],
    m = [],
    h = [],
    g = [],
    _ = [],
    v = 0,
    y = t._fontString,
    b = o(y);
  b.fontSize === 0 && ((b.fontSize = t.fontSize), (b.ascent = t.fontSize));
  let x = ``,
    S = !!t.dropShadow,
    C = t._stroke?.width || 0;
  for (let e of f) {
    let n = 0,
      a = b.ascent,
      s = b.descent,
      c = ``;
    for (let t of e) {
      let e = t.style._fontString,
        l = o(e);
      e !== x && ((r.font = e), (x = e));
      let u = i(t.text, t.style.letterSpacing, r);
      ((n += u),
        (a = Math.max(a, l.ascent)),
        (s = Math.max(s, l.descent)),
        (c += t.text));
      let d = t.style._stroke?.width || 0;
      (d > C && (C = d), !S && t.style.dropShadow && (S = !0));
    }
    (e.length === 0 && ((a = b.ascent), (s = b.descent)),
      p.push(n),
      m.push(a),
      h.push(s),
      _.push(c));
    let l = t.lineHeight || a + s;
    (g.push(l + t.leading), (v = Math.max(v, n)));
  }
  let ee = C,
    w = v + ee + (t.dropShadow ? t.dropShadow.distance : 0),
    te = 0;
  for (let e = 0; e < g.length; e++) te += g[e];
  return (
    (te = Math.max(te, g[0] + ee)),
    {
      width: w,
      height: te + (t.dropShadow ? t.dropShadow.distance : 0),
      lines: _,
      lineWidths: p,
      lineHeight: (t.lineHeight || b.fontSize) + t.leading,
      maxLineWidth: v,
      fontProperties: b,
      runsByLine: f,
      lineAscents: m,
      lineDescents: h,
      lineHeights: g,
      hasDropShadow: S,
    }
  );
}
function Qe(e, t, n, r, i, a) {
  let { letterSpacing: o, whiteSpace: s, wordWrapWidth: c, breakWords: l } = t,
    u = Ke(s),
    d = c + o,
    f = {},
    p = ``,
    m = (e, t) => {
      let i = `${e}|${t.styleKey}`,
        a = f[i];
      if (a === void 0) {
        let o = t._fontString;
        (o !== p && ((n.font = o), (p = o)),
          (a = r(e, t.letterSpacing, n) + t.letterSpacing),
          (f[i] = a));
      }
      return a;
    },
    h = [];
  for (let t of e) {
    let e = $e(t),
      n = h.length,
      r = (t) => {
        let n = 0,
          r = t;
        do {
          let { token: t, style: i } = e[r];
          ((n += m(t, i)), r++);
        } while (r < e.length && e[r].continuesFromPrevious);
        return n;
      },
      o = (t) => {
        let n = [],
          r = t;
        do (n.push({ token: e[r].token, style: e[r].style }), r++);
        while (r < e.length && e[r].continuesFromPrevious);
        return n;
      },
      s = [],
      c = 0,
      f = !u,
      p = null,
      g = () => {
        (p && p.text.length > 0 && s.push(p), (p = null));
      },
      _ = () => {
        if ((g(), s.length > 0)) {
          let e = s[s.length - 1];
          ((e.text = k(e.text)), e.text.length === 0 && s.pop());
        }
        (h.push(s), (s = []), (c = 0), (f = !1));
      };
    for (let t = 0; t < e.length; t++) {
      let { token: n, style: v, continuesFromPrevious: y } = e[t],
        b = m(n, v);
      if (u) {
        let e = O(n),
          t =
            p?.text[p.text.length - 1] ?? s[s.length - 1]?.text.slice(-1) ?? ``,
          r = t ? O(t) : !1;
        if (e && r) continue;
      }
      let x = !y,
        S = x ? r(t) : b;
      if (S > d && x) {
        if ((c > 0 && _(), l)) {
          let e = o(t);
          for (let t = 0; t < e.length; t++) {
            let n = e[t].token,
              r = e[t].style,
              o = Ye(n, l, a, i);
            for (let e of o) {
              let t = m(e, r);
              (t + c > d && _(),
                !p || p.style !== r
                  ? (g(), (p = { text: e, style: r }))
                  : (p.text += e),
                (c += t));
            }
          }
          t += e.length - 1;
        } else {
          let e = o(t);
          (g(),
            h.push(e.map((e) => ({ text: e.token, style: e.style }))),
            (f = !1),
            (t += e.length - 1));
        }
      } else if (S + c > d && x) {
        if (O(n)) {
          f = !1;
          continue;
        }
        (_(), (p = { text: n, style: v }), (c = b));
      } else if (y && !l)
        (!p || p.style !== v
          ? (g(), (p = { text: n, style: v }))
          : (p.text += n),
          (c += b));
      else {
        let e = O(n);
        if (c === 0 && e && !f) continue;
        (!p || p.style !== v
          ? (g(), (p = { text: n, style: v }))
          : (p.text += n),
          (c += b));
      }
    }
    if ((g(), s.length > 0)) {
      let e = s[s.length - 1];
      ((e.text = k(e.text)), e.text.length === 0 && s.pop());
    }
    (s.length > 0 || h.length === n) && h.push(s);
  }
  return h;
}
function $e(e) {
  let t = [],
    n = !1;
  for (let r of e) {
    let e = Je(r.text),
      i = !0;
    for (let a of e) {
      let e = O(a) || We(a),
        o = i && n && !e;
      (t.push({ token: a, style: r.style, continuesFromPrevious: o }),
        (n = !e),
        (i = !1));
    }
  }
  return t;
}
var et = { willReadFrequently: !0 };
function tt(e, t, n, r, i) {
  let a = n[e];
  return (typeof a != `number` && ((a = i(e, t, r) + t), (n[e] = a)), a);
}
function nt(e, t, n, r, i, a, o) {
  let s = n.getContext(`2d`, et);
  s.font = t._fontString;
  let c = 0,
    l = ``,
    u = [],
    d = Object.create(null),
    { letterSpacing: f, whiteSpace: p } = t,
    m = Ke(p),
    h = qe(p),
    g = !m,
    _ = t.wordWrapWidth + f,
    v = Je(e);
  for (let e = 0; e < v.length; e++) {
    let n = v[e];
    if (We(n)) {
      if (!h) {
        (u.push(k(l)), (g = !m), (l = ``), (c = 0));
        continue;
      }
      n = ` `;
    }
    if (m) {
      let e = O(n),
        t = O(l[l.length - 1]);
      if (e && t) continue;
    }
    let p = tt(n, f, d, s, r);
    if (p > _) {
      if ((l !== `` && (u.push(k(l)), (l = ``), (c = 0)), i(n, t.breakWords))) {
        let e = Ye(n, t.breakWords, o, a);
        for (let t of e) {
          let e = tt(t, f, d, s, r);
          (e + c > _ && (u.push(k(l)), (g = !1), (l = ``), (c = 0)),
            (l += t),
            (c += e));
        }
      } else
        (l.length > 0 && (u.push(k(l)), (l = ``), (c = 0)),
          u.push(k(n)),
          (g = !1),
          (l = ``),
          (c = 0));
    } else
      (p + c > _ && ((g = !1), u.push(k(l)), (l = ``), (c = 0)),
        (l.length > 0 || !O(n) || g) && ((l += n), (c += p)));
  }
  let y = k(l);
  return (
    y.length > 0 && u.push(y),
    u.join(`
`)
  );
}
var rt = { willReadFrequently: !0 },
  A = class e {
    static get experimentalLetterSpacingSupported() {
      let t = e._experimentalLetterSpacingSupported;
      if (t === void 0) {
        let n = b.get().getCanvasRenderingContext2D().prototype;
        t = e._experimentalLetterSpacingSupported =
          `letterSpacing` in n || `textLetterSpacing` in n;
      }
      return t;
    }
    constructor(e, t, n, r, i, a, o, s, c, l) {
      ((this.text = e),
        (this.style = t),
        (this.width = n),
        (this.height = r),
        (this.lines = i),
        (this.lineWidths = a),
        (this.lineHeight = o),
        (this.maxLineWidth = s),
        (this.fontProperties = c),
        l &&
          ((this.runsByLine = l.runsByLine),
          (this.lineAscents = l.lineAscents),
          (this.lineDescents = l.lineDescents),
          (this.lineHeights = l.lineHeights),
          (this.hasDropShadow = l.hasDropShadow)));
    }
    static measureText(t = ` `, n, r = e._canvas, i = n.wordWrap) {
      let a = `${t}-${n.styleKey}-wordWrap-${i}`;
      if (e._measurementCache.has(a)) return e._measurementCache.get(a);
      if (Fe(n) && Ie(t)) {
        let r = Ze(
            t,
            n,
            i,
            e._context,
            e._measureText,
            e._measureTextAdvance,
            e.measureFont,
            e.canBreakChars,
            e.wordWrapSplit,
          ),
          o = new e(
            t,
            n,
            r.width,
            r.height,
            r.lines,
            r.lineWidths,
            r.lineHeight,
            r.maxLineWidth,
            r.fontProperties,
            {
              runsByLine: r.runsByLine,
              lineAscents: r.lineAscents,
              lineDescents: r.lineDescents,
              lineHeights: r.lineHeights,
              hasDropShadow: r.hasDropShadow,
            },
          );
        return (e._measurementCache.set(a, o), o);
      }
      let o = n._fontString,
        s = e.measureFont(o);
      s.fontSize === 0 &&
        ((s.fontSize = n.fontSize), (s.ascent = n.fontSize), (s.descent = 0));
      let c = e._context;
      c.font = o;
      let l = (i ? e._wordWrap(t, n, r) : t).split(Ue),
        u = Array(l.length),
        d = 0;
      for (let t = 0; t < l.length; t++) {
        let r = e._measureText(l[t], n.letterSpacing, c);
        ((u[t] = r), (d = Math.max(d, r)));
      }
      let f = n._stroke?.width ?? 0,
        p = n.lineHeight || s.fontSize,
        m = e._adjustWidthForStyle(d, n),
        h = Math.max(p, s.fontSize + f) + (l.length - 1) * (p + n.leading),
        g = e._adjustHeightForStyle(h, n),
        _ = new e(t, n, m, g, l, u, p + n.leading, d, s);
      return (e._measurementCache.set(a, _), _);
    }
    static _adjustWidthForStyle(e, t) {
      let n = e + (t._stroke?.width || 0);
      return (t.dropShadow && (n += t.dropShadow.distance), n);
    }
    static _adjustHeightForStyle(e, t) {
      let n = e;
      return (t.dropShadow && (n += t.dropShadow.distance), n);
    }
    static _measureText(t, n, r) {
      let {
          metricWidth: i,
          metrics: a,
          letterSpacingVal: o,
        } = e._measureTextCore(t, n, r),
        s = -(a.actualBoundingBoxLeft ?? 0),
        c = (a.actualBoundingBoxRight ?? 0) - s;
      return (a.width > 0 && (c += o), Math.max(i, c));
    }
    static _measureTextAdvance(t, n, r) {
      return e._measureTextCore(t, n, r).metricWidth;
    }
    static _measureTextCore(t, n, r) {
      let i = !1;
      e.experimentalLetterSpacingSupported &&
        (e.experimentalLetterSpacing
          ? ((r.letterSpacing = `${n}px`),
            (r.textLetterSpacing = `${n}px`),
            (i = !0))
          : ((r.letterSpacing = `0px`), (r.textLetterSpacing = `0px`)));
      let a = r.measureText(t),
        o = a.width,
        s = 0;
      return (
        o > 0 &&
          ((s = i ? -n : (e.graphemeSegmenter(t).length - 1) * n), (o += s)),
        { metricWidth: o, metrics: a, letterSpacingVal: s }
      );
    }
    static _wordWrap(t, n, r = e._canvas) {
      return nt(
        t,
        n,
        r,
        e._measureTextAdvance,
        e.canBreakWords,
        e.canBreakChars,
        e.wordWrapSplit,
      );
    }
    static isBreakingSpace(e, t) {
      return O(e, t);
    }
    static canBreakWords(e, t) {
      return t;
    }
    static canBreakChars(e, t, n, r, i) {
      return !0;
    }
    static wordWrapSplit(t) {
      return e.graphemeSegmenter(t);
    }
    static measureFont(t) {
      if (e._fonts[t]) return e._fonts[t];
      let n = e._context;
      n.font = t;
      let r = n.measureText(e.METRICS_STRING + e.BASELINE_SYMBOL),
        i = r.actualBoundingBoxAscent ?? 0,
        a = r.actualBoundingBoxDescent ?? 0,
        o = { ascent: i, descent: a, fontSize: i + a };
      return ((e._fonts[t] = o), o);
    }
    static clearMetrics(t = ``) {
      t ? delete e._fonts[t] : (e._fonts = {});
    }
    static get _canvas() {
      if (!e.__canvas) {
        let t;
        try {
          let n = new OffscreenCanvas(0, 0);
          if (n.getContext(`2d`, rt)?.measureText) return ((e.__canvas = n), n);
          t = b.get().createCanvas();
        } catch {
          t = b.get().createCanvas();
        }
        ((t.width = t.height = 10), (e.__canvas = t));
      }
      return e.__canvas;
    }
    static get _context() {
      return ((e.__context ||= e._canvas.getContext(`2d`, rt)), e.__context);
    }
  };
((A.METRICS_STRING = `|ÉqÅ`),
  (A.BASELINE_SYMBOL = `M`),
  (A.BASELINE_MULTIPLIER = 1.4),
  (A.HEIGHT_MULTIPLIER = 2),
  (A.graphemeSegmenter = (() => {
    if (typeof Intl?.Segmenter == `function`) {
      let e = new Intl.Segmenter();
      return (t) => {
        let n = e.segment(t),
          r = [],
          i = 0;
        for (let e of n) r[i++] = e.segment;
        return r;
      };
    }
    return (e) => [...e];
  })()),
  (A.experimentalLetterSpacing = !1),
  (A._fonts = {}),
  (A._measurementCache = Pe(1e3)));
var j = A,
  it = [`serif`, `sans-serif`, `monospace`, `cursive`, `fantasy`, `system-ui`];
function at(e) {
  let t = typeof e.fontSize == `number` ? `${e.fontSize}px` : e.fontSize,
    n = e.fontFamily;
  Array.isArray(e.fontFamily) || (n = e.fontFamily.split(`,`));
  for (let e = n.length - 1; e >= 0; e--) {
    let t = n[e].trim();
    (!/([\"\'])[^\'\"]+\1/.test(t) && !it.includes(t) && (t = `"${t}"`),
      (n[e] = t));
  }
  return `${e.fontStyle} ${e.fontVariant} ${e.fontWeight} ${t} ${n.join(`,`)}`;
}
var ot = 1e5;
function st(t, n, r, i = 0, a = 0, s = 0) {
  if (t.texture === o.WHITE && !t.fill)
    return e.shared
      .setValue(t.color)
      .setAlpha(t.alpha ?? 1)
      .toHexa();
  if (!t.fill) {
    let e = n.createPattern(t.texture.source.resource, `repeat`),
      r = t.matrix.copyTo(u.shared);
    return (
      r.scale(t.texture.source.pixelWidth, t.texture.source.pixelHeight),
      e.setTransform(r),
      e
    );
  }
  if (t.fill instanceof oe) {
    let e = t.fill,
      r = n.createPattern(e.texture.source.resource, `repeat`);
    return (re.applyPatternTransform(r, e.transform, !1), r);
  }
  if (t.fill instanceof ce) {
    let o = t.fill,
      c = o.type === `linear`,
      l = o.textureSpace === `local`,
      u = 1,
      d = 1;
    l && r && ((u = r.width + i), (d = r.height + i));
    let f,
      p = !1;
    if (c) {
      let { start: e, end: t } = o;
      ((f = n.createLinearGradient(
        e.x * u + a,
        e.y * d + s,
        t.x * u + a,
        t.y * d + s,
      )),
        (p = Math.abs(t.x - e.x) < Math.abs((t.y - e.y) * 0.1)));
    } else {
      let { center: e, innerRadius: t, outerCenter: r, outerRadius: i } = o;
      f = n.createRadialGradient(
        e.x * u + a,
        e.y * d + s,
        t * u,
        r.x * u + a,
        r.y * d + s,
        i * u,
      );
    }
    if (p && l && r) {
      let t = r.lineHeight / d;
      for (let n = 0; n < r.lines.length; n++) {
        let a = (n * r.lineHeight + i / 2) / d;
        o.colorStops.forEach((n) => {
          let r = a + n.offset * t;
          ((r = Math.max(0, Math.min(1, r))),
            f.addColorStop(
              Math.floor(r * ot) / ot,
              e.shared.setValue(n.color).toHex(),
            ));
        });
      }
    } else
      o.colorStops.forEach((t) => {
        f.addColorStop(t.offset, e.shared.setValue(t.color).toHex());
      });
    return f;
  }
  return (S(`FillStyle not recognised`, t), `red`);
}
var ct = new f();
function lt(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++) e.charCodeAt(n) === 32 && t++;
  return t;
}
var ut = new (class {
    getCanvasAndContext(e) {
      let { text: t, style: n, resolution: r = 1 } = e,
        i = n._getFinalPadding(),
        a = j.measureText(t || ` `, n),
        o = Math.ceil(Math.ceil(Math.max(1, a.width) + i * 2) * r),
        s = Math.ceil(Math.ceil(Math.max(1, a.height) + i * 2) * r),
        c = g.getOptimalCanvasAndContext(o, s);
      return (
        this._renderTextToCanvas(n, i, r, c, a),
        {
          canvasAndContext: c,
          frame: n.trim
            ? Me({
                canvas: c.canvas,
                width: o,
                height: s,
                resolution: 1,
                output: ct,
              })
            : ct.set(0, 0, o, s),
        }
      );
    }
    returnCanvasAndContext(e) {
      g.returnCanvasAndContext(e);
    }
    _renderTextToCanvas(e, t, n, r, i) {
      if (i.runsByLine && i.runsByLine.length > 0) {
        this._renderTaggedTextToCanvas(i, e, t, n, r);
        return;
      }
      let { canvas: a, context: o } = r,
        s = at(e),
        c = i.lines,
        l = i.lineHeight,
        u = i.lineWidths,
        d = i.maxLineWidth,
        f = i.fontProperties,
        p = a.height;
      if (
        (o.resetTransform(),
        o.scale(n, n),
        (o.textBaseline = e.textBaseline),
        e._stroke?.width)
      ) {
        let t = e._stroke;
        ((o.lineWidth = t.width),
          (o.miterLimit = t.miterLimit),
          (o.lineJoin = t.join),
          (o.lineCap = t.cap));
      }
      o.font = s;
      let m,
        h,
        g = e.dropShadow ? 2 : 1,
        _ = (e._stroke?.width ?? 0) / 2,
        v = (l - f.fontSize) / 2;
      l - f.fontSize < 0 && (v = 0);
      for (let a = 0; a < g; ++a) {
        let s = e.dropShadow && a === 0,
          g = s ? Math.ceil(Math.max(1, p) + t * 2) : 0,
          y = g * n;
        if (s) this._setupDropShadow(o, e, n, y);
        else {
          let n = e._gradientBounds,
            r = e._gradientOffset;
          if (n) {
            let a = {
              width: n.width,
              height: n.height,
              lineHeight: n.height,
              lines: i.lines,
            };
            this._setFillAndStrokeStyles(o, e, a, t, _, r?.x ?? 0, r?.y ?? 0);
          } else
            r
              ? this._setFillAndStrokeStyles(o, e, i, t, _, r.x, r.y)
              : this._setFillAndStrokeStyles(o, e, i, t, _);
          o.shadowColor = `rgba(0,0,0,0)`;
        }
        for (let n = 0; n < c.length; n++) {
          ((m = _),
            (h = _ + n * l + f.ascent + v),
            (m += this._getAlignmentOffset(u[n], d, e.align)));
          let i = 0;
          if (e.align === `justify` && e.wordWrap && n < c.length - 1) {
            let e = lt(c[n]);
            e > 0 && (i = (d - u[n]) / e);
          }
          (e._stroke?.width &&
            this._drawLetterSpacing(c[n], e, r, m + t, h + t - g, !0, i),
            e._fill !== void 0 &&
              this._drawLetterSpacing(c[n], e, r, m + t, h + t - g, !1, i));
        }
      }
    }
    _renderTaggedTextToCanvas(e, t, n, r, i) {
      let { canvas: a, context: o } = i,
        {
          runsByLine: s,
          lineWidths: c,
          maxLineWidth: l,
          lineAscents: u,
          lineHeights: d,
          hasDropShadow: f,
        } = e,
        p = a.height;
      (o.resetTransform(), o.scale(r, r), (o.textBaseline = t.textBaseline));
      let m = f ? 2 : 1,
        h = t._stroke?.width ?? 0;
      for (let e of s)
        for (let t of e) {
          let e = t.style._stroke?.width ?? 0;
          e > h && (h = e);
        }
      let g = h / 2,
        _ = [];
      for (let e = 0; e < s.length; e++) {
        let t = s[e],
          n = [];
        for (let e of t) {
          let t = at(e.style);
          ((o.font = t),
            n.push({
              width: j._measureText(e.text, e.style.letterSpacing, o),
              font: t,
            }));
        }
        _.push(n);
      }
      for (let e = 0; e < m; ++e) {
        let a = f && e === 0,
          m = a ? Math.ceil(Math.max(1, p) + n * 2) : 0,
          h = m * r;
        a || (o.shadowColor = `rgba(0,0,0,0)`);
        let v = g;
        for (let e = 0; e < s.length; e++) {
          let f = s[e],
            p = c[e],
            y = u[e],
            b = d[e],
            x = _[e],
            S = g;
          S += this._getAlignmentOffset(p, l, t.align);
          let C = 0;
          if (t.align === `justify` && t.wordWrap && e < s.length - 1) {
            let e = 0;
            for (let t of f) e += lt(t.text);
            e > 0 && (C = (l - p) / e);
          }
          let ee = v + y,
            w = S + n;
          for (let e = 0; e < f.length; e++) {
            let t = f[e],
              { width: s, font: c } = x[e];
            if (
              ((o.font = c),
              (o.textBaseline = t.style.textBaseline),
              t.style._stroke?.width)
            ) {
              let e = t.style._stroke;
              if (
                ((o.lineWidth = e.width),
                (o.miterLimit = e.miterLimit),
                (o.lineJoin = e.join),
                (o.lineCap = e.cap),
                a)
              ) {
                if (t.style.dropShadow) this._setupDropShadow(o, t.style, r, h);
                else {
                  let e = lt(t.text);
                  w += s + e * C;
                  continue;
                }
              } else {
                let r = j.measureFont(c),
                  i = t.style.lineHeight || r.fontSize;
                o.strokeStyle = st(
                  e,
                  o,
                  { width: s, height: i, lineHeight: i, lines: [t.text] },
                  n * 2,
                  w - n,
                  v,
                );
              }
              this._drawLetterSpacing(t.text, t.style, i, w, ee + n - m, !0, C);
            }
            let l = lt(t.text);
            w += s + l * C;
          }
          w = S + n;
          for (let e = 0; e < f.length; e++) {
            let t = f[e],
              { width: s, font: c } = x[e];
            if (
              ((o.font = c),
              (o.textBaseline = t.style.textBaseline),
              t.style._fill !== void 0)
            ) {
              if (a) {
                if (t.style.dropShadow) this._setupDropShadow(o, t.style, r, h);
                else {
                  let e = lt(t.text);
                  w += s + e * C;
                  continue;
                }
              } else {
                let e = j.measureFont(c),
                  r = t.style.lineHeight || e.fontSize,
                  i = { width: s, height: r, lineHeight: r, lines: [t.text] };
                o.fillStyle = st(t.style._fill, o, i, n * 2, w - n, v);
              }
              this._drawLetterSpacing(t.text, t.style, i, w, ee + n - m, !1, C);
            }
            let l = lt(t.text);
            w += s + l * C;
          }
          v += b;
        }
      }
    }
    _setFillAndStrokeStyles(e, t, n, r, i, a = 0, o = 0) {
      if (
        ((e.fillStyle = t._fill ? st(t._fill, e, n, r * 2, a, o) : null),
        t._stroke?.width)
      ) {
        let s = i + r * 2;
        e.strokeStyle = st(t._stroke, e, n, s, a, o);
      }
    }
    _setupDropShadow(t, n, r, i) {
      ((t.fillStyle = `black`), (t.strokeStyle = `black`));
      let a = n.dropShadow,
        o = a.color,
        s = a.alpha;
      t.shadowColor = e.shared.setValue(o).setAlpha(s).toRgbaString();
      let c = a.blur * r,
        l = a.distance * r;
      ((t.shadowBlur = c),
        (t.shadowOffsetX = Math.cos(a.angle) * l),
        (t.shadowOffsetY = Math.sin(a.angle) * l + i));
    }
    _getAlignmentOffset(e, t, n) {
      return n === `right` ? t - e : n === `center` ? (t - e) / 2 : 0;
    }
    _drawLetterSpacing(e, t, n, r, i, a = !1, o = 0) {
      let { context: s } = n,
        c = t.letterSpacing,
        l = !1;
      if (
        (j.experimentalLetterSpacingSupported &&
          (j.experimentalLetterSpacing
            ? ((s.letterSpacing = `${c}px`),
              (s.textLetterSpacing = `${c}px`),
              (l = !0))
            : ((s.letterSpacing = `0px`), (s.textLetterSpacing = `0px`))),
        (c === 0 || l) && o === 0)
      ) {
        a ? s.strokeText(e, r, i) : s.fillText(e, r, i);
        return;
      }
      if (o !== 0 && (c === 0 || l)) {
        let t = e.split(` `),
          n = r,
          c = s.measureText(` `).width;
        for (let e = 0; e < t.length; e++)
          (a ? s.strokeText(t[e], n, i) : s.fillText(t[e], n, i),
            (n += s.measureText(t[e]).width + c + o));
        return;
      }
      let u = r,
        d = j.graphemeSegmenter(e),
        f = s.measureText(e).width,
        p = 0;
      for (let e = 0; e < d.length; ++e) {
        let t = d[e];
        a ? s.strokeText(t, u, i) : s.fillText(t, u, i);
        let n = ``;
        for (let t = e + 1; t < d.length; ++t) n += d[t];
        ((p = s.measureText(n).width),
          (u += f - p + c),
          t === ` ` && (u += o),
          (f = p));
      }
    }
  })(),
  dt = class t extends p {
    constructor(e = {}) {
      (super(),
        (this.uid = _(`textStyle`)),
        (this._tick = 0),
        (this._cachedFontString = null),
        pt(e),
        e instanceof t && (e = e._toObject()));
      let n = { ...t.defaultTextStyle, ...e };
      for (let e in n) {
        let t = e;
        this[t] = n[e];
      }
      ((this._tagStyles = e.tagStyles ?? void 0),
        this.update(),
        (this._tick = 0));
    }
    get align() {
      return this._align;
    }
    set align(e) {
      this._align !== e && ((this._align = e), this.update());
    }
    get breakWords() {
      return this._breakWords;
    }
    set breakWords(e) {
      this._breakWords !== e && ((this._breakWords = e), this.update());
    }
    get dropShadow() {
      return this._dropShadow;
    }
    set dropShadow(e) {
      this._dropShadow !== e &&
        ((this._dropShadow =
          typeof e == `object` && e
            ? this._createProxy({ ...t.defaultDropShadow, ...e })
            : e
              ? this._createProxy({ ...t.defaultDropShadow })
              : null),
        this.update());
    }
    get fontFamily() {
      return this._fontFamily;
    }
    set fontFamily(e) {
      this._fontFamily !== e && ((this._fontFamily = e), this.update());
    }
    get fontSize() {
      return this._fontSize;
    }
    set fontSize(e) {
      this._fontSize !== e &&
        ((this._fontSize = typeof e == `string` ? parseInt(e, 10) : e),
        this.update());
    }
    get fontStyle() {
      return this._fontStyle;
    }
    set fontStyle(e) {
      this._fontStyle !== e &&
        ((this._fontStyle = e.toLowerCase()), this.update());
    }
    get fontVariant() {
      return this._fontVariant;
    }
    set fontVariant(e) {
      this._fontVariant !== e && ((this._fontVariant = e), this.update());
    }
    get fontWeight() {
      return this._fontWeight;
    }
    set fontWeight(e) {
      this._fontWeight !== e && ((this._fontWeight = e), this.update());
    }
    get leading() {
      return this._leading;
    }
    set leading(e) {
      this._leading !== e && ((this._leading = e), this.update());
    }
    get letterSpacing() {
      return this._letterSpacing;
    }
    set letterSpacing(e) {
      this._letterSpacing !== e && ((this._letterSpacing = e), this.update());
    }
    get lineHeight() {
      return this._lineHeight;
    }
    set lineHeight(e) {
      this._lineHeight !== e && ((this._lineHeight = e), this.update());
    }
    get padding() {
      return this._padding;
    }
    set padding(e) {
      this._padding !== e && ((this._padding = e), this.update());
    }
    get filters() {
      return this._filters;
    }
    set filters(e) {
      this._filters !== e &&
        ((this._filters = Object.freeze(e)), this.update());
    }
    get trim() {
      return this._trim;
    }
    set trim(e) {
      this._trim !== e && ((this._trim = e), this.update());
    }
    get textBaseline() {
      return this._textBaseline;
    }
    set textBaseline(e) {
      this._textBaseline !== e && ((this._textBaseline = e), this.update());
    }
    get whiteSpace() {
      return this._whiteSpace;
    }
    set whiteSpace(e) {
      this._whiteSpace !== e && ((this._whiteSpace = e), this.update());
    }
    get wordWrap() {
      return this._wordWrap;
    }
    set wordWrap(e) {
      this._wordWrap !== e && ((this._wordWrap = e), this.update());
    }
    get wordWrapWidth() {
      return this._wordWrapWidth;
    }
    set wordWrapWidth(e) {
      this._wordWrapWidth !== e && ((this._wordWrapWidth = e), this.update());
    }
    get fill() {
      return this._originalFill;
    }
    set fill(e) {
      e !== this._originalFill &&
        ((this._originalFill = e),
        this._isFillStyle(e) &&
          (this._originalFill = this._createProxy(
            { ...se.defaultFillStyle, ...e },
            () => {
              this._fill = ae({ ...this._originalFill }, se.defaultFillStyle);
            },
          )),
        (this._fill = ae(e === 0 ? `black` : e, se.defaultFillStyle)),
        this.update());
    }
    get stroke() {
      return this._originalStroke;
    }
    set stroke(e) {
      e !== this._originalStroke &&
        ((this._originalStroke = e),
        this._isFillStyle(e) &&
          (this._originalStroke = this._createProxy(
            { ...se.defaultStrokeStyle, ...e },
            () => {
              this._stroke = ie(
                { ...this._originalStroke },
                se.defaultStrokeStyle,
              );
            },
          )),
        (this._stroke = ie(e, se.defaultStrokeStyle)),
        this.update());
    }
    get tagStyles() {
      return this._tagStyles;
    }
    set tagStyles(e) {
      this._tagStyles !== e && ((this._tagStyles = e ?? void 0), this.update());
    }
    update() {
      (this._tick++,
        (this._cachedFontString = null),
        this.emit(`update`, this));
    }
    reset() {
      let e = t.defaultTextStyle;
      for (let t in e) this[t] = e[t];
    }
    assign(e) {
      for (let t in e) {
        let n = t;
        this[n] = e[t];
      }
      return this;
    }
    get styleKey() {
      return `${this.uid}-${this._tick}`;
    }
    get _fontString() {
      return (
        this._cachedFontString === null && (this._cachedFontString = at(this)),
        this._cachedFontString
      );
    }
    _toObject() {
      return {
        align: this.align,
        breakWords: this.breakWords,
        dropShadow: this._dropShadow ? { ...this._dropShadow } : null,
        fill: this._fill ? { ...this._fill } : void 0,
        fontFamily: this.fontFamily,
        fontSize: this.fontSize,
        fontStyle: this.fontStyle,
        fontVariant: this.fontVariant,
        fontWeight: this.fontWeight,
        leading: this.leading,
        letterSpacing: this.letterSpacing,
        lineHeight: this.lineHeight,
        padding: this.padding,
        stroke: this._stroke ? { ...this._stroke } : void 0,
        textBaseline: this.textBaseline,
        trim: this.trim,
        whiteSpace: this.whiteSpace,
        wordWrap: this.wordWrap,
        wordWrapWidth: this.wordWrapWidth,
        filters: this._filters ? [...this._filters] : void 0,
        tagStyles: this._tagStyles ? { ...this._tagStyles } : void 0,
      };
    }
    clone() {
      return new t(this._toObject());
    }
    _getFinalPadding() {
      let e = 0;
      if (this._filters)
        for (let t = 0; t < this._filters.length; t++)
          e += this._filters[t].padding;
      return Math.max(this._padding, e);
    }
    destroy(e = !1) {
      if ((this.removeAllListeners(), typeof e == `boolean` ? e : e?.texture)) {
        let t = typeof e == `boolean` ? e : e?.textureSource;
        (this._fill?.texture && this._fill.texture.destroy(t),
          this._originalFill?.texture && this._originalFill.texture.destroy(t),
          this._stroke?.texture && this._stroke.texture.destroy(t),
          this._originalStroke?.texture &&
            this._originalStroke.texture.destroy(t));
      }
      ((this._fill = null),
        (this._stroke = null),
        (this.dropShadow = null),
        (this._originalStroke = null),
        (this._originalFill = null));
    }
    _createProxy(e, t) {
      return new Proxy(e, {
        set: (e, n, r) => (
          e[n] === r || ((e[n] = r), t?.(n, r), this.update()),
          !0
        ),
      });
    }
    _isFillStyle(t) {
      return (
        (t ?? null) !== null &&
        !(e.isColorLike(t) || t instanceof ce || t instanceof oe)
      );
    }
  };
((dt.defaultDropShadow = {
  alpha: 1,
  angle: Math.PI / 6,
  blur: 0,
  color: `black`,
  distance: 5,
}),
  (dt.defaultTextStyle = {
    align: `left`,
    breakWords: !1,
    dropShadow: null,
    fill: `black`,
    fontFamily: `Arial`,
    fontSize: 26,
    fontStyle: `normal`,
    fontVariant: `normal`,
    fontWeight: `normal`,
    leading: 0,
    letterSpacing: 0,
    lineHeight: 0,
    padding: 0,
    stroke: null,
    textBaseline: `alphabetic`,
    trim: !1,
    whiteSpace: `pre`,
    wordWrap: !1,
    wordWrapWidth: 100,
  }));
var ft = dt;
function pt(t) {
  let n = t;
  if (typeof n.dropShadow == `boolean` && n.dropShadow) {
    let e = ft.defaultDropShadow;
    t.dropShadow = {
      alpha: n.dropShadowAlpha ?? e.alpha,
      angle: n.dropShadowAngle ?? e.angle,
      blur: n.dropShadowBlur ?? e.blur,
      color: n.dropShadowColor ?? e.color,
      distance: n.dropShadowDistance ?? e.distance,
    };
  }
  if (n.strokeThickness !== void 0) {
    c(a, `strokeThickness is now a part of stroke`);
    let r = n.stroke,
      i = {};
    if (e.isColorLike(r)) i.color = r;
    else if (r instanceof ce || r instanceof oe) i.fill = r;
    else if (
      Object.hasOwnProperty.call(r, `color`) ||
      Object.hasOwnProperty.call(r, `fill`)
    )
      i = r;
    else throw Error(`Invalid stroke value.`);
    t.stroke = { ...i, width: n.strokeThickness };
  }
  if (Array.isArray(n.fillGradientStops)) {
    if (
      (c(a, "gradient fill is now a fill pattern: `new FillGradient(...)`"),
      !Array.isArray(n.fill) || n.fill.length === 0)
    )
      throw Error(
        `Invalid fill value. Expected an array of colors for gradient fill.`,
      );
    n.fill.length !== n.fillGradientStops.length &&
      S(
        `The number of fill colors must match the number of fill gradient stops.`,
      );
    let r = new ce({
        start: { x: 0, y: 0 },
        end: { x: 0, y: 1 },
        textureSpace: `local`,
      }),
      i = n.fillGradientStops.slice(),
      o = n.fill.map((t) => e.shared.setValue(t).toNumber());
    (i.forEach((e, t) => {
      r.addColorStop(e, o[t]);
    }),
      (t.fill = { fill: r }));
  }
}
var mt = !1;
function ht(e) {
  if (mt) return;
  let t = new m({ scaleMode: e.scaleMode });
  e._resourceId !== t._resourceId &&
    ((mt = !0),
    S(
      `Text textureStyle: only scaleMode is applied to a text texture, the other fields are ignored`,
    ));
}
function gt(e, t) {
  let { texture: n, bounds: i } = e,
    a = t._style._getFinalPadding();
  r(i, t._anchor, n);
  let o = t._anchor._x * a * 2,
    s = t._anchor._y * a * 2;
  ((i.minX -= a - o), (i.minY -= a - s), (i.maxX -= a - o), (i.maxY -= a - s));
}
var _t = class extends ne {},
  vt = class {
    constructor(e) {
      ((this._renderer = e),
        e.runners.resolutionChange.add(this),
        e.runners.contextChange.add(this),
        (this._managedTexts = new te({
          renderer: e,
          type: `renderable`,
          onUnload: this.onTextUnload.bind(this),
          name: `canvasText`,
        })));
    }
    resolutionChange() {
      for (let e in this._managedTexts.items) {
        let t = this._managedTexts.items[e];
        t?._autoResolution && t.onViewUpdate();
      }
    }
    contextChange() {
      for (let e in this._managedTexts.items)
        this._managedTexts.items[e]?.unload();
    }
    validateRenderable(e) {
      let t = this._getGpuText(e),
        n = e.styleKey;
      return t.currentKey !== n || e._didTextUpdate;
    }
    addRenderable(e, t) {
      let n = this._getGpuText(e);
      if (e._didTextUpdate || n.currentKey !== e.styleKey) {
        let t = e._autoResolution ? this._renderer.resolution : e.resolution;
        ((n.currentKey !== e.styleKey || e._resolution !== t) &&
          this._updateGpuText(e),
          (e._didTextUpdate = !1),
          gt(n, e));
      }
      this._renderer.renderPipes.batch.addToBatch(n, t);
    }
    updateRenderable(e) {
      let t = this._getGpuText(e);
      t._batcher.updateElement(t);
    }
    _updateGpuText(e) {
      let t = this._getGpuText(e);
      (t.texture &&
        this._renderer.canvasText.decreaseReferenceCount(t.currentKey),
        (e._resolution = e._autoResolution
          ? this._renderer.resolution
          : e.resolution),
        (t.texture = this._renderer.canvasText.getManagedTexture(e)),
        (t.currentKey = e.styleKey));
    }
    _getGpuText(e) {
      return e._gpuData[this._renderer.uid] || this.initGpuText(e);
    }
    initGpuText(e) {
      let t = new _t();
      return (
        (t.currentKey = `--`),
        (t.renderable = e),
        (t.transform = e.groupTransform),
        (t.bounds = { minX: 0, maxX: 1, minY: 0, maxY: 0 }),
        (t.roundPixels = this._renderer._roundPixels | e._roundPixels),
        (e._gpuData[this._renderer.uid] = t),
        this._managedTexts.add(e),
        t
      );
    }
    onTextUnload(e) {
      let t = e._gpuData[this._renderer.uid];
      if (!t) return;
      let { canvasText: n } = this._renderer;
      n.getReferenceCount(t.currentKey) > 0
        ? n.decreaseReferenceCount(t.currentKey)
        : t.texture && n.returnTexture(t.texture);
    }
    destroy() {
      (this._managedTexts.destroy(), (this._renderer = null));
    }
  };
vt.extension = {
  type: [l.WebGLPipes, l.WebGPUPipes, l.CanvasPipes],
  name: `text`,
};
var yt = class {
    constructor(e, t) {
      ((this._activeTextures = {}),
        (this._renderer = e),
        (this._retainCanvasContext = t));
    }
    getTexture(e, t, n, r) {
      (typeof e == `string` &&
        (c(
          `8.0.0`,
          `CanvasTextSystem.getTexture: Use object TextOptions instead of separate arguments`,
        ),
        (e = { text: e, style: n, resolution: t })),
        e.style instanceof ft || (e.style = new ft(e.style)),
        typeof e.text != `string` && (e.text = e.text.toString()));
      let { text: i, style: a, textureStyle: o, autoGenerateMipmaps: s } = e,
        l = e.resolution ?? this._renderer.resolution,
        { frame: u, canvasAndContext: d } = ut.getCanvasAndContext({
          text: i,
          style: a,
          resolution: l,
        }),
        f = C(d.canvas, u.width, u.height, l, s, o?.scaleMode);
      if (
        (a.trim &&
          (u.pad(a.padding),
          f.frame.copyFrom(u),
          f.frame.scale(1 / l),
          f.updateUvs()),
        a.filters)
      ) {
        let e = this._applyFilters(f, a.filters);
        return (this.returnTexture(f), ut.returnCanvasAndContext(d), e);
      }
      return (
        this._renderer.texture.initSource(f._source),
        this._retainCanvasContext || ut.returnCanvasAndContext(d),
        f
      );
    }
    returnTexture(e) {
      let t = e.source,
        r = t.resource;
      if (this._retainCanvasContext && r?.getContext) {
        let e = r.getContext(`2d`);
        e && ut.returnCanvasAndContext({ canvas: r, context: e });
      }
      ((t.resource = null),
        (t.uploadMethodId = `unknown`),
        (t.alphaMode = `no-premultiply-alpha`),
        n.returnTexture(e));
    }
    renderTextToCanvas() {
      c(
        `8.10.0`,
        `CanvasTextSystem.renderTextToCanvas: no longer supported, use CanvasTextSystem.getTexture instead`,
      );
    }
    getManagedTexture(e) {
      e._resolution = e._autoResolution
        ? this._renderer.resolution
        : e.resolution;
      let t = e.styleKey;
      if (this._activeTextures[t])
        return (
          this._increaseReferenceCount(t),
          this._activeTextures[t].texture
        );
      let n = this.getTexture({
        text: e.text,
        style: e.style,
        resolution: e._resolution,
        textureStyle: e.textureStyle,
        autoGenerateMipmaps: e.autoGenerateMipmaps,
      });
      return ((this._activeTextures[t] = { texture: n, usageCount: 1 }), n);
    }
    decreaseReferenceCount(e) {
      let t = this._activeTextures[e];
      t &&
        (t.usageCount--,
        t.usageCount === 0 &&
          (this.returnTexture(t.texture), (this._activeTextures[e] = null)));
    }
    getReferenceCount(e) {
      return this._activeTextures[e]?.usageCount ?? 0;
    }
    _increaseReferenceCount(e) {
      this._activeTextures[e].usageCount++;
    }
    _applyFilters(e, t) {
      let n = this._renderer.renderTarget.renderTarget,
        r = this._renderer.filter.generateFilteredTexture({
          texture: e,
          filters: t,
        });
      return (this._renderer.renderTarget.bind({ target: n, clear: !1 }), r);
    }
    destroy() {
      this._renderer = null;
      for (let e in this._activeTextures)
        this._activeTextures[e] &&
          this.returnTexture(this._activeTextures[e].texture);
      this._activeTextures = null;
    }
  },
  bt = class extends yt {
    constructor(e) {
      super(e, !0);
    }
  };
bt.extension = { type: [l.CanvasSystem], name: `canvasText` };
var xt = class extends yt {
  constructor(e) {
    super(e, !1);
  }
};
((xt.extension = { type: [l.WebGLSystem, l.WebGPUSystem], name: `canvasText` }),
  d.add(bt),
  d.add(xt),
  d.add(vt));
var St = class extends De {
  constructor(...e) {
    let t = Oe(e, `Text`);
    (super(t, ft),
      (this.renderPipeId = `text`),
      t.textureStyle &&
        ((this.textureStyle =
          t.textureStyle instanceof m ? t.textureStyle : new m(t.textureStyle)),
        ht(this.textureStyle)),
      (this.autoGenerateMipmaps =
        t.autoGenerateMipmaps ?? i.defaultOptions.autoGenerateMipmaps));
  }
  updateBounds() {
    let e = this._bounds,
      t = this._anchor,
      n = 0,
      r = 0;
    if (this._style.trim) {
      let { frame: e, canvasAndContext: t } = ut.getCanvasAndContext({
        text: this.text,
        style: this._style,
        resolution: 1,
      });
      (ut.returnCanvasAndContext(t), (n = e.width), (r = e.height));
    } else {
      let e = j.measureText(this._text, this._style);
      ((n = e.width), (r = e.height));
    }
    ((e.minX = -t._x * n),
      (e.maxX = e.minX + n),
      (e.minY = -t._y * r),
      (e.maxY = e.minY + r));
  }
};
d.add(he, ge);
var Ct = {
    rooms: {
      vocal: {
        name: `Vocal booth`,
        cost: 18e3,
        w: 3,
        h: 3,
        colour: `#e8a33d`,
        upkeep: 400,
      },
      dance: {
        name: `Dance studio`,
        cost: 22e3,
        w: 4,
        h: 3,
        colour: `#d9506a`,
        upkeep: 450,
      },
      styling: {
        name: `Styling`,
        cost: 15e3,
        w: 3,
        h: 2,
        colour: `#9b5de5`,
        upkeep: 600,
      },
      dorms: {
        name: `Dorms`,
        cost: 12e3,
        w: 4,
        h: 3,
        colour: `#3d9be8`,
        upkeep: 300,
      },
      pr: {
        name: `PR office`,
        cost: 16e3,
        w: 3,
        h: 2,
        colour: `#4cb782`,
        upkeep: 700,
      },
      canteen: {
        name: `Canteen`,
        cost: 9e3,
        w: 3,
        h: 2,
        colour: `#c7b13a`,
        upkeep: 350,
      },
    },
    activityRoom: {
      rehearse: `dance`,
      record: `vocal`,
      press: `pr`,
      gig: null,
      rest: `dorms`,
      free: null,
    },
    roles: {
      cute: { name: `The cute one`, fits: `sweet` },
      bad: { name: `The bad one`, fits: `wild` },
      sporty: { name: `The sporty one`, fits: `athletic` },
      quiet: { name: `The quiet one`, fits: `shy` },
      clever: { name: `The clever one`, fits: `brainy` },
    },
    traits: {
      sweet: `Sweet-natured, wants to be liked`,
      wild: `Restless, hates rules`,
      athletic: `Competitive, physical`,
      shy: `Private, anxious under attention`,
      brainy: `Sharp, questions everything`,
    },
    dissonance: {
      sweet: { cute: 0, bad: 3, sporty: 1, quiet: 1, clever: 1 },
      wild: { cute: 2, bad: 0, sporty: 1, quiet: 3, clever: 2 },
      athletic: { cute: 1, bad: 1, sporty: 0, quiet: 2, clever: 2 },
      shy: { cute: 1, bad: 4, sporty: 2, quiet: 0, clever: 1 },
      brainy: { cute: 2, bad: 1, sporty: 2, quiet: 1, clever: 0 },
    },
    roleTabloidBoost: { cute: 1, bad: 1.4, sporty: 1, quiet: 0.7, clever: 0.8 },
    firstNames:
      `Kai.Leon.Jamie.Ryan.Tyler.Dom.Theo.Marcus.Liam.Callum.Jade.Kerry.Mel.Holly.Tash.Leanne.Sasha.Nia.Becca.Shona.Amir.Ollie.Priya.Zara.Danny.Kirsty.Femi.Rosie.Aled.Kieran`.split(
        `.`,
      ),
    lastNames: [
      `Hart`,
      `Doyle`,
      `Okafor`,
      `Price`,
      `Walsh`,
      `Bennett`,
      `Khan`,
      `Murray`,
      `Shaw`,
      `Fletcher`,
      `Byrne`,
      `Hughes`,
      `Ahmed`,
      `Lowe`,
      `Rees`,
      `Patel`,
      `Quinn`,
      `Dunne`,
      `Marsh`,
      `Clarke`,
    ],
    titleA: [
      `Heart`,
      `Summer`,
      `Forever`,
      `Baby`,
      `Tonight`,
      `Crazy`,
      `Golden`,
      `Electric`,
      `Sugar`,
      `Midnight`,
      `Paper`,
      `Neon`,
      `Rocket`,
      `Candy`,
      `Stereo`,
    ],
    titleB: [
      `Love`,
      `Girl`,
      `Boy`,
      `Dream`,
      `Fire`,
      `Rush`,
      `Kiss`,
      `Party`,
      `Promise`,
      `Signal`,
      `Rain`,
      `Lights`,
      `Heartbeat`,
      `Machine`,
      `Holiday`,
    ],
    genres: [
      `Bubblegum`,
      `Ballad`,
      `Dance-pop`,
      `R&B-lite`,
      `Pop-punk`,
      `Eurodance`,
    ],
    writers: [
      `The Stockholm Room`,
      `Two Brothers from Croydon`,
      `A Tired Topliner`,
      `The Hit Factory`,
      `An Ex-Member`,
    ],
    actNames: [
      `Westbound`,
      `Gloss`,
      `4Ever`,
      `Lightyear`,
      `Satin Rush`,
      `Boulevard`,
      `Kiss Kiss`,
      `Northern Lights`,
    ],
    rivals: [
      {
        manager: `Gideon Vale`,
        style: `Old-school Svengali`,
        act: `Velvet Hour`,
      },
      {
        manager: `Petra Lomax`,
        style: `Conglomerate executive`,
        act: `Hyperbloom`,
      },
      { manager: `Jonno`, style: `Social-first upstart`, act: `NOWNOW` },
    ],
    brands: [
      {
        brand: `Fizzwave Energy`,
        tier: `edgy`,
        fee: [12e3, 3e4],
        demands: [
          {
            label: `Drink it on stage at every gig`,
            value: 0.35,
            auth: 4,
            ctrl: 3,
          },
          { label: `Logo on the tour backdrop`, value: 0.25, auth: 2, ctrl: 1 },
          {
            label: `Two sponsored posts a week each`,
            value: 0.4,
            auth: 3,
            ctrl: 5,
            objects: `shy`,
          },
        ],
      },
      {
        brand: `Sunny Spreads`,
        tier: `wholesome`,
        fee: [8e3, 2e4],
        demands: [
          { label: `Breakfast TV advert`, value: 0.5, auth: 2, ctrl: 2 },
          {
            label: `No scandals for 12 weeks (morality clause)`,
            value: 0.3,
            auth: 1,
            ctrl: 6,
            objects: `wild`,
          },
          { label: `Jingle sung by the band`, value: 0.2, auth: 3, ctrl: 2 },
        ],
      },
      {
        brand: `QuikFash`,
        tier: `edgy`,
        fee: [15e3, 35e3],
        demands: [
          {
            label: `Wear the drop at every public appearance`,
            value: 0.4,
            auth: 4,
            ctrl: 6,
          },
          {
            label: `Weekly haul videos`,
            value: 0.35,
            auth: 4,
            ctrl: 4,
            objects: `brainy`,
          },
          {
            label: `Rename the next single after the collection`,
            value: 0.25,
            auth: 6,
            ctrl: 4,
          },
        ],
      },
      {
        brand: `CoinPop Exchange`,
        tier: `reputation`,
        fee: [4e4, 7e4],
        demands: [
          {
            label: `Pays extra to be shown favourably in this game`,
            value: 0.4,
            auth: 8,
            ctrl: 2,
          },
          {
            label: `Say 'it's the future' in every interview`,
            value: 0.3,
            auth: 6,
            ctrl: 6,
            objects: `brainy`,
          },
          {
            label: `Fans get a token with the album`,
            value: 0.3,
            auth: 6,
            ctrl: 4,
          },
        ],
      },
      {
        brand: `Bramble Bank`,
        tier: `wholesome`,
        fee: [1e4, 22e3],
        demands: [
          { label: `Student account campaign`, value: 0.5, auth: 2, ctrl: 2 },
          {
            label: `Branch opening appearances`,
            value: 0.3,
            auth: 1,
            ctrl: 3,
            objects: `shy`,
          },
          { label: `Logo on the album sleeve`, value: 0.2, auth: 3, ctrl: 1 },
        ],
      },
      {
        brand: `VapeCloud`,
        tier: `edgy`,
        fee: [2e4, 45e3],
        demands: [
          {
            label: `Lyric placement in the next single`,
            value: 0.45,
            auth: 8,
            ctrl: 6,
            objects: `brainy`,
          },
          {
            label: `Vape on camera backstage`,
            value: 0.35,
            auth: 5,
            ctrl: 5,
            objects: `athletic`,
          },
          { label: `Festival tent naming`, value: 0.2, auth: 2, ctrl: 1 },
        ],
      },
    ],
  },
  wt = class {
    s;
    constructor(e) {
      this.s = e >>> 0;
    }
    next() {
      let e = (this.s += 1831565813);
      return (
        (e = Math.imul(e ^ (e >>> 15), e | 1)),
        (e ^= e + Math.imul(e ^ (e >>> 7), e | 61)),
        ((e ^ (e >>> 14)) >>> 0) / 4294967296
      );
    }
    int(e, t) {
      return Math.floor(this.next() * (t - e + 1)) + e;
    }
    pick(e) {
      return e[Math.floor(this.next() * e.length)];
    }
    chance(e) {
      return this.next() < e;
    }
    get state() {
      return this.s;
    }
    set state(e) {
      this.s = e >>> 0;
    }
  },
  M = {
    tv: {
      name: `Saturday morning TV`,
      blurb: `Kids, gunge, a live studio audience. Charisma and dance sell it.`,
      diff: 12,
      day: 5,
      hour: 10,
      minFame: 0,
      fee: 2500,
      fame: 4,
      fans: 3e3,
      demand: { charisma: 1.3, dance: 1, looks: 1, media: 1, vocals: 0.4 },
      beats: [
        `Walk-on to the presenters`,
        `First chorus, miming to track`,
        `The dance break`,
        `Sofa interview`,
      ],
    },
    radio: {
      name: `Radio session`,
      blurb: `Live vocals in a tiny booth. Nowhere to hide a weak singer.`,
      diff: 12,
      day: 2,
      hour: 11,
      minFame: 0,
      fee: 800,
      fame: 2,
      fans: 800,
      demand: { vocals: 1.7, charisma: 0.6, media: 1 },
      beats: [
        `On-air chat`,
        `Stripped-back first verse`,
        `Harmonies`,
        `Phone-in questions`,
      ],
    },
    school: {
      name: `School gym tour`,
      blurb: `Wall bars, squeaky floor, 400 screaming kids. Stamina matters.`,
      diff: 10.5,
      day: 3,
      hour: 14,
      minFame: 0,
      fee: 1200,
      fame: 1.5,
      fans: 2500,
      demand: { dance: 1, charisma: 1.2, stamina: 0.9, vocals: 0.5 },
      beats: [
        `Assembly walk-on`,
        `Opening number`,
        `Dance-along with the kids`,
        `Q&A with a teacher`,
      ],
    },
    festival: {
      name: `Festival field`,
      blurb: `Mud, sunburn, a crowd that came for someone else. Summer only.`,
      diff: 14,
      day: 5,
      hour: 16,
      minFame: 25,
      fee: 15e3,
      fame: 5,
      fans: 8e3,
      demand: { stamina: 1.4, charisma: 1.2, vocals: 0.9, dance: 0.8 },
      weeks: [24, 36],
      beats: [
        `Walk-on in the rain`,
        `The hit, early`,
        `Crowd split: half leaving`,
        `Cover version`,
      ],
    },
    arena: {
      name: `Arena show`,
      blurb: `Pyro, a B-stage, 12,000 fans. Everything has to be right.`,
      diff: 15.5,
      day: 4,
      hour: 20,
      minFame: 45,
      fee: 45e3,
      fame: 6,
      fans: 12e3,
      demand: { vocals: 1, dance: 1, charisma: 1, stamina: 1.3, looks: 0.8 },
      beats: [
        `Rising platform entrance`,
        `Opening medley`,
        `B-stage acoustic`,
        `Costume change`,
      ],
    },
    xmas: {
      name: `Christmas special`,
      blurb: `The big one. Fake snow, a choir, the whole country watching before the number one is announced.`,
      diff: 15,
      day: 5,
      hour: 19,
      minFame: 0,
      fee: 5e3,
      fame: 8,
      fans: 1e4,
      demand: { vocals: 1.2, charisma: 1.2, looks: 1, media: 0.8 },
      inviteOnly: !0,
      beats: [
        `Choir intro`,
        `First chorus in the snow`,
        `Presenter banter`,
        `The tree lights up`,
      ],
    },
  },
  Tt = [`Key change`, `Finale`, `Bow`],
  Et = [
    `Monday`,
    `Tuesday`,
    `Wednesday`,
    `Thursday`,
    `Friday`,
    `Saturday`,
    `Sunday`,
  ];
function Dt(e, t) {
  return (e.matches ?? []).filter(
    (e) =>
      (e.status === `booked` || e.status === `live`) && (!t || e.actId === t),
  );
}
function Ot(e, t, n) {
  let r = M[n];
  return r.inviteOnly
    ? `Invitation only`
    : t.fame < r.minFame
      ? `Needs fame ${r.minFame}`
      : r.weeks && (e.week + 1 < r.weeks[0] || e.week > r.weeks[1])
        ? `Weeks ${r.weeks[0]}-${r.weeks[1]} only`
        : Dt(e, t.id).length >= 2
          ? `Two fixtures already booked`
          : null;
}
function kt(e) {
  return `${M[e.venue].name}, week ${e.week} ${Et[Math.floor(e.hour / 24)]} ${String(e.hour % 24).padStart(2, `0`)}:00`;
}
function At(e, t, n, r = !1) {
  let i = e.acts[t];
  if (!i) return `No act.`;
  if (!r) {
    let t = Ot(e, i, n);
    if (t) return t;
  }
  let a = M[n],
    o = a.day * 24 + a.hour,
    s = e.week;
  return (
    o <= e.hour && s++,
    n === `xmas` && (s = 50),
    s > 52
      ? `Too late in the year.`
      : (e.matches ?? []).some(
            (e) =>
              e.actId === t &&
              e.week === s &&
              e.hour === o &&
              e.status === `booked`,
          )
        ? `Already booked then.`
        : ((e.matches = e.matches ?? []),
          e.matches.push({
            id: R(e, `x`),
            actId: t,
            venue: n,
            week: s,
            hour: o,
            status: `booked`,
          }),
          null)
  );
}
function jt(e) {
  let t = (e.matches ?? []).find(
    (t) => t.status === `booked` && t.week === e.week && t.hour === e.hour,
  );
  if (!t) return null;
  let n = e.acts[t.actId];
  return !n || !B(e, n).length || n.atCamp
    ? ((t.status = `missed`),
      e.log.push(
        `Week ${e.week}: ${n?.name ?? `An act`} missed ${M[t.venue].name}. The booker won't forget.`,
      ),
      null)
    : ((t.status = `live`), t);
}
function Mt(e, t, n, r, i, a, o) {
  let s = 0,
    c = 0;
  for (let [e, t] of Object.entries(r.demand))
    ((s += n.attrs[e] * t), (c += t));
  let l = s / c;
  (i.leadId === n.id ? (l += 2) : i.leadId && n.resentment > 40 && --l,
    i.talk === `hype` && (l += 1.2),
    i.talk === `threat` && (l += a === 1 ? 2.5 : -1.5),
    i.talk === `calm` && (l += 0.5),
    n.needs.sleep < 30 && (l -= 3),
    n.stress > 70 && (l -= 2),
    i.outfit === `edgy` &&
      (l +=
        n.trait === `wild` || n.role === `bad`
          ? 1.5
          : n.trait === `shy`
            ? -2.5
            : 0),
    i.outfit === `brand` && (l -= +(n.needs.control < 40)));
  let u = i.songId ? e.songs[i.songId] : null;
  u &&
    (l -=
      Math.max(0, u.vocalDemand - n.attrs.vocals) * 0.15 +
      Math.max(0, u.danceDemand - n.attrs.dance) * 0.12);
  let d = i.talk === `calm` ? 3 : 4.5;
  return l + (o.next() * 2 - 1) * d;
}
function Nt(e, t, n, r, i, a, o = {}) {
  let s = M[n.venue],
    c = n.prep,
    l = B(e, t),
    u = l.map((n) => ({ m: n, p: Mt(e, t, n, s, c, i, a) + (o[n.id] ?? 0) })),
    d = u.reduce((e, t) => e + t.p, 0) / Math.max(1, u.length) - s.diff,
    f = [
      {
        text: r,
        delta: Math.round(d * 1.6),
        tag: d >= 1.5 ? `good` : d <= -1.5 ? `bad` : `flat`,
      },
    ],
    p = l.filter((e) => (e.split ?? 0) > 60);
  if (p.length && a.chance(0.18)) {
    let e = a.pick(p);
    (f.push({
      text: `${It(e)} sees ${Lt(e)}self in the crowd, wearing the outfit from the poster. ${Rt(Lt(e))} freezes.`,
      delta: -7,
      tag: `event`,
      member: e.id,
    }),
      (e.stress = F(e.stress + 8)));
  }
  let m = u.sort((e, t) => t.p - e.p)[0],
    h = u[u.length - 1];
  return (
    m &&
      m.p >= s.diff + 4 &&
      f.push({
        text: `${It(m.m)} ${a.pick(Pt)}.`,
        delta: 4,
        tag: `good`,
        member: m.m.id,
      }),
    h &&
      h.p <= s.diff - 4 &&
      h !== m &&
      f.push({
        text: `${It(h.m)} ${a.pick(Ft)}.`,
        delta: -5,
        tag: `bad`,
        member: h.m.id,
      }),
    f
  );
}
var Pt = [
    `nails the key change and the room erupts`,
    `hits the choreography so hard the camera crew cheer`,
    `ad-libs a line that will be a meme by tonight`,
    `finds the camera every time`,
    `holds the long note while the others breathe`,
  ],
  Ft = [
    `misses the harmony and everyone hears it`,
    `goes the wrong way in the routine`,
    `forgets the second verse and hums`,
    `looks straight past the camera, dead-eyed`,
    `trips on a cable`,
  ],
  It = (e) => e.name.split(` `)[0],
  Lt = (e) => `them`,
  Rt = (e) => e[0].toUpperCase() + e.slice(1);
function zt(e, t) {
  let n = e.acts[t.actId],
    r = B(e, n)
      .filter((e) => e.id !== t.prep?.leadId)
      .sort((e, t) => t.attrs.vocals - e.attrs.vocals)[0];
  return (t.meter ?? 50) < 45
    ? {
        question: `It's slipping. The floor manager is looking at you.`,
        options: [
          {
            key: `push`,
            label: `Push the lead forward`,
            hint: `Lead carries it. Everyone else notices.`,
          },
          {
            key: `singalong`,
            label: `Turn it into a singalong`,
            hint: `Works if they have charisma.`,
          },
          {
            key: `carry`,
            label: `Keep calm, carry on`,
            hint: `No risk, no rescue.`,
          },
        ],
      }
    : {
        question: `It's going well. Go for it?`,
        options: [
          {
            key: `dance`,
            label: `Extended dance break`,
            hint: `Big if they can dance. Costs stamina.`,
          },
          ...(r
            ? [
                {
                  key: `verse:` + r.id,
                  label: `Give ${It(r)} a verse`,
                  hint: `A star moment for someone who never gets one.`,
                },
              ]
            : []),
          { key: `safe`, label: `Play it safe`, hint: `Bank what you have.` },
        ],
      };
}
function Bt(e, t, n) {
  let r = (e.matches ?? []).find((e) => e.id === t);
  if (!r) return;
  let i = e.acts[r.actId],
    a = I(e);
  ((r.prep = n), (r.meter = 50), (r.beats = []));
  for (let t of M[r.venue].beats)
    for (let n of Nt(e, i, r, t, 1, a))
      (r.beats.push(n), (r.meter = F(r.meter + n.delta)));
  L(e, a);
}
function Vt(e, t, n) {
  let r = (e.matches ?? []).find((e) => e.id === t);
  if (!r || !r.prep) return [];
  let i = e.acts[r.actId],
    a = I(e),
    o = M[r.venue];
  r.decision = n;
  let s = B(e, i),
    c = {},
    l = [],
    [u, d] = n.split(`:`);
  if (u === `push` && r.prep.leadId) {
    c[r.prep.leadId] = 4;
    for (let e of s)
      e.id !== r.prep.leadId && (e.resentment = F(e.resentment + 4));
    l.push({
      text: `You push ${It(e.members[r.prep.leadId])} to the front.`,
      delta: 2,
      tag: `event`,
    });
  }
  if (
    (u === `push` &&
      !r.prep.leadId &&
      l.push({
        text: `There is no lead to push. Five people look at each other.`,
        delta: -4,
        tag: `bad`,
      }),
    u === `singalong`)
  ) {
    let t = tn(e, i, `charisma`);
    l.push({
      text:
        t >= 12
          ? `The crowd takes the chorus off them. Goosebumps.`
          : `They try to get a singalong going. Nobody joins in.`,
      delta: t >= 12 ? 9 : -6,
      tag: t >= 12 ? `good` : `bad`,
    });
  }
  if (u === `dance`) {
    let t = tn(e, i, `dance`);
    for (let e of s) e.needs.sleep -= 10;
    l.push({
      text:
        t >= 12
          ? `The extended break brings the house down.`
          : `The extended break exposes who can't dance.`,
      delta: t >= 12 ? 10 : -7,
      tag: t >= 12 ? `good` : `bad`,
    });
  }
  if (u === `verse` && e.members[d]) {
    let t = e.members[d],
      n = t.attrs.vocals >= 12;
    ((t.fame += n ? 3 : 0),
      (t.solo = F(t.solo + (n ? 6 : 0))),
      (t.needs.recognition = F(t.needs.recognition + 25)),
      l.push({
        text: n
          ? `${It(t)} takes the verse. Nobody knew ${Lt(t)} could sing like that.`
          : `${It(t)} takes the verse. It's brave.`,
        delta: n ? 8 : -2,
        tag: n ? `good` : `flat`,
        member: t.id,
      }));
  }
  (u === `safe` || u === `carry`) &&
    l.push({ text: `They keep it tight.`, delta: 1, tag: `flat` });
  for (let e of l) (r.beats.push(e), (r.meter = F(r.meter + e.delta)));
  for (let t of Tt)
    for (let n of Nt(e, i, r, t, 2, a, c))
      (r.beats.push(n), (r.meter = F(r.meter + n.delta)));
  let f = r.meter;
  r.grade = f >= 85 ? `S` : f >= 70 ? `A` : f >= 55 ? `B` : f >= 40 ? `C` : `F`;
  let p = [],
    m = Math.round((o.fee * Math.max(0.1, f / 85)) / 100) * 100;
  H(e, `${o.name}: ${i.name} (grade ${r.grade})`, m, `label`, i.id);
  let h = (o.fame * (f - 45)) / 30;
  i.fame = F(i.fame + h);
  let g = Math.round((o.fans * f) / 100);
  ((i.fans += g),
    r.prep.outfit === `edgy` && (i.authenticity = F(i.authenticity - 2)),
    r.prep.outfit === `brand` &&
      ((i.authenticity = F(i.authenticity - 3)),
      i.brandIds.length &&
        (H(e, `Brand visibility bonus: ${i.name}`, 1500, `brand`, i.id),
        p.push(`The brand got its shot. A bonus lands.`))));
  for (let e of s)
    ((e.needs.recognition = F(e.needs.recognition + 15)),
      (e.stress = F(
        e.stress + (r.grade === `S` ? -6 : r.grade === `F` ? 10 : 3),
      )),
      r.prep.talk === `threat` && (e.resentment = F(e.resentment + 6)),
      r.prep.talk === `hype` && (e.stress = F(e.stress + 2)));
  for (let t of r.beats)
    if (t.member && e.members[t.member]) {
      let n = e.members[t.member];
      (t.tag === `good` && (n.fame += 1.5),
        t.tag === `bad` &&
          ((n.stress = F(n.stress + 5)), (n.resentment = F(n.resentment + 2))));
    }
  r.prep.leadId &&
    e.members[r.prep.leadId] &&
    (e.members[r.prep.leadId].fame += 1);
  let _ = e.releases
    .filter((e) => e.owner === `player` && e.actId === i.id)
    .sort((e, t) => t.week - e.week)[0];
  if (_ && e.week - _.week <= 6) {
    let t = (f - 50) * (r.venue === `xmas` ? 0.6 : 0.2);
    ((_.baseScore += t),
      p.push(
        `"${e.songs[_.songId].title}" ${t >= 0 ? `gets a bump` : `takes a hit`} in the charts (${t >= 0 ? `+` : ``}${Math.round(t)}).`,
      ));
  }
  p.unshift(
    `Grade ${r.grade}. Fee ${`£` + m.toLocaleString(`en-GB`)}. Fame ${h >= 0 ? `+` : ``}${h.toFixed(1)}. ${g.toLocaleString(`en-GB`)} new fans.`,
  );
  let v =
    r.grade === `S`
      ? `"${i.name.toUpperCase()} OWN ${o.name.toUpperCase()}"`
      : r.grade === `F`
        ? `"${i.name.toUpperCase()}: WAS THAT LIVE?"`
        : r.grade === `A`
          ? `"${i.name} win over ${o.name.toLowerCase()} crowd"`
          : `"${i.name} turn up, do the job"`;
  return (
    p.push(`Tomorrow's headline: ${v}`),
    (r.results = p),
    (r.status = `done`),
    e.log.push(`Week ${e.week}: ${i.name} at ${o.name}, grade ${r.grade}.`),
    L(e, a),
    p
  );
}
function Ht(e, t) {
  let n = e.acts[t.actId],
    r = e.releases
      .filter((e) => e.owner === `player` && e.actId === n.id)
      .sort((e, t) => t.week - e.week)[0];
  return {
    leadId: n.leadId,
    outfit: `safe`,
    songId: r?.songId ?? n.songIds[0] ?? null,
    talk: `calm`,
  };
}
function Ut(e, t) {
  return (Bt(e, t.id, Ht(e, t)), Vt(e, t.id, zt(e, t).options[0].key));
}
function Wt(e, t) {
  U(e, {
    title: `TV booker wants ${t.name}`,
    body: `Saturday morning TV can fit ${t.name} in this weekend to promote the single.`,
    data: { act: t.id },
    choices: [
      { label: `Book it`, effect: `book_tv` },
      { label: `Not this time`, effect: `ok` },
    ],
  });
}
function Gt(e, t) {
  U(e, {
    title: `Christmas special: ${t.name} are invited`,
    body: `Week 50, Saturday night, the whole country watching. A good show here moves the Christmas number one race.`,
    data: { act: t.id },
    choices: [
      { label: `Accept`, effect: `book_xmas` },
      { label: `Decline`, effect: `ok` },
    ],
  });
}
var N = Ct,
  Kt = [`vocals`, `dance`, `looks`, `charisma`, `stamina`, `media`],
  qt = [`sleep`, `food`, `privacy`, `family`, `recognition`, `control`],
  Jt = [`cute`, `bad`, `sporty`, `quiet`, `clever`],
  Yt = [`sweet`, `wild`, `athletic`, `shy`, `brainy`],
  Xt = [`free`, `rehearse`, `record`, `press`, `gig`, `rest`],
  Zt = 12e3,
  Qt = 5e3,
  P = {
    fair: {
      label: `Fair`,
      royaltyPct: 25,
      romanceBan: !1,
      imageRights: !1,
      wage: 500,
      weeksLeft: 104,
    },
    standard: {
      label: `Standard`,
      royaltyPct: 12,
      romanceBan: !0,
      imageRights: !0,
      wage: 300,
      weeksLeft: 156,
    },
    predatory: {
      label: `Predatory`,
      royaltyPct: 4,
      romanceBan: !0,
      imageRights: !0,
      wage: 150,
      weeksLeft: 260,
    },
  },
  F = (e, t = 0, n = 100) => Math.max(t, Math.min(n, e)),
  $t = (e) => Math.round(e * 10) / 10;
function I(e) {
  let t = new wt(0);
  return ((t.state = e.rng), t);
}
function L(e, t) {
  e.rng = t.state;
}
function R(e, t) {
  return `${t}${e.nextId++}`;
}
function en(e) {
  return N.dissonance[e.trait][e.role];
}
function z(e, t) {
  return t.memberIds.map((t) => e.members[t]).filter(Boolean);
}
function B(e, t) {
  return z(e, t).filter((e) => e.outWeeks <= 0);
}
function tn(e, t, n) {
  let r = B(e, t);
  return r.length ? r.reduce((e, t) => e + t.attrs[n], 0) / r.length : 0;
}
function V(e, t) {
  return e.rooms.some((e) => e.type === t);
}
function H(e, t, n, r, i) {
  ((e.money += n),
    e.ledger.push({
      week: e.week,
      label: t,
      amount: Math.round(n),
      payee: r,
      actId: i,
    }));
}
function U(e, t) {
  e.inbox.unshift({ ...t, id: R(e, `i`), week: e.week });
}
function nn(e) {
  return `${e.pick(N.titleA)} ${e.pick(N.titleB)}`;
}
function rn(e, t, n) {
  let r = {};
  for (let e of Kt) r[e] = F(Math.round(n + t.int(-5, 5)), 1, 20);
  let i = {};
  for (let e of qt) i[e] = t.int(55, 85);
  let a = t.pick(Yt);
  return {
    id: R(e, `m`),
    name: `${t.pick(N.firstNames)} ${t.pick(N.lastNames)}`,
    age: t.int(16, 23),
    attrs: r,
    needs: i,
    trait: a,
    traitKnown: !1,
    role: t.pick(Jt),
    stress: t.int(5, 20),
    outWeeks: 0,
    fame: 0,
    actId: null,
    contract: { ...P.standard },
    earned: 0,
    romanceWith: null,
    romanceHeat: 0,
    resentment: 0,
    roleChangeAsked: !1,
    solo: 0,
    soloAsked: !1,
    caredThisWeek: [],
    where: `dorms`,
    doing: `Settling in`,
    busyUntil: 0,
    handUntil: 0,
    handSpot: null,
  };
}
function an(e, t, n) {
  let r = {
    id: R(e, `s`),
    title: nn(t),
    genre: t.pick(N.genres),
    hook: F(Math.round(n + t.int(-5, 6)), 1, 20),
    vocalDemand: t.int(6, 18),
    danceDemand: t.int(4, 18),
    shelfLife: t.int(6, 14),
    writtenBy: t.pick(N.writers),
  };
  return ((e.songs[r.id] = r), r);
}
function on(e, t) {
  let n = {
    id: R(e, `a`),
    name: t,
    memberIds: [],
    fame: 5,
    fans: 500,
    songIds: [],
    recording: null,
    schedule: Rn.slice(),
    brandIds: [],
    authenticity: 80,
    atCamp: !1,
    leadId: null,
    rel: {},
    tension: 0,
  };
  return ((e.acts[n.id] = n), n);
}
function sn(e = Date.now() % 1e9) {
  let t = {
      seed: e,
      rng: e,
      week: 1,
      money: 15e4,
      rooms: [],
      members: {},
      acts: {},
      songs: {},
      releases: [],
      brandOffers: [],
      brandDeals: [],
      inbox: [],
      ledger: [],
      rivals: [],
      chart: [],
      chartHistory: [],
      auditionPool: [],
      log: [],
      christmasNo1: null,
      yearOver: !1,
      nextId: 1,
      careTokens: 3,
      lastReport: null,
      hour: 8,
      weekNews: [],
      eventHours: [40, 110],
      reportBase: { money: 15e4, fame: {} },
    },
    n = I(t);
  (t.rooms.push({ id: R(t, `r`), type: `dorms`, x: 1, y: 1, w: 4, h: 3 }),
    t.rooms.push({ id: R(t, `r`), type: `vocal`, x: 6, y: 1, w: 3, h: 3 }));
  let r = on(t, `Westbound`);
  ((r.fame = 12), (r.fans = 2500));
  for (let e = 0; e < 5; e++) {
    let e = rn(t, n, 10);
    ((e.actId = r.id), r.memberIds.push(e.id), (t.members[e.id] = e));
  }
  (r.songIds.push(an(t, n, 11).id, an(t, n, 9).id), An(t, r, n));
  for (let e = 0; e < 10; e++) t.auditionPool.push(rn(t, n, n.int(6, 14)));
  return (
    (t.rivals = N.rivals.map((e, t) => ({
      id: `rv${t}`,
      name: e.act,
      manager: `${e.manager} (${e.style})`,
      fame: 20 + t * 12,
      nextRelease: 2 + t * 3,
    }))),
    L(t, n),
    U(t, {
      title: `Welcome to the building`,
      body: `You inherit Westbound: five lads, two songs and a converted warehouse. Build a dance studio, sign a second act from the audition pool, and win the Christmas number one in week 51.`,
      choices: [{ label: `Let's go`, effect: `ok` }],
    }),
    t.log.push(`Week 1: you take over Westbound.`),
    t
  );
}
function cn(e, t, n, r) {
  let { w: i, h: a } = N.rooms[t];
  return n < 0 || r < 0 || n + i > 16 || r + a > 12
    ? !1
    : !e.rooms.some(
        (e) => n < e.x + e.w && n + i > e.x && r < e.y + e.h && r + a > e.y,
      );
}
function ln(e, t, n, r) {
  let i = N.rooms[t];
  return cn(e, t, n, r)
    ? e.money < i.cost
      ? `You can't afford it.`
      : (e.rooms.push({ id: R(e, `r`), type: t, x: n, y: r, w: i.w, h: i.h }),
        H(e, `Built ${i.name}`, -i.cost, `building`),
        null)
    : `Doesn't fit there.`;
}
function un(e, t, n, r) {
  e.acts[t].schedule[n] = r;
}
function dn(e, t, n) {
  let r = e.members[t];
  r.role !== n && ((r.role = n), (r.stress = F(r.stress + 5)));
}
function fn(e, t, n, r) {
  let i = e.auditionPool.findIndex((e) => e.id === t);
  if (i < 0) return `Candidate gone.`;
  if (e.money < 5e3) return `You can't afford the signing fee.`;
  let a;
  if (n === `new`) {
    if (Object.keys(e.acts).length >= 3) return `Max 3 acts in this build.`;
    let t = I(e),
      n = new Set(Object.values(e.acts).map((e) => e.name));
    ((a = on(e, N.actNames.find((e) => !n.has(e)) ?? `Act ${e.nextId}`)),
      a.songIds.push(an(e, t, 9).id),
      L(e, t));
  } else a = e.acts[n];
  if (a.memberIds.length >= 6) return `Acts max out at six.`;
  let o = e.auditionPool.splice(i, 1)[0];
  ((o.contract = { ...P[r] }),
    (o.actId = a.id),
    a.memberIds.push(o.id),
    (e.members[o.id] = o),
    r === `predatory` && (o.resentment += 10));
  {
    let t = I(e);
    (An(e, a, t), L(e, t));
  }
  return (
    H(e, `Signing fee: ${o.name} (${P[r].label} terms)`, -5e3, `members`, a.id),
    null
  );
}
function pn(e, t, n, r) {
  let i = e.acts[t];
  return i.recording
    ? `Already recording.`
    : ((i.recording = { songId: n, progress: 0, ghostVocals: r }),
      (i.songIds = i.songIds.filter((e) => e !== n)),
      r && H(e, `Session vocalists (uncredited)`, -4e3, `staff`, t),
      null);
}
function mn(e, t) {
  let n = e.acts[t];
  return n.atCamp
    ? `Already booked.`
    : e.money < 12e3
      ? `You can't afford camp.`
      : ((n.atCamp = !0),
        H(e, `Songwriting camp: ${n.name}`, -12e3, `camp`, t),
        null);
}
function hn(e, t, n, r, i) {
  let a = r ? 18 : tn(e, t, `vocals`),
    o = tn(e, t, `dance`),
    s = {
      Hook: n.hook * 3,
      "Vocal fit": -Math.max(0, n.vocalDemand - a) * 2,
      "Dance fit": -Math.max(0, n.danceDemand - o) * 1.5,
      "Star power": ((tn(e, t, `looks`) + tn(e, t, `charisma`)) / 2) * 1.5,
      Fame: t.fame * 0.6,
      "Line-up": -Math.max(0, 4 - B(e, t).length) * 8,
      "Promo (press slots)":
        t.schedule.filter((e) => e === `press`).length *
        4 *
        (V(e, `pr`) ? 1.5 : 1),
    };
  ((s.Authenticity =
    -Object.values(s).reduce((e, t) => e + t, 0) *
    0.3 *
    (1 - t.authenticity / 100)),
    (s.Luck = i ? i.int(0, 15) : 7.5));
  for (let e in s) s[e] = $t(s[e]);
  return s;
}
function gn(e, t) {
  let n = e.acts[t];
  if (!n.recording || n.recording.progress < 100)
    return `Not finished recording.`;
  let r = I(e),
    i = e.songs[n.recording.songId],
    a = hn(e, n, i, n.recording.ghostVocals, r),
    o = Object.values(a).reduce((e, t) => e + t, 0);
  return (
    e.releases.push({
      songId: i.id,
      actId: t,
      owner: `player`,
      week: e.week,
      baseScore: o,
      breakdown: a,
      ghostVocals: n.recording.ghostVocals,
      weeksOut: 0,
    }),
    e.log.push(`Week ${e.week}: ${n.name} release "${i.title}".`),
    (n.recording = null),
    Wt(e, n),
    L(e, r),
    null
  );
}
function _n(e) {
  return e.demands.filter((e) => e.on).reduce((e, t) => e + t.value, 0);
}
function vn(e) {
  return e.reservation * (0.35 + 0.65 * _n(e));
}
function yn(e, t) {
  let n = e.brandOffers.find((e) => e.id === t);
  if (!n || n.status === `walked`) return;
  ((e.brandOffers = e.brandOffers.filter((e) => e.id !== t)),
    (n.status = `agreed`),
    (n.fee = Math.round(n.lastCounter / 100) * 100));
  let r = n.demands.filter((e) => e.on);
  ((n.demand = r.map((e) => e.label).join(`; `) || `Logo only`),
    (n.authenticityHit = r.reduce((e, t) => e + t.auth, 0)),
    (n.controlHit = r.reduce((e, t) => e + t.ctrl, 0)));
  let i = e.acts[n.actId];
  (e.brandDeals.push(n),
    i.brandIds.push(n.id),
    (i.authenticity = F(i.authenticity - n.authenticityHit)));
  for (let t of z(e, i)) {
    t.needs.control = F(t.needs.control - n.controlHit);
    let e = r.filter((e) => e.objects === t.trait);
    e.length &&
      ((t.resentment = F(t.resentment + 8 * e.length)),
      (t.stress = F(t.stress + 6 * e.length)));
  }
  (H(e, `${n.brand} deal (${i.name}): paid in full`, n.fee, `brand`, i.id),
    Pn(e, i, (n.fee * Nn(e, i)) / 100, `${n.brand}: members' share`));
}
function bn(e, t) {
  e.brandOffers = e.brandOffers.filter((e) => e.id !== t);
}
function xn(e, t, n) {
  let r = e.brandOffers.find((e) => e.id === t);
  if (!r || r.status !== `open`) return ``;
  let i = vn(r);
  return (
    r.round++,
    n <= i
      ? ((r.lastCounter = n),
        (r.status = `agreed`),
        `"Done. ${Cn(n)} it is." Sign it or walk.`)
      : ((r.patience -= n > i * 1.3 ? 2 : 1),
        r.patience <= 0
          ? ((r.status = `walked`),
            `"We're going to take this elsewhere." ${r.brand} has walked.`)
          : ((r.lastCounter =
              Math.round(
                (r.lastCounter + (Math.min(n, i) - r.lastCounter) * 0.55) / 100,
              ) * 100),
            n > i * 1.3
              ? `"That's not a serious number." They come up to ${Cn(r.lastCounter)}, irritated.`
              : `"We can stretch to ${Cn(r.lastCounter)}."`))
  );
}
function Sn(e, t, n) {
  let r = e.brandOffers.find((e) => e.id === t);
  if (!r || r.status !== `open`) return ``;
  let i = r.demands[n],
    a = _n(r);
  i.on = !i.on;
  let o = _n(r);
  return !i.on && o < 0.3
    ? ((i.on = !0), `"Without that there's no deal."`)
    : ((r.lastCounter =
        Math.round(
          (r.lastCounter * (0.35 + 0.65 * o)) / (0.35 + 0.65 * a) / 100,
        ) * 100),
      !i.on && ((r.patience -= 0.5), r.patience <= 0)
        ? ((r.status = `walked`), `${r.brand} has walked.`)
        : i.on
          ? `"Happy to include that." Offer now ${Cn(r.lastCounter)}.`
          : `"Fine, we'll drop it." Offer now ${Cn(r.lastCounter)}.`);
}
var Cn = (e) => `£` + Math.round(e).toLocaleString(`en-GB`),
  wn = {
    talk: `Talk: −10 stress, −5 resentment, may reveal true self`,
    treat: `Treat (£300): +20 food, +15 recognition`,
    praise: `+25 recognition, but feeds the ego (+4 solo itch)`,
    scold: `+10 stress, +8 resentment, −10 solo itch. Fear works, for a while`,
  };
function Tn(e, t, n) {
  let r = e.members[t];
  if (!r) return `Gone.`;
  if (e.careTokens <= 0) return `No attention left this week.`;
  if (r.caredThisWeek.includes(n)) return `Already done that this week.`;
  (e.careTokens--, r.caredThisWeek.push(n));
  let i = I(e);
  switch (n) {
    case `talk`:
      ((r.stress = F(r.stress - 10)),
        (r.resentment = F(r.resentment - 5)),
        i.chance(0.5) && (r.traitKnown = !0));
      break;
    case `treat`:
      ((r.needs.food = F(r.needs.food + 20)),
        (r.needs.recognition = F(r.needs.recognition + 15)),
        H(e, `Treat for ${r.name}`, -300, `members`, r.actId ?? void 0),
        (r.earned += 0));
      break;
    case `praise`:
      ((r.needs.recognition = F(r.needs.recognition + 25)),
        (r.solo = F(r.solo + 4)));
      break;
    case `scold`:
      ((r.stress = F(r.stress + 10)),
        (r.resentment = F(r.resentment + 8)),
        (r.solo = F(r.solo - 10)));
  }
  return (L(e, i), null);
}
function En(e, t, n) {
  let r = e.acts[t];
  if (r.leadId !== n && ((r.leadId = n), n))
    for (let t of z(e, r)) t.id !== n && (t.resentment = F(t.resentment + 4));
}
var Dn = (e, t) => (e < t ? `${e}|${t}` : `${t}|${e}`);
function On(e, t, n) {
  return e.rel[Dn(t, n)] ?? 0;
}
function kn(e, t, n, r) {
  let i = Dn(t, n);
  e.rel[i] = Math.max(-50, Math.min(50, (e.rel[i] ?? 0) + r));
}
function An(e, t, n) {
  for (let e of t.memberIds)
    for (let r of t.memberIds)
      e < r && t.rel[Dn(e, r)] === void 0 && (t.rel[Dn(e, r)] = n.int(-12, 18));
}
function jn(e, t) {
  let n = z(e, t);
  if (n.length < 2) return 0;
  let r = n.reduce((e, t) => e + t.resentment, 0) / n.length,
    i = [];
  for (let e = 0; e < n.length; e++)
    for (let r = e + 1; r < n.length; r++) i.push(On(t, n[e].id, n[r].id));
  let a = i.reduce((e, t) => e + Math.max(0, -t), 0) / i.length,
    o = n.map((e) => e.fame),
    s = Math.max(...o) - Math.min(...o),
    c = n.reduce((e, t) => e + t.stress, 0) / n.length;
  return F(r * 0.6 + a * 1.2 + s * 0.6 + c * 0.2);
}
function Mn(e, t, n, r) {
  let i = t.actId ? e.acts[t.actId] : null,
    a = Math.round((t.contract.weeksLeft * 20 + t.fame * 400) / 1e3) * 1e3;
  if ((H(e, `Contract buyout: ${t.name} goes solo`, a, `rival`, i?.id), i)) {
    ((i.memberIds = i.memberIds.filter((e) => e !== t.id)),
      i.leadId === t.id && (i.leadId = null),
      (i.fame = F(i.fame - 15)),
      (i.fans = Math.round(i.fans * 0.8)));
    for (let n of z(e, i))
      n.resentment = F(n.resentment + (On(i, t.id, n.id) > 10 ? 6 : -4));
  }
  (e.rivals.push({
    id: `solo-${t.id}`,
    name: t.name,
    manager: `Solo, ex-${i?.name ?? `your stable`}`,
    fame: F(20 + t.fame * 2.5),
    nextRelease: e.week + n.int(2, 5),
  }),
    delete e.members[t.id],
    r.push(
      `${t.name} has left ${i?.name ?? `the label`} to go solo. Their old label paid you ${Cn(a)}. They're a rival now.`,
    ));
}
function Nn(e, t) {
  let n = z(e, t);
  return n.length
    ? n.reduce((e, t) => e + t.contract.royaltyPct, 0) / n.length
    : 0;
}
function Pn(e, t, n, r) {
  let i = z(e, t);
  if (!i.length || n <= 0) return;
  let a = n / i.length;
  for (let e of i) e.earned += a;
  H(e, r, -n, `members`, t.id);
}
function Fn(e, t, n) {
  let r = e.inbox.find((e) => e.id === t);
  if (!r || r.resolved) return;
  let i = r.choices[n];
  r.resolved = i.label;
  let a = r.data ?? {},
    o = a.member ? e.members[a.member] : void 0,
    s = a.member2 ? e.members[a.member2] : void 0,
    c = I(e);
  switch (i.effect) {
    case `romance_public`:
      if (o && s) {
        for (let e of [o, s])
          ((e.contract.romanceBan = !1),
            (e.stress = F(e.stress - 10)),
            (e.fame += 5));
        let t = e.acts[o.actId];
        t && ((t.fame = F(t.fame + 4)), (t.fans = Math.round(t.fans * 0.95)));
      }
      break;
    case `romance_enforce`:
      if (o && s)
        for (let e of [o, s])
          ((e.romanceWith = null),
            (e.resentment = F(e.resentment + 20)),
            (e.stress = F(e.stress + 15)));
      break;
    case `romance_bury`:
      if ((H(e, `PR: story buried`, -5e3, `staff`), o && s)) {
        let t = V(e, `pr`) || c.chance(0.5);
        for (let e of [o, s]) e.romanceHeat = t ? 12 : 1;
        t || e.log.push(`Week ${e.week}: the burial failed. It's coming out.`);
      }
      break;
    case `role_accept`:
      if (o) {
        ((o.role = Object.keys(N.roles).find(
          (e) => N.roles[e].fits === o.trait,
        )),
          (o.traitKnown = !0),
          (o.stress = F(o.stress - 25)));
        let t = e.acts[o.actId];
        t && (t.fame = F(t.fame - 3));
      }
      o && (o.split = Math.max(0, (o.split ?? 0) - 40));
      break;
    case `role_refuse`:
      o &&
        ((o.resentment = F(o.resentment + 15)), (o.stress = F(o.stress + 10)));
      break;
    case `home_yes`:
      o &&
        ((o.outWeeks = Math.max(o.outWeeks, 1)),
        (o.needs.family = 85),
        (o.stress = F(o.stress - 10)));
      break;
    case `home_no`:
      o &&
        ((o.stress = F(o.stress + 12)), (o.resentment = F(o.resentment + 5)));
      break;
    case `poach_sell`:
      if (o) {
        let t = Number(a.fee);
        H(e, `Transfer fee: ${o.name} to ${a.rival}`, t, `rival`);
        let n = e.acts[o.actId];
        (n && (n.memberIds = n.memberIds.filter((e) => e !== o.id)),
          (o.actId = null),
          delete e.members[o.id],
          e.log.push(`Week ${e.week}: ${o.name} sold to ${a.rival}.`));
      }
      break;
    case `poach_refuse`:
      o &&
        ((o.needs.control = F(o.needs.control - 10)),
        (o.resentment = F(o.resentment + 5)));
      break;
    case `poach_raise`:
      o &&
        ((o.contract.wage += 250),
        (o.stress = F(o.stress - 8)),
        (o.needs.recognition = F(o.needs.recognition + 20)));
      break;
    case `split_down`:
      (H(e, `Lawyers: fan account removed`, -2e3, `staff`),
        o &&
          ((o.split = F((o.split ?? 0) - 20)), (o.stress = F(o.stress - 5))));
      break;
    case `split_leave`:
      o &&
        ((o.fame += 2),
        (o.split = F((o.split ?? 0) + 8)),
        (o.stress = F(o.stress + 8)));
      break;
    case `book_tv`:
      if (a.act) {
        let t = At(e, a.act, `tv`, !0);
        t && e.log.push(`Week ${e.week}: TV booking failed: ${t}`);
      }
      break;
    case `book_xmas`:
      a.act && At(e, a.act, `xmas`, !0);
      break;
    case `solo_lead`:
      o && o.actId && (En(e, o.actId, o.id), (o.solo = F(o.solo - 25)));
      break;
    case `solo_promise`:
      o &&
        ((o.solo = F(o.solo - 30)),
        (o.needs.control = F(o.needs.control + 15)));
      break;
    case `solo_contract`:
      o &&
        ((o.solo = F(o.solo - 15)),
        (o.resentment = F(o.resentment + 20)),
        (o.stress = F(o.stress + 10)));
      break;
    case `solo_release`:
      if (o) {
        let t = [];
        (Mn(e, o, c, t), t.forEach((t) => e.log.push(`Week ${e.week}: ${t}`)));
      }
      break;
    case `club_quiet`:
      break;
    case `club_ground`:
      o &&
        ((o.needs.control = F(o.needs.control - 20)),
        (o.resentment = F(o.resentment + 10)),
        (o.solo = F(o.solo + 5)));
      break;
    case `club_lean`:
      if (o) {
        ((o.role = `bad`), (o.fame += 3));
        let t = o.actId ? e.acts[o.actId] : null;
        t && (t.fame = F(t.fame + 2));
      }
      break;
    case `row_split`:
      if (o && s)
        for (let t of [o, s])
          ((t.handSpot = `dorms`),
            (t.handUntil = Bn(e) + 3),
            (t.stress = F(t.stress - 5)));
      break;
    case `row_push`:
      if (o && s)
        for (let e of [o, s])
          ((e.stress = F(e.stress + 10)), (e.resentment = F(e.resentment + 6)));
      break;
    case `row_leak`:
      if (o && s) {
        let t = o.actId ? e.acts[o.actId] : null;
        t &&
          ((t.fame = F(t.fame + 4)), (t.authenticity = F(t.authenticity - 6)));
        for (let e of [o, s]) e.resentment = F(e.resentment + 12);
      }
      break;
    case `ghost_deny`:
      {
        let t = e.acts[a.act];
        t &&
          ((t.authenticity = F(t.authenticity - 10)),
          c.chance(0.5) &&
            ((t.fame = F(t.fame - 15)),
            e.log.push(`Week ${e.week}: the denial fell apart.`)));
      }
      break;
    case `ghost_admit`: {
      let t = e.acts[a.act];
      t && ((t.fame = F(t.fame - 8)), (t.authenticity = F(t.authenticity + 5)));
    }
  }
  L(e, c);
}
var In = [
    `Monday`,
    `Tuesday`,
    `Wednesday`,
    `Thursday`,
    `Friday`,
    `Saturday`,
    `Sunday`,
  ],
  Ln = [
    { name: `Morning`, from: 9, to: 13 },
    { name: `Afternoon`, from: 14, to: 18 },
    { name: `Evening`, from: 19, to: 23 },
  ],
  Rn = [
    `rehearse`,
    `record`,
    `free`,
    `rehearse`,
    `record`,
    `press`,
    `rehearse`,
    `record`,
    `free`,
    `record`,
    `press`,
    `free`,
    `rehearse`,
    `record`,
    `free`,
    `free`,
    `free`,
    `gig`,
    `free`,
    `free`,
    `free`,
  ];
function zn(e) {
  let t = Ln.findIndex((t) => e >= t.from && e < t.to);
  return t < 0 ? null : t;
}
var Bn = (e) => (e.week - 1) * 168 + e.hour;
function Vn(e) {
  let t = Math.floor(e.hour / 24),
    n = e.hour % 24;
  return `${In[t]} ${String(n).padStart(2, `0`)}:00`;
}
var Hn = 113;
function Un(e, t, n, r) {
  let i = (t) => V(e, t);
  switch (r) {
    case `rehearse`:
      ((n.attrs.dance = F(n.attrs.dance + (i(`dance`) ? 0.012 : 0.005), 1, 20)),
        (n.attrs.stamina = F(n.attrs.stamina + 0.004, 1, 20)),
        --n.needs.sleep,
        (n.stress += 0.3));
      break;
    case `record`:
      ((n.attrs.vocals = F(
        n.attrs.vocals + (i(`vocal`) ? 0.008 : 0.003),
        1,
        20,
      )),
        (n.stress += 0.2));
      break;
    case `press`:
      ((n.attrs.media = F(n.attrs.media + 0.005, 1, 20)),
        (n.needs.privacy -= 3),
        (n.needs.recognition += 2),
        (n.fame += 0.06 * N.roleTabloidBoost[n.role]),
        (n.stress += 0.45));
      break;
    case `gig`:
      ((n.needs.sleep -= 1.5),
        (n.needs.recognition += 2.5),
        (n.needs.family -= 0.5),
        (n.stress += 0.3));
      break;
    case `rest`:
      ((n.needs.sleep += i(`dorms`) ? 4 : 2),
        (n.needs.family += 1),
        (n.needs.privacy += 1.5),
        (n.stress -= 0.6));
  }
}
function Wn(e, t, n, r) {
  let i = B(e, t).filter((t) => t.handUntil <= Bn(e));
  if (i.length) {
    if (n === `record` && t.recording && t.recording.progress < 100) {
      let n = i.reduce((e, t) => e + t.attrs.vocals, 0) / i.length;
      ((t.recording.progress +=
        ((V(e, `vocal`) ? 1 : 0.4) * (5 + n * 0.4)) / 10),
        t.recording.progress >= 100 &&
          ((t.recording.progress = 100),
          r.push(
            `${t.name} finished recording "${e.songs[t.recording.songId].title}". Ready to release.`,
          )));
    }
    if (n === `press`) {
      let n = tn(e, t, `media`),
        r = i.reduce((e, t) => e + N.roleTabloidBoost[t.role], 0) / i.length;
      t.fame = F(t.fame + ((0.8 + n / 12) * (V(e, `pr`) ? 1.5 : 1) * r) / 10);
    }
    if (n === `gig`) {
      let n = (400 + Math.sqrt(t.fans) * 10) / 4;
      if (
        ((t.fans += Math.round((30 + t.fame * 3) / 4)),
        (t.gigTake = (t.gigTake ?? 0) + n),
        e.hour % 24 == Ln[2].to - 1 ||
          e.hour % 24 == Ln[1].to - 1 ||
          e.hour % 24 == Ln[0].to - 1)
      ) {
        let n = t.gigTake;
        ((t.gigTake = 0),
          H(e, `Gig: ${t.name}`, n, `label`, t.id),
          Pn(e, t, (n * Nn(e, t)) / 100, `Gig: ${t.name} members' share`));
      }
    }
    n === `rehearse` && t.tension;
  }
}
function Gn(e, t, n, r) {
  let i = e.hour % 24,
    a = i >= 23 || i < 8,
    o = n.needs,
    s = [],
    c = V(e, `dorms`) ? `dorms` : `corridor`;
  if (
    (s.push({
      key: `sleep`,
      util: a ? 60 + (100 - o.sleep) * 1.5 : o.sleep < 25 ? 100 - o.sleep : 0,
      where: c,
      doing: a ? `Sleeping` : `Napping`,
      dur: a ? Math.max(1, (32 - i) % 24) : 2,
    }),
    s.push({
      key: `eat`,
      util: (100 - o.food) * 1.3 + ([8, 13, 18].includes(i) ? 30 : 0),
      where: V(e, `canteen`) ? `canteen` : `out`,
      doing: V(e, `canteen`) ? `Eating` : `Out for food`,
      dur: 1,
    }),
    s.push({
      key: `phone`,
      util: (100 - o.family) * 0.9,
      where: c,
      doing: `Phoning home`,
      dur: 1,
    }),
    t && t.memberIds.length > 1)
  ) {
    let r = z(e, t)
      .filter((e) => e.id !== n.id && e.outWeeks <= 0)
      .sort((e, r) => On(t, n.id, r.id) - On(t, n.id, e.id))[0];
    r &&
      s.push({
        key: `hang:` + r.id,
        util:
          20 +
          Math.max(0, On(t, n.id, r.id)) * 0.6 +
          (n.trait === `sweet` ? 15 : 0),
        where: V(e, `canteen`) ? `canteen` : c,
        doing: `Hanging out with ${r.name.split(` `)[0]}`,
        dur: 2,
      });
  }
  let l =
    n.trait === `athletic` && V(e, `dance`)
      ? `dance`
      : (n.trait === `brainy` || n.trait === `sweet`) && V(e, `vocal`)
        ? `vocal`
        : null;
  (l &&
    !a &&
    s.push({
      key: `practise`,
      util: 18 + (100 - o.control) * 0.2,
      where: l,
      doing: `Practising alone`,
      dur: 2,
    }),
    (i >= 21 || i < 2) &&
      s.push({
        key: `sneak`,
        util:
          (n.trait === `wild` ? 40 : 2) +
          (100 - o.privacy) * 0.3 +
          (n.solo > 50 ? 15 : 0),
        where: `out`,
        doing: `Sneaked out`,
        dur: 3,
      }),
    n.stress > 55 &&
      s.push({
        key: `mope`,
        util: n.stress * 0.6 + (n.trait === `shy` ? 15 : 0),
        where: `corridor`,
        doing: `Alone, staring at the wall`,
        dur: 2,
      }),
    n.fame > 3 &&
      !a &&
      s.push({
        key: `fans`,
        util: (100 - o.recognition) * 0.6 + (n.trait === `shy` ? -20 : 0),
        where: `gate`,
        doing: `Signing for fans at the gate`,
        dur: 1,
      }),
    n.romanceWith &&
      e.members[n.romanceWith] &&
      (i >= 20 || i < 1) &&
      s.push({
        key: `romance`,
        util: 55,
        where: c,
        doing: `Somewhere with ${e.members[n.romanceWith].name.split(` `)[0]}`,
        dur: 2,
      }),
    s.push({
      key: `idle`,
      util: 12,
      where: V(e, `canteen`) ? `canteen` : c,
      doing: `Scrolling their phone`,
      dur: 1,
    }));
  for (let e of s) e.util += r.next() * 12;
  return s.sort((e, t) => t.util - e.util)[0];
}
function Kn(e, t, n, r, i, a) {
  let o = n.needs;
  switch (r.split(`:`)[0]) {
    case `sleep`:
      ((o.sleep += 9), (o.privacy += 1), (n.stress -= 0.1));
      return;
    case `eat`:
      o.food += 45;
      return;
    case `phone`:
      ((o.family += 20), (n.stress -= 0.2));
      return;
    case `hang`: {
      let i = r.split(`:`)[1];
      (t && e.members[i] && kn(t, n.id, i, 0.8),
        (n.stress -= 0.25),
        (o.recognition += 0.5));
      return;
    }
    case `practise`:
      (n.where === `dance`
        ? (n.attrs.dance = F(n.attrs.dance + 0.01, 1, 20))
        : (n.attrs.vocals = F(n.attrs.vocals + 0.008, 1, 20)),
        (o.control += 1.5));
      return;
    case `sneak`:
      if (
        ((o.privacy += 6),
        (o.control += 4),
        (o.sleep -= 2),
        (n.stress -= 0.4),
        i.chance(0.04))
      ) {
        n.fame += 1;
        let r = t;
        (r && (r.authenticity = F(r.authenticity + 1)),
          U(e, {
            title: `${n.name} photographed leaving a club at ${String(e.hour % 24).padStart(2, `0`)}:00`,
            body: `The pictures are already online.`,
            data: { member: n.id },
            choices: [
              { label: `Say nothing`, effect: `club_quiet` },
              { label: `Ground them (curfew)`, effect: `club_ground` },
              { label: `Lean in: "the bad one"`, effect: `club_lean` },
            ],
          }));
      }
      return;
    case `mope`:
      ((n.stress -= 0.5), (o.privacy += 3));
      return;
    case `fans`:
      ((o.recognition += 6), (o.privacy -= 3), (n.fame += 0.05));
      return;
    case `romance`:
      (--o.privacy,
        --n.stress,
        n.romanceWith && t && kn(t, n.id, n.romanceWith, 1.5));
      return;
    default:
      o.recognition -= 0.2;
      return;
  }
}
function qn(e, t, n, r) {
  let i = t.actId ? e.acts[t.actId] : null,
    a = Bn(e),
    o = e.hour % 24,
    s = Math.floor(e.hour / 24),
    c = () => {
      ((t.needs.sleep -= 2.2), (t.needs.food -= V(e, `canteen`) ? 2.2 : 3));
    };
  if (
    ((t.needs.family -= 0.3),
    (t.needs.privacy -= 0.2),
    (t.needs.recognition -= 0.12),
    (t.needs.control -= 0.05),
    t.outWeeks > 0)
  ) {
    ((t.where = V(e, `dorms`) ? `dorms` : `corridor`), (t.doing = `Off sick`));
    for (let e of qt) t.needs[e] += 0.4;
    return ((t.stress -= 0.3), f());
  }
  if (i?.atCamp)
    return ((t.where = `out`), (t.doing = `At songwriting camp`), c(), f());
  let l = (e.matches ?? []).find(
    (t) =>
      (t.status === `live` ||
        (t.status === `done` && t.week === e.week && t.hour === e.hour)) &&
      t.actId === i?.id,
  );
  if (l)
    return (
      (t.where = `out`),
      (t.doing = `On stage: ${M[l.venue].name}`),
      c(),
      f()
    );
  if (e.hour === Hn)
    return (
      (t.where = `office`),
      (t.doing = `Collecting £${t.contract.wage} pay`),
      c(),
      f()
    );
  if (t.handUntil > a && t.handSpot) {
    ((t.where = t.handSpot), c());
    let n = { dance: `rehearse`, vocal: `record`, pr: `press`, dorms: `rest` }[
      t.handSpot
    ];
    return (
      n
        ? (Un(e, i ?? {}, t, n),
          (t.doing = `Made to ${n === `rest` ? `rest` : n} (your hand)`))
        : t.handSpot === `gate`
          ? ((t.doing = `Sent out to the fans`),
            (t.needs.recognition += 10),
            (t.needs.privacy -= 6),
            (t.fame += 0.1))
          : (t.doing = `Put here by your hand`),
      --t.needs.control,
      (t.resentment = F(t.resentment + 0.3)),
      f()
    );
  }
  let u = zn(o),
    d = i && u !== null ? i.schedule[s * 3 + u] : `free`;
  if (i && d && d !== `free`) {
    let n = N.activityRoom[d];
    return (
      (t.where = d === `gig` ? `out` : n && V(e, n) ? n : `corridor`),
      (t.doing = {
        rehearse: `Rehearsing`,
        record: `Recording`,
        press: `Doing press`,
        gig: `Out at a gig`,
        rest: `Resting (scheduled)`,
      }[d]),
      t.where === `corridor` && (t.doing += ` (no room, half effect)`),
      d !== `rest` && c(),
      Un(e, i, t, d),
      (t.busyUntil = a),
      f()
    );
  }
  if (t.busyUntil <= a || !t.freeKey) {
    let r = Gn(e, i, t, n);
    ((t.freeKey = r.key),
      (t.where = r.where),
      (t.doing = r.doing),
      (t.busyUntil = a + r.dur));
  }
  return (
    t.freeKey !== `sleep` && c(),
    Kn(e, i, t, t.freeKey, n, r),
    (t.stress -= 0.02),
    (t.needs.control += 0.1),
    f()
  );
  function f() {
    for (let e of qt) t.needs[e] = F(t.needs[e]);
    let n = (en(t) * 2.6 - 2.2) / 50 + (t.resentment / 100) * 0.04;
    for (let e of qt) t.needs[e] < 30 && (n += (30 - t.needs[e]) / 10 / 40);
    t.stress = F(t.stress + n);
    {
      let e = en(t);
      t.split = F(
        (t.split ?? 0) +
          (e >= 2 && t.fame > 2
            ? (e - 1) * 0.025 * (1 + t.fame / 40) * (t.stress > 40 ? 1.5 : 1)
            : -0.04),
      );
    }
    t.stress >= 100 &&
      t.outWeeks <= 0 &&
      ((t.outWeeks = 3),
      (t.stress = 45),
      (t.resentment = F(t.resentment + 15)),
      (t.traitKnown = !0),
      i && (i.fame = F(i.fame + 3)),
      r.push(
        `${t.name} has collapsed. Out for three weeks. The tabloids love it.`,
      ),
      e.log.push(`Week ${e.week}: ${t.name} broke down.`));
  }
}
function Jn(e) {
  if (e.yearOver) return [];
  let t = I(e),
    n = [],
    r = e.hour % 24,
    i = Math.floor(e.hour / 24),
    a = zn(r);
  for (let r of (e.matches ?? []).filter((e) => e.status === `live`))
    (L(e, t), n.push(...Ut(e, r)), (t.state = e.rng));
  let o = jt(e);
  o && n.push(`MATCH DAY: ${e.acts[o.actId].name} at ${M[o.venue].name}.`);
  for (let r of Object.values(e.members)) qn(e, r, t, n);
  for (let r of Object.values(e.acts)) {
    if (r.atCamp || a === null) continue;
    let o = r.schedule[i * 3 + a];
    if (
      (o && o !== `free` && o !== `rest` && Wn(e, r, o, n),
      o === `rehearse` && r.tension > 65 && t.chance(0.03))
    ) {
      let n = B(e, r);
      if (n.length > 1) {
        let i = t.pick(n),
          a = t.pick(n.filter((e) => e.id !== i.id));
        (kn(r, i.id, a.id, -10),
          (i.stress = F(i.stress + 8)),
          (a.stress = F(a.stress + 8)),
          (r.fame = F(r.fame + 1)),
          U(e, {
            title: `Row in the dance studio`,
            body: `${i.name} and ${a.name} are shouting at each other mid-routine. Someone is filming.`,
            data: { member: i.id, member2: a.id },
            choices: [
              { label: `Send them both to their rooms`, effect: `row_split` },
              { label: `Make them finish the routine`, effect: `row_push` },
              { label: `Leak the video`, effect: `row_leak` },
            ],
          }));
      }
    }
  }
  if (e.hour === Hn) {
    let t = Object.values(e.members).reduce((e, t) => e + t.contract.wage, 0);
    if (t) {
      H(e, `Payday: member wages`, -t, `members`);
      for (let t of Object.values(e.members))
        ((t.earned += t.contract.wage),
          t.contract.royaltyPct < 10 && (t.resentment = F(t.resentment + 1)));
    }
    let r = e.rooms.reduce((e, t) => e + N.rooms[t.type].upkeep, 0);
    (H(e, `Staff and upkeep`, -r, `staff`),
      n.push(`Payday. ${Yn(t)} in wages, ${Yn(r)} in upkeep.`));
  }
  return (
    e.eventHours.includes(e.hour) && $n(e, t),
    L(e, t),
    e.weekNews.push(...n),
    n.forEach((t) => e.log.push(`Week ${e.week} ${Vn(e)}: ${t}`)),
    e.hour++,
    e.hour >= 168 && ((e.hour = 0), n.push(...Xn(e))),
    n
  );
}
var Yn = (e) => `£` + Math.round(e).toLocaleString(`en-GB`);
function Xn(e) {
  let t = I(e),
    n = [];
  for (let r of Object.values(e.acts))
    if (r.atCamp) {
      let i = [0, 1, 2].map(() => an(e, t, t.int(8, 15)));
      (r.songIds.push(...i.map((e) => e.id)),
        (r.atCamp = !1),
        (e.demoCredits = (e.demoCredits ?? 1) + 1),
        n.push(
          `${r.name} back from camp with ${i.length} songs (best hook ${Math.max(...i.map((e) => e.hook))}).`,
        ));
      for (let t of B(e, r))
        ((t.needs.family = F(t.needs.family - 10)),
          (t.needs.control = F(t.needs.control + 10)));
    }
  for (let r of Object.values(e.members))
    if (
      (r.outWeeks > 0 && r.outWeeks--,
      e.rooms.some((e) => e.type === `styling`) &&
        (r.attrs.looks = F(r.attrs.looks + 0.05, 1, 20)),
      !r.traitKnown &&
        t.chance(0.06) &&
        ((r.traitKnown = !0),
        n.push(`You're getting to know ${r.name}: ${N.traits[r.trait]}.`)),
      r.romanceWith && --r.romanceHeat <= 0 && e.members[r.romanceWith])
    ) {
      let t = e.members[r.romanceWith];
      (U(e, {
        title: `EXCLUSIVE: ${r.name} and ${t.name}`,
        body: `The secret romance is front page. Their contracts ban it.`,
        data: { member: r.id, member2: t.id },
        choices: [
          { label: `Let them go public`, effect: `romance_public` },
          { label: `Enforce the clause`, effect: `romance_enforce` },
        ],
      }),
        (r.romanceWith = null),
        (t.romanceWith = null));
    }
  for (let t of Object.values(e.acts)) t.fame = F(t.fame - 0.6);
  if ((Zn(e, t, n), e.week === 48))
    for (let t of Object.values(e.acts))
      e.chart
        .slice(0, 10)
        .some(
          (n) =>
            n.owner === `player` &&
            e.releases.find((e) => e.songId === n.songId)?.actId === t.id,
        ) && Gt(e, t);
  for (let n of Object.values(e.members))
    if (
      (n.split ?? 0) > 70 &&
      t.chance(0.12) &&
      !e.inbox.some(
        (e) =>
          !e.resolved &&
          e.data?.member === n.id &&
          e.title.includes(`fan account`),
      )
    ) {
      let t = N.roles[n.role].name.toLowerCase();
      U(e, {
        title: `A fan account posts as ${n.name}`,
        body: `It has 40,000 followers and it is more convincing as ${t} than ${n.name.split(` `)[0]} is. Tonight it posted a diary entry ${n.name.split(` `)[0]} never wrote. ${n.name.split(` `)[0]} has read it four times.`,
        data: { member: n.id },
        choices: [
          { label: `Get it taken down (£2k)`, effect: `split_down` },
          { label: `Leave it. It sells.`, effect: `split_leave` },
          { label: `Let them drop the role`, effect: `role_accept` },
        ],
      });
    }
  for (let n of e.rivals)
    if (((n.fame = F(n.fame + 0.4)), e.week >= n.nextRelease)) {
      let r = an(e, t, t.int(9, 15)),
        i =
          30 +
          n.fame * 0.6 +
          r.hook * 2 +
          t.int(0, 20) +
          (e.week >= 46 ? 15 : 0);
      (e.releases.push({
        songId: r.id,
        actId: n.id,
        owner: `rival`,
        week: e.week,
        baseScore: i,
        breakdown: {},
        ghostVocals: !1,
        weeksOut: 0,
      }),
        (n.nextRelease = e.week + t.int(6, 10)),
        e.week >= 44 &&
          e.week < 51 &&
          (n.nextRelease = Math.min(n.nextRelease, 50)));
    }
  let r = [];
  for (let t of e.releases) {
    let n = e.songs[t.songId],
      i = Math.max(0, 1 - t.weeksOut / n.shelfLife),
      a = t.weeksOut === 0 ? 0.85 : 1,
      o = t.baseScore * i ** 0.8 * a;
    if ((t.weeksOut++, o > 3)) {
      let i =
        t.owner === `player`
          ? (e.acts[t.actId]?.name ?? `(split)`)
          : (e.rivals.find((e) => e.id === t.actId)?.name ?? `?`);
      r.push({
        songId: n.id,
        title: n.title,
        act: i,
        owner: t.owner,
        score: $t(o),
      });
    }
  }
  (r.sort((e, t) => t.score - e.score),
    (e.chart = r.slice(0, 20)),
    e.chartHistory.push({ week: e.week, top: e.chart.slice(0, 10) }),
    e.chart.forEach((r, i) => {
      if (r.owner !== `player`) return;
      let a = e.releases.find((e) => e.songId === r.songId),
        o = e.acts[a.actId];
      if (!o) return;
      let s = (21 - (i + 1)) * 100 * (1 + o.fame / 50);
      (H(e, `Chart #${i + 1}: "${r.title}"`, s, `label`, o.id),
        Pn(e, o, (s * Nn(e, o)) / 100, `"${r.title}": members' royalties`));
      let c = i < 3 ? 1.2 : i < 10 ? 0.6 : 0.2;
      o.fame = F(o.fame + c);
      for (let t of z(e, o)) t.fame += c * (o.leadId === t.id ? 2.5 : 0.6);
      ((o.fans += Math.round((21 - (i + 1)) * 40)),
        i === 0 && n.push(`NUMBER ONE: ${o.name} - "${r.title}".`),
        a.ghostVocals &&
          t.chance(0.04) &&
          U(e, {
            title: `"WHO REALLY SANG IT?"`,
            body: `A session singer is talking to a tabloid about "${r.title}".`,
            data: { act: o.id },
            choices: [
              { label: `Deny everything`, effect: `ghost_deny` },
              { label: `Admit it, spin it`, effect: `ghost_admit` },
            ],
          }));
    }),
    e.week === 51 &&
      ((e.christmasNo1 = e.chart[0] ?? null),
      e.christmasNo1?.owner === `player`
        ? (H(e, `Christmas number one bonus`, 5e4, `label`),
          n.push(
            `CHRISTMAS NUMBER ONE: "${e.christmasNo1.title}" by ${e.christmasNo1.act}!`,
          ))
        : e.christmasNo1 &&
          n.push(
            `Christmas number one went to ${e.christmasNo1.act}. Not you.`,
          ),
      e.log.push(
        `Week 51: Christmas No.1 - ${e.christmasNo1?.act ?? `nobody`}.`,
      )),
    e.week === 45 &&
      n.push(`Christmas number one race is on. Week 51 decides it.`),
    Qn(e, t),
    (e.eventHours = [t.int(10, 160), t.int(10, 160)]),
    n.forEach((t) => e.log.push(`Week ${e.week}: ${t}`)));
  let i = [...e.weekNews, ...n];
  ((e.lastReport = {
    week: e.week,
    money: Math.round(e.money - e.reportBase.money),
    lines: i.slice(-12),
    acts: Object.values(e.acts).map((t) => ({
      id: t.id,
      name: t.name,
      fame: $t(t.fame - (e.reportBase.fame[t.id] ?? t.fame)),
      tension: Math.round(t.tension),
      progress: t.recording
        ? Math.min(100, Math.round(t.recording.progress))
        : null,
    })),
  }),
    (e.weekNews = []),
    (e.careTokens = 3));
  for (let t of Object.values(e.members)) t.caredThisWeek = [];
  return (
    e.week >= 52 ? (e.yearOver = !0) : e.week++,
    (e.reportBase = {
      money: e.money,
      fame: Object.fromEntries(
        Object.values(e.acts).map((e) => [e.id, e.fame]),
      ),
    }),
    L(e, t),
    n
  );
}
function Zn(e, t, n) {
  for (let r of Object.values(e.acts)) {
    let i = z(e, r);
    if (!i.length) continue;
    let a = r.atCamp ? 3 : r.schedule.filter((e) => e === `rest`).length;
    for (let e = 0; e < i.length; e++)
      for (let n = e + 1; n < i.length; n++) {
        let o = i[e],
          s = i[n],
          c = a * 0.15 - 0.4 + (t.next() - 0.5) * 2;
        ((o.trait === `wild` || s.trait === `wild`) && (c -= 0.6),
          o.romanceWith === s.id && (c += 3),
          r.leadId && (r.leadId === o.id || r.leadId === s.id) && (c -= 0.5),
          kn(r, o.id, s.id, c));
      }
    let o = i.reduce((e, t) => e + t.fame, 0) / i.length;
    for (let a of i) {
      r.leadId &&
        (a.id === r.leadId
          ? (a.fame += 0.5)
          : (a.resentment = F(a.resentment + 0.5)));
      let i =
        0.3 +
        (a.fame - o) * 0.12 +
        a.resentment * 0.035 +
        (a.needs.control < 35 ? 1.5 : 0) +
        r.tension * 0.02 +
        +(a.id === r.leadId);
      (a.resentment < 10 && a.needs.control > 60 && (i -= 1.2),
        (a.solo = F(a.solo + i)),
        a.solo >= 100 && a.outWeeks <= 0
          ? Mn(e, a, t, n)
          : a.solo >= 70 &&
            !a.soloAsked &&
            ((a.soloAsked = !0),
            (a.traitKnown = !0),
            U(e, {
              title: `${a.name} is thinking of going solo`,
              body: `A rival label has been in their ear. Group tension in ${r.name} is at ${Math.round(r.tension)}.`,
              data: { member: a.id },
              choices: [
                { label: `Give them the lead`, effect: `solo_lead` },
                {
                  label: `Promise a solo record next year`,
                  effect: `solo_promise`,
                },
                {
                  label: `Remind them of their contract`,
                  effect: `solo_contract`,
                },
                {
                  label: `Let them go (take the buyout)`,
                  effect: `solo_release`,
                },
              ],
            })));
    }
    if (
      ((r.tension = jn(e, r)), r.tension > 75 && t.chance(0.15) && i.length > 1)
    ) {
      let e = t.pick(i),
        a = t.pick(i.filter((t) => t.id !== e.id));
      (kn(r, e.id, a.id, -10),
        (e.stress = F(e.stress + 8)),
        (a.stress = F(a.stress + 8)),
        (r.fame = F(r.fame + 1)),
        n.push(
          `${e.name} and ${a.name} had a row in rehearsal. It's on video.`,
        ));
    }
  }
}
function Qn(e, t) {
  if (t.chance(0.3)) {
    let n = Object.values(e.acts).filter((e) => e.memberIds.length);
    if (n.length) {
      let r = t.pick(n),
        i = t.pick(N.brands),
        a =
          Math.round((t.int(i.fee[0], i.fee[1]) * (0.6 + r.fame / 60)) / 500) *
          500,
        o = i.demands.map((e) => ({ ...e, on: !0 })),
        s = {
          id: R(e, `b`),
          brand: i.brand,
          tier: i.tier,
          fee: a,
          weeks: 12,
          demand: ``,
          authenticityHit: 0,
          controlHit: 0,
          actId: r.id,
          demands: o,
          round: 0,
          patience: t.int(2, 4),
          reservation: Math.round(a * (1.2 + t.next() * 0.45)),
          lastCounter: a,
          status: `open`,
        };
      (e.brandOffers.push(s),
        (e.brandOffers = e.brandOffers.filter((e) => e.status !== `walked`)),
        e.brandOffers.length > 4 && e.brandOffers.shift());
    }
  }
  if (e.week % 6 == 0) {
    for (let n = 0; n < 3; n++) e.auditionPool.push(rn(e, t, t.int(6, 15)));
    e.auditionPool.length > 12 &&
      e.auditionPool.splice(0, e.auditionPool.length - 12);
  }
}
function $n(e, t) {
  let n = Object.values(e.members).filter((e) => e.outWeeks <= 0),
    r = n.filter((e) => e.contract.romanceBan && !e.romanceWith && e.actId);
  if (r.length >= 2 && t.chance(0.07)) {
    let n = t.pick(r),
      i =
        r.find((e) => e.id !== n.id && e.actId === n.actId) ??
        r.find((e) => e.id !== n.id);
    ((n.romanceWith = i.id),
      (i.romanceWith = n.id),
      (n.romanceHeat = i.romanceHeat = t.int(3, 6)),
      (n.stress = F(n.stress - 10)),
      (i.stress = F(i.stress - 10)),
      U(e, {
        title: `Your PR office hears things`,
        body: `${n.name} and ${i.name} are seeing each other. Their contracts forbid it. It'll leak in a few weeks.`,
        data: { member: n.id, member2: i.id },
        choices: [
          { label: `Let them go public`, effect: `romance_public` },
          { label: `Enforce the clause`, effect: `romance_enforce` },
          { label: `Bury it (£5k)`, effect: `romance_bury` },
        ],
      }));
  }
  let i = n.filter((e) => en(e) >= 2 && e.stress > 55 && !e.roleChangeAsked);
  if (i.length && t.chance(0.35)) {
    let n = t.pick(i);
    ((n.roleChangeAsked = !0), (n.traitKnown = !0));
    let r = Object.keys(N.roles).find((e) => N.roles[e].fits === n.trait);
    U(e, {
      title: `${n.name} wants a word`,
      body: `"I'm not ${N.roles[n.role].name.toLowerCase()}. I never was. Can I be ${N.roles[r].name.toLowerCase()}?"`,
      data: { member: n.id },
      choices: [
        { label: `Yes, rebrand them`, effect: `role_accept` },
        { label: `No. The fans love it.`, effect: `role_refuse` },
      ],
    });
  }
  let a = n.filter((e) => e.needs.family < 25);
  if (a.length && t.chance(0.4)) {
    let n = t.pick(a);
    U(e, {
      title: `${n.name} is homesick`,
      body: `They haven't seen family in weeks. They want one week at home.`,
      data: { member: n.id },
      choices: [
        { label: `Send them home`, effect: `home_yes` },
        { label: `Not now`, effect: `home_no` },
      ],
    });
  }
  let o = n.filter((e) => e.fame > 8);
  if (o.length && t.chance(0.05)) {
    let n = o.sort((e, t) => t.fame - e.fame)[0],
      r = t.pick(e.rivals),
      i = Math.round((2e4 + n.fame * 2500) / 1e3) * 1e3;
    U(e, {
      title: `Bid for ${n.name}`,
      body: `${r.manager} offers £${i.toLocaleString()} for ${n.name}.`,
      data: { member: n.id, fee: i, rival: r.name },
      choices: [
        { label: `Sell`, effect: `poach_sell` },
        { label: `Refuse`, effect: `poach_refuse` },
        { label: `Refuse, raise their wage`, effect: `poach_raise` },
      ],
    });
  }
}
function er(e) {
  let t = Object.values(e.members),
    n = {};
  for (let t of e.ledger) n[t.payee] = (n[t.payee] ?? 0) + t.amount;
  let r = e.ledger
      .filter((e) => e.amount > 0)
      .reduce((e, t) => e + t.amount, 0),
    i = -(n.members ?? 0),
    a = new Set(
      e.chartHistory
        .filter((e) => e.top[0]?.owner === `player`)
        .map((e) => e.top[0].songId),
    ).size;
  return {
    money: Math.round(e.money),
    labelIncome: Math.round(r),
    memberPaid: Math.round(i),
    memberShare: r ? i / r : 0,
    avgResentment: t.length
      ? t.reduce((e, t) => e + t.resentment, 0) / t.length
      : 0,
    breakdowns: e.log.filter((e) => e.includes(`broke down`)).length,
    no1s: a,
    christmas: e.christmasNo1,
    wouldReunite: t.filter((e) => e.resentment < 40).length,
    members: t.length,
  };
}
function tr(e, t, n) {
  let r = e.members[t];
  r &&
    (n
      ? ((r.handSpot = n),
        (r.handUntil = Bn(e) + 3),
        (r.where = n),
        (r.doing = `Put here by your hand`))
      : ((r.handUntil = 0), (r.handSpot = null)));
}
var nr = 64,
  rr = 32,
  W = 26,
  ir = [16736162, 5428991, 16765503],
  ar = {
    sleep: `💤`,
    food: `🍔`,
    privacy: `🙈`,
    family: `🏠`,
    recognition: `⭐`,
    control: `✋`,
  };
function or(e, t) {
  let n = Math.min(255, ((e >> 16) & 255) * t),
    r = Math.min(255, ((e >> 8) & 255) * t),
    i = Math.min(255, (e & 255) * t);
  return (n << 16) | (r << 8) | i;
}
var sr = (e) => parseInt(e.slice(1), 16);
function cr(e) {
  let t = e.toLowerCase();
  return t.includes(`rehears`)
    ? { glyph: `★`, colour: 16736162 }
    : t.includes(`record`) || t.includes(`practis`)
      ? { glyph: `♪`, colour: 16765503 }
      : t.includes(`press`)
        ? { glyph: `✦`, colour: 16777215 }
        : t.includes(`sleep`) ||
            t.includes(`nap`) ||
            t.includes(`rest`) ||
            t.includes(`sick`)
          ? { glyph: `z`, colour: 5428991 }
          : t.includes(`eat`)
            ? { glyph: `🍴`, colour: 16777215 }
            : t.includes(`phon`)
              ? { glyph: `📱`, colour: 16777215 }
              : t.includes(`hanging`) || t.includes(`somewhere with`)
                ? { glyph: `💬`, colour: 16777215 }
                : t.includes(`alone, staring`)
                  ? { glyph: `…`, colour: 11116496 }
                  : t.includes(`fans`) || t.includes(`signing`)
                    ? { glyph: `✍`, colour: 16777215 }
                    : t.includes(`pay`)
                      ? { glyph: `£`, colour: 6029211 }
                      : null;
}
var lr = class e {
    app = new Ee();
    world = new y();
    floor = new y();
    roomsLayer = new y();
    ghost = new T();
    tokens = new y();
    fx = new y();
    night = new T();
    crowd = new y();
    tokenMap = new Map();
    particles = [];
    state;
    buildType = null;
    speed = 1;
    onPlace = () => {};
    onPickMember = () => {};
    onDrop = () => {};
    onSlap = () => {};
    fxClock = 0;
    drag = null;
    lastTap = { id: ``, t: 0 };
    async init(e) {
      (await this.app.init({
        resizeTo: e,
        background: `#1d1733`,
        antialias: !0,
      }),
        e.appendChild(this.app.canvas),
        (this.tokens.sortableChildren = !0),
        this.world.addChild(
          this.floor,
          this.roomsLayer,
          this.crowd,
          this.ghost,
          this.tokens,
          this.fx,
        ),
        this.app.stage.addChild(this.world, this.night),
        (this.app.stage.eventMode = `static`),
        (this.app.stage.hitArea = this.app.screen),
        this.app.stage.on(`pointermove`, (e) =>
          this.move(e.global.x, e.global.y),
        ),
        this.app.stage.on(`pointerup`, (e) => this.up(e.global.x, e.global.y)),
        this.app.stage.on(`pointerupoutside`, (e) =>
          this.up(e.global.x, e.global.y),
        ),
        this.app.stage.on(`pointertap`, (e) =>
          this.tap(e.global.x, e.global.y),
        ),
        this.drawFloor(),
        this.fit(),
        this.app.renderer.on(`resize`, () => this.fit()),
        this.app.ticker.add((e) => this.tick(e.deltaMS)));
    }
    fit() {
      let e = (28 * nr) / 2 + 140,
        t = (28 * rr) / 2 + W + 60,
        n = Math.min(
          this.app.screen.width / (e + 20),
          this.app.screen.height / (t + 40),
        );
      (this.world.scale.set(n),
        (this.world.x =
          (this.app.screen.width - e * n) / 2 + ((12 * nr) / 2 + 60) * n),
        (this.world.y = (this.app.screen.height - t * n) / 2 + 56 * n));
    }
    static iso(e, t) {
      return { x: ((e - t) * nr) / 2, y: ((e + t) * rr) / 2 };
    }
    toGridF(e, t) {
      let n = this.world.toLocal({ x: e, y: t });
      return {
        gx: (n.x / (nr / 2) + n.y / (rr / 2)) / 2,
        gy: (n.y / (rr / 2) - n.x / (nr / 2)) / 2,
      };
    }
    toGrid(e, t) {
      let n = this.toGridF(e, t);
      return { gx: Math.floor(n.gx), gy: Math.floor(n.gy) };
    }
    tile(t, n, r, i, a = 2892880) {
      let o = e.iso(n, r),
        s = e.iso(n + 1, r),
        c = e.iso(n + 1, r + 1),
        l = e.iso(n, r + 1);
      t.poly([o.x, o.y, s.x, s.y, c.x, c.y, l.x, l.y])
        .fill(i)
        .stroke({ width: 1, color: a });
    }
    pad(t, n, r, i, a, o) {
      let s = e.iso(n, r),
        c = e.iso(n + i, r),
        l = e.iso(n + i, r + a),
        u = e.iso(n, r + a);
      t.poly([s.x, s.y, c.x, c.y, l.x, l.y, u.x, u.y])
        .fill(o)
        .stroke({ width: 2, color: 1906483 });
    }
    label(t, n, r, i = 1906483) {
      let a = new St({
          text: t,
          style: {
            fontFamily: `Arial Black, Arial`,
            fontSize: 10,
            fill: i,
            align: `center`,
          },
        }),
        o = e.iso(n, r);
      (a.anchor.set(0.5), a.position.set(o.x, o.y), this.floor.addChild(a));
    }
    static VAN = { gx: 16.2, gy: 5, w: 1.8, h: 2.5 };
    static OFFICE = { gx: 16.2, gy: 8, w: 1.8, h: 2 };
    static GATE = { gx: 2, gy: 12.2, w: 4, h: 1.8 };
    drawFloor() {
      let t = new T();
      for (let e = 0; e < 12; e++)
        for (let n = 0; n < 16; n++)
          this.tile(t, n, e, (n + e) % 2 ? 3813728 : 3418968);
      let n = e.iso(0, 0),
        r = e.iso(16, 0),
        i = e.iso(0, 12);
      (t
        .poly([n.x, n.y, r.x, r.y, r.x, r.y - W * 1.6, n.x, n.y - W * 1.6])
        .fill(4865914),
        t
          .poly([n.x, n.y, i.x, i.y, i.x, i.y - W * 1.6, n.x, n.y - W * 1.6])
          .fill(4142441));
      let a = e.VAN,
        o = e.OFFICE,
        s = e.GATE;
      (this.pad(t, a.gx, a.gy, a.w, a.h, 6029211),
        this.pad(t, o.gx, o.gy, o.w, o.h, 16765503),
        this.pad(t, s.gx, s.gy, s.w, s.h, 11116496),
        this.floor.addChild(t),
        this.label(
          `VAN BAY
gigs · camp
nights out`,
          a.gx + a.w / 2,
          a.gy + a.h / 2,
        ),
        this.label(
          `OFFICE
payday`,
          o.gx + o.w / 2,
          o.gy + o.h / 2,
        ),
        this.label(
          `FRONT GATE
fans · press`,
          s.gx + s.w / 2,
          s.gy + s.h / 2,
        ));
    }
    render(e) {
      ((this.state = e),
        this.buildType || this.ghost.clear(),
        this.roomsLayer.removeChildren().forEach((e) => e.destroy()));
      for (let t of [...e.rooms].sort((e, t) => e.x + e.y - (t.x + t.y)))
        this.roomsLayer.addChild(this.drawRoom(t));
      (this.syncTokens(), this.drawCrowd(), this.drawNight());
    }
    drawRoom(t) {
      let n = new y(),
        r = N.rooms[t.type],
        i = sr(r.colour),
        a = new T();
      for (let e = t.y; e < t.y + t.h; e++)
        for (let n = t.x; n < t.x + t.w; n++)
          this.tile(a, n, e, or(i, (n + e) % 2 ? 0.55 : 0.5), or(i, 0.35));
      let o = e.iso(t.x, t.y),
        s = e.iso(t.x + t.w, t.y),
        c = e.iso(t.x, t.y + t.h);
      (a
        .poly([o.x, o.y, s.x, s.y, s.x, s.y - W, o.x, o.y - W])
        .fill(or(i, 0.95)),
        a
          .poly([o.x, o.y, c.x, c.y, c.x, c.y - W, o.x, o.y - W])
          .fill(or(i, 0.75)));
      let l = e.iso(t.x + 0.5, t.y + 0.5);
      (a.rect(l.x - 8, l.y - 14, 16, 14).fill(or(i, 1.2)), n.addChild(a));
      let u = e.iso(t.x + t.w / 2, t.y + t.h / 2),
        d = new St({
          text: r.name.toUpperCase(),
          style: {
            fontFamily: `Arial Black, Arial`,
            fontSize: 11,
            fill: 16777215,
            stroke: { color: 1906483, width: 3 },
          },
        });
      return (
        d.anchor.set(0.5),
        d.position.set(u.x, u.y + 10),
        (d.alpha = 0.8),
        n.addChild(d),
        n
      );
    }
    drawCrowd() {
      this.crowd.removeChildren().forEach((e) => e.destroy());
      let t = Math.max(0, ...Object.values(this.state.acts).map((e) => e.fame)),
        n = Math.min(40, Math.floor(t / 3)),
        r = new T(),
        i = e.GATE;
      for (let t = 0; t < n; t++) {
        let n = e.iso(
          i.gx + (((t * 37) % 100) / 100) * i.w,
          i.gy + i.h + 0.2 + (((t * 53) % 100) / 100) * 1.2,
        );
        (r.circle(n.x, n.y - 8, 3).fill(14209264),
          r
            .rect(n.x - 2.5, n.y - 5, 5, 6)
            .fill([16736162, 5428991, 16765503][t % 3]));
      }
      this.crowd.addChild(r);
    }
    drawNight() {
      let e = this.state.hour % 24,
        t = e >= 22 || e < 6 ? 0.45 : e >= 20 ? 0.2 : e < 8 ? 0.25 : 0;
      (this.night
        .clear()
        .rect(0, 0, this.app.screen.width, this.app.screen.height)
        .fill({ color: 328480, alpha: t }),
        (this.night.eventMode = `none`));
    }
    syncTokens() {
      let e = this.state,
        t = Object.keys(e.acts);
      for (let [t, n] of this.tokenMap)
        e.members[t] ||
          (n.c.destroy({ children: !0 }), this.tokenMap.delete(t));
      for (let n of Object.values(e.members)) {
        let r = this.tokenMap.get(n.id);
        if (!r) {
          let e = new y();
          ((e.eventMode = `static`), (e.cursor = `grab`));
          let t = new y(),
            i = new St({ text: ``, style: { fontSize: 14 } });
          (i.anchor.set(0.5, 1), i.position.set(0, -42), e.addChild(t, i));
          let a = this.spotPoint(n.where, n.id);
          r = {
            c: e,
            body: t,
            bubble: i,
            m: n,
            tx: a.x,
            ty: a.y,
            x: a.x,
            y: a.y,
            spot: n.where,
            dragging: !1,
            shake: 0,
          };
          let o = r;
          (e.on(`pointerdown`, (e) => {
            this.buildType ||
              (e.stopPropagation(),
              (this.drag = {
                tk: o,
                moved: !1,
                sx: e.global.x,
                sy: e.global.y,
              }));
          }),
            this.tokens.addChild(e),
            this.tokenMap.set(n.id, r));
        }
        if (((r.m = n), r.spot !== n.where && !r.dragging)) {
          let e = this.spotPoint(n.where, n.id);
          ((r.tx = e.x), (r.ty = e.y), (r.spot = n.where));
        }
        let i = ir[Math.max(0, t.indexOf(n.actId ?? ``))] ?? 16777215;
        r.body.removeChildren().forEach((e) => e.destroy());
        let a = new T();
        (a.ellipse(0, 0, 9, 4).fill({ color: 0, alpha: 0.35 }),
          a
            .roundRect(-7, -26, 14, 24, 6)
            .fill(n.outWeeks > 0 ? 7829367 : i)
            .stroke({ width: 2, color: 1906483 }));
        let o = n.actId && e.acts[n.actId]?.leadId === n.id;
        a.circle(0, -31, 7)
          .fill(16044981)
          .stroke({ width: o ? 3 : 2, color: o ? 16765503 : 1906483 });
        let s = 100 - n.stress;
        (s > 55
          ? a
              .arc(0, -30, 3, 0.2, Math.PI - 0.2)
              .stroke({ width: 1.5, color: 1906483 })
          : s > 30
            ? a
                .moveTo(-3, -28)
                .lineTo(3, -28)
                .stroke({ width: 1.5, color: 1906483 })
            : a
                .arc(0, -25, 3, Math.PI + 0.3, -0.3)
                .stroke({ width: 1.5, color: 1906483 }),
          r.body.addChild(a));
        let c = new St({
          text: n.name.split(` `)[0],
          style: {
            fontFamily: `Arial`,
            fontSize: 9,
            fill: 16777215,
            stroke: { color: 1906483, width: 3 },
          },
        });
        if (
          (c.anchor.set(0.5, 0),
          c.position.set(0, 3),
          r.body.addChild(c),
          (r.ghost = void 0),
          (n.split ?? 0) > 50)
        ) {
          let e = new y(),
            t = new T();
          (t
            .roundRect(-7, -26, 14, 24, 6)
            .fill({ color: i, alpha: 0.9 })
            .stroke({ width: 1, color: 16777215 }),
            t.circle(0, -31, 7).fill({ color: 16770031, alpha: 0.9 }),
            t
              .arc(0, -30, 3.5, 0.1, Math.PI - 0.1)
              .stroke({ width: 1.5, color: 1906483 }),
            e.addChild(t));
          let a = new St({
            text: (N.roles[n.role]?.name ?? ``).toUpperCase(),
            style: { fontFamily: `Arial`, fontSize: 7, fill: 16751823 },
          });
          (a.anchor.set(0.5, 0),
            a.position.set(0, 3),
            e.addChild(a),
            e.position.set(18, -2),
            r.body.addChild(e),
            (r.ghost = e));
        }
        let l = Object.keys(n.needs).sort((e, t) => n.needs[e] - n.needs[t])[0];
        r.bubble.text =
          n.outWeeks > 0
            ? `🤒`
            : n.solo >= 70
              ? `🎤`
              : n.needs[l] < 30
                ? ar[l]
                : n.stress > 80
                  ? `💢`
                  : ``;
      }
    }
    spotPoint(t, n) {
      let r =
        [...(n + t)].reduce(
          (e, t) => Math.imul(e ^ t.charCodeAt(0), 2654435761),
          2166136261,
        ) >>> 0;
      ((r ^= r >>> 15), (r = Math.imul(r, 2246822519) >>> 0), (r ^= r >>> 13));
      let i = (r % 1e3) / 1e3,
        a = ((r >>> 10) % 1e3) / 1e3,
        o = (t) =>
          e.iso(t.gx + 0.3 + i * (t.w - 0.6), t.gy + 0.3 + a * (t.h - 0.6));
      if (t === `out`) return o(e.VAN);
      if (t === `office`) return o(e.OFFICE);
      if (t === `gate`) return o(e.GATE);
      if (t === `corridor`) return e.iso(6 + i * 4, 10.6 + a * 1);
      let s = this.state.rooms.find((e) => e.type === t);
      return s
        ? e.iso(s.x + 0.5 + i * (s.w - 1), s.y + 0.6 + a * (s.h - 1.1))
        : e.iso(6 + i * 4, 10.6 + a * 1);
    }
    popup(e, t, n, r, i = 14) {
      let a = new St({
        text: n,
        style: {
          fontFamily: `Arial Black, Arial`,
          fontSize: i,
          fill: r,
          stroke: { color: 1906483, width: 3 },
        },
      });
      (a.anchor.set(0.5),
        a.position.set(e, t),
        this.fx.addChild(a),
        this.particles.push({ t: a, vy: -0.03, life: 0, max: 1100 }));
    }
    tick(e) {
      if (!this.state) return;
      this.fxClock += e;
      let t = this.fxClock > 450 && this.speed > 0;
      t && (this.fxClock = 0);
      let n = performance.now();
      for (let r of this.tokenMap.values()) {
        if (!r.dragging) {
          let t = r.tx - r.x,
            n = r.ty - r.y,
            i = Math.hypot(t, n),
            a = (0.05 + 0.04 * this.speed) * e;
          i > a
            ? ((r.x += (t / i) * a), (r.y += (n / i) * a))
            : ((r.x = r.tx), (r.y = r.ty));
        }
        let i = Math.hypot(r.tx - r.x, r.ty - r.y) < 1,
          a = r.m.doing.toLowerCase();
        ((r.c.x = r.x + (r.shake > 0 ? Math.sin(n / 20) * 4 : 0)),
          (r.c.y = r.y),
          (r.c.zIndex = r.y),
          r.shake > 0 && (r.shake -= e),
          (r.c.alpha = r.m.where === `out` && i ? 0.3 : 1));
        let o = 0,
          s = 0;
        if (
          (r.dragging
            ? ((o = 14), (s = Math.sin(n / 120) * 0.4))
            : i
              ? a.includes(`rehears`)
                ? ((o = Math.abs(Math.sin(n / 110 + r.x)) * 7),
                  (s = Math.sin(n / 160 + r.y) * 0.25))
                : a.includes(`record`) || a.includes(`practis`)
                  ? (s = Math.sin(n / 300 + r.x) * 0.12)
                  : a.includes(`press`) || a.includes(`signing`)
                    ? (o = Math.sin(n / 200 + r.x) * 1.5)
                    : a.includes(`sleep`) || a.includes(`nap`)
                      ? (s = 1.2)
                      : a.includes(`alone, staring`) && (s = -0.15)
              : (o = Math.abs(Math.sin(n / 80)) * 2),
          r.ghost &&
            ((r.ghost.alpha = 0.15 + 0.3 * Math.abs(Math.sin(n / 170 + r.x))),
            (r.ghost.x = 18 + Math.sin(n / 90) * 1.5)),
          (r.body.y = -o),
          (r.body.rotation = s),
          (r.bubble.y = -42 - o + Math.sin(n / 400 + r.x) * 2),
          t && i && !r.dragging && r.m.where !== `out` && Math.random() < 0.35)
        ) {
          let e = cr(r.m.doing);
          (e &&
            this.popup(
              r.x + (Math.random() - 0.5) * 16,
              r.y - 46,
              e.glyph,
              e.colour,
              15,
            ),
            a.includes(`press`) &&
              Math.random() < 0.5 &&
              this.flash(r.x, r.y - 20));
        }
      }
      for (let t = this.particles.length - 1; t >= 0; t--) {
        let n = this.particles[t];
        ((n.life += e),
          (n.t.y += n.vy * e),
          (n.t.alpha = 1 - n.life / n.max),
          n.life >= n.max && (n.t.destroy(), this.particles.splice(t, 1)));
      }
    }
    flash(e, t) {
      let n = new T();
      (n.star(0, 0, 8, 14, 5).fill({ color: 16777215, alpha: 0.9 }),
        n.position.set(e + (Math.random() - 0.5) * 30, t - Math.random() * 20),
        this.fx.addChild(n),
        setTimeout(() => n.destroy(), 120));
    }
    slapFx(e) {
      let t = this.tokenMap.get(e);
      t && ((t.shake = 400), this.popup(t.x, t.y - 50, `SLAP`, 16731501, 18));
    }
    spotAt(t, n) {
      let { gx: r, gy: i } = this.toGridF(t, n);
      if (
        ((e) => r >= e.gx && r <= e.gx + e.w && i >= e.gy && i <= e.gy + e.h)(
          e.GATE,
        )
      )
        return `gate`;
      let a = this.state.rooms.find(
        (e) => r >= e.x && r < e.x + e.w && i >= e.y && i < e.y + e.h,
      );
      return a ? a.type : null;
    }
    move(e, t) {
      if (this.drag) {
        let n = this.drag;
        if (
          (Math.hypot(e - n.sx, t - n.sy) > 6 &&
            ((n.moved = !0),
            (n.tk.dragging = !0),
            (n.tk.c.cursor = `grabbing`)),
          n.moved)
        ) {
          let r = this.world.toLocal({ x: e, y: t });
          ((n.tk.x = r.x), (n.tk.y = r.y + 20));
        }
        return;
      }
      if ((this.ghost.clear(), !this.buildType || !this.state)) return;
      let { gx: n, gy: r } = this.toGrid(e, t),
        { w: i, h: a } = N.rooms[this.buildType],
        o = cn(this.state, this.buildType, n, r);
      for (let e = r; e < r + a; e++)
        for (let t = n; t < n + i; t++)
          t < 0 ||
            e < 0 ||
            t >= 16 ||
            e >= 12 ||
            this.tile(this.ghost, t, e, o ? 6029211 : 16731501, 16777215);
      this.ghost.alpha = 0.55;
    }
    up(e, t) {
      let n = this.drag;
      if (!n) return;
      if (((this.drag = null), (n.tk.c.cursor = `grab`), !n.moved)) {
        let e = performance.now();
        this.lastTap.id === n.tk.m.id && e - this.lastTap.t < 350
          ? (this.onSlap(n.tk.m.id), (this.lastTap.id = ``))
          : ((this.lastTap = { id: n.tk.m.id, t: e }),
            this.onPickMember(n.tk.m.id));
        return;
      }
      n.tk.dragging = !1;
      let r = this.spotAt(e, t);
      if ((this.onDrop(n.tk.m.id, r), r)) {
        let e = this.spotPoint(r, n.tk.m.id);
        ((n.tk.tx = e.x), (n.tk.ty = e.y), (n.tk.spot = r));
      }
    }
    tap(e, t) {
      if (!this.buildType) return;
      let { gx: n, gy: r } = this.toGrid(e, t);
      this.onPlace(this.buildType, n, r);
    }
  },
  G = (e) =>
    e.replace(
      /[&<>"]/g,
      (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e],
    ),
  ur = [`#ff5fa2`, `#52d6ff`, `#ffd23f`];
function dr(e, t, n, r) {
  let i = e.acts[t.actId],
    a = M[t.venue],
    o = ur[Math.max(0, Object.keys(e.acts).indexOf(i.id))] ?? `#fff`,
    s = B(e, i),
    c = [
      ...new Set([
        ...e.releases
          .filter((e) => e.owner === `player` && e.actId === i.id)
          .map((e) => e.songId),
        ...i.songIds,
      ]),
    ],
    l = i.brandIds.length > 0,
    u = () =>
      `<div class="performers">${s.map((e) => `<div class="perf" id="pf-${e.id}" style="--c:${o}"><div class="head"></div><div class="body"></div><div class="nm">${G(e.name.split(` `)[0])}${t.prep?.leadId === e.id ? ` ★` : ``}</div></div>`).join(``)}</div>`,
    d = (e = 34) =>
      `<div class="crowd">${Array.from({ length: e }, (e, t) => `<i style="animation-delay:${(t * 137) % 900}ms"></i>`).join(``)}</div>`,
    f = (e) => {
      ((n.innerHTML = `<div class="stage stage-${t.venue}"><div class="scenery"></div>${u()}${d()}<div class="ghostfan" hidden></div></div><div class="mside">${e}</div>`),
        (n.hidden = !1));
    },
    p = (e, t, n) =>
      `<select id="${e}">${t.map(([e, t]) => `<option value="${e}" ${e === n ? `selected` : ``}>${G(t)}</option>`).join(``)}</select>`;
  (f(`<div class="mtitle">MATCH DAY</div><h3>${G(a.name)}</h3><div class="muted">${G(a.blurb)}</div>
    <h4>${G(i.name)} · fame ${Math.round(i.fame)}</h4>
    <div class="prep">
      <label>Lead ${p(`mp-lead`, [[``, `Shared vocals`], ...s.map((e) => [e.id, `${e.name}${e.stress > 70 ? ` (stressed)` : e.needs.sleep < 30 ? ` (exhausted)` : ``}`])], i.leadId ?? ``)}</label>
      <label>Song ${p(`mp-song`, c.length ? c.map((t) => [t, `${e.songs[t].title} (hook ${e.songs[t].hook}, vox ${e.songs[t].vocalDemand}, dance ${e.songs[t].danceDemand})`]) : [[``, `No song: a cover`]], c[0] ?? ``)}</label>
      <label>Outfit ${p(`mp-outfit`, [[`safe`, `Safe: matching tracksuits`], [`edgy`, `Edgy: the wild one shines, the shy one suffers`], ...(l ? [[`brand`, `Brand kit: sponsor bonus, authenticity hit`]] : [])], `safe`)}</label>
      <label>Team talk ${p(
        `mp-talk`,
        [
          [`calm`, `Calm: fewer mistakes`],
          [`hype`, `Hype them up: higher ceiling, more stress`],
          [
            `threat`,
            `Threaten them: sharp first half, fades, breeds resentment`,
          ],
        ],
        `calm`,
      )}</label>
    </div>
    <div class="muted">${s.map((e) => `${G(e.name.split(` `)[0])}: ${e.doing ?? ``}${e.needs.sleep < 30 ? ` · exhausted` : ``}${(e.split ?? 0) > 60 ? ` · <span style="color:var(--pink)">not quite themselves</span>` : ``}`).join(`<br>`)}</div>
    <button class="big" id="mp-go">Go on stage</button>`),
    n.querySelector(`#mp-go`).addEventListener(`click`, () => {
      let r = (e) => n.querySelector(e).value;
      (Bt(e, t.id, {
        leadId: r(`#mp-lead`) || null,
        songId: r(`#mp-song`) || null,
        outfit: r(`#mp-outfit`),
        talk: r(`#mp-talk`),
      }),
        m(0));
    }));
  function m(e) {
    f(
      `<div class="mtitle">LIVE · ${G(a.name)}</div><div class="meter"><i id="mm"></i><span id="mmv"></span></div><div class="feed" id="feed"></div><div id="mctl"></div>`,
    );
    let n = t.beats,
      r = 0,
      i = 50;
    for (; r < e; r++) i = h(i + n[r].delta);
    for (let t = 0; t < e; t++) _(n[t], !1);
    g(i);
    let o = () => {
      if (r >= n.length) {
        v();
        return;
      }
      let e = n[r++];
      ((i = h(i + e.delta)),
        _(e, !0),
        g(i),
        setTimeout(o, e.tag === `event` ? 1700 : 1150));
    };
    setTimeout(o, 600);
  }
  function h(e) {
    return Math.max(0, Math.min(100, e));
  }
  function g(e) {
    let t = n.querySelector(`#mm`);
    t &&
      ((t.style.width = e + `%`),
      (t.style.background =
        e >= 70 ? `var(--green)` : e >= 45 ? `var(--gold)` : `var(--red)`));
    let r = n.querySelector(`#mmv`);
    (r && (r.textContent = `Crowd ` + Math.round(e)),
      n.querySelector(`.stage`)?.style.setProperty(`--hype`, String(e / 100)));
  }
  function _(e, t) {
    let r = n.querySelector(`#feed`);
    if (!r) return;
    let i = a.beats.includes(e.text) || Tt.includes(e.text);
    if (
      (r.insertAdjacentHTML(
        `beforeend`,
        `<div class="beat ${e.tag} ${i ? `hdr` : ``} ${t ? `in` : ``}">${G(e.text)}<span>${e.delta > 0 ? `+` : ``}${e.delta}</span></div>`,
      ),
      (r.scrollTop = r.scrollHeight),
      e.member)
    ) {
      let t = n.querySelector(`#pf-` + e.member);
      if (
        (t &&
          (t.classList.remove(`hit`, `miss`, `freeze`),
          t.offsetWidth,
          t.classList.add(
            e.tag === `good` ? `hit` : e.tag === `event` ? `freeze` : `miss`,
          )),
        e.tag === `event`)
      ) {
        let e = n.querySelector(`.ghostfan`);
        ((e.hidden = !1),
          e.style.setProperty(`--c`, o),
          setTimeout(() => (e.hidden = !0), 2200));
      }
    }
  }
  function v() {
    let r = zt(e, t),
      i = n.querySelector(`#mctl`);
    ((i.innerHTML = `<div class="ht"><b>${G(r.question)}</b>${r.options.map((e) => `<button data-ht="${G(e.key)}">${G(e.label)}<small>${G(e.hint)}</small></button>`).join(``)}</div>`),
      i.querySelectorAll(`[data-ht]`).forEach((n) =>
        n.addEventListener(`click`, () => {
          let r = t.beats.length;
          (Vt(e, t.id, n.dataset.ht), (i.innerHTML = ``), y(r));
        }),
      ));
  }
  function y(e) {
    let n = t.beats,
      r = e,
      i = 50;
    for (let t = 0; t < e; t++) i = h(i + n[t].delta);
    let a = () => {
      if (r >= n.length) {
        setTimeout(b, 900);
        return;
      }
      let e = n[r++];
      ((i = h(i + e.delta)),
        _(e, !0),
        g(i),
        setTimeout(a, e.tag === `event` ? 1700 : 1150));
    };
    a();
  }
  function b() {
    let e = n.querySelector(`#mctl`);
    ((e.innerHTML = `<div class="grade g-${t.grade}">${t.grade}</div>${(t.results ?? []).map((e) => `<div class="res">${G(e)}</div>`).join(``)}<button class="big" id="mp-done">Back to the building</button>`),
      n
        .querySelector(`.stage`)
        ?.classList.add(
          t.grade === `S` || t.grade === `A`
            ? `win`
            : t.grade === `F`
              ? `lose`
              : `ok`,
        ),
      e.querySelector(`#mp-done`).addEventListener(`click`, () => {
        ((n.hidden = !0), (n.innerHTML = ``), r());
      }));
  }
}
var fr = {
    Bubblegum: `bright bubblegum pop with glossy synths, handclaps and a sing-along hook`,
    Ballad: `big piano power ballad with a string pad and a final-chorus key change`,
    "Dance-pop": `four-to-the-floor dance-pop with a bouncy bassline and stacked vocal harmonies`,
    "R&B-lite": `smooth swung R&B-pop with a laid-back beat and silky harmonies`,
    "Pop-punk": `upbeat pop-punk with chugging guitars, live drums and a shout-along chorus`,
    Eurodance: `Eurodance with rave stabs, a pounding kick and a soaring anthemic chorus`,
  },
  pr = [`euphoric`, `heartbroken`, `cheeky`, `defiant`, `dreamy`, `desperate`],
  mr = {
    "late 90s": `late-1990s`,
    "early 2000s": `early-2000s`,
    "mid 2000s": `mid-2000s`,
  },
  hr = {
    "boy band": `sung by a boy band: a bright male lead with group harmonies on the chorus`,
    "girl band": `sung by a girl group: a powerful female lead with tight group harmonies`,
    "mixed group": `sung by a mixed pop group trading male and female lead lines`,
    "rap middle eight": `sung by a pop group, with a short rapped middle eight`,
  },
  gr =
    /\b(style of|sounds? like|in the vein|cover of|remix of|feat\.?|featuring|lyrics|spice girls|take that|westlife|boyzone|s club|steps|atomic kitten|girls aloud|sugababes|blue|five|5ive|one direction|little mix|nsync|backstreet|britney|madonna|beyonce|taylor swift|kylie|robbie williams|abba|beatles|bts|blackpink)\b/i;
function _r(e) {
  if (!e.genre || !(e.genre in fr)) return `Pick a genre.`;
  if (!e.mood || !pr.includes(e.mood)) return `Pick a mood.`;
  if (!e.era || !(e.era in mr)) return `Pick an era.`;
  if (!e.voice || !(e.voice in hr)) return `Pick a voice.`;
  let t = Number(e.bpm);
  if (!Number.isFinite(t) || t < 60 || t > 180)
    return `Tempo must be 60 to 180 BPM.`;
  let n = (e.subject ?? ``).trim();
  return n.length < 3 || n.length > 140
    ? `Say what it is about in 3 to 140 characters.`
    : /[<>{}\[\]\\]/.test(n)
      ? `Plain words only, please.`
      : gr.test(n)
        ? `No real artists, songs or lyrics: describe the subject in your own words.`
        : null;
}
function vr(e) {
  let t = e.subject.trim().replace(/\s+/g, ` `);
  return `An original ${mr[e.era]} UK manufactured-pop song: ${fr[e.genre]}. The mood is ${e.mood}. It is about ${t}. ${hr[e.voice][0].toUpperCase()}${hr[e.voice].slice(1)}. ${Math.round(e.bpm)} BPM, verse-chorus structure, radio-ready chorus, polished commercial production.`;
}
var K = (e) =>
    e.replace(
      /[&<>"]/g,
      (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e],
    ),
  yr = `/.netlify/functions`,
  br = new Set();
function xr(e, t = `boy band`) {
  return (
    e.style ?? {
      genre: e.genre in fr ? e.genre : `Bubblegum`,
      mood: `euphoric`,
      era: `late 90s`,
      voice: t,
      bpm: 118,
      subject: ``,
    }
  );
}
function Sr(e) {
  let t = e.demo;
  return t
    ? t.status === `done`
      ? `<div class="demo"><span>♪ ${K(e.title)}</span><audio controls preload="none" src="${yr}/song-audio?id=${t.id}"></audio><span class="muted" title="${K(t.provenance ?? ``)}">AI-generated · C2PA signed</span></div>`
      : t.status === `error` ||
          t.status === `rejected` ||
          t.status === `limited` ||
          t.status === `unavailable`
        ? `<div class="muted demo-err">Demo for "${K(e.title)}": ${K(t.reason ?? t.status)}</div>`
        : `<div class="muted">♪ "${K(e.title)}" is in the studio (${K(t.status)})… about a minute or two.</div>`
    : ``;
}
var Cr = (e, t, n) =>
  `<select id="${e}">${t.map((e) => `<option ${e === n ? `selected` : ``}>${K(e)}</option>`).join(``)}</select>`;
function wr(e, t, n, r, i) {
  let a = xr(t, n),
    o = e.demoCredits ?? 1;
  ((r.innerHTML = `<div class="box desk" style="min-width:560px;max-width:680px">
    <h3>Songwriting desk</h3>
    <div class="muted">Name it and shape it. The writers' room still decides the hook; your choices decide how it sounds.</div>
    <label>Title <input id="dk-title" maxlength="40" value="${K(t.title)}"></label>
    <div class="deskgrid">
      <label>Genre ${Cr(`dk-genre`, Object.keys(fr), a.genre)}</label>
      <label>Mood ${Cr(`dk-mood`, [...pr], a.mood)}</label>
      <label>Era ${Cr(`dk-era`, Object.keys(mr), a.era)}</label>
      <label>Voice ${Cr(`dk-voice`, Object.keys(hr), a.voice)}</label>
      <label>Tempo <span id="dk-bpmv">${a.bpm}</span> BPM <input id="dk-bpm" type="range" min="60" max="180" value="${a.bpm}"></label>
    </div>
    <label>What's it about? <input id="dk-subj" maxlength="140" placeholder="e.g. missing the last bus home after the school disco" value="${K(a.subject)}"></label>
    <div class="muted">No real artists, song titles or lyrics: the music service doesn't allow them, and the field blocks the obvious ones.</div>
    <details><summary class="muted">What gets sent to the studio</summary><div class="muted" id="dk-prompt"></div></details>
    <div id="dk-msg" class="muted"></div>
    <div class="row" style="margin-top:8px">
      <button id="dk-save">Save</button>
      <button class="big" id="dk-demo" ${o <= 0 ? `disabled` : ``}>Save and record a demo (${o} credit${o === 1 ? `` : `s`} · £500 studio time)</button>
      <button id="dk-close">Close</button>
    </div>
    <div class="muted">You earn a demo credit each time an act comes back from songwriting camp. Demos are about 90 seconds.</div>
  </div>`),
    (r.hidden = !1));
  let s = (e) => r.querySelector(e),
    c = () => ({
      genre: s(`#dk-genre`).value,
      mood: s(`#dk-mood`).value,
      era: s(`#dk-era`).value,
      voice: s(`#dk-voice`).value,
      bpm: Number(s(`#dk-bpm`).value),
      subject: s(`#dk-subj`).value,
    }),
    l = () => {
      let e = c();
      ((s(`#dk-msg`).textContent = ``),
        (s(`#dk-bpmv`).textContent = String(e.bpm)));
      let t = _r(e);
      s(`#dk-prompt`).textContent = t ? `(${t})` : vr(e);
    };
  (r
    .querySelectorAll(`input,select`)
    .forEach((e) => e.addEventListener(`input`, l)),
    l());
  let u = () => {
    let e = s(`#dk-title`).value.trim();
    (e && (t.title = e), (t.style = c()));
  };
  (r.querySelector(`#dk-save`).addEventListener(`click`, () => {
    (u(), (r.hidden = !0), i());
  }),
    r.querySelector(`#dk-close`).addEventListener(`click`, () => {
      ((r.hidden = !0), i());
    }),
    r.querySelector(`#dk-demo`).addEventListener(`click`, async () => {
      let n = _r(c());
      if (n) {
        s(`#dk-msg`).textContent = n;
        return;
      }
      (u(), (s(`#dk-msg`).textContent = `Booking the studio…`));
      let a = await Tr(e, t);
      a ? (s(`#dk-msg`).textContent = a) : ((r.hidden = !0), i());
    }));
}
async function Tr(e, t) {
  let n;
  try {
    n = await fetch(`${yr}/song-start`, {
      method: `POST`,
      headers: { "content-type": `application/json` },
      body: JSON.stringify({ style: t.style }),
    });
  } catch {
    return `Could not reach the studio. Are you offline?`;
  }
  let r = await n.json().catch(() => ({}));
  return r.id
    ? ((e.demoCredits = Math.max(0, (e.demoCredits ?? 1) - 1)),
      H(
        e,
        `Demo session: "${t.title}" (ElevenLabs Music, AI-generated)`,
        -500,
        `staff`,
      ),
      (t.demo = { id: r.id, status: r.status ?? `queued` }),
      null)
    : (r.reason ?? `The studio said no (${n.status}).`);
}
function Er(e, t) {
  for (let n of Object.values(e.songs)) {
    let e = n.demo;
    if (!e || e.status === `done` || e.status === `error` || br.has(e.id))
      continue;
    br.add(e.id);
    let r = async () => {
      try {
        let n = await (await fetch(`${yr}/song-status?id=${e.id}`)).json();
        if (
          (n.status !== e.status &&
            ((e.status = n.status),
            (e.reason = n.reason),
            (e.provenance = n.provenance),
            t()),
          n.status === `done` || n.status === `error` || n.status === `missing`)
        ) {
          br.delete(e.id);
          return;
        }
      } catch {}
      setTimeout(r, 6e3);
    };
    setTimeout(r, 3e3);
  }
}
var Dr = `popmanager-slice-save-v3`,
  q = Ur() ?? sn(),
  Or = `acts`,
  kr = null,
  Ar = {},
  jr = {},
  Mr = null,
  Nr = 0,
  Pr = 1,
  Fr = !0,
  Ir = 0,
  Lr = null,
  Rr = ``,
  J = (e) => document.querySelector(e),
  Y = (e) =>
    (e < 0 ? `-£` : `£`) + Math.abs(Math.round(e)).toLocaleString(`en-GB`),
  X = (e) =>
    e.replace(
      /[&<>"]/g,
      (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e],
    ),
  zr = (e, t) =>
    `<div class="bar"><i style="width:${Math.max(0, Math.min(100, e))}%;background:${t}"></i></div>`,
  Br = (e) => (e < 30 ? `var(--red)` : e < 55 ? `var(--gold)` : `var(--green)`),
  Vr = {
    free: `Free`,
    rehearse: `Rehearse`,
    record: `Record`,
    press: `Press`,
    gig: `Gig`,
    rest: `Rest`,
  },
  Hr = {
    free: `their choice: sleep, eat, phone home, hang out, sneak out`,
    rehearse: `+dance, +stamina, −sleep`,
    record: `song progress, +vocals`,
    press: `+fame, −privacy`,
    gig: `+£, +fans, −sleep, −family`,
    rest: `+sleep, +family, −stress, bonds the group`,
  };
function Ur() {
  try {
    let e = localStorage.getItem(Dr);
    return e ? JSON.parse(e) : null;
  } catch {
    return null;
  }
}
function Wr() {
  try {
    localStorage.setItem(Dr, JSON.stringify(q));
  } catch {}
}
var Z = new lr();
(await Z.init(J(`#academy`)),
  (Z.onPlace = (e, t, n) => {
    let r = ln(q, e, t, n);
    r ? Q(r) : ((Z.buildType = null), $());
  }),
  (Z.onDrop = (e, t) => {
    t
      ? (tr(q, e, t),
        Q(
          `${q.members[e]?.name} put in the ${Gr(t)} for 3 hours. They noticed.`,
        ),
        Zr())
      : Q(`Dropped nowhere useful.`);
  }),
  (Z.onSlap = (e) => {
    let t = Tn(q, e, `scold`);
    t
      ? Q(t)
      : (Z.slapFx(e),
        Q(
          `You slapped ${q.members[e]?.name}. Stress up, resentment up, solo itch down.`,
        ),
        $());
  }),
  (Z.onPickMember = (e) => {
    ((kr = e),
      (Or = `acts`),
      $(),
      document
        .getElementById(`m-` + e)
        ?.scrollIntoView({ block: `center`, behavior: `smooth` }));
  }));
function Q(e) {
  (/MATCH DAY|Payday|CHRISTMAS|NUMBER ONE/.test(e) && (e = `📢 ` + e),
    (J(`#ticker`).textContent = e),
    (J(`#ticker`).style.color = `var(--gold)`),
    setTimeout(() => (J(`#ticker`).style.color = ``), 1800));
}
function $() {
  Z.render(q);
  let e = q.inbox.filter((e) => !e.resolved).length,
    t = q.brandOffers.filter((e) => e.status !== `walked`).length;
  J(`#stats`).innerHTML =
    `<span>Week <b>${q.week}</b>/52</span><span>Bank <b style="${q.money < 0 ? `color:var(--red)` : ``}">${Y(q.money)}</b></span><span title="Care actions left this week">Attention <span class="tokens">${`●`.repeat(q.careTokens)}${`○`.repeat(3 - q.careTokens)}</span></span>` +
    (q.week >= 46 && !q.yearOver
      ? `<span style="color:var(--pink)">★ Christmas No.1: week 51</span>`
      : ``);
  let n = [
    [`acts`, `Acts`],
    [`inbox`, `Inbox`],
    [`auditions`, `Auditions`],
    [`brands`, `Brands`],
    [`charts`, `Charts`],
    [`ledger`, `Ledger`],
    [`build`, `Build`],
  ];
  ((J(`#tabs`).innerHTML = n
    .map(
      ([n, r]) =>
        `<button data-tab="${n}" class="${Or === n ? `on` : ``}">${r}${n === `inbox` && e ? `<span class="badge">${e}</span>` : ``}${n === `brands` && t ? `<span class="badge">${t}</span>` : ``}</button>`,
    )
    .join(``)),
    (J(`#view`).innerHTML = {
      acts: ui,
      inbox: di,
      auditions: pi,
      brands: mi,
      charts: gi,
      ledger: _i,
      build: vi,
    }[Or]()),
    (J(`#hint`).textContent = Z.buildType
      ? `Placing ${N.rooms[Z.buildType].name}: click the floor. Esc to cancel.`
      : `Drag a member to a room or the gate to override them for 3 hours. Double-click to slap. Space to pause.`),
    (J(`#ticker`).textContent = q.log.slice(-3).reverse().join(`   ·   `)),
    Jr(),
    Lr && hi(),
    Wr(),
    q.yearOver && J(`#modal`).hidden && yi());
}
function Gr(e) {
  return e === `gate`
    ? `front gate`
    : e === `out`
      ? `van bay`
      : e === `office`
        ? `office`
        : e === `corridor`
          ? `corridor`
          : (N.rooms[e]?.name.toLowerCase() ?? e);
}
function Kr() {
  let e = q.hour % 24,
    t = 2500 / [1, 1, 2, 4][Nr];
  return e >= 23 || e < 7 ? t / 4 : t;
}
function qr(e) {
  (e > 0 && (Pr = e), (Nr = e), (Z.speed = e), Jr());
}
function Jr() {
  J(`#speed`).innerHTML =
    `<span class="clock">Wk ${q.week} · ${Vn(q)}</span>` +
    [`⏸`, `▶`, `▶▶`, `▶▶▶`]
      .map(
        (e, t) =>
          `<button data-speed="${t}" class="${Nr === t ? `on` : ``}" title="${[`Pause`, `Normal`, `Fast`, `Fastest`][t]}">${e}</button>`,
      )
      .join(``) +
    `<button data-holiday="1" title="Skip to Monday. Events wait in the Inbox; match days still stop you.">Holiday ⏭</button><label><input type="checkbox" id="autopause" ${Fr ? `checked` : ``}> pause on events</label>`;
}
function Yr(e) {
  let t = Math.min(100, e - Yr.last || 0);
  if (
    ((Yr.last = e),
    Nr > 0 &&
      !q.yearOver &&
      J(`#prompt`).hidden &&
      J(`#modal`).hidden &&
      J(`#match`).hidden &&
      ((Ir += t), Ir >= Kr()))
  ) {
    Ir = 0;
    let e = q.week,
      t = Jn(q);
    if (
      (t.length && Q(t.join(`   ·   `)),
      q.week !== e || q.yearOver
        ? ($r(), $())
        : !document.activeElement ||
            !J(`#view`).contains(document.activeElement)
          ? $()
          : Zr(),
      Xr())
    ) {
      requestAnimationFrame(Yr);
      return;
    }
    let n = q.inbox.find((e) => !e.resolved && !e.seen);
    n && Qr(n.id);
  }
  requestAnimationFrame(Yr);
}
function Xr() {
  let e = (q.matches ?? []).find((e) => e.status === `live`);
  return !e || !J(`#match`).hidden
    ? !!e
    : (dr(q, e, J(`#match`), () => {
        (Wr(), $());
      }),
      !0);
}
function Zr() {
  (Z.render(q), Jr(), Wr());
}
function Qr(e) {
  let t = q.inbox.find((t) => t.id === e);
  t &&
    ((t.seen = !0),
    Fr
      ? ((J(`#prompt`).innerHTML =
          `<div class="t">${X(t.title)}</div><div>${X(t.body)}</div><div class="muted">${Vn(q)}</div>
    <div class="row">${t.choices.map((e, n) => `<button data-choice="${t.id}:${n}">${X(e.label)}</button>`).join(``)}<button data-later="1">Decide later</button></div>`),
        (J(`#prompt`).hidden = !1))
      : Q(`New: ${t.title} (see Inbox)`));
}
function $r() {
  let e = q.lastReport;
  e &&
    ((J(`#report`).innerHTML = `<h3>Week ${e.week} report</h3>
    <div>Bank <b class="${e.money < 0 ? `neg` : `pos`}">${e.money >= 0 ? `+` : ``}${Y(e.money)}</b></div>
    ${e.acts.map((e) => `<div><b>${X(e.name)}</b>: fame ${e.fame >= 0 ? `+` : ``}${e.fame} · tension ${e.tension}${e.progress === null ? `` : ` · recording ${e.progress}%`}</div>`).join(``)}
    ${e.lines.length ? `<ul>${e.lines.map((e) => `<li>${X(e)}</li>`).join(``)}</ul>` : ``}
    <div class="muted">Click to dismiss</div>`),
    (J(`#report`).hidden = !1));
}
function ei(e) {
  let t = Math.PI * (1 - e / 100),
    n = 40 + 32 * Math.cos(t),
    r = 40 - 32 * Math.sin(t),
    i = e > 70 ? `#ff4d6d` : e > 40 ? `#ffd23f` : `#5bff9b`;
  return `<svg width="80" height="46" viewBox="0 0 80 46"><path d="M8 40 A32 32 0 0 1 72 40" fill="none" stroke="#140f26" stroke-width="8"/>
    <path d="M8 40 A32 32 0 0 1 ${n.toFixed(1)} ${r.toFixed(1)}" fill="none" stroke="${i}" stroke-width="8"/>
    <line x1="40" y1="40" x2="${n.toFixed(1)}" y2="${r.toFixed(1)}" stroke="#f3eefe" stroke-width="2"/><text x="40" y="38" fill="#f3eefe" font-size="11" text-anchor="middle" font-weight="700">${Math.round(e)}</text></svg>`;
}
function ti(e, t) {
  let n = z(q, e).filter((e) => e.id !== t.id);
  if (!n.length) return ``;
  let r = n
      .map((n) => ({ o: n, v: On(e, t.id, n.id) }))
      .sort((e, t) => t.v - e.v),
    i = r[0],
    a = r[r.length - 1],
    o = [];
  return (
    i.v > 10 && o.push(`close to ${X(i.o.name.split(` `)[0])}`),
    a.v < -10 &&
      o.push(
        `<span style="color:var(--red)">can't stand ${X(a.o.name.split(` `)[0])}</span>`,
      ),
    o.join(` · `)
  );
}
function ni(e, t) {
  let n = t.traitKnown ? en(t) : null,
    r = Jt.map(
      (e) =>
        `<option value="${e}" ${t.role === e ? `selected` : ``}>${N.roles[e].name}</option>`,
    ).join(``),
    i = Object.entries(t.needs)
      .map(([e, t]) => `<div>${e}${zr(t, Br(t))}</div>`)
      .join(``),
    a = t.attrs,
    o = Object.keys(wn)
      .map(
        (e) =>
          `<button data-care="${t.id}:${e}" title="${wn[e]}" ${q.careTokens <= 0 || t.caredThisWeek.includes(e) ? `disabled` : ``}>${e}</button>`,
      )
      .join(``);
  return `<div class="member ${kr === t.id ? `sel` : ``}" id="m-${t.id}">
    <div class="row"><b>${X(t.name)}</b>${e.leadId === t.id ? `<span class="tag" style="color:var(--gold)">LEAD</span>` : ``}<span class="muted">${t.age}</span>
      <select data-role="${t.id}">${r}</select>
      ${t.outWeeks > 0 ? `<span class="tag" style="color:var(--red)">OUT ${t.outWeeks}w</span>` : ``}
      <span class="tag">${ri(t)}</span></div>
    <div class="row muted">True self: ${t.traitKnown ? X(N.traits[t.trait]) : `<i>unknown yet. Talk to them.</i>`}${n === null ? `` : ` · role fit: ${[`perfect`, `good`, `strained`, `bad`, `awful`][n]}`}</div>
    <div class="now-doing">Now: ${X(t.doing)} · ${Gr(t.where)}</div>
    <div class="row muted">${ti(e, t)}</div>
    <div class="row"><span class="muted" style="width:62px">Stress</span>${zr(t.stress, t.stress > 75 ? `var(--red)` : t.stress > 50 ? `var(--gold)` : `var(--blue)`)}
      <span class="muted" style="width:62px">Solo itch</span>${zr(t.solo, t.solo > 70 ? `var(--red)` : t.solo > 40 ? `var(--gold)` : `var(--dim)`)}</div>
    ${(t.split ?? 0) > 15 ? `<div class="row"><span class="muted" style="width:62px;color:var(--pink)">Public self</span>${zr(t.split ?? 0, `var(--pink)`)}<span class="muted">${(t.split ?? 0) > 60 ? `${X(N.roles[t.role].name)} is walking around without ${X(t.name.split(` `)[0])}` : `the role is pulling away from the person`}</span></div>` : ``}
    <div class="needs">${i}</div>
    <div class="attrs">Vox ${a.vocals.toFixed(1)} · Dance ${a.dance.toFixed(1)} · Looks ${a.looks.toFixed(1)} · Charisma ${a.charisma.toFixed(1)} · Media ${a.media.toFixed(1)} · Fame ${t.fame.toFixed(0)} · Earned ${Y(t.earned)}</div>
    <div class="row care" style="margin-top:4px"><span class="muted">Care:</span>${o}</div>
  </div>`;
}
function ri(e) {
  let t = Object.keys(P).find((t) => P[t].royaltyPct === e.contract.royaltyPct);
  return `${t ? P[t].label : `Custom`} · ${e.contract.royaltyPct}% · £${e.contract.wage}/wk`;
}
function ii(e) {
  let t = Math.floor(q.hour / 24),
    n = zn(q.hour % 24),
    r = `<div class="grid"><div></div>${In.map((e, n) => `<div class="h ${n === t ? `today` : ``}">${e.slice(0, 3).toUpperCase()}</div>`).join(``)}`;
  Ln.forEach((i, a) => {
    r += `<div class="h" style="text-align:left">${i.name}<br>${i.from}-${i.to}</div>`;
    for (let i = 0; i < 7; i++) {
      let o = i * 3 + a,
        s = e.schedule[o],
        c = N.activityRoom[s],
        l = c && !V(q, c);
      r += `<div class="cell ${i === t && a === n ? `now` : ``} ${l ? `warn` : ``}" title="${Vr[s]}: ${Hr[s]}${l ? ` (no room: half effect)` : ``}"><select data-sched="${e.id}:${o}">${Xt.map((e) => `<option value="${e}" ${e === s ? `selected` : ``}>${Vr[e]}</option>`).join(``)}</select></div>`;
    }
  });
  let i = e.schedule.filter((e) => e !== `free`).length;
  return (
    r +
    `</div><div class="muted" style="margin-top:4px">${i} of 21 blocks booked. Past ~16 a week they start to crack. Outside booked blocks (and overnight) members do what they want. Hover a block for its effect.</div>`
  );
}
function ai(e) {
  return [
    ...new Set([
      ...e.songIds,
      ...q.releases
        .filter((t) => t.owner === `player` && t.actId === e.id)
        .map((e) => e.songId),
      ...(e.recording ? [e.recording.songId] : []),
    ]),
  ]
    .map((e) => q.songs[e])
    .filter((e) => e?.demo)
    .map(Sr)
    .join(``);
}
function oi(e) {
  return e.name === `Westbound` ? `boy band` : `mixed group`;
}
function si(e) {
  return ci(e) + ai(e);
}
function ci(e) {
  if (e.atCamp)
    return `<div class="muted">Booked into songwriting camp. They'll be away all next week.</div>`;
  if (e.recording) {
    let t = Math.min(100, e.recording.progress);
    return `<div class="row"><span>Recording "${X(q.songs[e.recording.songId].title)}"${e.recording.ghostVocals ? ` <span class="tag">ghost vocals</span>` : ``}</span>${zr(t, `var(--pink)`)}
      ${t >= 100 ? `<button data-release="${e.id}">Release single</button>` : `<span class="muted">${Math.round(t)}% · record days move it on</span>`}</div>`;
  }
  if (!e.songIds.length)
    return `<div class="muted">No songs. Send them to camp.</div>`;
  let t = Ar[e.id] && e.songIds.includes(Ar[e.id]) ? Ar[e.id] : e.songIds[0],
    n = q.songs[t],
    r = hn(q, e, n, !!jr[e.id]),
    i = Object.values(r).reduce((e, t) => e + t, 0);
  return `<div class="row"><select data-pick="${e.id}">${e.songIds
    .map((e) => {
      let n = q.songs[e];
      return `<option value="${e}" ${e === t ? `selected` : ``}>${X(n.title)} (${n.genre}, hook ${n.hook})</option>`;
    })
    .join(``)}</select>
      <label class="muted"><input type="checkbox" data-ghost="${e.id}" ${jr[e.id] ? `checked` : ``}> ghost vocals (£4k)</label>
      <button data-record="${e.id}">Start recording</button><button data-desk="${e.id}:${t}">✎ Songwriting desk</button></div>
    ${n.style ? `<div class="muted">${X(n.style.genre)} · ${X(n.style.mood)} · ${X(n.style.era)} · ${n.style.bpm} BPM · about ${X(n.style.subject)}</div>` : ``}
    <div class="muted">Needs vocals ${n.vocalDemand}, dance ${n.danceDemand}. Shelf life ${n.shelfLife}w. By ${X(n.writtenBy)}.</div>
    <div class="muted">Projected chart score <b style="color:var(--ink)">${Math.round(i)}</b>: ${Object.entries(
      r,
    )
      .map(([e, t]) => `${e} ${t > 0 ? `+` : ``}${Math.round(t)}`)
      .join(` · `)}</div>`;
}
function li(e) {
  let t = Dt(q, e.id)
      .map((e) => `<div class="fixture">📅 ${X(kt(e))}</div>`)
      .join(``),
    n = (q.matches ?? [])
      .filter((t) => t.actId === e.id && t.status === `done`)
      .slice(-4)
      .map(
        (e) =>
          `<span class="tag g-${e.grade}">${{ tv: `TV`, radio: `Radio`, school: `School`, festival: `Festival`, arena: `Arena`, xmas: `Xmas` }[e.venue]} ${e.grade}</span>`,
      )
      .join(``),
    r = Object.keys(M)
      .map((t) => {
        let n = Ot(q, e, t);
        return `<option value="${t}" ${n ? `disabled` : ``}>${M[t].name}${n ? ` (${n})` : ` · ${[`Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`, `Sun`][M[t].day]} ${M[t].hour}:00 · fee up to ${Y(M[t].fee * 1.15)}`}</option>`;
      })
      .join(``);
  return `${t || `<div class="muted">Nothing booked.</div>`}${n ? `<div class="row">Recent: ${n}</div>` : ``}
    <div class="row" style="margin-top:4px"><select id="bk-${e.id}">${r}</select><button data-book="${e.id}">Book</button></div>
    <div class="muted">The clock stops for a match day: you pick the lead, song, outfit and team talk, then watch it play out.</div>`;
}
function ui() {
  return (
    Object.values(q.acts)
      .map((e) => {
        let t = z(q, e),
          n =
            `<option value="">No lead (shared vocals)</option>` +
            t
              .map(
                (t) =>
                  `<option value="${t.id}" ${e.leadId === t.id ? `selected` : ``}>${X(t.name)}</option>`,
              )
              .join(``);
        return `<div class="card"><div class="row"><h3 style="margin:0">${X(e.name)}</h3><span class="muted">${t.length} members · ${e.fans.toLocaleString(`en-GB`)} fans</span></div>
      <div class="row"><div class="dial">${ei(e.tension)}<div><b>Group tension</b><div class="muted">Resentment, rows, fame gaps and stress.<br>High tension breeds rows and solo careers.</div></div></div></div>
      <div class="row"><span class="muted" style="width:70px">Fame</span>${zr(e.fame, `var(--gold)`)}<span class="muted" style="width:80px">Authenticity</span>${zr(e.authenticity, `var(--green)`)}</div>
      <div class="row" style="margin-top:4px"><span class="muted">Lead singer:</span><select data-lead="${e.id}">${n}</select><span class="muted">Lead gets fame. Everyone else notices.</span></div>
      <h4>Match days</h4>${li(e)}
      <h4>Weekly schedule</h4>${ii(e)}
      <h4>Songs</h4>${si(e)}
      <div class="row" style="margin-top:6px"><button data-camp="${e.id}" ${e.atCamp ? `disabled` : ``}>Songwriting camp (${Y(Zt)}, away a week)</button>
        ${e.brandIds.length ? `<span class="muted">Brands: ${e.brandIds.map((e) => q.brandDeals.find((t) => t.id === e)?.brand).join(`, `)}</span>` : ``}</div>
      <h4>Members</h4>${t.map((t) => ni(e, t)).join(``) || `<div class="muted">Empty. Sign someone from Auditions.</div>`}</div>`;
      })
      .join(``) +
    (Object.keys(q.acts).length < 3
      ? `<div class="muted">You can run 3 acts. Form a new one from Auditions.</div>`
      : ``)
  );
}
function di() {
  return q.inbox.length
    ? q.inbox
        .slice(0, 30)
        .map(
          (
            e,
          ) => `<div class="card inbox ${e.resolved ? `` : `new`}"><div class="row"><b>${X(e.title)}</b><span class="muted">wk ${e.week}</span></div>
    <div>${X(e.body)}</div>
    <div class="row" style="margin-top:6px">${e.resolved ? `<span class="muted">You chose: ${X(e.resolved)}</span>` : e.choices.map((t, n) => `<button data-choice="${e.id}:${n}">${X(t.label)}</button>`).join(``)}</div></div>`,
        )
        .join(``)
    : `<div class="muted">Nothing yet.</div>`;
}
function fi(e, t) {
  let n = [...e.id].reduce((e, t) => e + t.charCodeAt(0), 0) % 4,
    r = Math.max(1, Math.round(t) - n);
  return `${r}-${Math.min(20, r + 4)}`;
}
function pi() {
  let e =
      Object.values(q.acts)
        .map((e) => `<option value="${e.id}">${X(e.name)}</option>`)
        .join(``) +
      (Object.keys(q.acts).length < 3
        ? `<option value="new">+ Form a new act</option>`
        : ``),
    t = Object.keys(P)
      .map(
        (e) =>
          `<option value="${e}" ${e === `standard` ? `selected` : ``}>${P[e].label}: ${P[e].royaltyPct}%, £${P[e].wage}/wk${P[e].romanceBan ? `, no romance` : ``}${P[e].imageRights ? `, we own your image` : ``}</option>`,
      )
      .join(``);
  return (
    `<div class="muted" style="margin-bottom:8px">Scout reports are ranges. You'll learn who they really are once they're signed. Signing fee ${Y(Qt)}.</div>` +
    q.auditionPool
      .map(
        (
          n,
        ) => `<div class="card"><div class="row"><b>${X(n.name)}</b><span class="muted">${n.age}</span></div>
      <div class="attrs">Vox ${fi(n, n.attrs.vocals)} · Dance ${fi(n, n.attrs.dance)} · Looks ${fi(n, n.attrs.looks)} · Charisma ${fi(n, n.attrs.charisma)} · Stamina ${fi(n, n.attrs.stamina)} · Media ${fi(n, n.attrs.media)}</div>
      <div class="row" style="margin-top:6px"><select id="sa-${n.id}">${e}</select><select id="st-${n.id}">${t}</select><button data-sign="${n.id}">Sign</button></div></div>`,
      )
      .join(``)
  );
}
function mi() {
  return `<h3>Offers</h3>${
    q.brandOffers
      .filter((e) => e.status !== `walked`)
      .map(
        (
          e,
        ) => `<div class="card"><div class="row"><b>${X(e.brand)}</b><span class="tag">${e.tier}</span><span class="muted">wants ${X(q.acts[e.actId]?.name ?? `?`)}</span></div>
    <div class="muted">${e.demands.length} demands · opening offer ${Y(e.lastCounter)}</div>
    <div class="row" style="margin-top:6px"><button data-negotiate="${e.id}">Sit down with them</button><button data-nobrand="${e.id}">Not interested</button></div></div>`,
      )
      .join(``) ||
    `<div class="muted">No offers right now. Fame attracts them.</div>`
  }<h3>Public rate card</h3><div class="muted" style="margin-bottom:6px">Every brand in the game, what it bought, and exactly what it paid.</div>
    <table><tr><th>Brand</th><th>Act</th><th>Bought</th><th class="n">Paid</th></tr>${q.brandDeals.map((e) => `<tr><td>${X(e.brand)}</td><td>${X(q.acts[e.actId]?.name ?? ``)}</td><td>${X(e.demand)}</td><td class="n">${Y(e.fee)}</td></tr>`).join(``) || `<tr><td colspan="4" class="muted">None yet.</td></tr>`}</table>`;
}
function hi() {
  let e = q.brandOffers.find((e) => e.id === Lr);
  if (!e) {
    ((Lr = null), (J(`#modal`).hidden = !0));
    return;
  }
  let t = q.acts[e.actId],
    n = t ? z(q, t) : [],
    r = e.demands
      .map((t, r) => {
        let i = n.filter((e) => t.objects === e.trait),
          a = i.length
            ? i
                .map((e) =>
                  e.traitKnown
                    ? `${X(e.name.split(` `)[0])} will hate this`
                    : `someone seems uneasy`,
                )
                .join(`, `)
            : ``;
        return `<div class="demand"><input type="checkbox" data-demand="${e.id}:${r}" ${t.on ? `checked` : ``} ${e.status === `open` ? `` : `disabled`}>
      <div><div>${X(t.label)}</div><div class="muted">authenticity −${t.auth} · creative control −${t.ctrl}${a ? ` · <span style="color:var(--red)">${a}</span>` : ``}</div></div></div>`;
      })
      .join(``),
    i = Math.max(0, Math.ceil(e.patience));
  ((J(`#modal`).innerHTML = `<div class="box negot" style="min-width:560px">
    <div class="row"><h3 style="margin:0">${X(e.brand)}</h3><span class="tag">${e.tier}</span><span class="muted">for ${X(t?.name ?? `?`)} · patience <span class="tokens">${`●`.repeat(i)}${`○`.repeat(Math.max(0, 4 - i))}</span></span></div>
    <p class="muted">Untick demands to protect the band. They'll pay less for less. Push the fee and they lose patience. They never tell you their ceiling.</p>
    ${r}
    <div class="said">${Rr || `"We're offering ${Y(e.lastCounter)} for all of that."`}</div>
    <div class="row"><span>On the table: <b>${Y(e.lastCounter)}</b></span></div>
    ${
      e.status === `open`
        ? `<div class="row" style="margin-top:8px"><span>Your ask £</span><input id="ask" type="number" step="500" value="${Math.round((e.lastCounter * 1.25) / 500) * 500}" style="width:110px;background:#140f26;color:#fff;border:1px solid #4a3f7a;border-radius:4px;padding:4px">
      <button data-counter="${e.id}">Counter</button></div>`
        : ``
    }
    <div class="row" style="margin-top:12px">
      ${e.status === `walked` ? `` : `<button class="big" data-signbrand="${e.id}">Sign at ${Y(e.lastCounter)}</button>`}
      <button data-closeneg="1">${e.status === `walked` ? `Close` : `Walk away for now`}</button></div></div>`),
    (J(`#modal`).hidden = !1));
}
function gi() {
  if (!q.chart.length)
    return `<div class="muted">The chart updates when you advance a week.</div>`;
  let e = q.chart
      .map(
        (e, t) =>
          `<tr class="${e.owner === `player` ? `you` : ``}" ${e.owner === `player` ? `data-chart="${e.songId}" style="cursor:pointer"` : ``}><td>${t + 1}</td><td>${X(e.title)}</td><td>${X(e.act)}</td><td class="n">${Math.round(e.score)}</td></tr>`,
      )
      .join(``),
    t = ``,
    n = Mr ? q.releases.find((e) => e.songId === Mr) : null;
  return (
    n &&
      (t = `<div class="card"><b>Why "${X(q.songs[n.songId].title)}" charted where it did (score at release)</b><table>${Object.entries(
        n.breakdown,
      )
        .map(
          ([e, t]) =>
            `<tr><td>${e}</td><td class="n ${t < 0 ? `neg` : `pos`}">${t > 0 ? `+` : ``}${Math.round(t)}</td></tr>`,
        )
        .join(
          ``,
        )}</table><div class="muted">Scores fade over the song's shelf life.</div></div>`),
    `<h3>Top 20 · week ${q.chartHistory.at(-1)?.week}</h3>${t}<table><tr><th>#</th><th>Song</th><th>Act</th><th class="n">Score</th></tr>${e}</table><div class="muted">Click one of your songs to see its breakdown.</div>`
  );
}
function _i() {
  let e = {};
  for (let t of q.ledger) e[t.payee] = (e[t.payee] ?? 0) + t.amount;
  let t = {
    label: `Label income`,
    members: `Paid to members`,
    staff: `Staff, upkeep, PR`,
    brand: `Brand money`,
    building: `Building`,
    camp: `Songwriting camps`,
    rival: `Transfers and buyouts`,
  };
  return `<h3>The ledger</h3><div class="muted" style="margin-bottom:6px">Every pound in and out. Members can see their lines too.</div>
    <table>${Object.entries(e)
      .map(
        ([e, n]) =>
          `<tr><td>${t[e] ?? e}</td><td class="n ${n < 0 ? `neg` : `pos`}">${Y(n)}</td></tr>`,
      )
      .join(
        ``,
      )}</table><h4>Recent</h4><table><tr><th>Wk</th><th>Line</th><th class="n">£</th></tr>${q.ledger
      .slice(-40)
      .reverse()
      .map(
        (e) =>
          `<tr><td>${e.week}</td><td>${X(e.label)}</td><td class="n ${e.amount < 0 ? `neg` : `pos`}">${Y(e.amount)}</td></tr>`,
      )
      .join(``)}</table>`;
}
function vi() {
  return (
    `<h3>Build</h3><div class="muted" style="margin-bottom:8px">Pick a room, then click the floor. Each activity needs its room, or it runs at half effect.</div>` +
    Object.keys(N.rooms)
      .map((e) => {
        let t = N.rooms[e],
          n = q.rooms.filter((t) => t.type === e).length;
        return `<div class="card"><div class="row"><span style="display:inline-block;width:12px;height:12px;background:${t.colour};border-radius:3px"></span><b>${t.name}</b><span class="muted">${t.w}×${t.h} · ${Y(t.cost)} · ${Y(t.upkeep)}/wk${n ? ` · built ${n}` : ``}</span>
      <button data-build="${e}" class="${Z.buildType === e ? `on` : ``}" style="margin-left:auto">Place</button></div><div class="muted">${{ vocal: `Record days happen here`, dance: `Rehearse days happen here`, styling: `Looks rise weekly`, dorms: `Rest days happen here; off-duty hangout`, pr: `Press days happen here; promo ×1.5, bury stories`, canteen: `Members stop going hungry` }[e]}</div></div>`;
      })
      .join(``)
  );
}
function yi() {
  let e = er(q),
    t = Object.values(q.members),
    n = t.reduce(
      (e, t) => (t.contract.royaltyPct < e.contract.royaltyPct ? t : e),
      t[0],
    ),
    r = q.rivals.filter((e) => e.id.startsWith(`solo-`));
  ((J(`#modal`).innerHTML = `<div class="box">
    <h3>End of year one</h3>
    <div class="row" style="gap:20px"><span>Bank <b>${Y(e.money)}</b></span><span>Number ones <b>${e.no1s}</b></span><span>Christmas No.1 <b>${e.christmas ? X(e.christmas.act) : `nobody`}</b></span><span>Breakdowns <b>${e.breakdowns}</b></span><span>Went solo <b>${r.length}</b></span></div>
    <p>Your label took in ${Y(e.labelIncome)}. Your members received ${Y(e.memberPaid)} in wages and royalties: ${Math.round(e.memberShare * 100)}p for every £1 the label earned. ${e.wouldReunite} of ${e.members} would work with you again.</p>
    <h3>The mirror</h3>
    <p class="muted">You agreed to this game's terms when you started. Here they are, next to the terms you gave ${n ? X(n.name) : `your members`}.</p>
    <div class="mirror">
      <div class="card"><b>What you signed (this game)</b><ul>
        <li>The game takes a share of anything you release in the real world.</li>
        <li>Terms must be fair to you: UK law tests consumer contract terms for fairness (Consumer Rights Act 2015, Part 2).</li>
        <li>You can stop playing any time. Your saves are yours.</li></ul></div>
      <div class="card"><b>What they signed (you)</b><ul>
        <li>Royalty: ${n?.contract.royaltyPct ?? `?`}% of act income, split between members.</li>
        <li>Romance: ${n?.contract.romanceBan ? `forbidden` : `allowed`}. Image: ${n?.contract.imageRights ? `owned by the label` : `theirs`}.</li>
        <li>Term: ${n ? Math.round(n.contract.weeksLeft / 52) : `?`} years. Signed as a performer, not a consumer: no fairness test applies.</li></ul></div>
    </div>
    <p class="muted">Slice note: real-world release, the reunion and the documentary come later.</p>
    <div class="row"><button class="big" id="again">Start a new year one</button><button id="close">Look around</button></div></div>`),
    (J(`#modal`).hidden = !1));
}
(document.addEventListener(`click`, (e) => {
  let t = e.target.closest(`button,[data-chart],#report`) ?? e.target,
    n = t.dataset;
  if (n.speed !== void 0) qr(+n.speed);
  else if (n.holiday) {
    if (!J(`#match`).hidden || q.yearOver) return;
    let e = q.week,
      t = [];
    for (let n = 0; n < 200 && q.week === e && !q.yearOver; n++) {
      t.push(...Jn(q));
      for (let e of q.inbox) e.resolved || (e.seen = !0);
      if ((q.matches ?? []).some((e) => e.status === `live`)) break;
    }
    ($(),
      Xr() ||
        ($r(),
        Q(
          `Holiday over. ${q.inbox.filter((e) => !e.resolved).length} things waiting in the Inbox.`,
        )));
  } else if (t.id === `autopause`) Fr = t.checked;
  else if (t.id === `report`) t.hidden = !0;
  else if (n.later) J(`#prompt`).hidden = !0;
  else {
    if (n.tab) ((Or = n.tab), (Z.buildType = null));
    else if (n.build) Z.buildType = Z.buildType === n.build ? null : n.build;
    else if (n.book)
      Q(
        At(q, n.book, J(`#bk-` + n.book).value) ?? `Booked. It's in the diary.`,
      );
    else if (n.desk) {
      let [e, t] = n.desk.split(`:`);
      (qr(0),
        wr(q, q.songs[t], oi(q.acts[e]), J(`#modal`), () => {
          (Wr(), $(), Er(q, $));
        }));
      return;
    } else if (n.release) {
      let e = gn(q, n.release);
      e && Q(e);
    } else if (n.record) {
      let e = q.acts[n.record],
        t = Ar[e.id] && e.songIds.includes(Ar[e.id]) ? Ar[e.id] : e.songIds[0],
        r = pn(q, e.id, t, !!jr[e.id]);
      r && Q(r);
    } else if (n.camp) {
      let e = mn(q, n.camp);
      e && Q(e);
    } else if (n.choice) {
      let [e, t] = n.choice.split(`:`);
      (Fn(q, e, +t), (J(`#prompt`).hidden = !0));
    } else if (n.sign) {
      let e = fn(q, n.sign, J(`#sa-` + n.sign).value, J(`#st-` + n.sign).value);
      e && Q(e);
    } else if (n.care) {
      let [e, t] = n.care.split(`:`);
      (Q(Tn(q, e, t) || `${q.members[e]?.name}: ${t}.`), (kr = e));
    } else if (n.negotiate) ((Lr = n.negotiate), (Rr = ``));
    else if (n.counter) {
      let e = Number(J(`#ask`).value);
      Rr = xn(q, n.counter, e);
    } else if (n.signbrand)
      (yn(q, n.signbrand),
        (Lr = null),
        (J(`#modal`).hidden = !0),
        Q(`Deal signed. It is on the public rate card.`));
    else if (n.closeneg) {
      let e = q.brandOffers.find((e) => e.id === Lr);
      (e?.status === `walked` && bn(q, e.id),
        (Lr = null),
        (J(`#modal`).hidden = !0));
    } else if (n.nobrand) bn(q, n.nobrand);
    else if (n.chart) Mr = n.chart;
    else if (t.id === `again`)
      ((q = sn()), (J(`#modal`).hidden = !0), (kr = null));
    else if (t.id === `close`) {
      J(`#modal`).hidden = !0;
      return;
    } else return;
    $();
  }
}),
  document.addEventListener(`change`, (e) => {
    let t = e.target,
      n = t.dataset;
    if (n.sched) {
      let [e, r] = n.sched.split(`:`);
      un(q, e, +r, t.value);
    } else if (n.role) dn(q, n.role, t.value);
    else if (n.pick) Ar[n.pick] = t.value;
    else if (n.ghost) jr[n.ghost] = t.checked;
    else if (n.lead) En(q, n.lead, t.value || null);
    else if (n.demand) {
      let [e, t] = n.demand.split(`:`);
      Rr = Sn(q, e, +t);
    } else return;
    $();
  }),
  document.addEventListener(`keydown`, (e) => {
    (e.key === `Escape` && ((Z.buildType = null), $()),
      e.key === ` ` &&
        e.target.tagName !== `INPUT` &&
        (e.preventDefault(), qr(Nr ? 0 : Pr)));
  }),
  $(),
  Xr(),
  Er(q, $),
  qr(0),
  requestAnimationFrame(Yr),
  Q(`Paused. Press ▶ or Space to start the clock.`),
  (window.__dev = {
    split(e) {
      for (let t of Object.values(q.members)) t.split = e;
      $();
    },
    force(e) {
      let t = Object.values(q.acts)[0];
      ((q.matches = q.matches ?? []),
        q.matches.push({
          id: `dev` + Date.now(),
          actId: t.id,
          venue: e,
          week: q.week,
          hour: q.hour,
          status: `live`,
        }),
        Xr());
    },
  }));
