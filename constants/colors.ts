export const Colors = {
  background: '#F5F5F0',
  primary: '#1B4332',
  primaryLight: '#2D6A4F',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  warningYellow: '#F59E0B',
  warningOrange: '#EA580C',
  warningRed: '#DC2626',
  success: '#10B981',
} as const;

export const Urgency = {
  info: Colors.primaryLight,
  warning: Colors.warningOrange,
  critical: Colors.warningRed,
} as const;

export const Radius = 12;
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;
