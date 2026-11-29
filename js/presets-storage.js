(function (global) {
  'use strict';

  var DEFAULT_THEMES = [
    {
      id: 'rinjani-navy',
      nameId: 'Rinjani Navy & Emas',
      nameEn: 'Rinjani Navy & Gold',
      fg: { mode: 'linear', color1: '#081C4C', color2: '#133A7C', angle: 135 },
      bg: { mode: 'solid', color1: '#FFFFFF', color2: '#F8FAFC', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#081C4C',
      cornerDotColor: '#92400E',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#081C4C',
      frameColor: '#081C4C',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#F28C18'
    },
    {
      id: 'classic-bw',
      nameId: 'Klasik Hitam Putih',
      nameEn: 'Classic Black & White',
      fg: { mode: 'solid', color1: '#0F172A', color2: '#0F172A', angle: 135 },
      bg: { mode: 'solid', color1: '#FFFFFF', color2: '#FFFFFF', angle: 135 },
      customCorner: false,
      cornerSquareColor: '#0F172A',
      cornerDotColor: '#0F172A',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#0F172A',
      frameColor: '#0F172A',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#475569'
    },
    {
      id: 'ocean-teal',
      nameId: 'Samudra Gradien',
      nameEn: 'Ocean Gradient',
      fg: { mode: 'linear', color1: '#0369A1', color2: '#0D9488', angle: 135 },
      bg: { mode: 'solid', color1: '#F8FAFC', color2: '#F0FDFA', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#0C4A6E',
      cornerDotColor: '#0F766E',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#0C4A6E',
      frameColor: '#0369A1',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#0D9488'
    },
    {
      id: 'sunset-amber',
      nameId: 'Senja Rinjani',
      nameEn: 'Rinjani Sunset',
      fg: { mode: 'linear', color1: '#9A3412', color2: '#D97706', angle: 120 },
      bg: { mode: 'solid', color1: '#FFFBEB', color2: '#FEF3C7', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#7C2D12',
      cornerDotColor: '#B45309',
      logoBgColor: '#FFFBEB',
      logoBorderColor: '#7C2D12',
      frameColor: '#9A3412',
      frameBgColor: '#FFFBEB',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#F59E0B'
    },
    {
      id: 'emerald-forest',
      nameId: 'Zamrud Modern',
      nameEn: 'Modern Emerald',
      fg: { mode: 'linear', color1: '#065F46', color2: '#059669', angle: 45 },
      bg: { mode: 'solid', color1: '#FFFFFF', color2: '#ECFDF5', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#064E3B',
      cornerDotColor: '#047857',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#065F46',
      frameColor: '#065F46',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#10B981'
    },
    {
      id: 'dark-gold',
      nameId: 'Malam Elegan',
      nameEn: 'Midnight Gold',
      fg: { mode: 'linear', color1: '#FBBF24', color2: '#F59E0B', angle: 135 },
      bg: { mode: 'solid', color1: '#0B1736', color2: '#0F172A', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#FFFFFF',
      cornerDotColor: '#F59E0B',
      logoBgColor: '#0B1736',
      logoBorderColor: '#F59E0B',
      frameColor: '#F59E0B',
      frameBgColor: '#0B1736',
      frameTextColor: '#0B1736',
      frameAccentColor: '#FDE68A'
    },
    {
      id: 'academic-crimson',
      nameId: 'Merah Akademik',
      nameEn: 'Academic Crimson',
      fg: { mode: 'linear', color1: '#7F1D1D', color2: '#B91C1C', angle: 135 },
      bg: { mode: 'solid', color1: '#FFFFFF', color2: '#FEF2F2', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#7F1D1D',
      cornerDotColor: '#991B1B',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#7F1D1D',
      frameColor: '#7F1D1D',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#DC2626'
    },
    {
      id: 'royal-violet',
      nameId: 'Ungu Royal',
      nameEn: 'Royal Violet',
      fg: { mode: 'linear', color1: '#4C1D95', color2: '#7C3AED', angle: 135 },
      bg: { mode: 'solid', color1: '#FAF5FF', color2: '#F3E8FF', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#4C1D95',
      cornerDotColor: '#6D28D9',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#4C1D95',
      frameColor: '#5B21B6',
      frameBgColor: '#FAF5FF',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#A855F7'
    },
    {
      id: 'espresso-cream',
      nameId: 'Kopi & Krem',
      nameEn: 'Espresso & Cream',
      fg: { mode: 'linear', color1: '#451A03', color2: '#78350F', angle: 135 },
      bg: { mode: 'solid', color1: '#FEFCE8', color2: '#FEF3C7', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#451A03',
      cornerDotColor: '#92400E',
      logoBgColor: '#FEFCE8',
      logoBorderColor: '#451A03',
      frameColor: '#451A03',
      frameBgColor: '#FEFCE8',
      frameTextColor: '#FEFCE8',
      frameAccentColor: '#B45309'
    },
    {
      id: 'cyber-cyan',
      nameId: 'Cyber Neon Gelap',
      nameEn: 'Dark Cyber Cyan',
      fg: { mode: 'linear', color1: '#22D3EE', color2: '#38BDF8', angle: 135 },
      bg: { mode: 'solid', color1: '#090D16', color2: '#111827', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#F8FAFC',
      cornerDotColor: '#22D3EE',
      logoBgColor: '#090D16',
      logoBorderColor: '#22D3EE',
      frameColor: '#06B6D4',
      frameBgColor: '#090D16',
      frameTextColor: '#090D16',
      frameAccentColor: '#A855F7'
    },
    {
      id: 'berry-rose',
      nameId: 'Mawar Sakura',
      nameEn: 'Berry Rose',
      fg: { mode: 'linear', color1: '#881337', color2: '#BE185D', angle: 135 },
      bg: { mode: 'solid', color1: '#FFF1F2', color2: '#FFE4E6', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#881337',
      cornerDotColor: '#9D174D',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#881337',
      frameColor: '#9D174D',
      frameBgColor: '#FFF1F2',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#F43F5E'
    },
    {
      id: 'cobalt-sky',
      nameId: 'Biru Kobalt',
      nameEn: 'Cobalt Sky',
      fg: { mode: 'linear', color1: '#1E3A8A', color2: '#2563EB', angle: 150 },
      bg: { mode: 'solid', color1: '#EFF6FF', color2: '#DBEAFE', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#1E3A8A',
      cornerDotColor: '#1D4ED8',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#1E3A8A',
      frameColor: '#1D4ED8',
      frameBgColor: '#EFF6FF',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#38BDF8'
    },
    {
      id: 'tropical-teal',
      nameId: 'Laguna Tropis',
      nameEn: 'Tropical Lagoon',
      fg: { mode: 'radial', color1: '#0F766E', color2: '#134E4A', angle: 135 },
      bg: { mode: 'solid', color1: '#F0FDFA', color2: '#CCFBF1', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#134E4A',
      cornerDotColor: '#0F766E',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#134E4A',
      frameColor: '#0F766E',
      frameBgColor: '#F0FDFA',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#14B8A6'
    },
    {
      id: 'volcanic-slate',
      nameId: 'Vulkanik Gelap',
      nameEn: 'Volcanic Slate',
      fg: { mode: 'linear', color1: '#F8FAFC', color2: '#CBD5E1', angle: 135 },
      bg: { mode: 'solid', color1: '#1E293B', color2: '#0F172A', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#F97316',
      cornerDotColor: '#FDBA74',
      logoBgColor: '#1E293B',
      logoBorderColor: '#F97316',
      frameColor: '#EA580C',
      frameBgColor: '#1E293B',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#94A3B8'
    },
    {
      id: 'matcha-olive',
      nameId: 'Matcha Zen',
      nameEn: 'Matcha Olive',
      fg: { mode: 'linear', color1: '#365314', color2: '#4D7C0F', angle: 135 },
      bg: { mode: 'solid', color1: '#F7FEE7', color2: '#ECFCCB', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#365314',
      cornerDotColor: '#3F6212',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#365314',
      frameColor: '#3F6212',
      frameBgColor: '#F7FEE7',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#84CC16'
    },
    {
      id: 'graphite-minimal',
      nameId: 'Grafit Minimalis',
      nameEn: 'Minimalist Graphite',
      fg: { mode: 'solid', color1: '#27272A', color2: '#3F3F46', angle: 135 },
      bg: { mode: 'solid', color1: '#FAFAFA', color2: '#F4F4F5', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#18181B',
      cornerDotColor: '#52525B',
      logoBgColor: '#FFFFFF',
      logoBorderColor: '#27272A',
      frameColor: '#27272A',
      frameBgColor: '#FAFAFA',
      frameTextColor: '#FFFFFF',
      frameAccentColor: '#A1A1AA'
    }
  ];

  var STORAGE_KEY = 'rinjani_qr_studio_presets_v1';

  function loadSavedPresets() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function savePresetsList(list) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  function addSavedPreset(name, config) {
    var list = loadSavedPresets();
    var item = {
      id: 'preset_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: String(name || 'Preset').trim() || 'Preset',
      createdAt: new Date().toISOString(),
      config: JSON.parse(JSON.stringify(config))
    };
    list.unshift(item);
    savePresetsList(list.slice(0, 30));
    return loadSavedPresets();
  }

  function deleteSavedPreset(id) {
    var list = loadSavedPresets().filter(function (p) { return p.id !== id; });
    savePresetsList(list);
    return list;
  }

  global.QRPresets = {
    DEFAULT_THEMES: DEFAULT_THEMES,
    loadSavedPresets: loadSavedPresets,
    addSavedPreset: addSavedPreset,
    deleteSavedPreset: deleteSavedPreset
  };
})(typeof window !== 'undefined' ? window : globalThis);
