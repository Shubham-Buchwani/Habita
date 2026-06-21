// ============================================
// SocietyOS — Design Tokens
// ============================================
// Based on UI/UX Design Brief Section 2 (Colour Palette)
// Primary: Dark Green family (#1A3D26)
// Trust-first, authority-signaling palette

export const colors = {
  // ── Primary Green Family ──────────────────
  green: {
    900: '#0A1F12', // Darkest backgrounds, extreme contrast
    800: '#132D1C', // Dark mode surfaces
    700: '#1A3D26', // PRIMARY — headers, nav bar, CTAs
    600: '#245235', // Slightly lighter primary
    500: '#2E6844', // Secondary buttons, active states
    400: '#4A9B6A', // Accent, icons, highlights, progress bars
    300: '#7CC49A', // Subtle borders, dividers, tags
    200: '#A8D5B9', // Light accent
    100: '#E8F5EE', // Card backgrounds, mint tints
    50: '#F4FAF6',  // Page background (app screens)
  },

  // ── Neutrals ──────────────────────────────
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    900: '#1A1A1A',
    800: '#2A3A2E', // Primary text color
    700: '#3A4A3E',
    600: '#5A7A62', // Secondary text, metadata
    500: '#7A8A7E',
    400: '#9DB8A4', // Disabled text/elements
    300: '#C8DFD0', // Borders, dividers
    200: '#E0E0E0', // Light borders
    100: '#F5F5F5', // Disabled backgrounds
    50: '#FAFAFA',
  },

  // ── Semantic Accents ──────────────────────
  error: {
    main: '#C62828',    // Overdue, errors, critical alerts
    light: '#FFEBEE',   // Error background
    dark: '#8E0000',
  },
  warning: {
    main: '#E65100',    // Warnings, pending states
    light: '#FFF3E0',   // Warning background
    dark: '#AC1900',
  },
  info: {
    main: '#1565C0',    // Informational notices, links
    light: '#E3F2FD',   // Info background
    dark: '#003C8F',
  },
  gold: {
    main: '#F9A825',    // Star ratings, premium indicators
    light: '#FFF8E1',   // Gold background
  },
  success: {
    main: '#2E6844',    // Same as green.500
    light: '#E8F5EE',   // Same as green.100
  },

  // ── Status Chip Colors ────────────────────
  status: {
    submitted: { bg: '#E3F2FD', text: '#1565C0' },
    assigned: { bg: '#FFF8E1', text: '#E65100' },
    in_progress: { bg: '#E8F5EE', text: '#2E6844' },
    resolved: { bg: '#E8F5EE', text: '#1A3D26' },
    closed: { bg: '#F5F5F5', text: '#5A7A62' },
    paid: { bg: '#E8F5EE', text: '#1A3D26' },
    pending: { bg: '#FFF8E1', text: '#E65100' },
    overdue: { bg: '#FFEBEE', text: '#C62828' },
    critical: { bg: '#FFEBEE', text: '#C62828' },
  },
} as const;

export const typography = {
  // ── Font Families ─────────────────────────
  // System fonts: Inter/SF Pro on iOS, Roboto on Android
  fontFamily: {
    regular: 'Inter_400Regular',
    bold: 'Inter_700Bold',
    mono: 'JetBrains Mono', // For ticket IDs, payment refs, amounts
    hindi: 'Noto Sans Devanagari',
  },

  // ── Type Scale ────────────────────────────
  display: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
    color: colors.green[700],
  },
  h1: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 28,
    color: colors.green[700],
  },
  h2: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    fontWeight: '700' as const,
    lineHeight: 22,
    color: colors.green[700],
  },
  h3: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    fontWeight: '600' as const,
    lineHeight: 20,
    color: colors.green[600],
  },
  bodyLarge: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: colors.gray[800],
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 19,
    color: colors.gray[800],
  },
  bodySmall: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 17,
    color: colors.gray[600],
  },
  caption: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    fontWeight: '400' as const,
    lineHeight: 15,
    color: colors.gray[600],
  },
  label: {
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    fontWeight: '700' as const,
    lineHeight: 15,
    color: colors.green[700],
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  button: {
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    fontWeight: '700' as const,
    lineHeight: 20,
    color: colors.white,
  },
  mono: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 17,
    color: colors.green[700],
    fontFamily: 'JetBrains Mono',
  },
} as const;

export const spacing = {
  xs: 4,   // space-1: icon-to-label gap
  sm: 8,   // space-2: input inner padding, tag gap
  md: 12,  // space-3: list item padding
  lg: 16,  // space-4: standard padding, screen edge
  xl: 20,  // space-5: card outer margin
  '2xl': 24, // space-6: between major sections
  '3xl': 32, // space-8: between cards in list
  '4xl': 48, // space-12: hero sections
} as const;

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,  // Standard card radius
  xl: 16,
  '2xl': 24, // Onboarding card, bottom sheets
  full: 9999, // Circular avatars, badges
} as const;

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

export const layout = {
  screenPadding: spacing.lg, // 16px left/right
  cardPadding: spacing.lg,   // 16px inner
  cardBorder: `1px solid ${colors.gray[300]}`,
  bottomNavHeight: 64,       // 64dp + safe area inset
  topNavHeight: 56,
  listItemMinHeight: 56,
  touchTargetMin: 48,        // 48dp minimum touch target (exceeds 44px spec)
  inputHeight: 48,
  buttonHeight: 48,
} as const;

export const animation = {
  // Button press scale
  buttonScale: {
    pressed: 0.96,
    duration: 100,
  },
  // Screen transitions
  screenTransition: 300,
  // AI typing indicator
  typingIndicator: {
    cycleDuration: 400,
    dotSize: 8,
  },
  // Skeleton shimmer
  shimmer: {
    duration: 1500,
    colors: ['#F3F4F6', '#E5E7EB', '#F3F4F6'],
  },
  // FAB entrance
  fabEntrance: {
    duration: 200,
    springDamping: 0.7,
  },
  // Payment success checkmark
  paymentSuccess: {
    duration: 600,
  },
} as const;

// ── Notice Category Colors ──────────────────
export const noticeCategoryColors: Record<string, string> = {
  urgent: colors.error.main,
  general: colors.green[400],
  event: colors.info.main,
  maintenance: colors.warning.main,
  financial: colors.gold.main,
};

// ── Complaint Category Icons ────────────────
export const complaintCategoryIcons: Record<string, string> = {
  plumbing: 'droplet',
  electrical: 'zap',
  lift: 'arrow-up-down',
  security: 'shield',
  housekeeping: 'sparkles',
  parking: 'car',
  other: 'more-horizontal',
};
