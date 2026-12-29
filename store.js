// 72's HOOD — STRICT LIVE SUPABASE STATE STORE (v3)
// ZERO LOCAL FALLBACK. ZERO FAKE/BOT ACCOUNTS.
// Every device MUST connect to the single live Supabase database.

window.HoodStore = (function () {
  let connectionError = null;
  let onRemoteUpdate = () => {};

  const state = {
    activeView: "home",
    authTab: "register",
    currentUserId: null,
    users: [],
    customRoles: [],
    generalMessages: [],
    privateMessages: [],
    specialPosts: [],
    adminMessages: [],
    updates: [],
    pendingAttachments: { general: [], private: [], special: [], admin: [] },
    memberSearch: "",
    callState: {
      inGeneralAudio: false,
      inPrivateCall: false,
      inAdminCall: false,
      micMuted: false,
      deafened: false,
      cameraOn: false,
      screenSharing: false
    }
  };

  function setRemoteListener(fn) {
    if (typeof fn === "function") onRemoteUpdate = fn;
  }

  function isLive() {
    return connectionError === null && Boolean(window.HoodBackend && window.HoodBackend.getClient());
  }

  function getConnectionError() {
    return connectionError;
  }

  async function init() {
    connectionError = null;

    if (!window.supabase) {
      connectionError = "Supabase library failed to load. Check your internet connection or try a newer browser (Chrome/Edge/Firefox).";
      return false;
    }

    const ok = Boolean(window.HoodBackend && window.HoodBackend.init());
    if (!ok) {
      connectionError = "Supabase configuration is missing or invalid in js/supabase-config.js.";
      return false;
    }

    try {
      const authUser = await window.HoodBackend.getSessionUser();
      if (authUser) {
        state.currentUserId = authUser.id;
        await syncFromSupabase();
        window.HoodBackend.subscribeRealtime(async () => {
          await syncFromSupabase();
          onRemoteUpdate();
        });
      }
      return true;
    } catch (err) {
      connectionError = err?.message || "Could not reach the 72's HOOD live server.";
      return false;
    }
  }

  async function syncFromSupabase() {
    const data = await window.HoodBackend.fetchBootstrap();
    if (!data) throw new Error("Failed to load live data from server.");

    const userRoleMap = {};
    (data.userCustomRoles || []).forEach(row => {
      if (!userRoleMap[row.user_id]) userRoleMap[row.user_id] = [];
      userRoleMap[row.user_id].push(row.role_id);
    });

    state.users = (data.profiles || []).map(p => ({
      id: p.id,
      username: p.username,
      displayName: p.display_name || p.username,
      bio: p.bio || "",
      avatarUrl: p.avatar_url || "",
      createdAt: p.created_at ? new Date(p.created_at).toLocaleDateString() : "",
      online: true,
      banned: Boolean(p.banned),
      isPrimaryController: Boolean(p.is_primary_controller),
      mainRoles: Array.isArray(p.main_roles) ? p.main_roles : [],
      customRoleIds: userRoleMap[p.id] || [],
      privateGranted: Boolean(p.private_granted),
      specialGranted: Boolean(p.special_granted)
    }));

    state.customRoles = (data.customRoles || []).map(r => ({
      id: r.id,
      name: r.name,
      color: r.color || "#facc15",
      colorClass: "role-custom",
      permissions: Array.isArray(r.permissions) ? r.permissions : []
    }));

    const msgs = data.messages || [];
    const mapMsg = m => ({
      id: m.id,
      userId: m.user_id,
      text: m.text || "",
      attachments: Array.isArray(m.attachments) ? m.attachments : [],
      timestamp: m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : ""
    });

    state.generalMessages = msgs.filter(m => m.channel === "general").map(mapMsg);
    state.privateMessages = msgs.filter(m => m.channel === "private").map(mapMsg);
    state.specialPosts = msgs.filter(m => m.channel === "special").map(mapMsg).reverse();
    state.adminMessages = msgs.filter(m => m.channel === "admin").map(mapMsg);

    state.updates = (data.updates || []).map(u => ({
      id: u.id,
      title: u.title,
      body: u.body,
      pinned: Boolean(u.pinned),
      authorId: u.author_id,
      createdAt: u.created_at ? new Date(u.created_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : ""
    }));
  }

  function getState() { return state; }

  function getCurrentUser() {
    if (!state.currentUserId) return null;
    return state.users.find(u => u.id === state.currentUserId) || null;
  }

  function getMainRoleObj(roleId) {
    return window.HOOD_CONFIG.mainRoles.find(r => r.id === roleId) || null;
  }

  function getCustomRoleObj(roleId) {
    return state.customRoles.find(r => r.id === roleId) || null;
  }

  function isMasterOwner(user) {
    return Boolean(user && (user.isPrimaryController || user.mainRoles.includes("owner")));
  }

  function canAssignMainRoles(user) {
    return isMasterOwner(user);
  }

  function canDeleteMembers(user) {
    if (!user || user.banned) return false;
    return isMasterOwner(user) || user.mainRoles.includes("cofounder");
  }

  function canManageCustomRoles(user) {
    if (!user) return false;
    return isMasterOwner(user) || user.mainRoles.includes("cofounder") || user.mainRoles.includes("og72");
  }

  function hasPermission(user, permKey) {
    if (!user || user.banned) return false;
    if (isMasterOwner(user)) return true;
    if (permKey === "privateAccess" && user.privateGranted) return true;
    if (permKey === "specialAccess" && user.specialGranted) return true;

    if (user.mainRoles.includes("cofounder") || user.mainRoles.includes("og72")) {
      if (["addUsers", "banUsers", "postUpdates", "privateAccess", "specialAccess", "adminPanel"].includes(permKey)) {
        return true;
      }
    }

    return user.customRoleIds.some(rid => {
      const r = getCustomRoleObj(rid);
      return r && r.permissions && r.permissions.includes(permKey);
    });
  }

  function canOpenControlPanel(user) {
    if (!user || user.banned) return false;
    return (
      isMasterOwner(user) ||
      canManageCustomRoles(user) ||
      hasPermission(user, "addUsers") ||
      hasPermission(user, "banUsers") ||
      hasPermission(user, "postUpdates")
    );
  }

  // -------- AUTH (LIVE ONLY) --------
  async function registerAccount({ displayName, username, password }) {
    if (!isLive()) return { ok: false, error: connectionError || "Server not connected." };
    const cleanName = String(displayName || "").trim();
    const cleanUser = String(username || "").trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    if (!cleanName || !cleanUser || !password) {
      return { ok: false, error: "Please fill in Display Name, Username, and Password." };
    }

    const res = await window.HoodBackend.signUp({ displayName: cleanName, username: cleanUser, password });
    if (!res.ok) return res;
    if (!res.session) {
      return { ok: false, error: "Account created! Please disable 'Confirm email' in Supabase Auth, then Sign In." };
    }
    state.currentUserId = res.user.id;
    await syncFromSupabase();
    window.HoodBackend.subscribeRealtime(async () => {
      await syncFromSupabase();
      onRemoteUpdate();
    });
    const me = getCurrentUser();
    state.activeView = "home";
    return { ok: true, user: me, isFirst: Boolean(me?.isPrimaryController) };
  }

  async function loginAccount({ username, password }) {
    if (!isLive()) return { ok: false, error: connectionError || "Server not connected." };
    const res = await window.HoodBackend.signIn({ username, password });
    if (!res.ok) return res;
    state.currentUserId = res.user.id;
    await syncFromSupabase();
    const me = getCurrentUser();
    if (me && me.banned) {
      await window.HoodBackend.signOut();
      state.currentUserId = null;
      return { ok: false, error: "This account has been banned by administration." };
    }
    window.HoodBackend.subscribeRealtime(async () => {
      await syncFromSupabase();
      onRemoteUpdate();
    });
    state.activeView = "home";
    return { ok: true, user: me };
  }

  async function logout() {
    if (window.HoodRTC) await window.HoodRTC.leaveRoom();
    if (window.HoodBackend && window.HoodBackend.getClient()) {
      await window.HoodBackend.signOut();
    }
    state.currentUserId = null;
    state.authTab = "login";
    state.callState = {
      inGeneralAudio: false,
      inPrivateCall: false,
      inAdminCall: false,
      micMuted: false,
      deafened: false,
      cameraOn: false,
      screenSharing: false
    };
  }

  async function adminCreateUser() {
    return { ok: false, error: "Share the live site link so each member creates their own personal ID securely!" };
  }

  async function toggleMainRole(targetUserId, roleId) {
    const actor = getCurrentUser();
    if (!canAssignMainRoles(actor)) return { ok: false, error: "Only Owner can assign Main 3 Roles." };
    const target = state.users.find(u => u.id === targetUserId);
    if (!target) return { ok: false, error: "User not found." };
    const next = [...target.mainRoles];
    const idx = next.indexOf(roleId);
    if (idx >= 0) next.splice(idx, 1); else next.push(roleId);

    const res = await window.HoodBackend.updateProfileFields(targetUserId, { main_roles: next });
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true };
  }

  async function toggleZoneGrant(targetUserId, field) {
    const actor = getCurrentUser();
    if (!isMasterOwner(actor)) return { ok: false, error: "Only Owner can grant zone access." };
    const target = state.users.find(u => u.id === targetUserId);
    if (!target) return { ok: false, error: "User not found." };
    const nextVal = !target[field];

    const dbField = field === "privateGranted" ? "private_granted" : "special_granted";
    const res = await window.HoodBackend.updateProfileFields(targetUserId, { [dbField]: nextVal });
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true, value: nextVal };
  }

  async function toggleBanUser(targetUserId) {
    const actor = getCurrentUser();
    if (!hasPermission(actor, "banUsers")) return { ok: false, error: "No permission to ban users." };
    const target = state.users.find(u => u.id === targetUserId);
    if (!target) return { ok: false, error: "User not found." };
    if (target.isPrimaryController && !isMasterOwner(actor)) return { ok: false, error: "Cannot ban controller." };
    if (target.id === actor.id) return { ok: false, error: "Cannot ban yourself." };
    const nextBanned = !target.banned;

    const res = await window.HoodBackend.updateProfileFields(targetUserId, { banned: nextBanned });
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true, banned: nextBanned };
  }

  async function createCustomRole({ name, permissions, color }) {
    const actor = getCurrentUser();
    if (!canManageCustomRoles(actor)) return { ok: false, error: "Only Owner, Co-founder, or OG 72 can create Yellow roles." };
    const clean = String(name || "").trim();
    if (!clean) return { ok: false, error: "Role name is required." };

    const res = await window.HoodBackend.createCustomRole({ name: clean, permissions, color: color || "#facc15", createdBy: actor.id });
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true, role: { id: res.data.id, name: clean } };
  }

  async function deleteCustomRole(roleId) {
    const actor = getCurrentUser();
    if (!canManageCustomRoles(actor)) return { ok: false };
    const res = await window.HoodBackend.deleteCustomRole(roleId);
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true };
  }

  async function toggleUserCustomRole(targetUserId, roleId) {
    const actor = getCurrentUser();
    if (!canManageCustomRoles(actor)) return { ok: false, error: "Only Owner, Co-founder, or OG 72 can assign Yellow roles." };
    const target = state.users.find(u => u.id === targetUserId);
    if (!target) return { ok: false };
    const has = target.customRoleIds.includes(roleId);

    const res = await window.HoodBackend.setCustomRoleAssignment(targetUserId, roleId, !has);
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true };
  }

  async function addMessage(channel, text, attachments) {
    const user = getCurrentUser();
    if (!user || user.banned) return { ok: false };
    const clean = String(text || "").trim();
    const files = Array.isArray(attachments) ? attachments : [];
    if (!clean && files.length === 0) return { ok: false };

    const cleanAtts = files.map(f => ({ name: f.name, type: f.type, sizeLabel: f.sizeLabel, dataUrl: f.remoteUrl || f.dataUrl || null }));
    const res = await window.HoodBackend.sendMessage(channel, user.id, clean, cleanAtts);
    if (!res.ok) return res;
    state.pendingAttachments[channel] = [];
    await syncFromSupabase();
    return { ok: true };
  }

  async function postUpdate({ title, body, pinned }) {
    const actor = getCurrentUser();
    if (!hasPermission(actor, "postUpdates")) return { ok: false, error: "No permission to post updates." };
    const t = String(title || "").trim();
    const b = String(body || "").trim();
    if (!t || !b) return { ok: false, error: "Title and message are required." };

    const res = await window.HoodBackend.postUpdate({ title: t, body: b, pinned, authorId: actor.id });
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true };
  }

  async function deleteUpdate(id) {
    const actor = getCurrentUser();
    if (!hasPermission(actor, "postUpdates")) return { ok: false };
    await window.HoodBackend.deleteUpdate(id);
    await syncFromSupabase();
    return { ok: true };
  }

  async function updateProfile({ displayName, bio, avatarUrl }) {
    const u = getCurrentUser();
    if (!u) return { ok: false };
    const fields = {
      display_name: displayName && displayName.trim() ? displayName.trim() : u.displayName,
      bio: bio !== undefined ? String(bio || "").trim() : u.bio
    };
    if (avatarUrl !== undefined) fields.avatar_url = avatarUrl;
    const res = await window.HoodBackend.updateProfileFields(u.id, fields);
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true };
  }

  function resetAllData() {
    // Disabled in strict live mode for security
  }

  async function deleteMember(targetUserId) {
    const actor = getCurrentUser();
    if (!canDeleteMembers(actor)) return { ok: false, error: "Only CEO or Co-founder can delete member IDs." };
    if (targetUserId === actor.id) return { ok: false, error: "You cannot delete your own active account." };
    const target = state.users.find(u => u.id === targetUserId);
    if (!target) return { ok: false, error: "User not found." };
    if (target.isPrimaryController) return { ok: false, error: "Cannot delete the primary platform CEO." };
    const res = await window.HoodBackend.deleteProfile(targetUserId);
    if (!res.ok) return res;
    await syncFromSupabase();
    return { ok: true };
  }

  return {
    init,
    isLive,
    getConnectionError,
    setRemoteListener,
    getState,
    getCurrentUser,
    getMainRoleObj,
    getCustomRoleObj,
    isMasterOwner,
    canAssignMainRoles,
    canDeleteMembers,
    deleteMember,
    canManageCustomRoles,
    hasPermission,
    canOpenControlPanel,
    registerAccount,
    loginAccount,
    logout,
    adminCreateUser,
    toggleMainRole,
    toggleZoneGrant,
    toggleBanUser,
    createCustomRole,
    deleteCustomRole,
    toggleUserCustomRole,
    addMessage,
    postUpdate,
    deleteUpdate,
    updateProfile,
    resetAllData
  };
})();
