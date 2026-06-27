import React, { useState } from "react";

const DEFAULT = `{
  "data": ["A->B", "B->C", "A->D", "E->F", "F->E", "hello", "A->B", "X->X"]
}`;

function TreeNode({ name, children }) {
    const keys = Object.keys(children || {});
    return (
        <li>
            <span className="node">{name}</span>
            {keys.length > 0 && (
                <ul>{keys.map(k => <TreeNode key={k} name={k} children={children[k]} />)}</ul>
            )}
        </li>
    );
}

export default function App() {
    const [input, setInput] = useState(DEFAULT);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const submit = async () => {
        setError(null); setResult(null); setLoading(true);
        try {
            const body = JSON.parse(input);
            const res = await fetch("http://localhost:3001/bfhl", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            setResult(await res.json());
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #0d0f14; --surface: #161921; --border: #252a35;
          --accent: #5b8fff; --accent2: #a78bfa; --text: #e4e8f0;
          --muted: #6b7280; --error: #f87171; --cycle: #fb923c;
          --mono: "JetBrains Mono", "Fira Code", monospace;
          --sans: "Inter", system-ui, sans-serif;
        }
        body { background: var(--bg); color: var(--text); font-family: var(--sans); min-height: 100vh; }
        .app { max-width: 900px; margin: 0 auto; padding: 2rem 1.5rem 4rem; }
        header { margin-bottom: 2.5rem; }
        .eyebrow { font-size: .7rem; letter-spacing: .15em; text-transform: uppercase; color: var(--accent); font-weight: 600; margin-bottom: .5rem; }
        h1 { font-size: 1.75rem; font-weight: 700; letter-spacing: -.02em; }
        h1 span { color: var(--accent); }
        .sub { color: var(--muted); font-size: .875rem; margin-top: .4rem; }
        .input-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 1rem; }
        .input-label { padding: .6rem 1rem; border-bottom: 1px solid var(--border); font-size: .7rem; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); font-family: var(--mono); }
        textarea { width: 100%; background: transparent; border: none; outline: none; color: var(--text); font-family: var(--mono); font-size: .8rem; padding: 1rem; resize: vertical; min-height: 140px; line-height: 1.6; }
        button.submit { background: var(--accent); color: #fff; border: none; border-radius: 8px; padding: .65rem 1.6rem; font-size: .875rem; font-weight: 600; cursor: pointer; transition: opacity .15s; display: flex; align-items: center; gap: .5rem; }
        button.submit:hover { opacity: .85; }
        button.submit:disabled { opacity: .4; cursor: not-allowed; }
        .error-box { background: #2d1515; border: 1px solid #7f2020; border-radius: 10px; padding: 1rem 1.2rem; color: var(--error); font-size: .85rem; margin-top: 1.2rem; }
        .results { margin-top: 2rem; display: grid; gap: 1.2rem; }
        .meta-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.2rem 1.4rem; }
        .meta-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: .75rem; margin-top: .9rem; }
        .meta-item { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: .75rem 1rem; }
        .meta-key { font-size: .65rem; text-transform: uppercase; letter-spacing: .1em; color: var(--muted); margin-bottom: .3rem; }
        .meta-val { font-family: var(--mono); font-size: .875rem; color: var(--text); }
        .section-title { font-size: .7rem; text-transform: uppercase; letter-spacing: .12em; color: var(--muted); font-weight: 600; margin-bottom: .9rem; }
        .h-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem; }
        .h-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.1rem 1.2rem; }
        .h-card.cycle { border-color: var(--cycle); }
        .h-card.tree { border-color: #1d3461; }
        .h-badge { display: inline-block; font-size: .65rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; padding: .2rem .55rem; border-radius: 4px; margin-bottom: .75rem; }
        .badge-cycle { background: #3a1a00; color: var(--cycle); }
        .badge-tree { background: #0f1e38; color: var(--accent); }
        .h-root { font-family: var(--mono); font-size: 1.1rem; font-weight: 700; color: var(--text); margin-bottom: .3rem; }
        .h-depth { font-size: .75rem; color: var(--muted); margin-bottom: .75rem; }
        .tree-viz ul { list-style: none; padding-left: 1.1rem; border-left: 1px solid var(--border); margin-top: .35rem; }
        .tree-viz > ul { padding-left: 0; border-left: none; }
        .tree-viz .node { font-family: var(--mono); font-size: .8rem; color: var(--accent2); display: inline-block; padding: .15rem .4rem; background: #1a1630; border-radius: 4px; margin: .2rem 0; }
        .pills-row { display: flex; flex-wrap: wrap; gap: .4rem; margin-top: .5rem; }
        .pill { font-family: var(--mono); font-size: .75rem; padding: .2rem .55rem; border-radius: 5px; }
        .pill-err { background: #2d1515; color: var(--error); }
        .pill-dup { background: #1a1630; color: var(--accent2); }
        .summary-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.2rem 1.4rem; }
        .sum-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: .75rem; margin-top: .9rem; }
        .sum-item { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: .9rem 1rem; text-align: center; }
        .sum-num { font-size: 1.6rem; font-weight: 800; font-family: var(--mono); color: var(--accent); }
        .sum-label { font-size: .65rem; text-transform: uppercase; letter-spacing: .1em; color: var(--muted); margin-top: .25rem; }
        .spinner { width: 14px; height: 14px; border: 2px solid #fff4; border-top-color: #fff; border-radius: 50%; animation: spin .6s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
            <div className="app">
                <header>
                    <div className="eyebrow">Graph Parser · BFHL</div>
                    <h1>Hierarchy <span>Analyzer</span></h1>
                    <p className="sub">Parse edge lists into tree & cycle hierarchies</p>
                </header>

                <div className="input-card">
                    <div className="input-label">JSON Input · data[]</div>
                    <textarea value={input} onChange={e => setInput(e.target.value)} spellCheck={false} />
                </div>
                <button className="submit" onClick={submit} disabled={loading}>
                    {loading ? <><div className="spinner" /> Processing…</> : "→ Parse Graph"}
                </button>

                {error && (
                    <div className="error-box">
                        ✗ {error.includes("Failed to fetch")
                            ? "Cannot reach backend on :3001 — is it running?"
                            : error}
                    </div>
                )}

                {result && (
                    <div className="results">
                        <div className="meta-card">
                            <div className="section-title">Identity</div>
                            <div className="meta-grid">
                                {[["User ID", result.user_id], ["Email", result.email_id], ["Roll No.", result.college_roll_number]].map(([k, v]) => (
                                    <div key={k} className="meta-item">
                                        <div className="meta-key">{k}</div>
                                        <div className="meta-val">{v}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <div className="section-title">Hierarchies · {result.hierarchies.length}</div>
                            <div className="h-grid">
                                {result.hierarchies.map((h, i) => (
                                    <div key={i} className={`h-card ${h.has_cycle ? "cycle" : "tree"}`}>
                                        <div className={`h-badge ${h.has_cycle ? "badge-cycle" : "badge-tree"}`}>
                                            {h.has_cycle ? "Cycle" : "Tree"}
                                        </div>
                                        <div className="h-root">{h.root}</div>
                                        {!h.has_cycle && <div className="h-depth">depth {h.depth}</div>}
                                        {!h.has_cycle && Object.keys(h.tree).length > 0 && (
                                            <div className="tree-viz">
                                                <ul><TreeNode name={h.root} children={h.tree} /></ul>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="summary-card">
                            <div className="section-title">Summary</div>
                            <div className="sum-grid">
                                <div className="sum-item"><div className="sum-num">{result.summary.total_trees}</div><div className="sum-label">Trees</div></div>
                                <div className="sum-item"><div className="sum-num">{result.summary.total_cycles}</div><div className="sum-label">Cycles</div></div>
                                <div className="sum-item"><div className="sum-num">{result.summary.largest_tree_root ?? "—"}</div><div className="sum-label">Largest Tree Root</div></div>
                            </div>
                        </div>

                        {result.invalid_entries?.length > 0 && (
                            <div className="meta-card">
                                <div className="section-title">Invalid Entries · {result.invalid_entries.length}</div>
                                <div className="pills-row">
                                    {result.invalid_entries.map((e, i) => <span key={i} className="pill pill-err">{String(e)}</span>)}
                                </div>
                            </div>
                        )}

                        {result.duplicate_edges?.length > 0 && (
                            <div className="meta-card">
                                <div className="section-title">Duplicate Edges · {result.duplicate_edges.length}</div>
                                <div className="pills-row">
                                    {result.duplicate_edges.map((e, i) => <span key={i} className="pill pill-dup">{e}</span>)}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}