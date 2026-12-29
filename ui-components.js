// 72's HOOD — Reusable UI Components (Avatars, Role Badges, Chat, Modals, Toasts)

window.HoodUI = (function () {
  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, s => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[s]));
  }

  function showToast(msg, tone = "cyan") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    const styles = {
      red: "border-red-500/60 text-red-100",
      yellow: "border-yellow-400/60 text-yellow-100",
      blue: "border-blue-500/60 text-blue-100",
      cyan: "border-cyan-500/60 text-cyan-100"
    };
    const dot = {
      red: "bg-red-500",
      yellow: "bg-yellow-400",
      blue: "bg-blue-400",
      cyan: "bg-cyan-400"
    };
    el.className = `pointer-events-auto px-4 py-2.5 rounded-xl bg-slate-950/95 border ${styles[tone] || styles.cyan} shadow-lg text-xs font-semibold flex items-center gap-2 transition-all duration-300`;
    el.innerHTML = `<span class="w-2 h-2 rounded-full ${dot[tone] || dot.cyan}"></span><span>${escapeHtml(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 260); }, 2800);
  }

  function getCustomRoleHex(user) {
    if (!user || !user.customRoleIds || user.customRoleIds.length === 0) return null;
    const c = HoodStore.getCustomRoleObj(user.customRoleIds[0]);
    return c && c.color ? c.color : "#facc15";
  }

  function getUserNameColor(user) {
    if (!user) return "text-slate-300";
    if (user.mainRoles.includes("owner")) return "text-[#ff4d5c]";
    if (user.mainRoles.includes("cofounder")) return "text-[#22eaff]";
    if (user.mainRoles.includes("og72")) return "text-[#60a5fa]";
    if (user.customRoleIds.length > 0) return "text-yellow-300";
    return "text-slate-100";
  }

  function getUserNameStyle(user) {
    if (!user) return "";
    if (user.mainRoles.length > 0) return "";
    const hex = getCustomRoleHex(user);
    return hex ? `color: ${hex};` : "";
  }

  function getUserBorderColor(user) {
    if (!user) return "border-slate-700";
    if (user.mainRoles.includes("owner")) return "border-[#ff2a3c]/70";
    if (user.mainRoles.includes("cofounder")) return "border-[#00e5ff]/70";
    if (user.mainRoles.includes("og72")) return "border-[#3b82f6]/70";
    if (user.customRoleIds.length > 0) return "border-[#facc15]/70";
    return "border-slate-700";
  }

  function renderAvatar(user, sizeClass = "w-9 h-9 text-xs") {
    const name = user ? user.displayName : "?";
    const initials = name.slice(0, 2).toUpperCase();
    const border = getUserBorderColor(user);
    if (user && user.avatarUrl) {
      return `<img src="${escapeHtml(user.avatarUrl)}" alt="${escapeHtml(name)}" class="${sizeClass} rounded-full object-cover border ${border} shrink-0 bg-slate-900" />`;
    }
    return `<div class="${sizeClass} rounded-full bg-slate-800 border ${border} flex items-center justify-center font-bold text-white shrink-0">${escapeHtml(initials)}</div>`;
  }

  function renderRoleBadges(user) {
    if (!user) return "";
    const badges = [];
    user.mainRoles.forEach(rid => {
      const r = HoodStore.getMainRoleObj(rid);
      if (r) {
        badges.push(`<span class="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${r.colorClass}">${escapeHtml(r.label)}</span>`);
      }
    });
    user.customRoleIds.forEach(cid => {
      const c = HoodStore.getCustomRoleObj(cid);
      if (c) {
        const hex = c.color || "#facc15";
        badges.push(`<span class="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border" style="color:${hex};border-color:${hex}88;background:${hex}22;">${escapeHtml(c.name)}</span>`);
      }
    });
    if (badges.length === 0) {
      if (user.isPrimaryController) {
        badges.push(`<span class="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase role-owner">Controller</span>`);
      } else {
        badges.push(`<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase role-member">Member</span>`);
      }
    }
    return badges.join(" ");
  }

  function renderAttachments(attachments) {
    if (!attachments || attachments.length === 0) return "";
    return `<div class="mt-2 flex flex-wrap gap-2">
      ${attachments.map(att => {
        if (att.type && att.type.startsWith("image/") && att.dataUrl) {
          return `<img src="${att.dataUrl}" alt="${escapeHtml(att.name)}" class="max-h-48 max-w-full rounded-xl border border-slate-700 object-cover" />`;
        }
        if (att.type && att.type.startsWith("video/") && att.dataUrl) {
          return `<video src="${att.dataUrl}" controls class="max-h-48 max-w-full rounded-xl border border-slate-700"></video>`;
        }
        return `
          <div class="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 flex items-center gap-2 text-xs text-cyan-200">
            <i data-lucide="file" class="w-3.5 h-3.5 shrink-0"></i>
            <span class="truncate max-w-[180px]">${escapeHtml(att.name)}</span>
            <span class="text-[10px] text-slate-400">${escapeHtml(att.sizeLabel || "")}</span>
          </div>`;
      }).join("")}
    </div>`;
  }

  function renderChatPanel(channel, title, icon, borderClass, tall = true) {
    const state = HoodStore.getState();
    const messages = channel === "private" ? state.privateMessages : channel === "admin" ? state.adminMessages : state.generalMessages;
    const pending = state.pendingAttachments[channel] || [];
    const listHeight = tall ? "h-[430px]" : "h-64 sm:h-72";

    return `
      <section class="${borderClass} rounded-2xl flex flex-col overflow-hidden">
        <div class="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-slate-950/60">
          <div class="flex items-center gap-2">
            <i data-lucide="${icon}" class="w-4 h-4 ${channel === "private" ? "text-red-400" : "text-cyan-400"}"></i>
            <h2 class="text-sm sm:text-base font-bold text-white">${escapeHtml(title)}</h2>
          </div>
          <span class="text-[11px] font-medium text-emerald-400">Unlimited • Text &amp; Files</span>
        </div>

        <div id="msg-list-${channel}" class="${listHeight} overflow-y-auto p-4 space-y-3.5">
          ${messages.length === 0 ? `
            <div class="h-full flex flex-col items-center justify-center text-center text-slate-500 py-8">
              <i data-lucide="${icon}" class="w-8 h-8 mb-2 opacity-40"></i>
              <p class="text-xs font-medium">No messages yet.</p>
              <p class="text-[11px] text-slate-600 mt-0.5">Start the conversation with your own personal ID.</p>
            </div>
          ` : messages.map(m => {
            const author = state.users.find(u => u.id === m.userId);
            const authorName = author ? author.displayName : "Deleted User";
            const clickAttr = author ? `onclick="HoodApp.openProfileModal('${author.id}')"` : "";
            return `
              <div class="flex items-start gap-3">
                <button type="button" ${clickAttr} class="shrink-0 hover:opacity-90 transition cursor-pointer" title="View profile &amp; roles">
                  ${renderAvatar(author, "w-9 h-9 text-xs")}
                </button>
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2 mb-0.5">
                    <button type="button" ${clickAttr} class="text-sm font-bold ${getUserNameColor(author)} hover:underline cursor-pointer text-left" style="${getUserNameStyle(author)}" title="Click to view roles">
                      ${escapeHtml(authorName)}
                    </button>
                    <span class="text-[10px] text-slate-500">${escapeHtml(m.timestamp)}</span>
                  </div>
                  ${m.text ? `<p class="text-sm text-slate-100 break-words leading-snug">${escapeHtml(m.text)}</p>` : ""}
                  ${renderAttachments(m.attachments)}
                </div>
              </div>`;
          }).join("")}
        </div>

        ${pending.length > 0 ? `
          <div class="px-4 py-2 bg-slate-900/90 border-t border-slate-800 flex flex-wrap gap-2">
            ${pending.map((f, idx) => `
              <span class="px-2.5 py-1 rounded-lg bg-slate-950 border border-cyan-500/40 text-[11px] text-cyan-200 flex items-center gap-1.5">
                <i data-lucide="paperclip" class="w-3 h-3"></i>
                <span class="truncate max-w-[140px]">${escapeHtml(f.name)}</span>
                <button type="button" onclick="HoodApp.removePendingFile('${channel}', ${idx})" class="text-slate-400 hover:text-white"><i data-lucide="x" class="w-3 h-3"></i></button>
              </span>`).join("")}
          </div>` : ""}

        <div class="p-3 border-t border-slate-800/80 bg-slate-950/70">
          <div class="flex items-center gap-2 bg-[#0c1424] border border-slate-700/80 focus-within:border-cyan-400/70 rounded-xl px-3 py-2 transition">
            <label class="cursor-pointer text-slate-400 hover:text-cyan-300 transition shrink-0" title="Attach image, video, or any file">
              <i data-lucide="paperclip" class="w-4 h-4"></i>
              <input type="file" multiple class="hidden" onchange="HoodApp.handleFileSelect('${channel}', this.files)" />
            </label>
            <input
              id="chat-input-${channel}"
              type="text"
              placeholder="Write a message..."
              onkeydown="if(event.key==='Enter'){HoodApp.sendChat('${channel}');}"
              class="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none min-w-0"
            />
            <button type="button" onclick="HoodApp.sendChat('${channel}')" class="w-8 h-8 rounded-lg ${channel === "private" ? "bg-red-600 hover:bg-red-500" : "bg-cyan-500 hover:bg-cyan-400"} flex items-center justify-center text-slate-950 font-bold shrink-0 transition" title="Send">
              <i data-lucide="send" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </section>
    `;
  }

  function renderLockedPanel(title, message) {
    return `
      <section class="neon-card-red rounded-2xl p-6 min-h-[300px] flex flex-col items-center justify-center text-center">
        <svg width="84" height="84" viewBox="0 0 96 96" fill="none" class="padlock-glow mb-4">
          <path d="M30 42V30C30 20.06 38.06 12 48 12C57.94 12 66 20.06 66 30V42" stroke="#ff2a3c" stroke-width="6" stroke-linecap="round"/>
          <rect x="20" y="42" width="56" height="42" rx="10" fill="rgba(255,42,60,0.16)" stroke="#ff2a3c" stroke-width="5"/>
          <circle cx="48" cy="60" r="5" fill="#ff2a3c"/>
          <path d="M48 64V73" stroke="#ff2a3c" stroke-width="4" stroke-linecap="round"/>
        </svg>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-red-500/60 bg-red-500/15 text-red-300 mb-2">RESTRICTED</span>
        <h2 class="text-lg font-bold text-white">${escapeHtml(title)}</h2>
        <p class="text-xs text-slate-300 mt-1.5 max-w-sm">${escapeHtml(message)}</p>
      </section>
    `;
  }

  return {
    escapeHtml,
    showToast,
    getUserNameColor,
    getUserNameStyle,
    getUserBorderColor,
    renderAvatar,
    renderRoleBadges,
    renderChatPanel,
    renderLockedPanel
  };
})();
