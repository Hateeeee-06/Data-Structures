/* ==========================================================================
   FINAL PROJECT - DATA STRUCTURES INTERACTIVE SCRIPT (jaba.js)
   Used only by data.html. Handles rendering, event listeners, animations and
   toast notifications for the Array, Queue, Stack, Linked List, Binary Search
   Tree and Graph visualizers. (The contact form lives in contact.js.)
   ========================================================================== */
'use strict';

/* ==========================================================================
   0. SHARED HELPERS
   ========================================================================== */

const toastEl = document.getElementById('toast-alert');
let toastTimer;

/**
 * Shows the floating toast and fades it out after a few seconds.
 * @param {string} message - Text to display.
 * @param {string} type - 'success', 'danger', 'warning' or 'info'.
 */
function showToast(message, type = 'info') {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.className = `toast-alert show ${type}`;

    // Reset the countdown so rapid clicks keep the newest message visible
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3500);
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/** Pressing Enter inside an input clicks its main button. */
function bindEnter(inputId, buttonId) {
    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            button.click();
        }
    });
}

// Welcome message on page load
showToast('Welcome to our Data Structures Section!', 'info');


/* ==========================================================================
   1. ARRAY (indexed list) + BUBBLE SORT + QUICKSORT
   ========================================================================== */

let arrayData = [];
let isSorting = false; // blocks edits while a sort animation is running

const arrayInput = document.getElementById('array-input');
const arrayVisualizer = document.getElementById('array-visualizer');
const arrayButtons = [
    'array-add-btn', 'array-remove-btn', 'bubble-sort-btn', 'quick-sort-btn', 'array-random-btn'
].map(id => document.getElementById(id));

// Sorting speed: slider 1-5 -> pause between steps (read each step, so it also works mid-sort)
const sortSpeed = document.getElementById('sort-speed');
const sortSpeedLabel = document.getElementById('sort-speed-label');
const SORT_DELAYS = [900, 600, 350, 180, 80];
const SORT_SPEED_NAMES = ['Slowest', 'Slow', 'Normal', 'Fast', 'Fastest'];
const stepDelay = () => SORT_DELAYS[Number(sortSpeed.value) - 1];

sortSpeed.addEventListener('input', () => {
    sortSpeedLabel.textContent = SORT_SPEED_NAMES[Number(sortSpeed.value) - 1];
});

// Indicator showing which algorithm is running (or just finished)
const sortIndicator = document.getElementById('sort-indicator');
const SORT_INFO = {
    bubble: { name: 'Bubble Sort', running: 'comparing neighbors and swapping them', btn: 'bubble-sort-btn' },
    quick:  { name: 'Quicksort',   running: 'partitioning around a pivot',          btn: 'quick-sort-btn' }
};

/** algo: 'bubble' | 'quick' | null; status: 'running' | 'done' | 'idle' */
function setSortIndicator(algo, status) {
    const info = SORT_INFO[algo];
    sortIndicator.className = `sort-indicator ${status}${algo ? ' ' + algo : ''}`;
    sortIndicator.querySelector('.sort-indicator-name').textContent = info ? info.name : 'No sort running';
    sortIndicator.querySelector('.sort-indicator-state').textContent =
        status === 'running' ? `Running: ${info.running}` :
        status === 'done' ? 'Finished: array is sorted' :
        'Pick Bubble Sort or Quicksort';

    // Mark the button of the sort that is running
    Object.values(SORT_INFO).forEach(i => document.getElementById(i.btn).classList.remove('running'));
    if (info && status === 'running') document.getElementById(info.btn).classList.add('running');
}

function setSorting(state) {
    isSorting = state;
    arrayButtons.forEach(btn => { btn.disabled = state; });
    arrayInput.disabled = state;
}

/** Renders the array, highlighting active (comparing) and sorted cells. */
function renderArray(activeIndices = [], sortedIndices = []) {
    if (arrayData.length === 0) {
        arrayVisualizer.innerHTML = '<span class="placeholder-text">Array is empty</span>';
        return;
    }

    arrayVisualizer.innerHTML = '';

    arrayData.forEach((val, index) => {
        const cell = document.createElement('div');
        cell.className = 'array-cell';
        if (activeIndices.includes(index)) cell.classList.add('active');
        if (sortedIndices.includes(index)) cell.classList.add('sorted');

        const idx = document.createElement('span');
        idx.className = 'array-index';
        idx.textContent = index;

        const value = document.createElement('span');
        value.className = 'array-value';
        value.textContent = val;

        cell.append(idx, value);
        arrayVisualizer.appendChild(cell);
    });
}

document.getElementById('array-add-btn').addEventListener('click', () => {
    const raw = arrayInput.value.trim();

    if (!raw) {
        showToast('⚠️ Please enter a number to add into the array!', 'warning');
        return;
    }

    const num = Number(raw);
    if (!Number.isFinite(num)) {
        // The array is sorted numerically, so only numbers are accepted
        showToast(`⚠️ "${raw}" is not a number. Try something like 42 or -7.5.`, 'warning');
        return;
    }

    arrayData.push(num);
    arrayInput.value = '';
    showToast(`Added ${num} to array at index ${arrayData.length - 1}.`, 'success');
    renderArray();
});

document.getElementById('array-remove-btn').addEventListener('click', () => {
    if (arrayData.length === 0) {
        showToast('⚠️ Array is already empty! Nothing to remove.', 'warning');
        return;
    }

    const removedVal = arrayData.pop();
    showToast(`Removed ${removedVal} from the end of the array.`, 'danger');
    renderArray();
});

document.getElementById('array-random-btn').addEventListener('click', () => {
    arrayData = Array.from({ length: 6 }, () => Math.floor(Math.random() * 90) + 10);
    showToast('Generated random numeric array.', 'success');
    renderArray();
});

// --- Bubble Sort ---
document.getElementById('bubble-sort-btn').addEventListener('click', async () => {
    if (isSorting) return;
    if (arrayData.length < 2) {
        showToast('⚠️ Add at least 2 items to sort!', 'warning');
        return;
    }

    setSorting(true);
    setSortIndicator('bubble', 'running');
    showToast('Running Bubble Sort...', 'info');

    const n = arrayData.length;
    const sortedSet = [];

    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            renderArray([j, j + 1], sortedSet);
            await sleep(stepDelay());

            if (arrayData[j] > arrayData[j + 1]) {
                [arrayData[j], arrayData[j + 1]] = [arrayData[j + 1], arrayData[j]];
                renderArray([j, j + 1], sortedSet);
                await sleep(stepDelay());
            }
        }
        sortedSet.push(n - 1 - i); // the largest remaining value has "bubbled" into place
    }
    sortedSet.push(0);

    renderArray([], sortedSet);
    setSorting(false);
    setSortIndicator('bubble', 'done');
    showToast('Bubble Sort completed successfully!', 'success');
});

// --- Quicksort (Lomuto partition, last element as pivot) ---
document.getElementById('quick-sort-btn').addEventListener('click', async () => {
    if (isSorting) return;
    if (arrayData.length < 2) {
        showToast('⚠️ Add at least 2 items to sort!', 'warning');
        return;
    }

    setSorting(true);
    setSortIndicator('quick', 'running');
    showToast('Running Quicksort...', 'info');

    const arr = arrayData;
    const fixed = new Set(); // indices already in their final sorted position

    async function partition(low, high) {
        const pivot = arr[high];
        let i = low - 1;

        for (let j = low; j < high; j++) {
            renderArray([j, high], [...fixed]);
            await sleep(stepDelay());

            if (arr[j] < pivot) {
                i++;
                [arr[i], arr[j]] = [arr[j], arr[i]];
                renderArray([i, j], [...fixed]);
                await sleep(stepDelay());
            }
        }

        [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
        fixed.add(i + 1); // the pivot is now in its final position
        renderArray([i + 1], [...fixed]);
        await sleep(stepDelay());
        return i + 1;
    }

    async function quickSort(low, high) {
        if (low < high) {
            const pi = await partition(low, high);
            await quickSort(low, pi - 1);
            await quickSort(pi + 1, high);
        } else if (low === high) {
            fixed.add(low); // a single element is already sorted
        }
    }

    await quickSort(0, arr.length - 1);

    renderArray([], arr.map((_, i) => i));
    setSorting(false);
    setSortIndicator('quick', 'done');
    showToast('Quicksort completed successfully!', 'success');
});

bindEnter('array-input', 'array-add-btn');


/* ==========================================================================
   2. QUEUE (FIFO: First In, First Out)
   ========================================================================== */

let queueData = [];
const queueInput = document.getElementById('queue-input');
const queueVisualizer = document.getElementById('queue-visualizer');
const queueStatus = document.getElementById('queue-status');

function updateQueueStatus(action) {
    const info = queueData.length === 0
        ? 'The queue is empty.'
        : `Front: "${queueData[0]}", Rear: "${queueData[queueData.length - 1]}", Size: ${queueData.length}.`;
    queueStatus.textContent = action ? `${action} ${info}` : info;
}

function renderQueue() {
    if (queueData.length === 0) {
        queueVisualizer.innerHTML = '<span class="placeholder-text">Queue is empty</span>';
        return;
    }

    queueVisualizer.innerHTML = '';

    queueData.forEach(val => {
        const item = document.createElement('div');
        item.className = 'queue-item';
        item.textContent = val;
        queueVisualizer.appendChild(item);
    });
}

// Enqueue: add to the back of the line
document.getElementById('queue-enqueue-btn').addEventListener('click', () => {
    const val = queueInput.value.trim();

    if (!val) {
        showToast('⚠️ Please enter a value to enqueue!', 'warning');
        return;
    }

    queueData.push(val);
    queueInput.value = '';

    showToast(`Enqueued "${val}" to the back of the queue line.`, 'success');
    renderQueue();
    updateQueueStatus(`Enqueued "${val}".`);
});

// Dequeue: remove from the front of the line
document.getElementById('queue-dequeue-btn').addEventListener('click', () => {
    if (queueData.length === 0) {
        showToast('⚠️ Queue underflow! The waiting line is empty.', 'warning');
        return;
    }

    const dequeuedVal = queueData.shift();

    showToast(`Dequeued "${dequeuedVal}" from the front of the queue.`, 'danger');
    renderQueue();
    updateQueueStatus(`Dequeued "${dequeuedVal}".`);
});

bindEnter('queue-input', 'queue-enqueue-btn');


/* ==========================================================================
   3. STACK (LIFO: Last In, First Out)
   ========================================================================== */

let stackData = [];
let isPopping = false; // prevents double-pops while the exit animation plays
const stackInput = document.getElementById('stack-input');
const stackVisualizer = document.getElementById('stack-visualizer');
const stackStatus = document.getElementById('stack-status');

function updateStackStatus(action) {
    const info = stackData.length === 0
        ? 'The stack is empty.'
        : `Top: "${stackData[stackData.length - 1]}", Size: ${stackData.length}.`;
    stackStatus.textContent = action ? `${action} ${info}` : info;
}

function renderStack() {
    if (stackData.length === 0) {
        stackVisualizer.innerHTML = '<span class="placeholder-text">Stack is empty</span>';
        return;
    }

    stackVisualizer.innerHTML = '';

    // The visualizer uses flex-direction: column-reverse, so the first item sits at the
    // bottom and the last item (the top of the stack) is drawn at the top.
    stackData.forEach((val, index) => {
        const item = document.createElement('div');
        item.className = 'stack-item';
        if (index === stackData.length - 1) item.classList.add('is-top');
        item.textContent = val;
        stackVisualizer.appendChild(item);
    });
}

document.getElementById('stack-push-btn').addEventListener('click', () => {
    if (isPopping) return;
    const val = stackInput.value.trim();

    if (!val) {
        showToast('⚠️ Please enter a value to push onto the stack!', 'warning');
        return;
    }

    stackData.push(val);
    stackInput.value = '';

    showToast(`Pushed "${val}" onto the top of the stack.`, 'success');
    renderStack();
    updateStackStatus(`Pushed "${val}".`);
});

document.getElementById('stack-pop-btn').addEventListener('click', () => {
    if (isPopping) return;

    if (stackData.length === 0) {
        showToast('⚠️ Stack underflow! The stack is already empty.', 'warning');
        return;
    }

    isPopping = true;
    const poppedVal = stackData[stackData.length - 1];

    // The top of the stack is the LAST element in the DOM
    const topElement = stackVisualizer.lastElementChild;
    if (topElement) topElement.classList.add('pop-out');

    showToast(`Popped "${poppedVal}" from the top of the stack.`, 'danger');

    // Wait for the exit animation (200ms) before actually removing the value
    setTimeout(() => {
        stackData.pop();
        renderStack();
        updateStackStatus(`Popped "${poppedVal}".`);
        isPopping = false;
    }, 200);
});

document.getElementById('stack-peek-btn').addEventListener('click', () => {
    if (stackData.length === 0) {
        showToast('⚠️ Stack is empty! There is nothing to peek at.', 'warning');
        return;
    }

    const topVal = stackData[stackData.length - 1];
    showToast(`🔍 Peek: The top element is "${topVal}".`, 'info');
    updateStackStatus(`Peeked at "${topVal}".`);
});

bindEnter('stack-input', 'stack-push-btn');


/* ==========================================================================
   4. LINKED LIST (nodes & pointers)
   ========================================================================== */

let linkedList = [];
const llInput = document.getElementById('ll-input');
const llVisualizer = document.getElementById('ll-visualizer');

function renderLinkedList() {
    if (linkedList.length === 0) {
        llVisualizer.innerHTML = '<span class="placeholder-text">Linked list is empty</span>';
        return;
    }

    llVisualizer.innerHTML = '';

    linkedList.forEach((val, index) => {
        const nodeContainer = document.createElement('div');
        nodeContainer.className = 'll-node';

        const box = document.createElement('div');
        box.className = 'll-box';
        box.textContent = val;
        nodeContainer.appendChild(box);

        // Pointer arrow to the next node (the last node has none)
        if (index < linkedList.length - 1) {
            const arrow = document.createElement('span');
            arrow.className = 'll-arrow';
            arrow.innerHTML = '&rarr;';
            nodeContainer.appendChild(arrow);
        }

        llVisualizer.appendChild(nodeContainer);
    });
}

function addToLinkedList(where) {
    const val = llInput.value.trim();
    if (!val) {
        showToast('⚠️ Please enter a value for the Linked List!', 'warning');
        return;
    }

    if (where === 'head') linkedList.unshift(val);
    else linkedList.push(val);

    llInput.value = '';
    showToast(`Added "${val}" to the ${where === 'head' ? 'Head' : 'Tail'} of the Linked List.`, 'success');
    renderLinkedList();
}

document.getElementById('ll-add-head-btn').addEventListener('click', () => addToLinkedList('head'));
document.getElementById('ll-add-tail-btn').addEventListener('click', () => addToLinkedList('tail'));

document.getElementById('ll-remove-head-btn').addEventListener('click', () => {
    if (linkedList.length === 0) {
        showToast('⚠️ Linked List is already empty!', 'warning');
        return;
    }

    const removedVal = linkedList.shift();
    showToast(`Removed Head ("${removedVal}") from the Linked List.`, 'danger');
    renderLinkedList();
});

bindEnter('ll-input', 'll-add-tail-btn');


/* ==========================================================================
   5. BINARY SEARCH TREE (BST) BUILDER & TRAVERSALS
   ========================================================================== */

class TreeNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
    }
}

let treeRoot = null;
const treeInput = document.getElementById('tree-input');
const treeNodesContainer = document.getElementById('tree-nodes-container');
const traversalOutput = document.getElementById('traversal-output');

// Layout constants
const H_GAP = 50;  // horizontal spacing per in-order index
const V_GAP = 70;  // vertical spacing per level
const PAD = 30;    // padding around the tree

/** Smaller values go left, larger values go right, duplicates are ignored. */
function insertIntoStrictBST(root, val) {
    if (!root) return new TreeNode(val);

    if (val < root.val) {
        root.left = insertIntoStrictBST(root.left, val);
    } else if (val > root.val) {
        root.right = insertIntoStrictBST(root.right, val);
    }
    return root;
}

/**
 * Splits the raw text on commas/spaces into numbers. The word "null" is skipped.
 * Returns { values } on success or { error } naming the first bad token.
 */
function parseTreeInput(raw) {
    const tokens = raw.replace(/[\[\]]/g, ' ').split(/[\s,]+/).filter(Boolean);
    const values = [];

    for (const token of tokens) {
        if (token.toLowerCase() === 'null') continue;
        const num = Number(token);
        if (!Number.isFinite(num)) return { error: token };
        values.push(num);
    }
    return { values };
}

document.getElementById('tree-build-btn').addEventListener('click', () => {
    const rawInput = treeInput.value.trim();
    if (!rawInput) {
        showToast('⚠️ Please enter tree node values!', 'warning');
        return;
    }

    const { values, error } = parseTreeInput(rawInput);
    if (error !== undefined) {
        showToast(`⚠️ "${error}" is not a number. Use comma-separated values like: 10, 5, 15, 3, 7`, 'warning');
        return;
    }
    if (values.length === 0) {
        showToast('⚠️ No valid numbers found. Try: 10, 5, 15, 3, 7', 'warning');
        return;
    }

    treeRoot = null;
    values.forEach(val => { treeRoot = insertIntoStrictBST(treeRoot, val); });

    const duplicates = values.length - new Set(values).size;
    traversalOutput.textContent = 'Traversal: —'; // the old result no longer matches the new tree
    renderTree();

    const note = duplicates > 0 ? ` ${duplicates} duplicate${duplicates > 1 ? 's were' : ' was'} ignored.` : '';
    showToast(`Successfully built Binary Search Tree!${note}`, 'success');
});

document.getElementById('tree-clear-btn').addEventListener('click', () => {
    treeRoot = null;
    treeInput.value = '';
    traversalOutput.textContent = 'Traversal: —';
    showToast('Cleared the Binary Tree.', 'danger');
    renderTree();
});

/**
 * Assigns each node an (x, y) position:
 * x = in-order index * H_GAP, y = depth * V_GAP.
 */
function layoutTree(node, depth, counter) {
    if (!node) return;
    layoutTree(node.left, depth + 1, counter);
    node.x = PAD + counter.i++ * H_GAP;
    node.y = PAD + depth * V_GAP;
    node.depth = depth;
    layoutTree(node.right, depth + 1, counter);
}

/** Draws the tree into one canvas box so nodes and lines share the same origin. */
function renderTree() {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    treeNodesContainer.innerHTML = '';

    if (!treeRoot) {
        treeNodesContainer.innerHTML = '<span class="placeholder-text">Tree is empty</span>';
        return;
    }

    const counter = { i: 0 };
    layoutTree(treeRoot, 0, counter);

    let maxDepth = 0;
    const nodes = [];
    (function collect(n) {
        if (!n) return;
        maxDepth = Math.max(maxDepth, n.depth);
        nodes.push(n);
        collect(n.left);
        collect(n.right);
    })(treeRoot);

    const width = PAD * 2 + (counter.i - 1) * H_GAP;
    const height = PAD * 2 + maxDepth * V_GAP;

    // margin auto centers the canvas when the tree is small
    const canvas = document.createElement('div');
    canvas.className = 'tree-canvas';
    canvas.style.cssText = `position:relative; margin:0 auto; width:${width}px; height:${height}px;`;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'tree-svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);

    // Edges first, so nodes are drawn on top of them
    nodes.forEach(n => {
        [n.left, n.right].forEach(child => {
            if (!child) return;
            const line = document.createElementNS(SVG_NS, 'line');
            line.setAttribute('x1', n.x);
            line.setAttribute('y1', n.y);
            line.setAttribute('x2', child.x);
            line.setAttribute('y2', child.y);
            line.setAttribute('class', 'tree-line');
            svg.appendChild(line);
        });
    });
    canvas.appendChild(svg);

    nodes.forEach(n => {
        const el = document.createElement('div');
        el.className = 'tree-node';
        el.textContent = n.val;
        el.style.left = n.x + 'px';
        el.style.top = n.y + 'px';
        canvas.appendChild(el);
    });

    treeNodesContainer.appendChild(canvas);

    // On narrow screens a wide tree overflows its box; scroll so the root is in view
    const treeBox = treeNodesContainer.closest('.tree-visualizer');
    if (treeBox) treeBox.scrollLeft = (treeBox.scrollWidth - treeBox.clientWidth) / 2;
}

// --- Traversal algorithms ---
function preOrderTraversal(node, result = []) {
    if (!node) return result;
    result.push(node.val);
    preOrderTraversal(node.left, result);
    preOrderTraversal(node.right, result);
    return result;
}

function inOrderTraversal(node, result = []) {
    if (!node) return result;
    inOrderTraversal(node.left, result);
    result.push(node.val);
    inOrderTraversal(node.right, result);
    return result;
}

function postOrderTraversal(node, result = []) {
    if (!node) return result;
    postOrderTraversal(node.left, result);
    postOrderTraversal(node.right, result);
    result.push(node.val);
    return result;
}

/** BFS / level-order: visits the tree one level at a time, left to right, using a queue. */
function bfsTraversal(root) {
    const result = [];
    if (!root) return result;
    const queue = [root];
    while (queue.length > 0) {
        const node = queue.shift();
        result.push(node.val);
        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
    }
    return result;
}

function runTraversal(label, traversalFn) {
    if (!treeRoot) {
        showToast('⚠️ Binary tree is empty! Build a tree first.', 'warning');
        return;
    }
    traversalOutput.textContent = `${label}: ${traversalFn(treeRoot).join(' → ')}`;
    showToast(`Executed ${label} traversal.`, 'success');
}

document.getElementById('traverse-pre-btn').addEventListener('click', () => runTraversal('Pre-order', preOrderTraversal));
document.getElementById('traverse-in-btn').addEventListener('click', () => runTraversal('In-order', inOrderTraversal));
document.getElementById('traverse-post-btn').addEventListener('click', () => runTraversal('Post-order', postOrderTraversal));
document.getElementById('traverse-bfs-btn').addEventListener('click', () => runTraversal('BFS (Level-order)', bfsTraversal));

bindEnter('tree-input', 'tree-build-btn');


/* ==========================================================================
   6. RELATIONAL GRAPH BUILDER (undirected)
   ========================================================================== */

let graphVertices = [];
let graphEdges = [];

const graphInput = document.getElementById('graph-input');
const graphVisualizer = document.getElementById('graph-visualizer');
const graphSvg = document.getElementById('graph-svg');
const graphNodesContainer = document.getElementById('graph-nodes-container');

document.getElementById('graph-build-btn').addEventListener('click', () => {
    const rawInput = graphInput.value.trim();
    if (!rawInput) {
        showToast('⚠️ Please enter graph connections!', 'warning');
        return;
    }

    const vertices = new Set();
    const edges = [];
    let invalidPairs = 0;

    // Accepts "A-B", "A–B" and "A->B" (all treated as undirected connections)
    rawInput.split(',').map(pair => pair.trim()).filter(Boolean).forEach(pair => {
        const parts = pair.split(/\s*(?:->|-|–|—|>)\s*/).map(p => p.trim().toUpperCase());

        if (parts.length !== 2 || !parts[0] || !parts[1]) {
            invalidPairs++;
            return;
        }

        const [from, to] = parts;
        if (from === to) return; // skip self-loops

        vertices.add(from);
        vertices.add(to);

        const exists = edges.some(e =>
            (e.from === from && e.to === to) || (e.from === to && e.to === from)
        );
        if (!exists) edges.push({ from, to });
    });

    if (vertices.size === 0) {
        showToast('⚠️ Invalid format! Use pairs like: A-B, B-C, C-A', 'warning');
        return;
    }

    graphVertices = Array.from(vertices);
    graphEdges = edges;
    renderGraph();

    const note = invalidPairs > 0 ? ` Skipped ${invalidPairs} invalid pair${invalidPairs > 1 ? 's' : ''}.` : '';
    showToast(`Successfully built relational graph!${note}`, invalidPairs > 0 ? 'warning' : 'success');
});

document.getElementById('graph-clear-btn').addEventListener('click', () => {
    graphVertices = [];
    graphEdges = [];
    graphInput.value = '';
    document.getElementById('graph-node-input').value = '';
    renderGraph();
    showToast('Cleared the graph.', 'danger');
});

/** Adds a single vertex with no edges (an isolated node). */
function addGraphNode() {
    const nodeInput = document.getElementById('graph-node-input');
    const name = nodeInput.value.trim().toUpperCase();

    if (!name) {
        showToast('⚠️ Please enter a node name!', 'warning');
        return;
    }
    // These characters are used as separators when building from connections
    if (/[,\-–—>]/.test(name)) {
        showToast('⚠️ Node names cannot contain commas, dashes or ">".', 'warning');
        return;
    }
    if (graphVertices.includes(name)) {
        showToast(`⚠️ Node ${name} already exists!`, 'warning');
        return;
    }

    graphVertices.push(name);
    renderGraph();
    nodeInput.value = '';
    nodeInput.focus();
    showToast(`Added node ${name} with no edges.`, 'success');
}

document.getElementById('graph-add-node-btn').addEventListener('click', addGraphNode);
bindEnter('graph-node-input', 'graph-add-node-btn');

const adjMatrixEl = document.getElementById('adj-matrix');
const adjListEl = document.getElementById('adj-list');

/** Builds a neighbour map {vertex: [neighbours]} in vertex order (graph is undirected). */
function buildAdjacency() {
    const adj = {};
    graphVertices.forEach(v => { adj[v] = []; });
    graphEdges.forEach(({ from, to }) => {
        adj[from].push(to);
        adj[to].push(from);
    });
    const order = v => graphVertices.indexOf(v);
    graphVertices.forEach(v => adj[v].sort((a, b) => order(a) - order(b)));
    return adj;
}

/** Draws the adjacency matrix and adjacency list (text is set with textContent, so input stays safe). */
function renderGraphRepresentations() {
    adjMatrixEl.innerHTML = '';
    adjListEl.innerHTML = '';

    if (graphVertices.length === 0) {
        adjMatrixEl.innerHTML = '<span class="placeholder-text">Build a graph to see its matrix</span>';
        adjListEl.innerHTML = '<span class="placeholder-text">Build a graph to see its list</span>';
        return;
    }

    const adj = buildAdjacency();

    // --- Matrix ---
    const table = document.createElement('table');
    table.className = 'adj-table';

    const headRow = table.insertRow();
    headRow.insertCell().className = 'adj-corner';
    graphVertices.forEach(v => {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = v;
        headRow.appendChild(th);
    });

    graphVertices.forEach(row => {
        const tr = table.insertRow();
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = row;
        tr.appendChild(th);

        graphVertices.forEach(col => {
            const connected = adj[row].includes(col);
            const td = tr.insertCell();
            td.textContent = connected ? '1' : '0';
            if (connected) td.className = 'adj-on';
        });
    });
    adjMatrixEl.appendChild(table);

    // --- List ---
    graphVertices.forEach(v => {
        const line = document.createElement('div');
        line.className = 'adj-list-row';

        const key = document.createElement('span');
        key.className = 'adj-list-key';
        key.textContent = v;
        line.appendChild(key);

        const arrow = document.createElement('span');
        arrow.className = 'adj-list-arrow';
        arrow.textContent = '→';
        line.appendChild(arrow);

        const neighbours = document.createElement('span');
        neighbours.className = 'adj-list-values';
        neighbours.textContent = adj[v].length ? adj[v].join(', ') : '(none)';
        line.appendChild(neighbours);

        adjListEl.appendChild(line);
    });
}

/** Places the vertices evenly on a circle and draws a line for each connection. */
function renderGraph() {
    graphNodesContainer.innerHTML = '';
    graphSvg.innerHTML = '';
    renderGraphRepresentations();

    if (graphVertices.length === 0) {
        graphNodesContainer.innerHTML = '<span class="placeholder-text">Graph is empty</span>';
        return;
    }

    const width = graphVisualizer.clientWidth;
    const height = graphVisualizer.clientHeight;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.max(Math.min(centerX, centerY) - 50, 40);

    const nodeCoords = {};

    graphVertices.forEach((v, index) => {
        const angle = (index * 2 * Math.PI) / graphVertices.length;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        nodeCoords[v] = { x, y };

        const nodeEl = document.createElement('div');
        nodeEl.className = 'graph-node-circle';
        nodeEl.style.left = `${x}px`;
        nodeEl.style.top = `${y}px`;
        nodeEl.textContent = v;
        graphNodesContainer.appendChild(nodeEl);
    });

    graphEdges.forEach(edge => {
        const start = nodeCoords[edge.from];
        const end = nodeCoords[edge.to];
        if (!start || !end) return;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', start.x);
        line.setAttribute('y1', start.y);
        line.setAttribute('x2', end.x);
        line.setAttribute('y2', end.y);
        line.setAttribute('class', 'graph-edge-line');
        graphSvg.appendChild(line);
    });
}

bindEnter('graph-input', 'graph-build-btn');

// Positions are in pixels, so redraw the graph when its width changes.
// (Checking the width avoids needless redraws when mobile browsers fire resize while scrolling.)
let resizeTimer;
let lastGraphWidth = graphVisualizer.clientWidth;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        const width = graphVisualizer.clientWidth;
        if (width !== lastGraphWidth) {
            lastGraphWidth = width;
            if (graphVertices.length > 0) renderGraph();
        }
    }, 150);
});