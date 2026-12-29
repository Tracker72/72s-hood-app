// 72's HOOD — Live Application Controller & Router

window.HoodApp = (function () {
  function render() {
    const root = document.getElementById("app-root");
    const connErr = HoodStore.getConnectionError();
    if (connErr) {
      root.innerHTML = `
        <div class="min-h-screen flex items-center justify-center p-4">
          <div class="max-w-md w-full neon-card-red rounded-2xl p-6 text-center space-y-3">
            <h2 class="text-lg font-black text-red-400">Live Server Connection Error</h2>
            <p class="text-xs text-slate-200 leading-relaxed">${HoodUI.escapeHtml(connErr)}</p>
            <p class="text-[11px] text-slate-400">Local demo mode is disabled for security so everyone shares one real database.</p>
            <button onclick="location.reload()" class="mt-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold">Retry Connection</button>
          </div>
        </div>
      `;
      return;
    }

    const user = HoodStore.getCurrentUser();

    if (!user) {
      root.innerHTML = HoodViews.renderAuthScreen();
      if (window.lucide) lucide.createIcons();
      return;
    }

    const state = HoodStore.getState();
    const canPanel = HoodStore.canOpenControlPanel(user);
    const canAdminPanel = HoodStore.hasPermission(user, "adminPanel");
    const navItems = window.HOOD_CONFIG.navItems.filter(i => (i.id !== "control-panel" || canPanel) && (i.id !== "admin-panel" || canAdminPanel));

    let stageHtml = "";
    switch (state.activeView) {
      case "home": stageHtml = HoodViews.renderHome(); break;
      case "general-chat": stageHtml = HoodUI.renderChatPanel("general", "General Chat (Open • Text + Files)", "message-square", "neon-card-cyan", true); break;
      case "general-call": stageHtml = HoodViews.renderGeneralCall(); break;
      case "private-chat":
        stageHtml = HoodStore.hasPermission(user, "privateAccess")
          ? HoodUI.renderChatPanel("private", "Private Chat (Authorized)", "lock", "neon-card-red", true)
          : HoodUI.renderLockedPanel("Private Chat", "Only members given permission by the Owner can enter Private Chat.");
        break;
      case "private-call": stageHtml = HoodViews.renderPrivateCall(); break;
      case "special-zone": stageHtml = HoodViews.renderSpecialZone(); break;
      case "admin-panel": stageHtml = HoodViews.renderAdminPanel(); break;
      case "updates": stageHtml = HoodViews.renderUpdates(); break;
      case "members": stageHtml = HoodViews.renderMembers(); break;
      case "control-panel": stageHtml = HoodViews.renderControlPanel(); break;
      case "settings": stageHtml = HoodViews.renderSettings(); break;
      case "about": stageHtml = HoodViews.renderAbout(); break;
      default: stageHtml = HoodViews.renderHome();
    }

    const onlineCount = state.users.filter(u => u.online && !u.banned).length;
    const modeLabel = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">LIVE</span>';

    root.innerHTML = `
      <div class="flex-1 flex min-h-screen relative">
        <div id="sidebar-backdrop" class="fixed inset-0 bg-black/70 z-30 hidden lg:hidden" onclick="HoodApp.toggleSidebar(false)"></div>

        <aside id="left-sidebar" class="fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 flex flex-col justify-between bg-[#060b14]/95 border-r border-cyan-500/35 transform -translate-x-full lg:translate-x-0 transition-transform duration-200 overflow-y-auto">
          <div>
            <div class="px-5 pt-5 pb-4 text-center border-b border-slate-800 relative">
              <button onclick="HoodApp.toggleSidebar(false)" class="lg:hidden absolute top-3 right-3 text-slate-400 hover:text-white p-1">
                <i data-lucide="x" class="w-5 h-5"></i>
              </button>
              <div class="text-2xl font-black tracking-tight leading-none text-white italic">72's</div>
              <div class="text-3xl font-black leading-none hood-title-red -mt-0.5">HOOD</div>
              <p class="text-[10px] tracking-[0.2em] text-slate-300 mt-2 font-medium">${window.HOOD_CONFIG.sidebarTagline}</p>
            </div>

            <nav class="p-3 space-y-1.5">
              ${navItems.map(item => {
                const active = state.activeView === item.id;
                const cls = active
                  ? "nav-active"
                  : item.special
                    ? "nav-special text-yellow-200 hover:border-cyan-400"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent";
                return `
                  <button onclick="HoodApp.switchView('${item.id}')" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${cls}">
                    <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0 ${item.color}"></i>
                    <span class="truncate">${item.label}</span>
                  </button>`;
              }).join("")}
            </nav>
          </div>

          <div class="p-4 border-t border-slate-800/70 text-center">
            <div class="text-xs font-extrabold italic text-cyan-300">Together</div>
            <div class="text-sm font-extrabold italic text-white">We Are Stronger</div>
            <div class="mx-auto mt-1 h-1 w-24 rounded-full bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
          </div>
        </aside>

        <div class="flex-1 flex flex-col min-w-0">
          <header class="relative h-40 sm:h-44 w-full overflow-hidden border-b border-cyan-500/20">
            <img src="assets/hero_banner.jpg" alt="72's HOOD Banner" class="absolute inset-0 w-full h-full object-cover object-center" />
            <div class="hero-fade absolute inset-0"></div>

            <div class="relative z-20 flex items-center justify-between px-4 pt-3">
              <button onclick="HoodApp.toggleSidebar(true)" class="lg:hidden p-2 rounded-lg bg-slate-900/80 border border-cyan-500/40 text-cyan-300">
                <i data-lucide="menu" class="w-5 h-5"></i>
              </button>

              <div class="flex flex-wrap items-center gap-2 ml-auto">
                ${modeLabel}
                <button type="button" onclick="HoodApp.openProfileModal('${user.id}')" class="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-950/80 border border-slate-700/80 hover:border-cyan-400/60 text-xs transition cursor-pointer" title="View profile &amp; roles">
                  ${HoodUI.renderAvatar(user, "w-6 h-6 text-[10px]")}
                  <span class="font-bold ${HoodUI.getUserNameColor(user)}">${HoodUI.escapeHtml(user.displayName)}</span>
                </button>
                <button onclick="HoodApp.handleLogout()" class="px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-700 hover:border-red-400 text-[11px] font-semibold text-slate-300 hover:text-white transition">
                  Sign Out
                </button>
              </div>
            </div>

            <div class="relative z-10 flex flex-col items-center justify-center text-center px-4 mt-1">
              <h1 class="text-3xl sm:text-5xl font-black leading-none tracking-tight select-none">
                <span class="hood-title-cyan">72's</span>
                <span class="hood-title-red ml-1.5">HOOD</span>
              </h1>
              <p class="text-[10px] sm:text-xs font-semibold tracking-[0.22em] text-slate-200 uppercase mt-2">${window.HOOD_CONFIG.tagline}</p>
            </div>
          </header>

          <main class="flex-1 p-4 space-y-4 min-w-0">
            ${stageHtml}
          </main>

          <footer class="mt-auto border-t border-cyan-500/20 bg-[#04070d]/90 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <div class="flex flex-wrap items-center gap-5">
              <span class="flex items-center gap-1.5"><i data-lucide="shield-check" class="w-4 h-4 text-cyan-400"></i> Safe &amp; Secure</span>
              <span class="flex items-center gap-1.5"><i data-lucide="users" class="w-4 h-4 text-cyan-400"></i> Registered: ${state.users.length} • Online: ${onlineCount}</span>
            </div>
            <div class="text-lg font-black"><span class="hood-title-cyan">72's</span> <span class="hood-title-red">HOOD</span></div>
          </footer>
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons();
    attachMediaStreams();
  }

  function attachMediaStreams() {
    if (!window.HoodRTC) return;
    window.HoodRTC.syncAudioElements();
    if (window.HoodRTC.syncVideoElements) {
      window.HoodRTC.syncVideoElements();
    }
  }

  function setAuthTab(tab) {
    HoodStore.getState().authTab = tab;
    render();
  }

  async function handleRegister(e) {
    e.preventDefault();
    const res = await HoodStore.registerAccount({
      displayName: document.getElementById("reg-name").value,
      username: document.getElementById("reg-user").value,
      password: document.getElementById("reg-pass").value
    });
    if (!res.ok) return HoodUI.showToast(res.error, "red");
    HoodUI.showToast(res.isFirst ? "First ID created! You hold full Owner Control." : "Account created!", "cyan");
    render();
  }

  async function handleLogin(e) {
    e.preventDefault();
    const res = await HoodStore.loginAccount({
      username: document.getElementById("login-user").value,
      password: document.getElementById("login-pass").value
    });
    if (!res.ok) return HoodUI.showToast(res.error, "red");
    HoodUI.showToast(`Welcome back, ${res.user?.displayName || ""}!`, "cyan");
    render();
  }

  async function handleLogout() {
    await HoodStore.logout();
    render();
  }

  function switchView(viewId) {
    HoodStore.getState().activeView = viewId;
    render();
  }

  function toggleSidebar(open) {
    const sb = document.getElementById("left-sidebar");
    const bd = document.getElementById("sidebar-backdrop");
    if (!sb || !bd) return;
    sb.classList.toggle("-translate-x-full", !open);
    bd.classList.toggle("hidden", !open);
  }

  async function handleFileSelect(channel, fileList) {
    const pending = HoodStore.getState().pendingAttachments[channel];
    for (const file of Array.from(fileList || [])) {
      const sizeLabel = file.size > 1048576
        ? (file.size / 1048576).toFixed(1) + " MB"
        : Math.max(1, Math.round(file.size / 1024)) + " KB";

      if (HoodStore.isLive() && window.HoodBackend) {
        HoodUI.showToast(`Uploading ${file.name}...`, "cyan");
        const up = await window.HoodBackend.uploadFile(channel, file);
        if (!up.ok) {
          HoodUI.showToast(up.error || "Upload failed", "red");
          continue;
        }
        pending.push({ name: file.name, type: file.type, sizeLabel, remoteUrl: up.attachment.dataUrl, dataUrl: up.attachment.dataUrl });
        HoodUI.showToast(`Uploaded ${file.name}`, "cyan");
        render();
      } else {
        const entry = { name: file.name, type: file.type, sizeLabel, dataUrl: null };
        if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
          const reader = new FileReader();
          reader.onload = ev => { entry.dataUrl = ev.target.result; render(); };
          reader.readAsDataURL(file);
        }
        pending.push(entry);
        render();
      }
    }
  }

  function removePendingFile(channel, idx) {
    HoodStore.getState().pendingAttachments[channel].splice(idx, 1);
    render();
  }

  async function sendChat(channel) {
    const input = document.getElementById(`chat-input-${channel}`);
    const text = input ? input.value : "";
    const files = HoodStore.getState().pendingAttachments[channel] || [];
    const res = await HoodStore.addMessage(channel, text, files);
    if (!res.ok) return res.error ? HoodUI.showToast(res.error, "red") : undefined;
    render();
    const list = document.getElementById(`msg-list-${channel}`);
    if (list) list.scrollTop = list.scrollHeight;
  }

  async function postSpecial() {
    const input = document.getElementById("special-post-input");
    if (!input) return;
    const res = await HoodStore.addMessage("special", input.value, []);
    if (res.ok) {
      HoodUI.showToast("Posted to 72's Special Zone", "blue");
      render();
    }
  }

  async function toggleCall(type) {
    const cs = HoodStore.getState().callState;
    const user = HoodStore.getCurrentUser();
    if (window.HoodRTC) window.HoodRTC.resumeAllAudio();
    if (type === "admin") {
      if (!cs.inAdminCall) {
        const res = await HoodRTC.joinRoom("admin", user.id, { video: cs.cameraOn, muted: cs.micMuted });
        if (!res.ok) return HoodUI.showToast(res.error || "Call failed", "red");
        if (res.ok) {
          cs.inAdminCall = true;
          cs.inPrivateCall = false;
          cs.inGeneralAudio = false;
          HoodUI.showToast("Joined Staff Audio/Video Call", "cyan");
        }
      } else {
        await HoodRTC.leaveRoom();
        cs.inAdminCall = false;
        cs.cameraOn = false;
        cs.screenSharing = false;
        HoodUI.showToast("Left Staff Call", "red");
      }
    } else if (type === "private") {
      if (!cs.inPrivateCall) {
        const res = await HoodRTC.joinRoom("private", user.id, { video: cs.cameraOn, muted: cs.micMuted });
        if (!res.ok) return HoodUI.showToast(res.error || "Call failed", "red");
        if (res.ok) {
          cs.inPrivateCall = true;
          cs.inGeneralAudio = false;
          cs.inAdminCall = false;
          HoodUI.showToast("Joined Private Call (Audio + Video + Screen Share)", "cyan");
        }
      } else {
        await HoodRTC.leaveRoom();
        cs.inPrivateCall = false;
        cs.cameraOn = false;
        cs.screenSharing = false;
        HoodUI.showToast("Left Private Call", "red");
      }
    } else {
      if (!cs.inGeneralAudio) {
        const res = await HoodRTC.joinRoom("general", user.id, { video: false, muted: cs.micMuted });
        if (!res.ok) return HoodUI.showToast(res.error || "Call failed", "red");
        if (res.ok) {
          cs.inGeneralAudio = true;
          cs.inPrivateCall = false;
          cs.cameraOn = false;
          cs.screenSharing = false;
          HoodUI.showToast("Joined General Audio Call", "cyan");
        }
      } else {
        await HoodRTC.leaveRoom();
        cs.inGeneralAudio = false;
        HoodUI.showToast("Left General Audio Call", "red");
      }
    }
    render();
  }

  async function toggleCallFlag(flag) {
    if (window.HoodRTC) window.HoodRTC.resumeAllAudio();
    const cs = HoodStore.getState().callState;
    if (flag === "micMuted") {
      cs.micMuted = !cs.micMuted;
      HoodRTC.setMicMuted(cs.micMuted);
    } else if (flag === "cameraOn") {
      const next = !cs.cameraOn;
      if (cs.inPrivateCall || cs.inAdminCall) {
        const res = await HoodRTC.toggleCamera(next);
        if (!res.ok) return HoodUI.showToast(res.error || "Camera error", "red");
      }
      cs.cameraOn = next;
    } else if (flag === "screenSharing") {
      const next = !cs.screenSharing;
      if (cs.inPrivateCall || cs.inAdminCall) {
        const res = await HoodRTC.toggleScreenShare(next);
        if (!res.ok) return HoodUI.showToast(res.error || "Screen share cancelled", "red");
      }
      cs.screenSharing = next;
    } else if (flag === "deafened") {
      cs.deafened = !cs.deafened;
      HoodRTC.setDeafened(cs.deafened);
    } else {
      cs[flag] = !cs[flag];
    }
    render();
  }

  async function handlePostUpdate(e) {
    e.preventDefault();
    const res = await HoodStore.postUpdate({
      title: document.getElementById("upd-title").value,
      body: document.getElementById("upd-body").value,
      pinned: document.getElementById("upd-pin").checked
    });
    if (!res.ok) return HoodUI.showToast(res.error, "red");
    HoodUI.showToast("Important update published!", "yellow");
    render();
  }

  async function deleteUpdate(id) {
    await HoodStore.deleteUpdate(id);
    HoodUI.showToast("Update deleted", "red");
    render();
  }

  function setMemberSearch(val) {
    HoodStore.getState().memberSearch = val;
    render();
  }

  async function handleCreateRole(e) {
    e.preventDefault();
    const name = document.getElementById("new-role-name").value;
    const color = document.getElementById("new-role-color")?.value || "#facc15";
    const perms = Array.from(document.querySelectorAll('input[name="role-perm"]:checked')).map(c => c.value);
    const res = await HoodStore.createCustomRole({ name, permissions: perms, color });
    if (!res.ok) return HoodUI.showToast(res.error, "red");
    HoodUI.showToast(`Created Yellow role "${res.role.name}"`, "yellow");
    render();
  }

  async function deleteCustomRole(id) {
    await HoodStore.deleteCustomRole(id);
    HoodUI.showToast("Custom role removed", "red");
    render();
  }

  async function handleAdminAddUser(e) {
    e.preventDefault();
    const res = await HoodStore.adminCreateUser({
      displayName: document.getElementById("admin-add-name").value,
      username: document.getElementById("admin-add-user").value,
      password: document.getElementById("admin-add-pass").value
    });
    if (!res.ok) return HoodUI.showToast(res.error, "yellow");
    HoodUI.showToast(`Added user @${res.user.username}`, "cyan");
    render();
  }

  async function toggleMainRole(userId, roleId) {
    const res = await HoodStore.toggleMainRole(userId, roleId);
    if (!res.ok) return HoodUI.showToast(res.error, "red");
    render();
  }

  async function toggleCustomRole(userId, roleId) {
    const res = await HoodStore.toggleUserCustomRole(userId, roleId);
    if (!res.ok) return HoodUI.showToast(res.error, "red");
    render();
  }

  async function toggleZoneGrant(userId, field) {
    const res = await HoodStore.toggleZoneGrant(userId, field);
    if (!res.ok) return HoodUI.showToast(res.error, "red");
    render();
  }

  async function toggleBan(userId) {
    const res = await HoodStore.toggleBanUser(userId);
    if (!res.ok) return HoodUI.showToast(res.error, "red");
    HoodUI.showToast(res.banned ? "User banned" : "User unbanned", res.banned ? "red" : "cyan");
    render();
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    const res = await HoodStore.updateProfile({
      displayName: document.getElementById("prof-name").value,
      bio: document.getElementById("prof-bio").value
    });
    if (!res.ok) return HoodUI.showToast(res.error || "Update failed", "red");
    HoodUI.showToast("Profile updated", "cyan");
    render();
  }

  function confirmReset() {
    HoodStore.resetAllData();
    HoodUI.showToast("Local prototype data cleared", "red");
    render();
  }

  async function boot() {
    HoodStore.setRemoteListener(() => render());
    if (window.HoodRTC) {
      window.HoodRTC.setListener(() => render());
    }
    await HoodStore.init();
    render();
  }

  async function createPresetRole(presetName) {
    const preset = window.HOOD_CONFIG.presetCustomRoles.find(p => p.name === presetName);
    if (!preset) return;
    const res = await HoodStore.createCustomRole({
      name: preset.name,
      color: preset.color,
      permissions: preset.permissions
    });
    if (!res.ok) return HoodUI.showToast(res.error || "Could not create role", "red");
    HoodUI.showToast(`Created preset role "${preset.name}"`, "cyan");
    render();
  }

  function confirmDeleteMember(userId) {
    const u = HoodStore.getState().users.find(x => x.id === userId);
    const modal = document.getElementById("profile-modal");
    const box = document.getElementById("profile-modal-content");
    if (!u || !modal || !box) return;
    box.innerHTML = `
      <h3 class="text-base font-black text-red-400 mb-2">Delete Member ID?</h3>
      <p class="text-xs text-slate-200 mb-4">Are you sure you want to permanently remove <strong>${HoodUI.escapeHtml(u.displayName)}</strong> (@${HoodUI.escapeHtml(u.username)}) from 72's HOOD?</p>
      <div class="flex gap-2">
        <button type="button" onclick="HoodApp.executeDeleteMember('${u.id}')" class="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold">Yes, Delete ID</button>
        <button type="button" onclick="HoodApp.closeProfileModal()" class="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold">Cancel</button>
      </div>
    `;
    modal.classList.remove("hidden");
  }

  async function executeDeleteMember(userId) {
    const res = await HoodStore.deleteMember(userId);
    closeProfileModal();
    if (!res.ok) return HoodUI.showToast(res.error || "Delete failed — run supabase_v5_update.sql first!", "red");
    HoodUI.showToast("Member ID deleted permanently.", "red");
    render();
  }

  function openProfileModal(userId) {
    const u = HoodStore.getState().users.find(x => x.id === userId);
    const modal = document.getElementById("profile-modal");
    const box = document.getElementById("profile-modal-content");
    if (!u || !modal || !box) return;
    box.innerHTML = `
      <button type="button" onclick="HoodApp.closeProfileModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white" aria-label="Close">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
      <div class="flex flex-col items-center text-center">
        <div class="mb-3">${HoodUI.renderAvatar(u, "w-20 h-20 text-2xl")}</div>
        <h3 class="text-lg font-black ${HoodUI.getUserNameColor(u)}">${HoodUI.escapeHtml(u.displayName)}</h3>
        <p class="text-xs text-slate-400 mt-0.5">@${HoodUI.escapeHtml(u.username)} ${u.banned ? '<span class="text-red-400 font-bold">• BANNED</span>' : ''}</p>
        <div class="mt-3 flex flex-wrap justify-center gap-1.5">
          ${HoodUI.renderRoleBadges(u)}
        </div>
        ${u.bio ? `<p class="mt-3 text-xs text-slate-200 bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2 w-full">${HoodUI.escapeHtml(u.bio)}</p>` : ""}
        <div class="mt-4 pt-3 border-t border-slate-800 w-full flex items-center justify-between text-[11px] text-slate-400">
          <span>Joined: ${HoodUI.escapeHtml(u.createdAt || "Member")}</span>
          <span class="text-emerald-400 font-semibold">• Registered Member</span>
        </div>
      </div>
    `;
    modal.classList.remove("hidden");
    if (window.lucide) lucide.createIcons();
  }

  function closeProfileModal() {
    const modal = document.getElementById("profile-modal");
    if (modal) modal.classList.add("hidden");
  }

  async function handleAvatarSelect(fileList) {
    const file = fileList && fileList[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return HoodUI.showToast("Please select an image file.", "red");
    }
    if (HoodStore.isLive() && window.HoodBackend) {
      HoodUI.showToast("Uploading profile picture...", "cyan");
      const up = await window.HoodBackend.uploadFile("avatars", file);
      if (!up.ok) return HoodUI.showToast(up.error || "Upload failed", "red");
      const res = await HoodStore.updateProfile({ avatarUrl: up.attachment.dataUrl });
      if (!res.ok) return HoodUI.showToast(res.error || "Save failed — run supabase_avatars_update.sql first!", "red");
      HoodUI.showToast("Profile picture updated!", "cyan");
      render();
    } else {
      const reader = new FileReader();
      reader.onload = async ev => {
        await HoodStore.updateProfile({ avatarUrl: ev.target.result });
        HoodUI.showToast("Profile picture updated!", "cyan");
        render();
      };
      reader.readAsDataURL(file);
    }
  }

  return {
    boot,
    render,
    setAuthTab,
    handleRegister,
    handleLogin,
    handleLogout,
    switchView,
    toggleSidebar,
    handleFileSelect,
    removePendingFile,
    sendChat,
    postSpecial,
    toggleCall,
    toggleCallFlag,
    handlePostUpdate,
    deleteUpdate,
    setMemberSearch,
    handleCreateRole,
    deleteCustomRole,
    handleAdminAddUser,
    toggleMainRole,
    toggleCustomRole,
    toggleZoneGrant,
    toggleBan,
    handleSaveProfile,
    confirmReset,
    openProfileModal,
    closeProfileModal,
    handleAvatarSelect,
    createPresetRole,
    confirmDeleteMember,
    executeDeleteMember
  };
})();

window.addEventListener("DOMContentLoaded", () => HoodApp.boot());
