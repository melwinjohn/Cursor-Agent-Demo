function setLoading(btn, loading) {
  const text = btn.querySelector(".btn-text");
  const spinner = btn.querySelector(".spinner");
  btn.disabled = loading;
  if (loading) {
    text.style.opacity = "0.5";
    spinner.classList.remove("hidden");
  } else {
    text.style.opacity = "1";
    spinner.classList.add("hidden");
  }
}

function showResult(el, type, html) {
  el.className = `result ${type}`;
  el.innerHTML = html;
  el.classList.remove("hidden");
}

function copyText(text) {
  navigator.clipboard.writeText(text).catch(() => {});
}

function copyRowHtml(label, value) {
  const id = `copy-${Math.random().toString(36).slice(2)}`;
  return `
    <p><strong>${label}:</strong></p>
    <div class="copy-row">
      <span id="${id}">${value}</span>
      <button class="copy-btn" onclick="copyText(document.getElementById('${id}').textContent); this.textContent='Copied!'; setTimeout(()=>this.textContent='Copy',1500)">Copy</button>
    </div>`;
}

// Create Environment
document.getElementById("create-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("create-btn");
  const result = document.getElementById("create-result");

  const name = document.getElementById("env-name").value.trim();
  const description = document.getElementById("env-desc").value.trim();
  const instanceType = document.getElementById("instance-type").value;
  const ownerArn = document.getElementById("owner-arn").value.trim();

  setLoading(btn, true);
  result.classList.add("hidden");

  try {
    const res = await fetch("/api/environments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, instanceType, ownerArn: ownerArn || undefined }),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Unknown error");

    document.getElementById("share-env-id").value = data.environmentId;

    showResult(result, "success", `
      <p>${data.message}</p>
      ${copyRowHtml("Environment ID", data.environmentId)}
      ${copyRowHtml("Console URL", data.consoleUrl)}
      <p style="margin-top:10px">The <em>Share Environment</em> form below has been pre-filled with this ID.</p>
    `);
  } catch (err) {
    showResult(result, "error", `<p><strong>Error:</strong> ${err.message}</p>`);
  } finally {
    setLoading(btn, false);
  }
});

// Share Environment
document.getElementById("share-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("share-btn");
  const result = document.getElementById("share-result");

  const environmentId = document.getElementById("share-env-id").value.trim();
  const userArn = document.getElementById("user-arn").value.trim();
  const permissions = document.getElementById("permissions").value;

  setLoading(btn, true);
  result.classList.add("hidden");

  try {
    const res = await fetch(`/api/environments/${encodeURIComponent(environmentId)}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userArn, permissions }),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Unknown error");

    showResult(result, "success", `
      <p>${data.message}</p>
      ${copyRowHtml("Share Link", data.shareLink)}
      <p style="margin-top:8px;font-size:0.82rem;color:#155724">
        Send the share link above to <strong>${userArn}</strong>. They must be signed in to their AWS account to access it.
      </p>
    `);
  } catch (err) {
    showResult(result, "error", `<p><strong>Error:</strong> ${err.message}</p>`);
  } finally {
    setLoading(btn, false);
  }
});

// List Environments
document.getElementById("refresh-btn").addEventListener("click", async () => {
  const btn = document.getElementById("refresh-btn");
  const list = document.getElementById("env-list");

  btn.disabled = true;
  btn.textContent = "Loading…";
  list.innerHTML = "<p class='empty-state'>Fetching environments…</p>";

  try {
    const res = await fetch("/api/environments");
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Unknown error");

    if (!data.length) {
      list.innerHTML = "<p class='empty-state'>No Cloud9 environments found in this region.</p>";
      return;
    }

    list.innerHTML = data.map((env) => {
      const statusClass = env.status?.toLowerCase() === "ready" ? "ready"
        : env.status?.toLowerCase() === "creating" ? "creating"
        : env.status?.toLowerCase() === "error" ? "error"
        : "stopped";

      return `
        <div class="env-item">
          <div class="env-info">
            <div class="env-name">${escapeHtml(env.name || "Unnamed")}</div>
            <div class="env-id">${escapeHtml(env.id || "")}</div>
            <span class="env-status ${statusClass}">${escapeHtml(env.status || "Unknown")}</span>
          </div>
          <div class="env-actions">
            <a href="${escapeHtml(env.consoleUrl)}" target="_blank" rel="noopener">Open IDE</a>
          </div>
        </div>`;
    }).join("");
  } catch (err) {
    list.innerHTML = `<p class="empty-state" style="color:#721c24">Error: ${escapeHtml(err.message)}</p>`;
  } finally {
    btn.disabled = false;
    btn.textContent = "Refresh List";
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
