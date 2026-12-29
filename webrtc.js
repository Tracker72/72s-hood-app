// 72's HOOD — Production Agora RTC Engine (v7 — Token-Secured)
// Powered by Agora SD-RTN global servers (10,000 free mins/month).
// Works smoothly on mobile 4G/5G/Wi-Fi for 3, 5, 10+ simultaneous callers!
// Rooms: 'general' (Audio Only) | 'private' (Audio+Video+Screen) | 'admin' (Audio+Video+Screen)

window.HoodRTC = (function () {
  let rtcClient = null;
  let presenceChannel = null;
  let activeRoom = null;
  let myUserId = null;
  let myMeta = {};
  let isDeafened = false;

  let localAudioTrack = null;
  let localVideoTrack = null;
  let screenVideoTrack = null;

  let remoteUsers = {}; // uid -> Agora IAgoraRTCRemoteUser
  let participants = {}; // uid -> { userId, muted, camera, screen, joinedAt }
  let onStateChange = () => {};

  function setListener(fn) {
    if (typeof fn === "function") onStateChange = fn;
  }


  function notifyNativeCallStart(roomName) {
    try {
      const plugin = window.Capacitor?.Plugins?.CallService;
      if (plugin && typeof plugin.start === "function") {
        plugin.start({ room: String(roomName || "general") }).catch(() => {});
      }
    } catch (_) {}
  }

  function notifyNativeCallStop() {
    try {
      const plugin = window.Capacitor?.Plugins?.CallService;
      if (plugin && typeof plugin.stop === "function") {
        plugin.stop().catch(() => {});
      }
    } catch (_) {}
  }

  function emit() {
    onStateChange({ activeRoom, participants, remoteUsers });
  }

  function roomAllowsVideo(room) {
    return room === "private" || room === "admin";
  }

  function getActiveRoom() { return activeRoom; }
  function getParticipantIds() { return Object.keys(participants); }
  function getParticipantMeta(uid) { return participants[uid] || {}; }
  function getRemoteStreams() { return remoteUsers; }
  function getLocalStream() { return localVideoTrack; }
  function getScreenStream() { return screenVideoTrack; }

  async function fetchAgoraToken(cfg, channelName, uid) {
    if (!cfg.tokenEndpoint) return null;
    const supa = window.HoodBackend?.getClient?.();
    let authHeader = "";
    if (supa) {
      try {
        const { data } = await supa.auth.getSession();
        if (data?.session?.access_token) {
          authHeader = `Bearer ${data.session.access_token}`;
        }
      } catch (_) {}
    }

    const headers = { "Content-Type": "application/json" };
    if (authHeader) headers["Authorization"] = authHeader;
    if (window.HOOD_SUPABASE_CONFIG?.anonKey) {
      headers["apikey"] = window.HOOD_SUPABASE_CONFIG.anonKey;
    }

    const res = await fetch(cfg.tokenEndpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({ channel: channelName, uid: String(uid) })
    });

    if (!res.ok) {
      let msg = `Token server error (${res.status})`;
      try {
        const errBody = await res.json();
        if (errBody?.error) msg = errBody.error;
      } catch (_) {}
      throw new Error(msg);
    }

    const data = await res.json();
    if (!data?.token) {
      throw new Error("Token server did not return a valid Agora token.");
    }
    return data.token;
  }

  function ensureClient() {
    if (!window.AgoraRTC) {
      throw new Error("Agora RTC SDK failed to load. Please refresh the page.");
    }
    if (!rtcClient) {
      AgoraRTC.setLogLevel(3); // errors & warnings only
      rtcClient = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });

      rtcClient.on("user-published", async (user, mediaType) => {
        try {
          await rtcClient.subscribe(user, mediaType);
          remoteUsers[String(user.uid)] = user;
          if (mediaType === "audio" && user.audioTrack) {
            user.audioTrack.setVolume(isDeafened ? 0 : 100);
            user.audioTrack.play();
          }
          emit();
          setTimeout(() => syncVideoElements(), 100);
        } catch (err) {
          console.warn("Agora subscribe error:", err?.message || err);
        }
      });

      rtcClient.on("user-unpublished", (user, mediaType) => {
        const uid = String(user.uid);
        if (remoteUsers[uid] && mediaType === "video") {
          remoteUsers[uid] = user;
        }
        emit();
      });

      rtcClient.on("user-left", (user) => {
        delete remoteUsers[String(user.uid)];
        emit();
      });
    }
    return rtcClient;
  }

  async function joinRoom(room, userId, { video = false, muted = false } = {}) {
    await leaveRoom();
    const cfg = window.HOOD_AGORA_CONFIG;
    if (!cfg || !cfg.appId) {
      return { ok: false, error: "Agora App ID missing in js/agora-config.js" };
    }

    activeRoom = room;
    myUserId = String(userId);
    const allowVid = roomAllowsVideo(room);
    const channelName = (cfg.channelPrefix || "hood72_") + room;

    myMeta = {
      userId: myUserId,
      muted: Boolean(muted),
      camera: allowVid && Boolean(video),
      screen: false,
      joinedAt: Date.now()
    };

    participants = { [myUserId]: { ...myMeta } };

    // 1. Fetch fresh Agora RTC token from Supabase Edge Function & join SD-RTN
    try {
      const client = ensureClient();
      const token = await fetchAgoraToken(cfg, channelName, myUserId);
      await client.join(cfg.appId, channelName, token, myUserId);

      // Create & publish mic track
      try {
        localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack({
          AEC: true,
          ANS: true,
          AGC: true
        });
        await localAudioTrack.setEnabled(!muted);
        await client.publish([localAudioTrack]);
      } catch (micErr) {
        console.warn("Mic access skipped:", micErr?.message || micErr);
      }

      // Create & publish camera track if joining Private/Admin with video ON
      if (allowVid && video) {
        try {
          localVideoTrack = await AgoraRTC.createCameraVideoTrack({ facingMode: "user" });
          await client.publish([localVideoTrack]);
        } catch (camErr) {
          myMeta.camera = false;
          console.warn("Camera access skipped:", camErr?.message || camErr);
        }
      }
    } catch (err) {
      console.error("Agora join failed:", err);
      await leaveRoom();
      return { ok: false, error: "Call connection failed: " + (err?.message || err) };
    }

    // 2. Track live room presence via Supabase Realtime so UI cards & statuses stay synced
    const supa = window.HoodBackend?.getClient?.();
    if (supa) {
      presenceChannel = supa.channel(`agora-presence-${room}`, {
        config: { presence: { key: myUserId } }
      });
      presenceChannel
        .on("presence", { event: "sync" }, () => {
          const st = presenceChannel.presenceState();
          const next = {};
          Object.keys(st).forEach(k => {
            if (st[k] && st[k][0]) next[k] = st[k][0];
          });
          participants = next;
          emit();
          setTimeout(() => syncVideoElements(), 100);
        })
        .subscribe(async status => {
          if (status === "SUBSCRIBED") {
            await presenceChannel.track({ ...myMeta });
          }
        });
    }

    emit();
    setTimeout(() => syncVideoElements(), 120);
    notifyNativeCallStart(room);
    return { ok: true, mode: "agora" };
  }

  async function updatePresence() {
    if (!presenceChannel) return;
    try { await presenceChannel.track({ ...myMeta }); } catch (_) {}
  }

  function setMicMuted(muted) {
    myMeta.muted = Boolean(muted);
    if (localAudioTrack) {
      localAudioTrack.setEnabled(!muted).catch(() => {});
    }
    if (myUserId && participants[myUserId]) participants[myUserId].muted = myMeta.muted;
    updatePresence();
    emit();
  }

  function setDeafened(deaf) {
    isDeafened = Boolean(deaf);
    Object.values(remoteUsers).forEach(u => {
      if (u.audioTrack) {
        u.audioTrack.setVolume(isDeafened ? 0 : 100);
      }
    });
  }

  async function toggleCamera(enable) {
    if (!roomAllowsVideo(activeRoom)) {
      return { ok: false, error: "Video is only allowed in Private Zone & Admin Panel." };
    }
    const client = rtcClient;
    if (!client) return { ok: false, error: "Join the call first." };

    if (!enable) {
      if (localVideoTrack) {
        try { await client.unpublish([localVideoTrack]); } catch (_) {}
        localVideoTrack.stop();
        localVideoTrack.close();
        localVideoTrack = null;
      }
      myMeta.camera = false;
      updatePresence();
      emit();
      return { ok: true, active: false };
    }

    try {
      if (screenVideoTrack) {
        try { await client.unpublish([screenVideoTrack]); } catch (_) {}
        screenVideoTrack.stop();
        screenVideoTrack.close();
        screenVideoTrack = null;
        myMeta.screen = false;
      }
      localVideoTrack = await AgoraRTC.createCameraVideoTrack({ facingMode: "user" });
      await client.publish([localVideoTrack]);
      myMeta.camera = true;
      updatePresence();
      emit();
      setTimeout(() => syncVideoElements(), 100);
      return { ok: true, active: true };
    } catch (err) {
      return { ok: false, error: err?.message || "Camera permission denied." };
    }
  }

  async function toggleScreenShare(enable) {
    if (!roomAllowsVideo(activeRoom)) {
      return { ok: false, error: "Screen Share is only allowed in Private Zone & Admin Panel." };
    }
    const client = rtcClient;
    if (!client) return { ok: false, error: "Join the call first." };

    if (!enable) {
      if (screenVideoTrack) {
        try { await client.unpublish([screenVideoTrack]); } catch (_) {}
        screenVideoTrack.stop();
        screenVideoTrack.close();
        screenVideoTrack = null;
      }
      myMeta.screen = false;
      updatePresence();
      emit();
      return { ok: true, active: false };
    }

    try {
      if (localVideoTrack) {
        try { await client.unpublish([localVideoTrack]); } catch (_) {}
        localVideoTrack.stop();
        localVideoTrack.close();
        localVideoTrack = null;
        myMeta.camera = false;
      }
      const trackOrArr = await AgoraRTC.createScreenVideoTrack({ encoderConfig: "720p_1" }, "auto");
      screenVideoTrack = Array.isArray(trackOrArr) ? trackOrArr[0] : trackOrArr;
      screenVideoTrack.on("track-ended", async () => {
        if (screenVideoTrack) {
          try { await client.unpublish([screenVideoTrack]); } catch (_) {}
          screenVideoTrack.close();
          screenVideoTrack = null;
        }
        myMeta.screen = false;
        updatePresence();
        emit();
      });
      await client.publish([screenVideoTrack]);
      myMeta.screen = true;
      updatePresence();
      emit();
      setTimeout(() => syncVideoElements(), 100);
      return { ok: true, active: true };
    } catch (err) {
      return { ok: false, error: err?.message || "Screen share cancelled or unsupported on this device." };
    }
  }

  function syncAudioElements() {
    Object.values(remoteUsers).forEach(u => {
      if (u.audioTrack) {
        u.audioTrack.setVolume(isDeafened ? 0 : 100);
      }
    });
  }

  function syncVideoElements() {
    if (!roomAllowsVideo(activeRoom)) return;
    const myEl = document.getElementById(`rtc-video-${myUserId}`);
    if (myEl) {
      const myTrack = screenVideoTrack || localVideoTrack;
      if (myTrack) {
        myTrack.play(myEl, { fit: "cover" });
      }
    }
    Object.keys(remoteUsers).forEach(uid => {
      const u = remoteUsers[uid];
      const el = document.getElementById(`rtc-video-${uid}`);
      if (el && u.videoTrack) {
        u.videoTrack.play(el, { fit: "cover" });
      }
    });
  }

  function resumeAllAudio() {
    Object.values(remoteUsers).forEach(u => {
      if (u.audioTrack && !u.audioTrack.isPlaying) {
        try { u.audioTrack.play(); } catch (_) {}
      }
    });
  }

  async function leaveRoom() {
    if (presenceChannel) {
      try { await presenceChannel.untrack(); } catch (_) {}
      const supa = window.HoodBackend?.getClient?.();
      if (supa) await supa.removeChannel(presenceChannel);
      presenceChannel = null;
    }
    if (localAudioTrack) { localAudioTrack.stop(); localAudioTrack.close(); localAudioTrack = null; }
    if (localVideoTrack) { localVideoTrack.stop(); localVideoTrack.close(); localVideoTrack = null; }
    if (screenVideoTrack) { screenVideoTrack.stop(); screenVideoTrack.close(); screenVideoTrack = null; }
    if (rtcClient) {
      try { await rtcClient.leave(); } catch (_) {}
    }
    notifyNativeCallStop();
    activeRoom = null;
    remoteUsers = {};
    participants = {};
    emit();
  }

  return {
    setListener,
    joinRoom,
    leaveRoom,
    setMicMuted,
    setDeafened,
    toggleCamera,
    toggleScreenShare,
    getRemoteStreams,
    getLocalStream,
    getScreenStream,
    getActiveRoom,
    getParticipantIds,
    getParticipantMeta,
    syncAudioElements,
    syncVideoElements,
    resumeAllAudio
  };
})();
