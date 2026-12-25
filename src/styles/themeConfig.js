// Bespoke, Modern Enterprise ERP Palette (Original, not a copy)
// Primary Sidebar: Obsidian Deep Slate (#0F172A)
// Top Navbar: Refined Midnight Indigo (#1E293B) with subtle border
// Accent Brand: Electric Indigo (#6366F1) & Vivid Cyan (#06B6D4)
export const erpTheme = {
  token: {
    colorPrimary: '#6366F1',        // Electric Indigo (modern, premium)
    colorInfo: '#06B6D4',           // Cyan
    colorSuccess: '#10B981',        // Emerald Green
    colorWarning: '#F59E0B',        // Amber
    colorError: '#EF4444',          // Rose Red
    colorTextBase: '#1E293B',
    colorBgBase: '#FFFFFF',
    colorBgLayout: '#F8FAFC',       // Clean, modern soft background
    fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize: 14,
    borderRadius: 8,
    wireframe: false,
  },
  components: {
    Layout: {
      siderBg: '#0F172A',           // Obsidian Slate
      headerBg: '#1E293B',          // Distinctive Top Navbar Color
      bodyBg: '#F8FAFC',
    },
    Menu: {
      darkItemBg: '#0F172A',
      darkSubMenuItemBg: '#0B1120',
      darkItemSelectedBg: '#6366F1',
      darkItemSelectedColor: '#FFFFFF',
      darkItemHoverBg: '#1E293B',
      darkItemHoverColor: '#818CF8',
      fontSize: 14,
      fontFamily: "'Poppins', sans-serif",
    },
    Card: {
      headerFontSize: 15,
      headerFontWeight: 600,
      borderRadiusLG: 10,
      boxShadowTertiary: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
    },
    Table: {
      headerBg: '#F1F5F9',
      headerColor: '#0F172A',
      headerSplitColor: 'transparent',
      borderRadius: 8,
      fontSize: 13,
      fontFamily: "'Poppins', sans-serif",
    },
    Button: {
      borderRadius: 6,
      fontWeight: 500,
      fontFamily: "'Poppins', sans-serif",
    }
  }
};

export const akkhorTheme = erpTheme;

