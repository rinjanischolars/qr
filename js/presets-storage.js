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
      cornerDotColor: '#B45309',
      frameColor: '#081C4C',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#081C4C'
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
      frameColor: '#0F172A',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#FFFFFF'
    },
    {
      id: 'ocean-teal',
      nameId: 'Samudra Gradien',
      nameEn: 'Ocean Gradient',
      fg: { mode: 'linear', color1: '#0369A1', color2: '#0D9488', angle: 135 },
      bg: { mode: 'solid', color1: '#F8FAFC', color2: '#F0FDFA', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#0C4A6E',
      cornerDotColor: '#0D9488',
      frameColor: '#0369A1',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#FFFFFF'
    },
    {
      id: 'sunset-amber',
      nameId: 'Senja Rinjani',
      nameEn: 'Rinjani Sunset',
      fg: { mode: 'linear', color1: '#9A3412', color2: '#F59E0B', angle: 120 },
      bg: { mode: 'solid', color1: '#FFFBEB', color2: '#FEF3C7', angle: 135 },
      customCorner: true,
      cornerSquareColor: '#7C2D12',
      cornerDotColor: '#EA580C',
      frameColor: '#C2410C',
      frameBgColor: '#FFFBEB',
      frameTextColor: '#FFFFFF'
    },
    {
      id: 'emerald-forest',
      nameId: 'Zamrud Modern',
      nameEn: 'Modern Emerald',
      fg: { mode: 'linear', color1: '#065F46', color2: '#10B981', angle: 45 },
      bg: { mode: 'solid', color1: '#FFFFFF', color2: '#ECFDF5', angle: 135 },
      customCorner: false,
      cornerSquareColor: '#065F46',
      cornerDotColor: '#059669',
      frameColor: '#065F46',
      frameBgColor: '#FFFFFF',
      frameTextColor: '#FFFFFF'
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
      frameColor: '#F59E0B',
      frameBgColor: '#0B1736',
      frameTextColor: '#0B1736'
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
