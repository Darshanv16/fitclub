export const colors = {
  bg: '#050608',
  bgElevated: '#0c0e12',
  bgCard: '#101318',
  surface: '#161a22',
  border: '#252a35',
  borderGlow: 'rgba(0, 255, 163, 0.35)',
  text: '#f4f6fb',
  textMuted: '#8b93a5',
  textDim: '#5c6477',
  primary: '#00ffa3',
  primaryDim: 'rgba(0, 255, 163, 0.15)',
  electric: '#00d4ff',
  electricDim: 'rgba(0, 212, 255, 0.12)',
  intensity: '#ff4d4d',
  intensityAlt: '#ff6b2c',
  warning: '#ffb020',
  success: '#00ffa3',
  chartGrid: '#1e232e',
} as const;

export const gradients = {
  primary: ['#00ffa3', '#00d4ff'] as [string, string],
  card: ['#141820', '#0a0c10'] as [string, string],
  button: ['#00e090', '#00c8ff'] as [string, string],
  glow: ['rgba(0, 255, 163, 0.4)', 'rgba(0, 212, 255, 0.15)'] as [string, string],
} as const;
