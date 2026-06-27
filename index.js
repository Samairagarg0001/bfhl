const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

const EDGE_RE = /^[A-Z]->[A-Z]$/;

app.post("/bfhl", (req, res) => {
    const data = req.body?.data ?? [];
    const invalid_entries = [];
    const duplicate_edges = [];
    const edgeSet = new Set();
    const childParent = {};
    const edges = [];

    for (const raw of data) {
        const entry = String(raw).trim();
        if (!EDGE_RE.test(entry)) { invalid_entries.push(raw); continue; }
        const [p, c] = [entry[0], entry[3]];
        if (p === c) { invalid_entries.push(raw); continue; }
        const key = `${p}->${c}`;
        if (edgeSet.has(key)) {
            if (!duplicate_edges.includes(key)) duplicate_edges.push(key);
            continue;
        }
        if (childParent[c] !== undefined && childParent[c] !== p) continue;
        edgeSet.add(key);
        childParent[c] = p;
        edges.push([p, c]);
    }

    // Build adjacency list and in-degree map
    const adj = {};
    const inDeg = {};
    const allNodes = new Set();
    for (const [p, c] of edges) {
        allNodes.add(p); allNodes.add(c);
        if (!adj[p]) adj[p] = [];
        adj[p].push(c);
        inDeg[c] = (inDeg[c] || 0) + 1;
        if (inDeg[p] === undefined) inDeg[p] = 0;
    }

    // Union-Find for connected components
    const parent = {};
    const find = (x) => { if (parent[x] !== x) parent[x] = find(parent[x]); return parent[x]; };
    const union = (a, b) => { parent[find(a)] = find(b); };
    for (const n of allNodes) parent[n] = n;
    for (const [p, c] of edges) union(p, c);

    const components = {};
    for (const n of allNodes) {
        const r = find(n);
        if (!components[r]) components[r] = new Set();
        components[r].add(n);
    }

    const hierarchies = [];
    let total_trees = 0, total_cycles = 0, largest_tree_root = null, largest_tree_size = 0;

    for (const nodes of Object.values(components)) {
        const nodeArr = [...nodes];
        const roots = nodeArr.filter(n => !inDeg[n]);
        const has_cycle = roots.length === 0;

        if (has_cycle) {
            total_cycles++;
            const root = nodeArr.sort()[0];
            hierarchies.push({ root, tree: {}, has_cycle: true });
        } else {
            total_trees++;
            const root = roots.sort()[0];

            const buildTree = (node) => {
                const children = adj[node] || [];
                if (!children.length) return {};
                const obj = {};
                for (const c of children.sort()) obj[c] = buildTree(c);
                return obj;
            };

            const calcDepth = (node) => {
                const children = adj[node] || [];
                if (!children.length) return 1;
                return 1 + Math.max(...children.map(calcDepth));
            };

            const tree = buildTree(root);
            const depth = calcDepth(root);
            hierarchies.push({ root, tree, depth });

            const size = nodeArr.length;
            if (
                size > largest_tree_size ||
                (size === largest_tree_size && (!largest_tree_root || root < largest_tree_root))
            ) {
                largest_tree_size = size;
                largest_tree_root = root;
            }
        }
    }

    res.json({
        user_id: "johndoe_17091999",
        email_id: "john.doe@college.edu",
        college_roll_number: "21CS1001",
        hierarchies,
        invalid_entries,
        duplicate_edges,
        summary: { total_trees, total_cycles, largest_tree_root },
    });
});

app.listen(3001, () => console.log("Backend running on http://localhost:3001"));