let blushLeft = null;
let blushRight = null;
let lashes = [];
let lips = null;
let draggingBrush = false;
let draggingMascara = false;
let draggingLipstick = false;

let brushX = 340, brushY = 500;
let mascaraX = 420, mascaraY = 500;
let lipstickX = 650, lipstickY = 500;


let bgMusic;
let specialSound;

let products = [];
let buyButton;
const TABLE_Y = 500;
let buyMoreCount = 0;
let buyButtonColor;
let showBuyMore = false;

let showAlertMessage = false;
let showLearnMore = false;
const ALERT_BOX = { x: 50, y: 50, w: 900, h: 500, pad: 20 };
const LEARN_BTN = { w: 140, h: 40 };

function preload() {
  bgMusic = loadSound("assets/bgmusic.mp3");
  specialSound = loadSound("assets/alert.mp3");
}

function setup() {
  let canvas = createCanvas(1000, 600);
  canvas.parent("p5-canvas-container");

  buyButtonColor = color(255, 180, 180); // starting light pink

  //bg music
  userStartAudio().then(() => {
    bgMusic.loop();
    bgMusic.setVolume(0.3);
  });

}

function buyMore() {
  buyMoreCount++; // count each click

  buyButtonColor = color(255, max(0, 180 - buyMoreCount * 7), max(0, 180 - buyMoreCount * 7));

  // Stop music when reached 25 clicks
  if (buyMoreCount >= 20 && bgMusic && bgMusic.isPlaying()) {
    bgMusic.pause();
  }

  products.push(new Product(random(width), 0, "Brush"));
  products.push(new Product(random(width), 0, "Mascara"));
  products.push(new Product(random(width), 0, "Lipstick"));

  // insert alert
  if (buyMoreCount === 21 && specialSound) {
    specialSound.setVolume(2.0);
    specialSound.play();
    showAlertMessage = true;
  }
}
function draw() {
  background(0);
  drawFace();


  // Draw blush
  if (blushLeft) {
    drawingContext.shadowBlur = 30;
    drawingContext.shadowColor = 'rgba(230, 130, 130, 0.5)';
    noStroke();
    fill(230, 130, 130, 80);
    ellipse(blushLeft.x, blushLeft.y, blushLeft.w, blushLeft.h);
  }

  drawingContext.shadowBlur = 0;

  if (blushRight) {
    drawingContext.shadowBlur = 30;
    drawingContext.shadowColor = 'rgba(230, 130, 130, 0.5)';
    noStroke();
    fill(230, 130, 130, 80);
    ellipse(blushRight.x, blushRight.y, blushRight.w, blushRight.h);
  }

  drawingContext.shadowBlur = 0;

  // Draw lashes
  stroke(70, 30, 30);
  strokeWeight(2);
  for (let l of lashes) {
    line(l.x1, l.y1, l.x2, l.y2);
  }

  // Draw lips
  if (lips) {
    noStroke();
    fill(240, 130, 130, 180);
    ellipse(500, 287, 50, 35);
  }

  drawTable();

  // Dragging items
  if (draggingBrush) drawBrush(mouseX, mouseY);
  else drawBrush(brushX, brushY);

  if (draggingMascara) drawMascara(mouseX, mouseY);
  else drawMascara(mascaraX, mascaraY);

  if (draggingLipstick) drawLipstick(mouseX, mouseY);
  else drawLipstick(lipstickX, lipstickY);

  for (let p of products) {
    p.move();
    p.rotate();
    p.checkBottom();
    p.display();
  }
  // fill(255);
  // text("Number of Object: " + products.length, 10, 20);

  if (showBuyMore) {
    drawBuyMoreButton(830, height - 70, 140, 40);
  }

  if (showAlertMessage) {
    const { x, y, w, h, pad } = ALERT_BOX;


    noStroke();
    fill(0, 150);
    rect(0, 0, width, height);

    // red panel
    fill(255, 0, 0, 200);
    rect(x, y, w, h, 10);

    // message
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(30);
    const padding = 75;
    text(
      "You are now a victim of overconsumption in the beauty industry. Your daily exposure to social media trends and marketing tactics encouraged you to make many bad financial decisions on products you do not need.",
      x + pad, y + pad, w - pad * 2, h - pad * 2 - 60 // leave space for button
    );

    // "Learn More" button
    const btnX = x + w / 2 - LEARN_BTN.w / 2;
    const btnY = y + h - LEARN_BTN.h - 16;
    fill(0, 120, 255);
    rect(btnX, btnY, LEARN_BTN.w, LEARN_BTN.h, 8);
    fill(255);
    textSize(16);
    text("Learn More", btnX + LEARN_BTN.w / 2, btnY + LEARN_BTN.h / 2);
  }

  if (showLearnMore) {
    const { x, y, w, h, pad } = ALERT_BOX;

    noStroke();
    fill(0, 150);
    rect(0, 0, width, height);

    fill(255, 0, 0, 200);
    rect(x, y, w, h, 10);

    fill(255);
    textAlign(CENTER, CENTER);
    textSize(30);
    const padding = 75;
    text(
      "Did you know that the beauty industry produces a massive amount of packaging waste annually, with estimates ranging from 120 billion to 7.9 billion units per year, much of which is not recyclable. These cosmetic waste ends up in landfills or the natural environment, contributing to plastic pollution, which harms our ecosystem in the long run.",
      x + pad, y + pad, w - pad * 2, h - pad * 2
    );
  }
}

function drawBuyMoreButton(x, y, w, h) {
  fill(buyButtonColor);
  rect(x, y, w, h, 10);
  fill(0);
  textAlign(CENTER, CENTER);
  fill(255);
  textSize(16);
  text("Buy More!", x + w / 2, y + h / 2);
}

class Product {
  constructor(x, y, name) {
    this.name = name;
    this.isFalling = true;
    this.x = x;
    this.y = y;
    this.xSpeed = 0;
    this.ySpeed = random(1, 2);
    this.angle = 0;
    this.rotSpeed = random(-0.01, 0.01);
    this.scale = random(0.85, 1.20);
  }

  get r() {
    const base =
      this.name === "Brush" ? 28 :
        this.name === "Mascara" ? 16 :
          this.name === "Lipstick" ? 20 : 20;
    return base * this.scale;
  }

  land() {
    this.xSpeed = 0;
    this.ySpeed = 0;
    this.isFalling = false;
    // old: this.angle = 0;
    this.angle = random(TWO_PI); // random landing angle
  }

  move() {
    if (this.isFalling) this.fall();
    this.x += this.xSpeed;
    this.y += this.ySpeed;
  }

  fall() {
    this.ySpeed += 0.1;
    // tiny sideways drift helps fill gaps
    this.xSpeed += random(-0.03, 0.03);
  }

  rotate() {
    if (this.isFalling) this.angle += this.rotSpeed;
  }

  // table collision + stacking on products
  checkBottom() {
    if (!this.isFalling) return;

    if (this.y + this.r >= TABLE_Y) {
      this.y = TABLE_Y - this.r;
      this.land();
      return;
    }
    for (let other of products) {
      if (other === this || other.isFalling) continue;
      const dx = this.x - other.x;
      const dy = this.y - other.y;
      const d = Math.hypot(dx, dy);
      const minD = this.r + other.r;
      if (d < minD) {
        const ang = Math.atan2(dy, dx);
        this.x = other.x + Math.cos(ang) * minD;
        this.y = other.y + Math.sin(ang) * minD;
        this.land();
        break;
      }
    }
  }

  display() {
    push();
    translate(this.x, this.y);
    scale(this.scale);
    rotate(this.angle);
    if (this.name === "Brush") drawBrush(0, 0);
    else if (this.name === "Mascara") drawMascara(0, 0);
    else if (this.name === "Lipstick") drawLipstick(0, 0);
    pop();
  }
}


function mousePressed() {
  if (
    mouseX > brushX - 30 && mouseX < brushX + 30 &&
    mouseY > brushY - 60 && mouseY < brushY + 60
  ) {
    draggingBrush = true;
  }
  if (
    mouseX > mascaraX - 15 && mouseX < mascaraX + 15 &&
    mouseY > mascaraY - 40 && mouseY < mascaraY + 40
  ) {
    draggingMascara = true;
  }
  if (
    mouseX > lipstickX - 15 && mouseX < lipstickX + 15 &&
    mouseY > lipstickY - 30 && mouseY < lipstickY + 40
  ) {
    draggingLipstick = true;
  }
  if (showBuyMore &&
    mouseX > 830 && mouseX < 830 + 140 &&
    mouseY > height - 70 && mouseY < height - 30) {
    buyMore();
    return;
  }
  if (showAlertMessage) {
    const { x, y, w, h } = ALERT_BOX;
    const btnX = x + w / 2 - LEARN_BTN.w / 2;
    const btnY = y + h - LEARN_BTN.h - 16;

    if (mouseX > btnX && mouseX < btnX + LEARN_BTN.w &&
      mouseY > btnY && mouseY < btnY + LEARN_BTN.h) {
      showAlertMessage = false;
      showLearnMore = true;
    }
    return;
  }

  if (showLearnMore) {

    return;
  }
}
function mouseDragged() {
  // Blush
  if (draggingBrush) {

    if (mouseX > 300 && mouseX < 400 && mouseY > 150 && mouseY < 180) {
      blushLeft = { x: 340, y: 170, w: 80, h: 50 };  // Left cheek
    }

    if (mouseX > 600 && mouseX < 700 && mouseY > 150 && mouseY < 180) {
      blushRight = { x: 660, y: 170, w: 80, h: 50 };  // Right cheek
    }
  }

  // Mascara
  if (draggingMascara) {
    if (
      dist(mouseX, mouseY, 360, 100) < 40 || // left eye
      dist(mouseX, mouseY, 640, 100) < 40    // right eye
    ) {
      let angleStep = PI / 8;
      let eyeX = dist(mouseX, mouseY, 360, 100) < 40 ? 360 : 640;
      let eyeY = 100;
      for (let i = -2; i <= 2; i++) {
        let angle = -PI / 2 + i * angleStep;
        lashes.push({
          x1: eyeX,
          y1: eyeY,
          x2: eyeX + cos(angle) * 30,
          y2: eyeY + sin(angle) * 30
        });
      }
    }
  }

  // Lipstick
  if (draggingLipstick) {
    if (dist(mouseX, mouseY, 500, 285) < 40) {
      lips = { x: 500, y: 285, w: 78, h: 50 };
    }
  }
  if (blushLeft && blushRight && lashes.length > 0 && lips) {
    showBuyMore = true;
  }
}


function mouseReleased() {
  draggingBrush = false;
  draggingMascara = false;
  draggingLipstick = false;
}

function resetGame() {
  // Clear all products
  products = [];

  // Clear makeup
  blushLeft = null;
  blushRight = null;
  lashes = [];
  lips = null;

  // Reset counters and flags
  buyMoreCount = 0;
  showBuyMore = false;
  showAlertMessage = false;
  showLearnMore = false;

  // Reset button color
  buyButtonColor = color(255, 180, 180);

  // Reset music
  if (bgMusic && !bgMusic.isPlaying()) {
    bgMusic.play();
  }
}

function drawBrush(x, y) {
  fill(255);
  noStroke();
  triangle(x, y + 30, x + 30, y - 30, x - 30, y - 30);
  fill(255, 200, 255);
  rect(x - 10, y + 10, 20, 70, 5);
}

function drawMascara(x, y) {
  noStroke();
  fill(0);
  rect(x - 5, y - 20, 10, 40);
  fill(50);
  rect(x - 3, y - 50, 6, 30);
  fill(220);
  rect(x - 13, y + 20, 27, 60, 5);
}

function drawLipstick(x, y) {

  fill(240, 130, 130);
  rect(x - 9, y - 25, 25, 50, 5); // tip
  fill(220);
  rect(x - 14, y + 20, 35, 65, 5); // handle
}

function drawFace() {

  // hair (behind)
  noStroke();
  fill(70, 30, 30);
  ellipse(width / 2, 100, 610, 900);

  // face
  noStroke();
  fill(240, 210, 185);
  rect(440, 350, 120, 150);
  fill(70, 30, 30);
  ellipse(430, 450, 45, 130);
  ellipse(570, 450, 45, 130);
  fill(240, 210, 185);
  ellipse(width / 2, 100, 480, 600);
  circle(360, 160, 120);
  fill(240, 200, 175);
  triangle(500, 120, 475, 200, 525, 200);

  // hair (infront)
  fill(70, 30, 30);
  ellipse(260, 0, 115, 250);
  ellipse(740, 0, 115, 250);

  // eyes
  fill(70, 30, 30);
  circle(360, 100, 50);
  circle(640, 100, 50);

  // ears
  fill(240, 210, 185);
  circle(270, 175, 100);
  circle(730, 175, 100);

  // mouth outline
  noFill();
  stroke(200, 90, 100);
  strokeWeight(5);
  beginShape();
  curveVertex(470, 280);
  curveVertex(470, 280);
  curveVertex(500, 290);
  curveVertex(530, 280);
  curveVertex(530, 280);
  endShape();


}

function drawTable() {
  noStroke();
  fill(255, 250, 180);
  rect(0, 500, 1000, 200);

  // blush palette 
  fill(220);
  rect(200, 510, 75, 75, 5);
  fill(230, 130, 130);
  circle(237.5, 548, 60);
}

