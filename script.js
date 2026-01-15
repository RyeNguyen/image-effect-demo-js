const canvas = document.getElementById("canvas1");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

class Cell {
  constructor(effect, x, y) {
    this.effect = effect;
    this.x = x;
    this.y = y;
    this.width = this.effect.cellWidth;
    this.height = this.effect.cellHeight;
    this.image = document.getElementById("projectImage");
    this.slideX = 0;
    this.slideY = 0;
    this.vx = 0;
    this.vy = 0;
    this.ease = 0.07;
    this.friction = 0.9;
    this.col = x / this.width;
    this.row = y / this.height;
    this.movement = 0;
  }
  draw(context) {
    context.drawImage(
      this.image,
      this.effect.spriteXOffset +
        this.col * this.effect.spriteWidth +
        this.slideX,
      this.effect.spriteYOffset +
        this.row * this.effect.spriteHeight +
        this.slideY,
      this.effect.spriteWidth,
      this.effect.spriteHeight,
      // this.x + this.slideX,
      // this.y + this.slideY,
      // this.width,
      // this.height,
      this.x,
      this.y,
      this.width + 0.8,
      this.height + 0.8
    );

    if (this.movement > 0.2) {
      context.beginPath();
      context.strokeStyle = `rgba(255, 255, 255, ${this.movement * 0.5})`; // White crack
      context.lineWidth = 0.5;
      context.strokeRect(this.x, this.y, this.width, this.height);
    }
  }
  update() {
    const dx = this.effect.mouse.x - this.x;
    const dy = this.effect.mouse.y - this.y;
    const distance = Math.hypot(dx, dy);

    if (distance < this.effect.mouse.radius) {
      const angle = Math.atan2(dy, dx);
      const force =
        (this.effect.mouse.radius - distance) / this.effect.mouse.radius;
      this.vx -= force * Math.cos(angle) * 5;
      this.vy -= force * Math.sin(angle) * 5;
    }
    this.slideX += (this.vx *= this.friction) - this.slideX * this.ease;
    this.slideY += (this.vy *= this.friction) - this.slideY * this.ease;
    this.movement = Math.hypot(this.vx, this.vy);
  }
}

class Effect {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.image = document.getElementById("projectImage");

    // 1. Calculate Aspect Ratios
    const canvasRatio = this.width / this.height;
    const imageRatio = this.image.width / this.image.height;

    let sourceWidth, sourceHeight, sourceX, sourceY;

    if (canvasRatio > imageRatio) {
      // Canvas is wider than the image (Vertical Image)
      sourceWidth = this.image.width;
      sourceHeight = this.image.width / canvasRatio;
      sourceX = 0;
      sourceY = (this.image.height - sourceHeight) / 2; // Center vertically
    } else {
      // Canvas is taller than the image (Horizontal Image)
      sourceWidth = this.image.height * canvasRatio;
      sourceHeight = this.image.height;
      sourceX = (this.image.width - sourceWidth) / 2; // Center horizontally
      sourceY = 0;
    }

    // 2. Map these "Covered" dimensions to our 100x100 grid
    this.cellWidth = this.width / 75;
    this.cellHeight = this.height / 75;

    this.spriteWidth = sourceWidth / 75;
    this.spriteHeight = sourceHeight / 75;
    this.spriteXOffset = sourceX;
    this.spriteYOffset = sourceY;

    this.imageGrid = [];
    this.createGrid();

    this.mouse = {
      x: undefined,
      y: undefined,
      radius: 80,
    };

    this.init();

    this.canvas.addEventListener("mousemove", (e) => {
      this.mouse.x = e.offsetX;
      this.mouse.y = e.offsetY;
    });
    this.canvas.addEventListener("mouseleave", (e) => {
      this.mouse.x = undefined;
      this.mouse.y = undefined;
    });
  }
  init() {
    // 1. Calculate Aspect Ratio (Cover logic)
    const canvasRatio = this.width / this.height;
    const imageRatio = this.image.width / this.image.height;

    let sourceWidth, sourceHeight, sourceX, sourceY;

    if (canvasRatio > imageRatio) {
      sourceWidth = this.image.width;
      sourceHeight = this.image.width / canvasRatio;
      sourceX = 0;
      sourceY = (this.image.height - sourceHeight) / 2;
    } else {
      sourceWidth = this.image.height * canvasRatio;
      sourceHeight = this.image.height;
      sourceX = (this.image.width - sourceWidth) / 2;
      sourceY = 0;
    }

    // 2. Set grid and sprite properties
    this.cellWidth = this.width / 75;
    this.cellHeight = this.height / 75;
    this.spriteWidth = sourceWidth / 75;
    this.spriteHeight = sourceHeight / 75;
    this.spriteXOffset = sourceX;
    this.spriteYOffset = sourceY;

    // 3. (Re)build the grid
    this.imageGrid = [];
    this.createGrid();
  }
  createGrid() {
    for (let y = 0; y < this.height; y += this.cellHeight) {
      for (let x = 0; x < this.width; x += this.cellWidth) {
        this.imageGrid.push(new Cell(this, x, y));
      }
    }
  }
  render(context) {
    this.imageGrid.forEach((cell) => {
      cell.update();
      cell.draw(context);
    });
  }
  resize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.width = width;
    this.height = height;

    // Recalculate cell sizes
    // this.cellWidth = this.width / 100;
    // this.cellHeight = this.height / 100;

    // Clear and rebuild the grid
    // this.imageGrid = [];
    // this.createGrid();

    this.init();
  }
}

const effect = new Effect(canvas);

let resizeTimer;
window.addEventListener("resize", function () {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    effect.resize(window.innerWidth, window.innerHeight);
}, 200);
});

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height); // ✨ This "wipes the whiteboard"
  effect.render(ctx);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
