/* oxlint-disable typescript/unbound-method, unicorn/no-useless-spread -- patched built-ins get their own `this`, and live lists are copied before entries are removed */

type GlobalListener = {
  target: EventTarget;
  type: string;
  listener: EventListenerOrEventListenerObject;
  capture: boolean;
};

const globalTargets = new Set<EventTarget>([
  window,
  document,
  document.documentElement,
  document.body,
]);
const listeners: GlobalListener[] = [];
const staticNodes = new Set<Node>([...document.head.childNodes, ...document.body.childNodes]);
const staticAttributes = new Map(
  [document.documentElement, document.body].map(el => [
    el,
    new Map([...el.attributes].map(({ name, value }) => [name, value])),
  ])
);
const staticSheets = new Map(
  [...document.styleSheets].map(sheet => [sheet, [...sheet.cssRules].map(rule => rule.cssText)])
);
const staticUrl = location.href;
const staticTitle = document.title;

/** Built-ins a test could patch; a patched one cannot be told apart from the original later on. */
const builtIns = [
  window,
  EventTarget.prototype,
  Node.prototype,
  Element.prototype,
  HTMLElement.prototype,
  HTMLInputElement.prototype,
  HTMLDialogElement.prototype,
  Document.prototype,
  Storage.prototype,
  Object.prototype,
  Array.prototype,
  Date,
  Math,
  navigator,
  MutationObserver.prototype,
  ResizeObserver.prototype,
  IntersectionObserver.prototype,
];

type Baseline = {
  windowKeys: Set<string>;
  listeners: Set<GlobalListener>;
  builtIns: Map<object, Map<PropertyKey, unknown>>;
};
let baseline: Baseline | undefined;

/** The store core-js (part of axe) defines once and cannot delete; nothing else reads it. */
const inertGlobals = new Set<PropertyKey>(['__core-js_shared__']);
type Scheduler = { lastId: number; next: () => number; cancel: (id: number) => void };

const schedulers = [
  { next: () => Number(setTimeout(() => {})), cancel: (id: number) => clearTimeout(id) },
  { next: () => requestAnimationFrame(() => {}), cancel: (id: number) => cancelAnimationFrame(id) },
  // WebKit has no idle callbacks.
  ...('requestIdleCallback' in window
    ? [
        {
          next: () => requestIdleCallback(() => {}),
          cancel: (id: number) => cancelIdleCallback(id),
        },
      ]
    : []),
  // Playwright's fake clock starts its ids at 1e12, so counting from 0 would never end.
].map((scheduler): Scheduler => ({ ...scheduler, lastId: scheduler.next() }));

function untrack(entry: GlobalListener): void {
  const index = listeners.indexOf(entry);
  if (index >= 0) listeners.splice(index, 1);
}

function find(
  target: EventTarget,
  type: string,
  listener: EventListenerOrEventListenerObject,
  capture: boolean
): GlobalListener | undefined {
  return listeners.find(
    entry =>
      entry.target === target &&
      entry.type === type &&
      entry.listener === listener &&
      entry.capture === capture
  );
}

const isCapture = (options?: boolean | EventListenerOptions): boolean =>
  typeof options === 'object' ? !!options.capture : !!options;

/** Records listeners on the window and document, the only ones that outlive the elements of a test. */
export function trackGlobalListeners(): void {
  const proto = EventTarget.prototype;
  const { addEventListener, removeEventListener } = proto;
  proto.addEventListener = function (type, listener, options) {
    const target = this ?? window;
    const capture = isCapture(options);
    if (globalTargets.has(target) && listener && !find(target, type, listener, capture)) {
      const entry = { target, type, listener, capture };
      const { signal, once } = typeof options === 'object' ? options : {};
      if (!signal?.aborted) listeners.push(entry);
      if (signal) addEventListener.call(signal, 'abort', () => untrack(entry), { once: true });
      if (once) addEventListener.call(target, type, () => untrack(entry), { once, capture });
    }
    addEventListener.call(target, type, listener, options);
  };
  proto.removeEventListener = function (type, listener, options) {
    const target = this ?? window;
    const entry = listener && find(target, type, listener, isCapture(options));
    if (entry) untrack(entry);
    removeEventListener.call(target, type, listener, options);
  };
}

const observers = new Set<{ disconnect(): void }>();

/** Records active observers, whose callbacks would otherwise go on running after their test. */
export function trackObservers(): void {
  for (const { prototype } of [MutationObserver, ResizeObserver, IntersectionObserver]) {
    const { observe, disconnect } = prototype;
    prototype.observe = function (this: typeof prototype, ...args: unknown[]) {
      observers.add(this);
      Reflect.apply(observe, this, args);
    };
    prototype.disconnect = function (this: typeof prototype) {
      observers.delete(this);
      Reflect.apply(disconnect, this, []);
    };
  }
}

function ownValues(object: object): Map<PropertyKey, unknown> {
  return new Map(
    Object.entries(Object.getOwnPropertyDescriptors(object)).map(([key, descriptor]) => [
      key,
      // Getters are compared by identity: reading `window.event` and the like has no stable value.
      descriptor.get ?? descriptor.value,
    ])
  );
}

/** Cancels every timer, frame and idle callback requested since the last call. */
function cancelScheduled(): void {
  for (const scheduler of schedulers) {
    const id = scheduler.next();
    while (scheduler.lastId < id) {
      try {
        scheduler.cancel(++scheduler.lastId);
      } catch {
        // The fake clock shares one id range and throws for ids of another kind.
      }
    }
  }
}

const describe = (node: Node): string =>
  node instanceof Element ? node.outerHTML.slice(0, 120) : `text "${node.textContent?.trim()}"`;

/** Removes everything a test added to the page, and returns what it found. */
export function cleanPage(): string[] {
  const found: string[] = [];
  cancelScheduled();
  for (const observer of observers) observer.disconnect();
  for (const node of [...document.head.childNodes, ...document.body.childNodes]) {
    if (staticNodes.has(node)) continue;
    found.push(`node: ${describe(node)}`);
    node.remove();
  }
  for (const [sheet, rules] of staticSheets) {
    if (rules.join() === [...sheet.cssRules].map(rule => rule.cssText).join()) continue;
    found.push('rules of a static stylesheet');
    while (sheet.cssRules.length) sheet.deleteRule(0);
    rules.forEach((rule, index) => sheet.insertRule(rule, index));
  }
  document.adoptedStyleSheets = [];
  document.title = staticTitle;
  for (const [el, attributes] of staticAttributes) {
    for (const { name, value } of [...el.attributes]) {
      if (attributes.get(name) === value) continue;
      found.push(`<${el.localName}> attribute: ${name}="${value}"`);
      el.removeAttribute(name);
    }
    for (const [name, value] of attributes) el.setAttribute(name, value);
  }
  for (const entry of [...listeners]) {
    if (!baseline || baseline.listeners.has(entry)) continue;
    found.push(`listener: ${entry.type}`);
    entry.target.removeEventListener(entry.type, entry.listener, entry.capture);
  }
  for (const key of Object.keys(window)) {
    if (!baseline || baseline.windowKeys.has(key)) continue;
    found.push(`window.${key}`);
    Reflect.deleteProperty(window, key);
  }
  if (localStorage.length || sessionStorage.length) found.push('storage');
  localStorage.clear();
  sessionStorage.clear();
  if (location.href !== staticUrl) history.replaceState(null, '', staticUrl);
  getSelection()?.removeAllRanges();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  scrollTo({ left: 0, top: 0, behavior: 'instant' });
  return found;
}

/** Remembers the clean page; whatever differs from it later was left behind by a test. */
export function rememberCleanPage(): void {
  baseline = {
    windowKeys: new Set(Object.keys(window)),
    listeners: new Set(listeners),
    builtIns: new Map(builtIns.map(object => [object, ownValues(object)])),
  };
}

/** Lists what {@link cleanPage} could not undo. */
export function findLeftovers(): string[] {
  if (!baseline) return [];
  const leftovers: string[] = [];
  for (const [object, before] of baseline.builtIns) {
    const now = ownValues(object);
    for (const key of new Set([...before.keys(), ...now.keys()])) {
      if (inertGlobals.has(key)) continue;
      if (!Object.is(before.get(key), now.get(key)) || before.has(key) !== now.has(key)) {
        leftovers.push(`patched ${Object.prototype.toString.call(object)}.${String(key)}`);
      }
    }
  }
  for (const node of [...document.head.childNodes, ...document.body.childNodes]) {
    if (!staticNodes.has(node)) leftovers.push(`node: ${describe(node)}`);
  }
  if (scrollX || scrollY) leftovers.push(`scroll position ${scrollX}, ${scrollY}`);
  if (document.activeElement && document.activeElement !== document.body) {
    leftovers.push(`focus: ${describe(document.activeElement)}`);
  }
  return leftovers;
}
