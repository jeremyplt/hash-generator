"use client";
import { useState, useEffect } from "react";

const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;

async function hash(algo: string, text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest(algo, data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function Home() {
  const [input, setInput] = useState("Hello, World!");
  const [hashes, setHashes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!input) { setHashes({}); return; }
    Promise.all(ALGOS.map(async (algo) => [algo, await hash(algo, input)] as const))
      .then((results) => setHashes(Object.fromEntries(results)));
  }, [input]);

  const copy = (text: string) => navigator.clipboard.writeText(text);

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">🔒 Hash Generator</h1>
      <p className="text-gray-400 mb-6">Generate cryptographic hashes for any text</p>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter text to hash..."
        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm min-h-[100px] resize-none mb-6"
      />

      <div className="space-y-3">
        {ALGOS.map((algo) => (
          <div key={algo} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-400">{algo}</span>
              <button onClick={() => copy(hashes[algo] || "")} className="bg-gray-800 px-3 py-1 rounded text-xs hover:bg-gray-700">📋 Copy</button>
            </div>
            <code className="text-xs font-mono text-green-400 break-all">{hashes[algo] || ""}</code>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-gray-900 rounded-xl p-4 border border-gray-800">
        <h2 className="text-sm text-gray-400 mb-2">Input Stats</h2>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div><span className="text-gray-500">Characters:</span> {input.length}</div>
          <div><span className="text-gray-500">Words:</span> {input.trim() ? input.trim().split(/\s+/).length : 0}</div>
          <div><span className="text-gray-500">Bytes:</span> {new TextEncoder().encode(input).length}</div>
        </div>
      </div>
    </main>
  );
}
