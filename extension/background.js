// Calls the HRlayers API from the service worker (avoids page CORS limits).
const API_BASE = "https://hrlayers.vercel.app"; // change if you deploy elsewhere (also update manifest host_permissions)

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.type !== "scan") return false;
  chrome.storage.sync.get(["apiKey"], async ({ apiKey }) => {
    if (!apiKey) return reply({ error: "No API key saved." });
    try {
      const r = await fetch(`${API_BASE}/api/review/quick`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ text: msg.text, doc_type: msg.docType || "termination" }),
      });
      const data = await r.json();
      reply(r.ok ? data : { error: data.error || "Scan failed" });
    } catch {
      reply({ error: "Network error. Check your connection." });
    }
  });
  return true; // keep the channel open for the async reply
});
