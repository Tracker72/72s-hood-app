// 72's HOOD — Configuration & Role Constants (v5)
// Owner renamed to CEO (keeps DB id 'owner' so existing accounts stay intact).

window.HOOD_CONFIG = {
  appName: "72's HOOD",
  tagline: "MORE THAN A HOOD... IT'S OUR FAMILY",
  sidebarTagline: "FRIENDS • BOND • FOREVER",
  storageKey: "hood72_modular_v5",

  // Main 3 roles — ONLY assignable by CEO
  mainRoles: [
    { id: "owner", label: "CEO", colorClass: "role-owner", hex: "#ff2a3c", rank: 100 },
    { id: "cofounder", label: "Co-founder", colorClass: "role-cofounder", hex: "#00e5ff", rank: 90 },
    { id: "og72", label: "OG 72", colorClass: "role-og72", hex: "#3b82f6", rank: 80 }
  ],

  // Preset color palette for custom roles (beyond Cyan & Red)
  customColorPalette: [
    { name: "Yellow", hex: "#facc15" },
    { name: "Emerald", hex: "#10b981" },
    { name: "Purple", hex: "#a855f7" },
    { name: "Orange", hex: "#f97316" },
    { name: "Pink", hex: "#ec4899" },
    { name: "Teal", hex: "#14b8a6" },
    { name: "Indigo", hex: "#6366f1" },
    { name: "Lime", hex: "#84cc16" },
    { name: "Amber", hex: "#f59e0b" }
  ],

  // One-click preset staff/special roles matching user's exact rules
  presetCustomRoles: [
    {
      name: "Manager",
      color: "#a855f7",
      permissions: ["privateAccess", "specialAccess", "postUpdates", "banUsers", "adminPanel"]
    },
    {
      name: "Head Admin",
      color: "#f97316",
      permissions: ["privateAccess", "specialAccess", "postUpdates", "banUsers", "adminPanel"]
    },
    {
      name: "Moderator",
      color: "#10b981",
      permissions: ["privateAccess", "specialAccess", "postUpdates", "banUsers", "adminPanel"]
    },
    {
      name: "Special Member",
      color: "#ec4899",
      permissions: ["privateAccess"]
    }
  ],

  // Granular permissions for custom roles
  permissions: [
    { key: "privateAccess", label: "Private Chat & Audio/Video Call" },
    { key: "specialAccess", label: "72's Special Zone" },
    { key: "postUpdates", label: "Important Updates" },
    { key: "banUsers", label: "Ban / Unban Regular Members" },
    { key: "adminPanel", label: "Admin Panel (Chat + Call + Upload)" },
    { key: "addUsers", label: "Manage Custom Roles" }
  ],

  navItems: [
    { id: "home", label: "Home", icon: "home", color: "text-cyan-300" },
    { id: "general-chat", label: "General Chat", icon: "message-square", color: "text-cyan-400" },
    { id: "general-call", label: "General Audio Call", icon: "phone", color: "text-sky-400" },
    { id: "private-chat", label: "Private Chat", icon: "lock", color: "text-red-500" },
    { id: "private-call", label: "Private Video & Screen", icon: "video", color: "text-red-400" },
    { id: "special-zone", label: "72's Special Zone", icon: "star", color: "text-yellow-400", special: true },
    { id: "admin-panel", label: "Admin Panel", icon: "shield-alert", color: "text-purple-400" },
    { id: "updates", label: "Important Updates", icon: "megaphone", color: "text-amber-400" },
    { id: "members", label: "Members", icon: "users", color: "text-cyan-400" },
    { id: "control-panel", label: "Control Panel", icon: "sliders", color: "text-red-400" },
    { id: "settings", label: "Settings", icon: "settings", color: "text-sky-400" },
    { id: "about", label: "About Us", icon: "info", color: "text-cyan-300" }
  ]
};
