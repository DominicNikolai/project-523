class DrawWorm {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.ctx = this.canvas.getContext('2d');

    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.mouse = { x: this.width / 2, y: this.height };
    this.vms = [];

    this.MAX_NUM = 100;
    this.N = 80;

    this.px = this.width / 2;
    this.py = this.height;

    this.bindEvents();
    this.animate();
  }

  bindEvents() {
    this.canvas.addEventListener('mousemove', e => {
      this.mouse.x = e.offsetX;
      this.mouse.y = e.offsetY;
    });

    this.canvas.addEventListener('touchmove', e => {
      e.preventDefault();
      this.mouse.x = e.touches[0].pageX;
      this.mouse.y = e.touches[0].pageY;
    });

    this.canvas.addEventListener('click', e => {
      e.preventDefault();
      this.canvas.width = this.canvas.width;
      this.vms = [];
    });
  }

  animate = () => {
    this.draw();
    requestAnimationFrame(this.animate);
  };

  draw() {
    for (let i = this.vms.length - 1; i >= 0; i--) {
      const o = this.vms[i];

      if (o.count < this.N) {
        this.drawSegment(o);
        o.count++;
      } else {
        this.vms.splice(i, 1);
      }
    }

    this.check();
  }

  drawSegment(obj) {
    if (Math.random() > 0.9) {
      obj.tmt.rotate(-obj.r * 2);
      obj.r *= -1;
    }

    obj.vmt.prependMatrix(obj.tmt);

    const cc1x = -obj.w * obj.vmt.c + obj.vmt.tx;
    const cc1y = -obj.w * obj.vmt.d + obj.vmt.ty;

    const pp1x = (obj.c1x + cc1x) / 2;
    const pp1y = (obj.c1y + cc1y) / 2;

    const cc2x = obj.w * obj.vmt.c + obj.vmt.tx;
    const cc2y = obj.w * obj.vmt.d + obj.vmt.ty;

    const pp2x = (obj.c2x + cc2x) / 2;
    const pp2y = (obj.c2y + cc2y) / 2;

    this.ctx.beginPath();
    this.ctx.moveTo(obj.p1x, obj.p1y);
    this.ctx.quadraticCurveTo(obj.c1x, obj.c1y, pp1x, pp1y);
    this.ctx.lineTo(pp2x, pp2y);
    this.ctx.quadraticCurveTo(obj.c2x, obj.c2y, obj.p2x, obj.p2y);
    this.ctx.closePath();
    this.ctx.fillStyle = '#000';
    this.ctx.fill();

    obj.c1x = cc1x;
    obj.c1y = cc1y;
    obj.p1x = pp1x;
    obj.p1y = pp1y;
    obj.c2x = cc2x;
    obj.c2y = cc2y;
    obj.p2x = pp2x;
    obj.p2y = pp2y;
  }

  check() {
    const { x, y } = this.mouse;

    const vx = x - this.px;
    const vy = y - this.py;

    const len = Math.min(Math.hypot(vx, vy), 50);

    if (len < 10) return;

    const matrix = new Matrix2D();
    matrix.rotate(Math.atan2(vy, vx));
    matrix.translate(x, y);

    this.createWorm(matrix, len);

    this.ctx.beginPath();
    this.ctx.moveTo(this.px, this.py);
    this.ctx.lineTo(x, y);
    this.ctx.strokeStyle = '#000';
    this.ctx.stroke();
    this.ctx.closePath();

    this.px = x;
    this.py = y;
  }

  createWorm(mtx, len) {
    let angle = Math.random() * (Math.PI / 6 - Math.PI / 64) + Math.PI / 64;
    if (Math.random() > 0.5) angle *= -1;

    const tmt = new Matrix2D();
    tmt.scale(0.95, 0.95);
    tmt.rotate(angle);
    tmt.translate(len, 0);

    const w = 0.5;

    const obj = {
      c1x: -w * mtx.c + mtx.tx,
      c1y: -w * mtx.d + mtx.ty,
      c2x: w * mtx.c + mtx.tx,
      c2y: w * mtx.d + mtx.ty,
      p1x: -w * mtx.c + mtx.tx,
      p1y: -w * mtx.d + mtx.ty,
      p2x: w * mtx.c + mtx.tx,
      p2y: w * mtx.d + mtx.ty,
      vmt: mtx,
      tmt,
      r: angle,
      w: len / 20,
      count: 0
    };

    this.vms.push(obj);
    if (this.vms.length > this.MAX_NUM) this.vms.shift();
  }
}

class Matrix2D {
  constructor(a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0) {
    Object.assign(this, { a, b, c, d, tx, ty });
  }

  prepend(a, b, c, d, tx, ty) {
    const n11 = a * this.a + b * this.c;
    const n12 = a * this.b + b * this.d;
    const n21 = c * this.a + d * this.c;
    const n22 = c * this.b + d * this.d;
    const n31 = tx * this.a + ty * this.c + this.tx;
    const n32 = tx * this.b + ty * this.d + this.ty;

    Object.assign(this, {
      a: n11,
      b: n12,
      c: n21,
      d: n22,
      tx: n31,
      ty: n32
    });
  }

  prependMatrix(m) {
    this.prepend(m.a, m.b, m.c, m.d, m.tx, m.ty);
  }

  rotate(angle) {
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);

    const n11 = cos * this.a + sin * this.c;
    const n12 = cos * this.b + sin * this.d;
    const n21 = -sin * this.a + cos * this.c;
    const n22 = -sin * this.b + cos * this.d;

    Object.assign(this, { a: n11, b: n12, c: n21, d: n22 });
  }

  scale(x, y) {
    this.a *= x;
    this.d *= y;
    this.tx *= x;
    this.ty *= y;
  }

  translate(x, y) {
    this.tx += x;
    this.ty += y;
  }
}

let app;

setTimeout(() => {
  app = new DrawWorm();

  let count = 0;
  const interval = setInterval(() => {
    count++;
    app.mouse.y += count % 2 === 0 ? -40 : 40;
    if (count > 30) clearInterval(interval);
  }, 20);
}, 10);
