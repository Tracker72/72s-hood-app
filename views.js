// 72's HOOD — Page & Tab Views Module
// To update any single screen later, edit only the relevant renderer function here.

window.HoodViews = (function () {
  const esc = window.HoodUI.escapeHtml;

  function renderAuthScreen() {
    const state = HoodStore.getState();
    const isReg = state.authTab === "register";
    const isFirstUser = state.users.length === 0;

    return `
      <div class="min-h-screen flex items-center justify-center p-4">
        <div class="w-full max-w-md neon-card-cyan rounded-2xl overflow-hidden">
          <div class="relative h-36 overflow-hidden border-b border-cyan-500/30">
            <img src="assets/hero_banner.jpg" alt="72's HOOD" class="w-full h-full object-cover object-center" />
            <div class="hero-fade absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              <h1 class="text-3xl font-black tracking-tight leading-none">
                <span class="hood-title-cyan">72's</span>
                <span class="hood-title-red ml-1">HOOD</span>
              </h1>
              <p class="text-[10px] tracking-[0.22em] text-slate-200 mt-1.5 uppercase">${window.HOOD_CONFIG.tagline}</p>
            </div>
          </div>

          <div class="p-6">
            ${isFirstUser ? `
              <div class="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-xs text-red-100 leading-relaxed">
                <strong class="text-red-300">Clean Setup:</strong> No pre-made or bot accounts exist. Create the <strong>first personal ID</strong> to become the main platform controller and assign roles yourself.
              </div>
            ` : ""}

            <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800 mb-5">
              <button onclick="HoodApp.setAuthTab('register')" class="py-2 rounded-lg text-xs font-bold transition ${isReg ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'}">Create ID</button>
              <button onclick="HoodApp.setAuthTab('login')" class="py-2 rounded-lg text-xs font-bold transition ${!isReg ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'}">Sign In</button>
            </div>

            ${isReg ? `
              <form onsubmit="HoodApp.handleRegister(event)" class="space-y-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1">Display Name</label>
                  <input id="reg-name" type="text" required placeholder="Enter your name" class="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 text-sm text-white focus:outline-none" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1">Personal Username</label>
                  <input id="reg-user" type="text" required placeholder="e.g. your_name" class="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 text-sm text-white focus:outline-none" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                  <input id="reg-pass" type="password" required placeholder="Create password" class="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 text-sm text-white focus:outline-none" />
                </div>
                <button type="submit" class="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm transition shadow-[0_0_18px_rgba(0,229,255,0.28)]">
                  Create Personal Account
                </button>
              </form>
            ` : `
              <form onsubmit="HoodApp.handleLogin(event)" class="space-y-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1">Username</label>
                  <input id="login-user" type="text" required placeholder="Your username" class="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 text-sm text-white focus:outline-none" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                  <input id="login-pass" type="password" required placeholder="Your password" class="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 text-sm text-white focus:outline-none" />
                </div>
                <button type="submit" class="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm transition">
                  Sign In to 72's HOOD
                </button>
              </form>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function renderHome() {
    const state = HoodStore.getState();
    const user = HoodStore.getCurrentUser();
    const canPriv = HoodStore.hasPermission(user, "privateAccess");
    const onlineCount = state.users.filter(u => u.online && !u.banned).length;

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div class="lg:col-span-7">${HoodUI.renderChatPanel("general", "General Chat (Text + Files)", "message-square", "neon-card-cyan", false)}</div>
        <div class="lg:col-span-5">
          ${canPriv
            ? HoodUI.renderChatPanel("private", "Private Chat", "lock", "neon-card-red", false)
            : HoodUI.renderLockedPanel("Private Zone", "Only members granted permission by the Owner can enter Private Chat, Video Call & Screen Share.")
          }
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button onclick="HoodApp.switchView('general-call')" class="text-left neon-card-cyan rounded-2xl p-4 hover:scale-[1.01] transition">
          <div class="flex items-center gap-2.5 mb-2">
            <span class="w-7 h-7 rounded-full bg-cyan-500 text-slate-950 font-black text-sm flex items-center justify-center">1</span>
            <div>
              <div class="text-sm font-bold text-cyan-300">General Zone</div>
              <div class="text-[11px] text-slate-300">Open for Everyone</div>
            </div>
          </div>
          <p class="text-xs text-slate-300">Text chat, files &amp; <strong>Audio Call only</strong>. Unlimited time.</p>
        </button>

        <button onclick="HoodApp.switchView('private-call')" class="text-left neon-card-red rounded-2xl p-4 hover:scale-[1.01] transition">
          <div class="flex items-center gap-2.5 mb-2">
            <span class="w-7 h-7 rounded-full bg-red-500 text-white font-black text-sm flex items-center justify-center">2</span>
            <div>
              <div class="text-sm font-bold text-red-400">Private Zone</div>
              <div class="text-[11px] text-slate-300">CEO Permission Only</div>
            </div>
          </div>
          <p class="text-xs text-slate-300">Text, files, <strong>Audio + Video Call &amp; Screen Share</strong>.</p>
        </button>

        <button onclick="HoodApp.switchView('special-zone')" class="text-left neon-card-blue rounded-2xl p-4 hover:scale-[1.01] transition">
          <div class="flex items-center gap-2.5 mb-2">
            <span class="w-7 h-7 rounded-full bg-blue-500 text-white font-black text-sm flex items-center justify-center">3</span>
            <div>
              <div class="text-sm font-bold text-blue-300">72's Special Zone</div>
              <div class="text-[11px] text-yellow-300">Exclusive Core Area</div>
            </div>
          </div>
          <p class="text-xs text-slate-300">Special plans &amp; core discussions. Registered: <strong>${state.users.length}</strong> (${onlineCount} online).</p>
        </button>
      </div>
    `;
  }

  function renderGeneralCall() {
    const state = HoodStore.getState();
    const cs = state.callState;
    const rtcIds = (window.HoodRTC && window.HoodRTC.getActiveRoom() === "general") ? window.HoodRTC.getParticipantIds() : [];
    const activeIds = cs.inGeneralAudio ? Array.from(new Set([state.currentUserId, ...rtcIds])) : [];

    return `
      <section class="neon-card-cyan rounded-2xl p-5">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-800">
          <div>
            <h2 class="text-lg font-bold text-white flex items-center gap-2">
              <i data-lucide="phone" class="w-5 h-5 text-cyan-400"></i> General Audio Call Room
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">Open to all members • <strong>Audio only</strong> • In Room: <strong class="text-emerald-400">${activeIds.length}</strong></p>
          </div>
          <button onclick="HoodApp.toggleCall('general')" class="px-5 py-2.5 rounded-xl font-bold text-xs transition ${cs.inGeneralAudio ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'}">
            ${cs.inGeneralAudio ? 'Leave Audio Call' : 'Join Audio Call'}
          </button>
        </div>

        <div class="min-h-[190px] flex flex-wrap items-center justify-center gap-4 mb-5">
          ${activeIds.length > 0 ? activeIds.map(uid => {
            const u = state.users.find(x => x.id === uid);
            const meta = window.HoodRTC ? window.HoodRTC.getParticipantMeta(uid) : {};
            const isMe = uid === state.currentUserId;
            const isMuted = isMe ? cs.micMuted : Boolean(meta.muted);
            const name = u ? u.displayName : "Member";
            return `
              <button type="button" ${u ? `onclick="HoodApp.openProfileModal('${u.id}')"` : ""} class="p-4 rounded-2xl bg-slate-950 border ${isMuted ? 'border-slate-700' : 'border-emerald-400/60'} flex flex-col items-center text-center w-36 sm:w-40 hover:scale-[1.02] transition cursor-pointer">
                <div class="rounded-full ${isMuted ? '' : 'ring-2 ring-emerald-400 pulse-ring'} mb-2">${HoodUI.renderAvatar(u, "w-16 h-16 text-lg")}</div>
                <div class="text-sm font-bold truncate max-w-full ${HoodUI.getUserNameColor(u)}">${esc(name)}${isMe ? ' (You)' : ''}</div>
                <div class="text-[11px] mt-0.5 ${isMuted ? 'text-red-400' : 'text-emerald-400'}">${isMuted ? 'Muted' : 'Connected (Audio)'}</div>
              </button>
            `;
          }).join("") : `
            <div class="text-center text-slate-500 py-8">
              <i data-lucide="headphones" class="w-10 h-10 mx-auto mb-2 opacity-40"></i>
              <p class="text-sm font-medium">Audio room is empty right now.</p>
              <p class="text-xs text-slate-600">No call duration limit.</p>
            </div>
          `}
        </div>

        <div class="flex flex-wrap justify-center gap-3 pt-3 border-t border-slate-800">
          <button onclick="HoodApp.toggleCallFlag('micMuted')" class="px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${cs.micMuted ? 'bg-red-500/20 border-red-500/50 text-red-300' : 'bg-slate-900 border-slate-700 text-slate-200'}">
            <i data-lucide="${cs.micMuted ? 'mic-off' : 'mic'}" class="w-4 h-4"></i> ${cs.micMuted ? 'Unmute Mic' : 'Mute Mic'}
          </button>
          <button onclick="HoodApp.toggleCallFlag('deafened')" class="px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${cs.deafened ? 'bg-yellow-500/20 border-yellow-400/50 text-yellow-200' : 'bg-slate-900 border-slate-700 text-slate-200'}">
            <i data-lucide="${cs.deafened ? 'volume-x' : 'headphones'}" class="w-4 h-4"></i> ${cs.deafened ? 'Undeafen' : 'Deafen'}
          </button>
        </div>
      </section>
    `;
  }

  function renderPrivateCall() {
    const state = HoodStore.getState();
    const user = HoodStore.getCurrentUser();
    if (!HoodStore.hasPermission(user, "privateAccess")) {
      return HoodUI.renderLockedPanel("Private Video & Screen Share", "Only members authorized by the CEO can access Private Audio/Video calls and Screen Share.");
    }
    const cs = state.callState;
    const rtcIds = (window.HoodRTC && window.HoodRTC.getActiveRoom() === "private") ? window.HoodRTC.getParticipantIds() : [];
    const activeIds = cs.inPrivateCall ? Array.from(new Set([state.currentUserId, ...rtcIds])) : [];

    return `
      <section class="neon-card-red rounded-2xl p-5">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-800">
          <div>
            <h2 class="text-lg font-bold text-white flex items-center gap-2">
              <i data-lucide="video" class="w-5 h-5 text-red-400"></i> Private Call Room (Audio + Video + Screen Share)
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">Authorized Private Zone • In Room: <strong class="text-emerald-400">${activeIds.length}</strong></p>
          </div>
          <button onclick="HoodApp.toggleCall('private')" class="px-5 py-2.5 rounded-xl font-bold text-xs transition ${cs.inPrivateCall ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'}">
            ${cs.inPrivateCall ? 'Leave Private Call' : 'Join Private Call'}
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5 min-h-[200px]">
          ${activeIds.length > 0 ? activeIds.map(uid => {
            const u = state.users.find(x => x.id === uid);
            const meta = window.HoodRTC ? window.HoodRTC.getParticipantMeta(uid) : {};
            const isMe = uid === state.currentUserId;
            const hasVideo = isMe ? (cs.cameraOn || cs.screenSharing) : Boolean(meta.camera || meta.screen);
            const isMuted = isMe ? cs.micMuted : Boolean(meta.muted);
            const name = u ? u.displayName : "Member";
            return `
              <div class="rounded-2xl bg-slate-950 border ${hasVideo ? 'border-cyan-400/60' : 'border-slate-800'} overflow-hidden flex flex-col justify-between min-h-[190px] relative">
                <div id="rtc-video-${uid}" class="w-full h-44 overflow-hidden ${hasVideo ? 'block' : 'hidden'} bg-black"></div>
                <div class="${hasVideo ? 'hidden' : 'flex-1 flex flex-col items-center justify-center p-4'}">
                  <div class="rounded-full ${isMuted ? '' : 'ring-2 ring-emerald-400'} mb-2">${HoodUI.renderAvatar(u, "w-14 h-14 text-base")}</div>
                </div>
                <div class="px-3 py-2 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-xs">
                  <button type="button" ${u ? `onclick="HoodApp.openProfileModal('${u.id}')"` : ""} class="font-bold truncate ${HoodUI.getUserNameColor(u)}">${esc(name)}${isMe ? ' (You)' : ''}</button>
                  <span class="${isMuted ? 'text-red-400' : 'text-emerald-400'} text-[10px] font-semibold">${meta.screen || (isMe && cs.screenSharing) ? 'Screen' : isMuted ? 'Muted' : 'Live'}</span>
                </div>
              </div>
            `;
          }).join("") : `
            <div class="col-span-full text-center text-slate-500 py-10">
              <i data-lucide="video-off" class="w-10 h-10 mx-auto mb-2 opacity-40"></i>
              <p class="text-sm font-medium">Private Call Room is empty right now.</p>
              <p class="text-xs text-slate-600">Click Join Private Call to connect with authorized members.</p>
            </div>
          `}
        </div>

        <div class="flex flex-wrap justify-center gap-3 pt-3 border-t border-slate-800">
          <button onclick="HoodApp.toggleCallFlag('micMuted')" class="px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${cs.micMuted ? 'bg-red-500/20 border-red-500/50 text-red-300' : 'bg-slate-900 border-slate-700 text-slate-200'}">
            <i data-lucide="${cs.micMuted ? 'mic-off' : 'mic'}" class="w-4 h-4"></i> ${cs.micMuted ? 'Mic Muted' : 'Mic On'}
          </button>
          <button onclick="HoodApp.toggleCallFlag('cameraOn')" class="px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${cs.cameraOn ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200' : 'bg-slate-900 border-slate-700 text-slate-200'}">
            <i data-lucide="${cs.cameraOn ? 'video' : 'video-off'}" class="w-4 h-4"></i> ${cs.cameraOn ? 'Turn Off Video' : 'Turn On Video'}
          </button>
          <button onclick="HoodApp.toggleCallFlag('screenSharing')" class="px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${cs.screenSharing ? 'bg-yellow-500/20 border-yellow-400/60 text-yellow-200' : 'bg-slate-900 border-slate-700 text-slate-200'}">
            <i data-lucide="monitor-up" class="w-4 h-4"></i> ${cs.screenSharing ? 'Stop Screen Share' : 'Share Screen'}
          </button>
        </div>
      </section>
    `;
  }

  function renderSpecialZone() {
    const user = HoodStore.getCurrentUser();
    if (!HoodStore.hasPermission(user, "specialAccess")) {
      return HoodUI.renderLockedPanel("72's Special Zone", "This exclusive core zone requires special access granted by the CEO.");
    }
    const posts = HoodStore.getState().specialPosts;
    return `
      <section class="neon-card-blue rounded-2xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div class="flex items-center gap-2">
            <i data-lucide="star" class="w-5 h-5 text-yellow-400"></i>
            <h2 class="text-lg font-bold text-white">72's Special Zone</h2>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold role-custom">CORE ACCESS</span>
        </div>

        <div class="flex gap-2">
          <input id="special-post-input" type="text" placeholder="Share a hidden plan, event idea, or core update..." onkeydown="if(event.key==='Enter'){HoodApp.postSpecial();}" class="flex-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 text-sm text-white focus:outline-none" />
          <button onclick="HoodApp.postSpecial()" class="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">Post</button>
        </div>

        <div class="space-y-3">
          ${posts.length === 0 ? `<p class="text-xs text-slate-500 text-center py-6">No Special Zone posts yet.</p>` : posts.map(p => {
            const author = HoodStore.getState().users.find(u => u.id === p.userId);
            return `
              <div class="p-3.5 rounded-xl bg-slate-950/80 border border-blue-500/25">
                <div class="flex items-center gap-2 mb-1">
                  ${HoodUI.renderAvatar(author, "w-6 h-6 text-[10px]")}
                  <button type="button" ${author ? `onclick="HoodApp.openProfileModal('${author.id}')"` : ""} class="text-xs font-bold ${HoodUI.getUserNameColor(author)} hover:underline cursor-pointer">${esc(author ? author.displayName : 'User')}</button>
                  <span class="text-[10px] text-slate-500">${esc(p.timestamp)}</span>
                </div>
                <p class="text-sm text-slate-100">${esc(p.text)}</p>
              </div>`;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderAdminPanel() {
    const state = HoodStore.getState();
    const user = HoodStore.getCurrentUser();
    if (!HoodStore.hasPermission(user, "adminPanel")) {
      return HoodUI.renderLockedPanel("Admin Panel", "Only CEO, Co-founder, Manager, Head Admin & Moderator can enter the Admin Panel.");
    }
    const cs = state.callState;
    const rtcIds = (window.HoodRTC && window.HoodRTC.getActiveRoom() === "admin") ? window.HoodRTC.getParticipantIds() : [];
    const activeIds = cs.inAdminCall ? Array.from(new Set([state.currentUserId, ...rtcIds])) : [];

    return `
      <div class="space-y-4">
        <section class="neon-card-blue rounded-2xl p-5">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
            <div>
              <h2 class="text-lg font-bold text-white flex items-center gap-2">
                <i data-lucide="shield-alert" class="w-5 h-5 text-purple-400"></i> Admin Panel — Staff Room
              </h2>
              <p class="text-xs text-slate-400 mt-0.5">Authorized for CEO, Co-founder, Manager, Head Admin &amp; Moderator • Audio/Video Call: <strong class="text-emerald-400">${activeIds.length}</strong></p>
            </div>
            <button onclick="HoodApp.toggleCall('admin')" class="px-4 py-2 rounded-xl font-bold text-xs transition ${cs.inAdminCall ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-purple-600 hover:bg-purple-500 text-white'}">
              ${cs.inAdminCall ? 'Leave Staff Call' : 'Join Staff Audio/Video Call'}
            </button>
          </div>

          ${activeIds.length > 0 ? `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
              ${activeIds.map(uid => {
                const u = state.users.find(x => x.id === uid);
                const meta = window.HoodRTC ? window.HoodRTC.getParticipantMeta(uid) : {};
                const isMe = uid === state.currentUserId;
                const hasVideo = isMe ? (cs.cameraOn || cs.screenSharing) : Boolean(meta.camera || meta.screen);
                const isMuted = isMe ? cs.micMuted : Boolean(meta.muted);
                return `
                  <div class="rounded-xl bg-slate-950 border ${hasVideo ? 'border-purple-400/60' : 'border-slate-800'} overflow-hidden min-h-[160px] flex flex-col justify-between">
                    <div id="rtc-video-${uid}" class="w-full h-36 overflow-hidden ${hasVideo ? 'block' : 'hidden'} bg-black"></div>
                    <div class="${hasVideo ? 'hidden' : 'flex-1 flex flex-col items-center justify-center p-3'}">
                      ${HoodUI.renderAvatar(u, "w-12 h-12 text-sm")}
                    </div>
                    <div class="px-3 py-1.5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span class="font-bold truncate ${HoodUI.getUserNameColor(u)}" style="${HoodUI.getUserNameStyle(u)}">${esc(u ? u.displayName : 'Staff')}${isMe ? ' (You)' : ''}</span>
                      <span class="${isMuted ? 'text-red-400' : 'text-emerald-400'} text-[10px]">${isMuted ? 'Muted' : 'Live'}</span>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
            <div class="flex flex-wrap justify-center gap-2 mb-2">
              <button onclick="HoodApp.toggleCallFlag('micMuted')" class="px-3.5 py-1.5 rounded-lg border text-xs font-semibold ${cs.micMuted ? 'bg-red-500/20 border-red-500/50 text-red-300' : 'bg-slate-900 border-slate-700 text-slate-200'}">${cs.micMuted ? 'Unmute Mic' : 'Mute Mic'}</button>
              <button onclick="HoodApp.toggleCallFlag('cameraOn')" class="px-3.5 py-1.5 rounded-lg border text-xs font-semibold ${cs.cameraOn ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200' : 'bg-slate-900 border-slate-700 text-slate-200'}">${cs.cameraOn ? 'Turn Off Video' : 'Turn On Video'}</button>
              <button onclick="HoodApp.toggleCallFlag('screenSharing')" class="px-3.5 py-1.5 rounded-lg border text-xs font-semibold ${cs.screenSharing ? 'bg-yellow-500/20 border-yellow-400/60 text-yellow-200' : 'bg-slate-900 border-slate-700 text-slate-200'}">${cs.screenSharing ? 'Stop Screen' : 'Share Screen'}</button>
            </div>
          ` : ""}
        </section>

        ${HoodUI.renderChatPanel("admin", "Admin Panel Chat (Text + Images + Videos + Files)", "shield-alert", "neon-card-blue", true)}
      </div>
    `;
  }

  function renderUpdates() {
    const user = HoodStore.getCurrentUser();
    const canPost = HoodStore.hasPermission(user, "postUpdates");
    const updates = HoodStore.getState().updates;
    const users = HoodStore.getState().users;

    return `
      <section class="neon-card-yellow rounded-2xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div class="flex items-center gap-2">
            <i data-lucide="megaphone" class="w-5 h-5 text-yellow-400"></i>
            <h2 class="text-lg font-bold text-white">Important Updates &amp; Notices</h2>
          </div>
          <span class="text-[11px] text-slate-400">Official Announcements</span>
        </div>

        ${canPost ? `
          <form onsubmit="HoodApp.handlePostUpdate(event)" class="p-4 rounded-xl bg-slate-950/75 border border-yellow-500/30 space-y-2.5">
            <input id="upd-title" type="text" required placeholder="Announcement title" class="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:border-yellow-400 focus:outline-none" />
            <textarea id="upd-body" rows="2" required placeholder="Write the important notice or update..." class="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white focus:border-yellow-400 focus:outline-none"></textarea>
            <div class="flex items-center justify-between gap-2">
              <label class="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input id="upd-pin" type="checkbox" class="accent-yellow-400" /> Pin notice
              </label>
              <button type="submit" class="px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold">Publish Update</button>
            </div>
          </form>
        ` : ""}

        <div class="space-y-3">
          ${updates.length === 0 ? `<p class="text-xs text-slate-500 text-center py-8">No official updates posted yet.</p>` : updates.map(u => {
            const author = users.find(x => x.id === u.authorId);
            return `
              <article class="p-4 rounded-xl bg-slate-950/80 border ${u.pinned ? 'border-yellow-400/60' : 'border-slate-800'}">
                <div class="flex items-start justify-between gap-2 mb-1">
                  <div class="flex flex-wrap items-center gap-2">
                    ${u.pinned ? `<span class="px-1.5 py-0.5 rounded bg-yellow-400/20 text-yellow-300 text-[10px] font-bold">PINNED</span>` : ""}
                    <h3 class="text-sm font-bold text-white">${esc(u.title)}</h3>
                  </div>
                  ${canPost ? `<button onclick="HoodApp.deleteUpdate('${u.id}')" class="text-slate-500 hover:text-red-400 text-xs"><i data-lucide="trash-2" class="w-4 h-4"></i></button>` : ""}
                </div>
                <p class="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">${esc(u.body)}</p>
                <div class="mt-2.5 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                  <span>By <button type="button" ${author ? `onclick="HoodApp.openProfileModal('${author.id}')"` : ""} class="font-bold ${HoodUI.getUserNameColor(author)} hover:underline cursor-pointer">${esc(author ? author.displayName : 'Authority')}</button></span>
                  <span>• ${esc(u.createdAt)}</span>
                </div>
              </article>`;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderMembers() {
    const state = HoodStore.getState();
    const q = state.memberSearch.trim().toLowerCase();
    const list = state.users.filter(u =>
      u.displayName.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q)
    );

    return `
      <section class="neon-card-cyan rounded-2xl p-5">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 class="text-lg font-bold text-white">Registered Members (${state.users.length})</h2>
            <p class="text-xs text-slate-400">Real personal accounts only — zero bot or dummy IDs.</p>
          </div>
          <input type="text" value="${esc(state.memberSearch)}" oninput="HoodApp.setMemberSearch(this.value)" placeholder="Search accounts..." class="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 text-xs text-white focus:outline-none w-full sm:w-56" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${list.map(u => `
            <button type="button" onclick="HoodApp.openProfileModal('${u.id}')" class="w-full text-left p-3.5 rounded-xl bg-slate-950/80 border ${u.banned ? 'border-red-500/50 opacity-75' : 'border-slate-800 hover:border-cyan-500/50'} transition cursor-pointer">
              <div class="flex items-center gap-3">
                ${HoodUI.renderAvatar(u, "w-11 h-11 text-sm")}
                <div class="min-w-0">
                  <div class="text-sm font-bold truncate ${HoodUI.getUserNameColor(u)}">${esc(u.displayName)}</div>
                  <div class="text-[11px] text-slate-400 truncate">@${esc(u.username)} ${u.banned ? '<span class="text-red-400 font-bold">• BANNED</span>' : ''}</div>
                </div>
              </div>
            </button>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderControlPanel() {
    const state = HoodStore.getState();
    const actor = HoodStore.getCurrentUser();
    if (!HoodStore.canOpenControlPanel(actor)) {
      return HoodUI.renderLockedPanel("Admin & Owner Control Panel", "You need Owner, Co-founder, OG 72, or an Admin custom role to access this panel.");
    }

    const canMain = HoodStore.canAssignMainRoles(actor);
    const canCustom = HoodStore.canManageCustomRoles(actor);
    const canAdd = HoodStore.hasPermission(actor, "addUsers");
    const canBan = HoodStore.hasPermission(actor, "banUsers");
    const canDel = HoodStore.canDeleteMembers(actor);

    return `
      <div class="space-y-4">
        <section class="neon-card-red rounded-2xl p-5">
          <h2 class="text-lg font-bold text-white mb-1 flex items-center gap-2">
            <i data-lucide="shield" class="w-5 h-5 text-red-400"></i> CEO &amp; Role Control Panel
          </h2>
          <p class="text-xs text-slate-300">
            Main 3 Roles: <span class="role-owner px-1.5 py-0.5 rounded text-[10px] font-bold">CEO (Red)</span>
            <span class="role-cofounder px-1.5 py-0.5 rounded text-[10px] font-bold">Co-founder (Cyan)</span>
            <span class="role-og72 px-1.5 py-0.5 rounded text-[10px] font-bold">OG 72 (Blue)</span>
            — Only CEO can assign these 3. Custom roles are <span class="role-custom px-1.5 py-0.5 rounded text-[10px] font-bold">Yellow</span>.
          </p>
        </section>

        ${canCustom ? `
          <section class="neon-card-yellow rounded-2xl p-5 space-y-4">
            <div>
              <h3 class="text-sm font-bold text-yellow-300 mb-2">Quick-Create Preset Roles</h3>
              <div class="flex flex-wrap gap-2">
                ${window.HOOD_CONFIG.presetCustomRoles.map(pr => `
                  <button type="button" onclick="HoodApp.createPresetRole('${pr.name}')" class="px-3 py-1.5 rounded-lg text-xs font-bold border hover:scale-[1.03] transition" style="color:${pr.color};border-color:${pr.color}88;background:${pr.color}22;">
                    + ${esc(pr.name)}
                  </button>
                `).join("")}
              </div>
            </div>

            <form onsubmit="HoodApp.handleCreateRole(event)" class="space-y-3 pt-3 border-t border-slate-800">
              <h3 class="text-sm font-bold text-white">Create Custom Role with Color</h3>
              <div class="flex flex-col sm:flex-row gap-2">
                <input id="new-role-name" type="text" required placeholder="Role name (e.g. Manager, Head Admin, VIP...)" class="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none" />
                <div class="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5">
                  <span class="text-xs text-slate-400">Color:</span>
                  <input id="new-role-color" type="color" value="#facc15" class="w-8 h-7 rounded cursor-pointer bg-transparent border-0" />
                </div>
              </div>
              <div class="flex flex-wrap gap-1.5">
                ${window.HOOD_CONFIG.customColorPalette.map(c => `
                  <button type="button" onclick="document.getElementById('new-role-color').value='${c.hex}'" class="px-2 py-1 rounded text-[10px] font-bold border" style="color:${c.hex};border-color:${c.hex}77;background:${c.hex}1a;">${c.name}</button>
                `).join("")}
              </div>
              <div class="flex flex-wrap gap-2 text-xs text-slate-200">
                ${window.HOOD_CONFIG.permissions.map(p => `
                  <label class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                    <input type="checkbox" name="role-perm" value="${p.key}" class="accent-cyan-400" />
                    <span>${esc(p.label)}</span>
                  </label>
                `).join("")}
              </div>
              <button type="submit" class="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold">Create Custom Role</button>
            </form>

            ${state.customRoles.length > 0 ? `
              <div class="pt-3 border-t border-slate-800 flex flex-wrap gap-2">
                ${state.customRoles.map(cr => `
                  <div class="px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-2" style="color:${cr.color};border-color:${cr.color}88;background:${cr.color}22;">
                    <span>${esc(cr.name)}</span>
                    <span class="text-[10px] opacity-80">(${cr.permissions.length} perms)</span>
                    <button onclick="HoodApp.deleteCustomRole('${cr.id}')" class="hover:text-red-400"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
                  </div>
                `).join("")}
              </div>` : ""}
          </section>
        ` : ""}

        ${canAdd ? `
          <section class="neon-card-cyan rounded-2xl p-5">
            <h3 class="text-sm font-bold text-cyan-300 mb-3">Add New Personal User</h3>
            <form onsubmit="HoodApp.handleAdminAddUser(event)" class="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input id="admin-add-name" type="text" required placeholder="Display Name" class="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none" />
              <input id="admin-add-user" type="text" required placeholder="Username" class="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none" />
              <input id="admin-add-pass" type="password" required placeholder="Temp Password" class="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none" />
              <button type="submit" class="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold">Add User</button>
            </form>
          </section>
        ` : ""}

        <section class="neon-card-cyan rounded-2xl p-5">
          <h3 class="text-sm font-bold text-white mb-3">Manage Users, Roles &amp; Access</h3>
          <div class="space-y-3">
            ${state.users.map(u => `
              <div class="p-4 rounded-xl bg-slate-950/85 border ${u.banned ? 'border-red-500/50' : 'border-slate-800'} space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="text-sm font-bold ${HoodUI.getUserNameColor(u)}">${esc(u.displayName)} <span class="text-xs text-slate-400 font-normal">@${esc(u.username)}</span></div>
                    <div class="flex flex-wrap gap-1 mt-1">${HoodUI.renderRoleBadges(u)}</div>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    ${canBan && u.id !== actor.id ? `
                      <button onclick="HoodApp.toggleBan('${u.id}')" class="px-3 py-1.5 rounded-lg text-xs font-bold border transition ${u.banned ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-red-500/20 border-red-500 text-red-300'}">
                        ${u.banned ? 'Unban User' : 'Ban User'}
                      </button>` : ""}
                    ${canDel && u.id !== actor.id && !u.isPrimaryController ? `
                      <button onclick="HoodApp.confirmDeleteMember('${u.id}')" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-700/30 hover:bg-rose-600/50 border border-rose-500 text-rose-200 transition">
                        Delete ID
                      </button>` : ""}
                  </div>
                </div>

                ${canMain ? `
                  <div class="flex flex-wrap items-center gap-2 text-[11px]">
                    <span class="text-slate-400 font-semibold">Main 3:</span>
                    ${window.HOOD_CONFIG.mainRoles.map(r => {
                      const active = u.mainRoles.includes(r.id);
                      return `<button onclick="HoodApp.toggleMainRole('${u.id}', '${r.id}')" class="px-2.5 py-1 rounded-lg font-bold transition ${active ? r.colorClass : 'bg-slate-900 border border-slate-700 text-slate-400'}">${esc(r.label)}</button>`;
                    }).join("")}
                    <span class="text-slate-500 ml-1">|</span>
                    <button onclick="HoodApp.toggleZoneGrant('${u.id}', 'privateGranted')" class="px-2.5 py-1 rounded-lg font-bold border transition ${u.privateGranted ? 'bg-red-500/20 border-red-400 text-red-200' : 'bg-slate-900 border-slate-700 text-slate-400'}">
                      Private Access: ${u.privateGranted ? 'ON' : 'OFF'}
                    </button>
                    <button onclick="HoodApp.toggleZoneGrant('${u.id}', 'specialGranted')" class="px-2.5 py-1 rounded-lg font-bold border transition ${u.specialGranted ? 'bg-blue-500/20 border-blue-400 text-blue-200' : 'bg-slate-900 border-slate-700 text-slate-400'}">
                      Special Zone: ${u.specialGranted ? 'ON' : 'OFF'}
                    </button>
                  </div>
                ` : ""}

                ${canCustom && state.customRoles.length > 0 ? `
                  <div class="flex flex-wrap items-center gap-2 text-[11px]">
                    <span class="text-slate-300 font-semibold">Custom Roles:</span>
                    ${state.customRoles.map(cr => {
                      const has = u.customRoleIds.includes(cr.id);
                      return `<button onclick="HoodApp.toggleCustomRole('${u.id}', '${cr.id}')" class="px-2.5 py-1 rounded-lg font-bold border transition ${has ? '' : 'bg-slate-900 border-slate-700 text-slate-400'}" style="${has ? `color:${cr.color};border-color:${cr.color}99;background:${cr.color}26;` : ''}">${esc(cr.name)}</button>`;
                    }).join("")}
                  </div>
                ` : ""}
              </div>
            `).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderSettings() {
    const user = HoodStore.getCurrentUser();
    return `
      <section class="neon-card-cyan rounded-2xl p-5 max-w-xl space-y-4">
        <h2 class="text-lg font-bold text-white flex items-center gap-2">
          <i data-lucide="settings" class="w-5 h-5 text-cyan-400"></i> Account Settings
        </h2>
        <div class="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800">
          ${HoodUI.renderAvatar(user, "w-16 h-16 text-xl")}
          <div class="flex-1 min-w-[180px]">
            <div class="text-sm font-bold ${HoodUI.getUserNameColor(user)}">${esc(user.displayName)}</div>
            <div class="flex flex-wrap gap-1 mt-1 mb-2.5">${HoodUI.renderRoleBadges(user)}</div>
            <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer transition">
              <i data-lucide="camera" class="w-3.5 h-3.5"></i> Change Profile Picture
              <input type="file" accept="image/*" class="hidden" onchange="HoodApp.handleAvatarSelect(this.files)" />
            </label>
          </div>
        </div>
        <form onsubmit="HoodApp.handleSaveProfile(event)" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Display Name</label>
            <input id="prof-name" type="text" value="${esc(user.displayName)}" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Bio</label>
            <textarea id="prof-bio" rows="2" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none">${esc(user.bio)}</textarea>
          </div>
          <button type="submit" class="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold">Save Changes</button>
        </form>

        <div class="pt-4 border-t border-slate-800 flex flex-wrap gap-2">
          <button onclick="HoodApp.handleLogout()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold">Sign Out (Switch / Register New ID)</button>

        </div>
      </section>
    `;
  }

  function renderAbout() {
    return `
      <section class="neon-card-cyan rounded-2xl p-5 space-y-3">
        <h2 class="text-xl font-black text-white">About <span class="hood-title-cyan">72's</span> <span class="hood-title-red">HOOD</span></h2>
        <p class="text-sm text-slate-200 leading-relaxed">
          A private, real-account-only community hub featuring unlimited text messaging, file/image/video sharing, open General audio calls, Owner-controlled Private audio/video calls with screen sharing, 72's Special Zone, official Important Updates, and a modular role-based permission hierarchy.
        </p>
        <div class="flex flex-wrap gap-2 pt-2">
          <span class="px-2.5 py-1 rounded-lg text-xs font-bold role-owner">CEO — Red</span>
          <span class="px-2.5 py-1 rounded-lg text-xs font-bold role-cofounder">Co-founder — Cyan</span>
          <span class="px-2.5 py-1 rounded-lg text-xs font-bold role-og72">OG 72 — Blue</span>
          <span class="px-2.5 py-1 rounded-lg text-xs font-bold role-custom">Custom Roles — Yellow</span>
        </div>
      </section>
    `;
  }

  return {
    renderAuthScreen,
    renderHome,
    renderGeneralCall,
    renderPrivateCall,
    renderSpecialZone,
    renderAdminPanel,
    renderUpdates,
    renderMembers,
    renderControlPanel,
    renderSettings,
    renderAbout
  };
})();
