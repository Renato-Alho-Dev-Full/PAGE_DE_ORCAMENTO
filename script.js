    // ---------------------------
    // Helpers (money formatting)
    // ---------------------------
    const fmtBRL = (value) => {
      const n = Number(value || 0);
      return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    };

    // Fixed values
    const SETUP = 7000;
    const MONTHLY = 4300;

    // DOM (safe lookups) — the form may be commented out on the page,
    // so guard access to avoid runtime exceptions that stop the whole script
    const adSpendInput = document.getElementById("adSpend"); // may be null
    const adSpendPreview = document.getElementById("adSpendPreview");
    const setupOut = document.getElementById("setupOut");
    const monthlyOut = document.getElementById("monthlyOut");
    const adSpendOut = document.getElementById("adSpendOut");
    const firstMonthOut = document.getElementById("firstMonthOut");
    const recurringOut = document.getElementById("recurringOut");
    const summaryBox = document.getElementById("summaryBox");
    const copyBtn = document.getElementById("copyBtn");
    const form = document.getElementById("budgetForm");
    const serv_opOut = document.getElementById("serv_opOut"); 

    // sensible defaults when inputs are not present
    const DEFAULT_AD_SPEND = 2000;

    function getAdSpend() {
      // read from input if present, else use default
      const raw = adSpendInput && typeof adSpendInput.value !== "undefined" ? adSpendInput.value : DEFAULT_AD_SPEND;
      return Math.max(0, Number(raw || 0));
    }

    function recalc() {
      const adSpend = getAdSpend();
      if (adSpendPreview) adSpendPreview.textContent = fmtBRL(adSpend).replace("R$", "").trim();

      if (setupOut) setupOut.textContent = fmtBRL(SETUP);
      if (monthlyOut) monthlyOut.textContent = fmtBRL(MONTHLY);
      if (adSpendOut) adSpendOut.textContent = fmtBRL(adSpend);

      const firstMonth = SETUP;
      const recurring = MONTHLY;

      if (firstMonthOut) firstMonthOut.textContent = fmtBRL(firstMonth);
      if (recurringOut) recurringOut.textContent = fmtBRL(recurring);
    }

    // attach listener only if the input exists
    if (adSpendInput && adSpendInput.addEventListener) {
      adSpendInput.addEventListener("input", recalc);
    }
    // initial calculation
    recalc();

    // ---------------------------
    // Generate summary text (safe access to optional fields)
    // ---------------------------
    function safeVal(id, fallback = "") {
      const el = document.getElementById(id);
      return el && typeof el.value !== "undefined" ? (el.value || fallback) : fallback;
    }

    function buildSummary() {
      const clientName = (safeVal("clientName", "Cliente")).trim();
      const contact = (safeVal("contact", "")).trim();
      const objective = (safeVal("objective", "")).trim();
      const region = (safeVal("region", "")).trim();
      const start = (safeVal("start", "")).trim();
      const notes = (safeVal("notes", "")).trim();
      const adSpend = getAdSpend();

      const firstMonth = SETUP + MONTHLY + adSpend;
      const recurring = MONTHLY + adSpend;

      const lines = [
        `📌 *FREQUÊNCIA — Orçamento de Tráfego Pago (Meta Ads)*`,
        `Cliente: *${clientName}*`,
        contact ? `Contato: ${contact}` : null,
        "",
        `🎯 Objetivo: ${objective || "—"}`,
        region ? `📍 Região: ${region}` : null,
        `🗓️ Início desejado: ${start || "—"}`,
        "",
        `💼 Implantação (setup — uma vez): *${fmtBRL(SETUP)}*`,
        `🔁 Mensalidade (gestão/operacional): *${fmtBRL(MONTHLY)}* / mês`,
        `📣 Investimento em tráfego (variável): *${fmtBRL(adSpend)}* / mês`,
        "",
        `✅ *Valor para Adesão*: *${fmtBRL(firstMonth)}*`,
        `✅ *Total mensal recorrente*: *${fmtBRL(recurring)}*`,
        "",
        `🧠 Observação: o investimento em tráfego é ajustável conforme meta, alcance e custo por resultado.`,
        notes ? `📝 Notas: ${notes}` : null
      ].filter(Boolean);

      return lines.join("\n");
    }

    if (form && form.addEventListener) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        recalc();
        const text = buildSummary();
        if (summaryBox) summaryBox.textContent = text;
      });
    }

    if (copyBtn && copyBtn.addEventListener) {
      copyBtn.addEventListener("click", async () => {
        const text = buildSummary();
        try{
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = "Copiado ✅";
          setTimeout(()=> copyBtn.textContent = "Copiar resumo (WhatsApp)", 1200);
        }catch(err){
          alert("Não foi possível copiar automaticamente. Selecione e copie manualmente o resumo.");
        }
      });
    }

    // ---------------------------
    // Binary “gif” effect (Canvas) esse é o Código que está rodando é o efeito mattrix no gif da pagina.  
    // ---------------------------
    const canvas = document.getElementById("binaryCanvas");
    const ctx = canvas.getContext("2d");

    let W, H, columns, drops;
    const fontSize = 50;
    const chars = ["0","1"];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      columns = Math.floor(W / fontSize);
      drops = new Array(columns).fill(0).map(() => Math.random() * H / fontSize);
    }
    window.addEventListener("resize", resize);
    resize();

    function draw() {
      // fade layer (gives trailing “gif” look)
      ctx.fillStyle = "rgba(7, 17, 13, 0.12)";
      ctx.fillRect(0, 0, W, H);

      ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        // color gradient effect
        const isBright = Math.random() > 0.130;
        ctx.fillStyle = isBright ? "rgba(55,255,154,0.95)" : "rgba(55,255,154,0.55)";
        ctx.fillText(text, x, y);

        // move drop
        if (y > H && Math.random() > 0.985) {
          drops[i] = 0;
        }
        drops[i] += 0.9;
      }

      requestAnimationFrame(draw);
    }
    draw();