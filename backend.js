// 72's HOOD — Live Supabase Backend Module (Drop-in)
// Handles Real Auth, Realtime Messages, Private File Storage, RBAC & Important Updates.

window.HoodBackend = (function () {
  let client = null;
  let realtimeChannel = null;

  function isConfigured() {
    const cfg = window.HOOD_SUPABASE_CONFIG;
    return Boolean(
      cfg &&
      cfg.url &&
      cfg.anonKey &&
      !cfg.url.includes("YOUR_SUPABASE") &&
      !cfg.anonKey.includes("YOUR_SUPABASE") &&
      window.supabase
    );
  }

  function init() {
    if (!isConfigured()) return false;
    const cfg = window.HOOD_SUPABASE_CONFIG;
    client = window.supabase.createClient(cfg.url, cfg.anonKey);
    return true;
  }

  function getClient() {
    return client;
  }

  function usernameToEmail(username) {
    const clean = String(username || "").trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    return clean.includes("@") ? clean : `${clean}@72shood.local`;
  }

  // -------- AUTH --------
  async function signUp({ displayName, username, password }) {
    if (!client) return { ok: false, error: "Supabase is not configured yet." };
    const cleanUser = String(username || "").trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    const email = usernameToEmail(cleanUser);
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { username: cleanUser, display_name: String(displayName || "").trim() }
      }
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, user: data.user, session: data.session };
  }

  async function signIn({ username, password }) {
    if (!client) return { ok: false, error: "Supabase is not configured yet." };
    const email = usernameToEmail(username);
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    return { ok: true, user: data.user, session: data.session };
  }

  async function signOut() {
    if (!client) return;
    if (realtimeChannel) {
      await client.removeChannel(realtimeChannel);
      realtimeChannel = null;
    }
    await client.auth.signOut();
  }

  async function getSessionUser() {
    if (!client) return null;
    const { data } = await client.auth.getUser();
    return data?.user || null;
  }

  // -------- DATA FETCH --------
  async function fetchBootstrap() {
    if (!client) return null;
    const [profilesRes, rolesRes, userRolesRes, messagesRes, updatesRes] = await Promise.all([
      client.from("profiles").select("*").order("created_at", { ascending: true }),
      client.from("custom_roles").select("*").order("created_at", { ascending: true }),
      client.from("user_custom_roles").select("*"),
      client.from("messages").select("*").order("created_at", { ascending: true }).limit(200),
      client.from("updates").select("*").order("pinned", { ascending: false }).order("created_at", { ascending: false })
    ]);
    return {
      profiles: profilesRes.data || [],
      customRoles: rolesRes.data || [],
      userCustomRoles: userRolesRes.data || [],
      messages: messagesRes.data || [],
      updates: updatesRes.data || []
    };
  }

  // -------- REALTIME --------
  function subscribeRealtime(onChange) {
    if (!client) return;
    if (realtimeChannel) client.removeChannel(realtimeChannel);
    realtimeChannel = client
      .channel("hood72-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, payload => onChange("messages", payload))
      .on("postgres_changes", { event: "*", schema: "public", table: "updates" }, payload => onChange("updates", payload))
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, payload => onChange("profiles", payload))
      .subscribe();
  }

  // -------- PRIVATE FILE STORAGE (hood-files) --------
  async function uploadFile(channel, file) {
    if (!client) return { ok: false, error: "Supabase not connected." };
    const bucket = window.HOOD_SUPABASE_CONFIG.storageBucket || "hood-files";
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${channel}/${Date.now()}_${safeName}`;
    const { error } = await client.storage.from(bucket).upload(path, file, { upsert: false });
    if (error) return { ok: false, error: error.message };

    const { data: signed, error: signErr } = await client.storage.from(bucket).createSignedUrl(path, 60 * 60 * 24 * 7);
    if (signErr) return { ok: false, error: signErr.message };

    return {
      ok: true,
      attachment: {
        name: file.name,
        type: file.type,
        size: file.size,
        path,
        dataUrl: signed.signedUrl
      }
    };
  }

  // -------- MESSAGES & UPDATES --------
  async function sendMessage(channel, userId, text, attachments = []) {
    if (!client) return { ok: false };
    const { data, error } = await client
      .from("messages")
      .insert({ channel, user_id: userId, text, attachments })
      .select()
      .single();
    if (error) return { ok: false, error: error.message };
    return { ok: true, data };
  }

  async function postUpdate({ title, body, pinned, authorId }) {
    if (!client) return { ok: false };
    const { data, error } = await client
      .from("updates")
      .insert({ title, body, pinned: Boolean(pinned), author_id: authorId })
      .select()
      .single();
    if (error) return { ok: false, error: error.message };
    return { ok: true, data };
  }

  async function deleteUpdate(id) {
    if (!client) return { ok: false };
    const { error } = await client.from("updates").delete().eq("id", id);
    return { ok: !error, error: error?.message };
  }

  // -------- ROLES & MODERATION --------
  async function updateProfileFields(targetUserId, fields) {
    if (!client) return { ok: false };
    const { error } = await client.from("profiles").update(fields).eq("id", targetUserId);
    return { ok: !error, error: error?.message };
  }

  async function createCustomRole({ name, permissions, color, createdBy }) {
    if (!client) return { ok: false };
    const { data, error } = await client
      .from("custom_roles")
      .insert({ name, permissions, color: color || "#facc15", created_by: createdBy })
      .select()
      .single();
    if (error) return { ok: false, error: error.message };
    return { ok: true, data };
  }

  async function deleteCustomRole(roleId) {
    if (!client) return { ok: false };
    const { error } = await client.from("custom_roles").delete().eq("id", roleId);
    return { ok: !error, error: error?.message };
  }

  async function setCustomRoleAssignment(userId, roleId, assign) {
    if (!client) return { ok: false };
    if (assign) {
      const { error } = await client.from("user_custom_roles").insert({ user_id: userId, role_id: roleId });
      return { ok: !error, error: error?.message };
    } else {
      const { error } = await client.from("user_custom_roles").delete().eq("user_id", userId).eq("role_id", roleId);
      return { ok: !error, error: error?.message };
    }
  }

  async function deleteProfile(targetUserId) {
    if (!client) return { ok: false };
    const { error } = await client.from("profiles").delete().eq("id", targetUserId);
    return { ok: !error, error: error?.message };
  }

  return {
    isConfigured,
    init,
    getClient,
    signUp,
    signIn,
    signOut,
    getSessionUser,
    fetchBootstrap,
    subscribeRealtime,
    uploadFile,
    sendMessage,
    postUpdate,
    deleteUpdate,
    updateProfileFields,
    createCustomRole,
    deleteCustomRole,
    deleteProfile,
    setCustomRoleAssignment
  };
})();
