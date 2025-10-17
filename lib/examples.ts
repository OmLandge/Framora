export const examples = [
  {
    title: "HTTP Request-Response Model",
    code: `
p.background(30);
const clientX = 100;
const serverX = p.width - 100;
const centerY = p.height / 2;
const cycle = p.frameCount % 180;
const requestPhase = cycle < 60;
const processingPhase = cycle >= 60 && cycle < 120;
const responsePhase = cycle >= 120;

p.fill(100, 150, 255);
p.rect(clientX - 40, centerY - 60, 80, 120, 10);
p.fill(255);
p.textAlign(p.CENTER, p.CENTER);
p.textSize(16);
p.text('CLIENT', clientX, centerY - 30);

p.fill(255, 100, 100);
p.rect(serverX - 40, centerY - 60, 80, 120, 10);
p.fill(255);
p.text('SERVER', serverX, centerY - 30);

if (requestPhase) {
  const progress = cycle / 60;
  const packetX = p.lerp(clientX + 40, serverX - 40, progress);
  p.fill(100, 255, 100);
  p.ellipse(packetX, centerY - 80, 30, 30);
  p.fill(0);
  p.textSize(10);
  p.text('REQ', packetX, centerY - 80);
}

if (processingPhase) {
  const dots = Math.floor((cycle - 60) / 10) % 4;
  p.fill(255);
  p.textSize(14);
  p.text('Processing' + '.'.repeat(dots), serverX, centerY + 30);
}

if (responsePhase) {
  const progress = (cycle - 120) / 60;
  const packetX = p.lerp(serverX - 40, clientX + 40, progress);
  p.fill(255, 200, 100);
  p.ellipse(packetX, centerY + 80, 30, 30);
  p.fill(0);
  p.textSize(10);
  p.text('RES', packetX, centerY + 80);
}
`
  },
  
  {
    title: "Stack Data Structure (LIFO)",
    code: `
p.background(245);
p.textAlign(p.CENTER, p.CENTER);

const stackX = p.width / 2;
const stackY = p.height - 100;
const boxHeight = 50;
const boxWidth = 150;
const maxItems = 5;

const cycle = Math.floor(p.frameCount / 30) % 10;
const itemCount = cycle < 5 ? cycle + 1 : 9 - cycle;

// Draw stack base
p.fill(100);
p.rect(stackX - boxWidth/2 - 5, stackY + 5, boxWidth + 10, 10);

// Draw stack items (LIFO - Last In First Out)
for (let i = 0; i < Math.min(itemCount, maxItems); i++) {
  const y = stackY - i * boxHeight;
  const isTop = i === itemCount - 1;
  
  p.fill(isTop ? 100 + i * 30 : 200 - i * 20, 150, 200);
  p.stroke(0);
  p.strokeWeight(2);
  p.rect(stackX - boxWidth/2, y, boxWidth, boxHeight - 5, 5);
  
  p.fill(255);
  p.noStroke();
  p.textSize(16);
  p.text('Item ' + (i + 1), stackX, y + boxHeight/2 - 2);
  
  if (isTop) {
    p.fill(255, 100, 100);
    p.textSize(12);
    p.text('← TOP', stackX + boxWidth/2 + 40, y + boxHeight/2);
  }
}

// Labels
p.fill(0);
p.textSize(20);
p.text('STACK (LIFO)', p.width/2, 40);
p.textSize(14);
if (cycle < 5) {
  p.text('PUSH: Adding item ' + itemCount, p.width/2, 70);
} else {
  p.text('POP: Removing top item', p.width/2, 70);
}

p.textSize(12);
p.fill(100);
p.text('Last In, First Out', p.width/2, p.height - 20);
`
  },

  {
    title: "Queue Data Structure (FIFO)",
    code: `
p.background(245);
p.textAlign(p.CENTER, p.CENTER);

const queueY = p.height / 2;
const boxWidth = 80;
const boxHeight = 60;
const spacing = 10;
const maxItems = 5;

const cycle = Math.floor(p.frameCount / 30) % 10;
const itemCount = cycle < 5 ? cycle + 1 : 9 - cycle;

// Calculate starting position
const totalWidth = itemCount * (boxWidth + spacing) - spacing;
const startX = (p.width - totalWidth) / 2;

// Draw queue items (FIFO - First In First Out)
for (let i = 0; i < Math.min(itemCount, maxItems); i++) {
  const x = startX + i * (boxWidth + spacing);
  const isFront = i === 0;
  const isRear = i === itemCount - 1;
  
  p.fill(100 + i * 30, 200 - i * 20, 150);
  p.stroke(0);
  p.strokeWeight(2);
  p.rect(x, queueY - boxHeight/2, boxWidth, boxHeight, 5);
  
  p.fill(255);
  p.noStroke();
  p.textSize(14);
  p.text(i + 1, x + boxWidth/2, queueY);
  
  if (isFront) {
    p.fill(255, 100, 100);
    p.textSize(11);
    p.text('FRONT', x + boxWidth/2, queueY - boxHeight/2 - 15);
  }
  
  if (isRear) {
    p.fill(100, 255, 100);
    p.textSize(11);
    p.text('REAR', x + boxWidth/2, queueY + boxHeight/2 + 15);
  }
}

// Arrows
if (itemCount > 0) {
  p.stroke(150);
  p.strokeWeight(2);
  p.fill(150);
  p.line(startX - 60, queueY, startX - 20, queueY);
  p.triangle(startX - 20, queueY, startX - 30, queueY - 5, startX - 30, queueY + 5);
}

// Labels
p.noStroke();
p.fill(0);
p.textSize(20);
p.text('QUEUE (FIFO)', p.width/2, 40);
p.textSize(14);
if (cycle < 5) {
  p.text('ENQUEUE: Adding to rear', p.width/2, 70);
} else {
  p.text('DEQUEUE: Removing from front', p.width/2, 70);
}

p.textSize(12);
p.fill(100);
p.text('First In, First Out', p.width/2, p.height - 20);
`
  },

  {
    title: "Binary Search Algorithm",
    code: `
p.background(245);
p.textAlign(p.CENTER, p.CENTER);

const arr = [2, 5, 8, 12, 16, 23, 38, 45, 56, 67, 78];
const target = 23;
const boxSize = 50;
const startX = (p.width - arr.length * boxSize) / 2;
const y = p.height / 2;

const step = Math.floor(p.frameCount / 40) % 4;
let left = 0, right = arr.length - 1, mid = 0;

// Simulate binary search steps
if (step >= 1) {
  mid = Math.floor((left + right) / 2);
  if (arr[mid] < target) left = mid + 1;
}
if (step >= 2) {
  mid = Math.floor((left + right) / 2);
  if (arr[mid] < target) left = mid + 1;
}
if (step >= 3) {
  mid = Math.floor((left + right) / 2);
}

// Draw array
for (let i = 0; i < arr.length; i++) {
  const x = startX + i * boxSize;
  
  let boxColor;
  if (step > 0 && i === mid) {
    boxColor = arr[mid] === target ? [100, 255, 100] : [255, 200, 100];
  } else if (step > 0 && (i < left || i > right)) {
    boxColor = [200, 200, 200];
  } else {
    boxColor = [150, 180, 255];
  }
  
  p.fill(...boxColor);
  p.stroke(0);
  p.strokeWeight(2);
  p.rect(x, y - boxSize/2, boxSize, boxSize);
  
  p.fill(0);
  p.noStroke();
  p.textSize(16);
  p.text(arr[i], x + boxSize/2, y);
  
  if (arr[i] === target && step === 3) {
    p.fill(255, 0, 0);
    p.textSize(12);
    p.text('FOUND!', x + boxSize/2, y - boxSize/2 - 20);
  }
}

// Labels
p.fill(0);
p.textSize(20);
p.text('Binary Search', p.width/2, 40);
p.textSize(14);
p.text('Target: ' + target, p.width/2, 70);
p.textSize(12);
p.text('Step ' + (step + 1) + ': Checking middle element', p.width/2, p.height - 30);
`
  },

  {
    title: "Bubble Sort Visualization",
    code: `
p.background(30);

const barCount = 10;
const barWidth = p.width / barCount;
const cycle = Math.floor(p.frameCount / 20);
const pass = cycle % barCount;
const comparing = Math.floor((p.frameCount / 5) % (barCount - pass - 1));

// Generate heights
const heights = [];
for (let i = 0; i < barCount; i++) {
  const swaps = Math.min(pass, barCount - i - 1);
  const base = (i + 1) * (p.height * 0.7 / barCount);
  heights[i] = base + swaps * (p.height * 0.7 / barCount);
}

// Draw bars
for (let i = 0; i < barCount; i++) {
  const isComparing = pass < barCount - 1 && (i === comparing || i === comparing + 1);
  
  if (isComparing) {
    p.fill(255, 100, 100);
  } else if (i >= barCount - pass) {
    p.fill(100, 255, 100);
  } else {
    p.fill(100, 150, 255);
  }
  
  p.rect(i * barWidth + 5, p.height - heights[i], barWidth - 10, heights[i]);
}

// Labels
p.fill(255);
p.textAlign(p.CENTER);
p.textSize(20);
p.text('Bubble Sort', p.width/2, 30);
p.textSize(14);
p.text('Pass: ' + (pass + 1) + ' / ' + barCount, p.width/2, 55);

if (pass < barCount - 1) {
  p.textSize(12);
  p.fill(255, 100, 100);
  p.text('Comparing adjacent elements', p.width/2, 80);
} else {
  p.fill(100, 255, 100);
  p.text('Sorted!', p.width/2, 80);
}
`
  },

  {
    title: "Linked List Structure",
    code: `
p.background(245);
p.textAlign(p.CENTER, p.CENTER);

const nodeCount = 5;
const nodeSize = 80;
const spacing = 40;
const startX = 80;
const y = p.height / 2;

const highlightNode = Math.floor(p.frameCount / 40) % nodeCount;

// Draw linked list nodes
for (let i = 0; i < nodeCount; i++) {
  const x = startX + i * (nodeSize + spacing);
  const isHighlighted = i === highlightNode;
  
  // Node box
  p.fill(isHighlighted ? 255 : 200, isHighlighted ? 200 : 230, 255);
  p.stroke(0);
  p.strokeWeight(2);
  p.rect(x, y - nodeSize/2, nodeSize, nodeSize, 5);
  
  // Data section
  p.line(x + nodeSize * 0.6, y - nodeSize/2, x + nodeSize * 0.6, y + nodeSize/2);
  
  p.fill(0);
  p.noStroke();
  p.textSize(16);
  p.text(i + 1, x + nodeSize * 0.3, y);
  
  // Pointer arrow to next node
  if (i < nodeCount - 1) {
    p.stroke(100);
    p.strokeWeight(2);
    p.fill(100);
    const arrowStart = x + nodeSize;
    const arrowEnd = x + nodeSize + spacing - 5;
    p.line(arrowStart, y, arrowEnd, y);
    p.noStroke();
    p.triangle(arrowEnd, y, arrowEnd - 8, y - 5, arrowEnd - 8, y + 5);
  } else {
    // NULL pointer
    p.fill(255, 0, 0);
    p.textSize(12);
    p.text('NULL', x + nodeSize * 0.8, y);
  }
  
  if (isHighlighted) {
    p.fill(255, 100, 0);
    p.textSize(12);
    p.text('HEAD', x + nodeSize/2, y - nodeSize/2 - 20);
  }
}

// Labels
p.fill(0);
p.textSize(20);
p.text('Linked List', p.width/2, 40);
p.textSize(12);
p.fill(100);
p.text('Each node contains data and pointer to next node', p.width/2, p.height - 20);
`
  },

  {
    title: "Recursion - Factorial",
    code: `
p.background(245);
p.textAlign(p.CENTER, p.CENTER);

const n = 4;
const cycle = p.frameCount % 200;
const phase = Math.floor(cycle / 50);

const boxHeight = 60;
const boxWidth = 200;
const centerX = p.width / 2;
const startY = 150;

// Draw call stack
const depth = Math.min(phase, n + 1);

for (let i = 0; i < depth; i++) {
  const y = startY + i * 70;
  const value = n - i;
  const isReturning = phase >= n + 1 || i >= phase;
  
  p.fill(isReturning ? 150 : 100, isReturning ? 255 : 150, 150);
  p.stroke(0);
  p.strokeWeight(2);
  p.rect(centerX - boxWidth/2, y, boxWidth, boxHeight, 5);
  
  p.fill(0);
  p.noStroke();
  p.textSize(16);
  if (value > 0) {
    p.text('factorial(' + value + ')', centerX, y + 20);
    if (isReturning && i > 0) {
      const result = value;
      for (let j = value - 1; j > 0; j--) result;
      p.textSize(12);
      p.text('returns: ' + value, centerX, y + 40);
    }
  } else {
    p.text('factorial(0)', centerX, y + 20);
    p.textSize(12);
    p.text('returns: 1', centerX, y + 40);
  }
}

// Labels
p.fill(0);
p.textSize(20);
p.text('Recursion: Factorial', p.width/2, 40);
p.textSize(14);
if (phase < n) {
  p.text('Making recursive calls...', p.width/2, 80);
} else {
  p.text('Returning values...', p.width/2, 80);
}

p.textSize(12);
p.fill(100);
p.text('factorial(n) = n * factorial(n-1)', p.width/2, p.height - 20);
`
  },

  {
    title: "Hash Table (Hash Map)",
    code: `
p.background(245);
p.textAlign(p.CENTER, p.CENTER);

const buckets = 7;
const bucketWidth = 80;
const bucketHeight = 60;
const startX = (p.width - buckets * bucketWidth) / 2;
const y = p.height / 2;

const keys = ['apple', 'banana', 'cherry', 'date'];
const cycle = Math.floor(p.frameCount / 50) % keys.length;
const currentKey = keys[cycle];

// Simple hash function
const hash = (str) => {
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum += str.charCodeAt(i);
  }
  return sum % buckets;
};

// Draw buckets
for (let i = 0; i < buckets; i++) {
  const x = startX + i * bucketWidth;
  const isTarget = hash(currentKey) === i;
  
  p.fill(isTarget ? 255 : 230, isTarget ? 200 : 230, 200);
  p.stroke(0);
  p.strokeWeight(2);
  p.rect(x, y, bucketWidth - 5, bucketHeight, 5);
  
  p.fill(0);
  p.noStroke();
  p.textSize(16);
  p.text(i, x + (bucketWidth - 5)/2, y + 20);
  
  // Show stored items
  const storedItems = keys.filter(k => hash(k) === i);
  if (storedItems.length > 0 && cycle >= keys.indexOf(storedItems[0])) {
    p.fill(100);
    p.textSize(10);
    p.text(storedItems[0].substring(0, 5), x + (bucketWidth - 5)/2, y + 45);
  }
}

// Show hashing process
p.fill(100, 150, 255);
p.rect(p.width/2 - 60, y - 100, 120, 40, 5);
p.fill(255);
p.textSize(14);
p.text(currentKey, p.width/2, y - 80);

// Arrow
p.stroke(0);
p.strokeWeight(2);
p.fill(0);
const targetX = startX + hash(currentKey) * bucketWidth + (bucketWidth - 5)/2;
p.line(p.width/2, y - 60, targetX, y - 5);
p.noStroke();
p.triangle(targetX, y - 5, targetX - 5, y - 12, targetX + 5, y - 12);

// Labels
p.fill(0);
p.textSize(20);
p.text('Hash Table', p.width/2, 40);
p.textSize(12);
p.text('hash("' + currentKey + '") → bucket ' + hash(currentKey), p.width/2, 70);
p.fill(100);
p.text('Fast O(1) lookup using hash function', p.width/2, p.height - 20);
`
  },
  {
    title: "sine and cosine",
    code: `
const circleX = 200;
const circleY = 150;
const circleRadius = 75;

const graphX = 50;
const graphY = 300;
const graphAmplitude = 50;
const graphPeriod = 300;

p.background(0);
p.angleMode(p.DEGREES);

// Set angle based on frameCount, and display current value
const angle = p.frameCount % 360;

p.fill(255);
p.textSize(20);
p.textAlign(p.LEFT, p.CENTER);
p.text('angle: ' + angle, 25, 25);

// Draw circle and diameters
p.noFill();
p.stroke(128);
p.strokeWeight(3);
p.circle(circleX, circleY, 2 * circleRadius);
p.line(circleX, circleY - circleRadius, circleX, circleY + circleRadius);
p.line(circleX - circleRadius, circleY, circleX + circleRadius, circleY);

// Draw moving points
const pointX = circleX + circleRadius * p.cos(angle);
const pointY = circleY - circleRadius * p.sin(angle);

p.line(circleX, circleY, pointX, pointY);

p.noStroke();

p.fill(255);
p.circle(pointX, pointY, 10);

p.fill(255, 165, 0);
p.circle(pointX, circleY, 10);

p.fill(255, 0, 0);
p.circle(circleX, pointY, 10);

// Draw graph
p.stroke(128);
p.strokeWeight(3);
p.line(graphX, graphY, graphX + 300, graphY);
p.line(graphX, graphY - graphAmplitude, graphX, graphY + graphAmplitude);
p.line(graphX + graphPeriod, graphY - graphAmplitude, graphX + graphPeriod, graphY + graphAmplitude);

p.fill(128);
p.strokeWeight(1);
p.textAlign(p.CENTER, p.CENTER);
p.text('0', graphX, graphY + graphAmplitude + 20);
p.text('360', graphX + graphPeriod, graphY + graphAmplitude + 20);
p.text('1', graphX / 2, graphY - graphAmplitude);
p.text('0', graphX / 2, graphY);
p.text('-1', graphX / 2, graphY + graphAmplitude);

p.fill(255, 165, 0);
p.text('cos', graphX + graphPeriod + graphX / 2, graphY - graphAmplitude);
p.fill(255, 0, 0);
p.text('sin', graphX + graphPeriod + graphX / 2, graphY);

// Draw cosine curve
p.noFill();
p.stroke(255, 165, 0);
p.beginShape();
for (let t = 0; t <= 360; t++) {
  const x = p.map(t, 0, 360, graphX, graphX + graphPeriod);
  const y = graphY - graphAmplitude * p.cos(t);
  p.vertex(x, y);
}
p.endShape();

// Draw sine curve
p.noFill();
p.stroke(255, 0, 0);
p.beginShape();
for (let t = 0; t <= 360; t++) {
  const x = p.map(t, 0, 360, graphX, graphX + graphPeriod);
  const y = graphY - graphAmplitude * p.sin(t);
  p.vertex(x, y);
}
p.endShape();

// Draw moving line
const lineX = p.map(angle, 0, 360, graphX, graphX + graphPeriod);
p.stroke(128);
p.line(lineX, graphY - graphAmplitude, lineX, graphY + graphAmplitude);

// Draw moving points on graph
const orangeY = graphY - graphAmplitude * p.cos(angle);
const redY = graphY - graphAmplitude * p.sin(angle);

p.noStroke();

p.fill(255, 165, 0);
p.circle(lineX, orangeY, 10);

p.fill(255, 0, 0);
p.circle(lineX, redY, 10);
`

  }
];

