(function () {
  if (document.getElementById("hrl-btn")) return;

  const btn = document.createElement("button");
  btn.id = "hrl-btn";
  btn.textContent = "Scan for Landmines";
  btn.style.cssText =
    "position:fixed;bottom:24px;right:24px;z-index:99999;background:#9f2d22;color:#fff;border:0;" +
    "border-radius:8px;padding:10px 14px;font:600 13px system-ui;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2)";

  const panel = document.createElement("div");
  panel.id = "hrl-panel";
  panel.style.cssText =
    "position:fixed;bottom:70px;right:24px;width:360px;max-height:60vh;overflow:auto;z-index:99999;" +
    "background:#fff;border:1px solid #ddd;border-radius:10px;padding:12px;font:13px system-ui;display:none;" +
    "box-shadow:0 8px 24px rgba(0,0,0,.18);color:#1d2330";

  document.body.append(btn, panel);

  let docType = "termination";

  function show(text) {
    panel.replaceChildren(document.createTextNode(text));
    panel.style.display = "block";
  }

  function render(res, box) {
    panel.replaceChildren();
    const top = document.createElement("div");
    top.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px";
    const head = document.createElement("div");
    head.style.cssText = "font-weight:700";
    head.textContent = `Score ${res.score}/100 · ${res.findings.length} flag(s)`;
    const resetBtn = document.createElement("button");
    resetBtn.textContent = "Reset key";
    resetBtn.style.cssText = "background:none;border:0;color:#5b6474;font-size:11px;cursor:pointer;text-decoration:underline";
    resetBtn.onclick = async () => {
      await chrome.storage.sync.remove("apiKey");
      show("API key cleared. Click Scan for Landmines to enter a new key.");
    };
    top.append(head, resetBtn);

    const sub = document.createElement("div");
    sub.style.cssText = "font-size:11px;color:#5b6474;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:6px";
    const note = document.createElement("span");
    note.textContent = "Not legal advice.";
    const sel = document.createElement("select");
    sel.style.cssText = "font-size:11px;border:1px solid #ddd;border-radius:4px;padding:2px 4px";
    [
      ["termination", "Termination"],
      ["pip", "PIP"],
      ["investigation", "Investigation"],
      ["review", "Perf review"],
      ["other", "Other"],
    ].forEach(([val, label]) => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = label;
      if (val === docType) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.onchange = () => {
      docType = sel.value;
    };
    sub.append(note, sel);
    panel.append(top, sub);

    if (!res.findings.length) {
      panel.appendChild(document.createTextNode("No flags found. A human reviewer should still sign off."));
      return;
    }

    res.findings.forEach((f) => {
      const card = document.createElement("div");
      card.style.cssText = "border-left:4px solid " + (f.severity === "high" ? "#9f2d22" : "#b7791f") + ";padding:8px;margin:8px 0;background:#fafafa";
      const tag = document.createElement("div");
      tag.style.cssText = "font-size:11px;font-weight:700;color:#5b6474";
      tag.textContent = `${f.severity.toUpperCase()} · ${f.tier === "must_fix" ? "MUST FIX" : "SHOULD FIX"} · ${f.category}`;
      const quote = document.createElement("div");
      quote.style.cssText = "margin:4px 0;font-style:italic";
      quote.textContent = `"${f.quote}"`;
      const why = document.createElement("div");
      why.style.cssText = "font-size:12px;color:#5b6474";
      why.textContent = f.explanation || "";
      card.append(tag, quote, why);

      if (f.rewrite && box) {
        const row = document.createElement("div");
        row.style.cssText = "margin-top:6px;display:flex;gap:6px";
        const ins = document.createElement("button");
        ins.textContent = "Insert rewrite";
        ins.style.cssText = "background:#1f5d50;color:#fff;border:0;border-radius:6px;padding:5px 8px;cursor:pointer";
        ins.onclick = () => {
          const current = box.innerText;
          if (current.includes(f.quote)) {
            box.innerText = current.replace(f.quote, f.rewrite);
            box.dispatchEvent(new Event("input", { bubbles: true }));
            ins.textContent = "Inserted";
            ins.disabled = true;
          } else {
            ins.textContent = "Text changed. Edit by hand.";
          }
        };
        const ign = document.createElement("button");
        ign.textContent = "Dismiss";
        ign.style.cssText = "background:#fff;color:#1f5d50;border:1px solid #1f5d50;border-radius:6px;padding:5px 8px;cursor:pointer";
        ign.onclick = () => card.remove();
        row.append(ins, ign);
        card.appendChild(row);
      }
      panel.appendChild(card);
    });
  }

  btn.addEventListener("click", async () => {
    const box = document.querySelector('div[aria-label="Message Body"][contenteditable="true"]');
    if (!box) return show("Open a Gmail compose window first.");

    let { apiKey } = await chrome.storage.sync.get("apiKey");
    if (!apiKey) {
      apiKey = window.prompt("Paste your HRlayers API key (from Settings and billing):");
      if (!apiKey) return;
      await chrome.storage.sync.set({ apiKey: apiKey.trim() });
    }

    show("Scanning...");
    chrome.runtime.sendMessage({ type: "scan", text: box.innerText, docType }, (res) => {
      if (chrome.runtime.lastError || !res) return show("Scan failed. Try again.");
      if (res.error) return show(res.error);
      render(res, box);
    });
  });
})();
