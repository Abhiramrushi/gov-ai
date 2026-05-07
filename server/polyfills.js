/**
 * Polyfill browser globals that pdfjs-dist expects in Node.js.
 * This file must be loaded via --import flag BEFORE any other module.
 */

if (typeof globalThis.DOMMatrix === "undefined") {
  globalThis.DOMMatrix = class DOMMatrix {
    constructor(init) {
      const values = init && Array.isArray(init) ? init : [1, 0, 0, 1, 0, 0];
      this.a = values[0] ?? 1;
      this.b = values[1] ?? 0;
      this.c = values[2] ?? 0;
      this.d = values[3] ?? 1;
      this.e = values[4] ?? 0;
      this.f = values[5] ?? 0;
      this.is2D = true;
      this.isIdentity = this.a === 1 && this.b === 0 && this.c === 0 && this.d === 1 && this.e === 0 && this.f === 0;
    }
    translate() { return new DOMMatrix(); }
    scale() { return new DOMMatrix(); }
    multiply() { return new DOMMatrix(); }
    inverse() { return new DOMMatrix(); }
    transformPoint(p) { return p ?? { x: 0, y: 0, z: 0, w: 1 }; }
    static fromMatrix() { return new DOMMatrix(); }
    static fromFloat32Array(arr) { return new DOMMatrix(Array.from(arr)); }
    static fromFloat64Array(arr) { return new DOMMatrix(Array.from(arr)); }
  };
}

if (typeof globalThis.Path2D === "undefined") {
  globalThis.Path2D = class Path2D {
    constructor() {}
    addPath() {}
    closePath() {}
    moveTo() {}
    lineTo() {}
    bezierCurveTo() {}
    quadraticCurveTo() {}
    arc() {}
    arcTo() {}
    rect() {}
  };
}

if (typeof globalThis.ImageData === "undefined") {
  globalThis.ImageData = class ImageData {
    constructor(sw, sh) {
      this.width = sw;
      this.height = sh;
      this.data = new Uint8ClampedArray(sw * sh * 4);
    }
  };
}
