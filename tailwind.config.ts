import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-void':   '#030508',
        'bg-deep':   '#060b12',
        'bg-panel':  '#0a1220',
        'bg-card':   '#0d1826',
        'neon-cyan':  '#00d4ff',
        'neon-blue':  '#0066ff',
        'neon-red':   '#ff2244',
        'neon-orange':'#ff6600',
        'neon-green': '#00ff88',
        'neon-purple':'#8800ff',
        'text-primary':   '#e0f4ff',
        'text-secondary': '#6a9ab0',
        'text-muted':     '#2a4a5e',
      },
      fontFamily: {
        display: ['Orbitron', 'monospace'],
        mono:    ['Share Tech Mono', 'monospace'],
        body:    ['Rajdhani', 'sans-serif'],
      },
      animation: {
        'blink':      'blink 1.5s step-end infinite',
        'glitch':     'glitchText 6s ease-in-out infinite',
        'flicker':    'titleFlicker 8s ease-in-out infinite',
        'ticker':     'ticker 30s linear infinite',
        'fade-up':    'fadeInUp 1s ease both',
        'fade-down':  'fadeInDown 0.8s ease both',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'log-appear': 'logAppear 0.3s ease forwards',
        'term-cursor':'termCursor 1s step-end infinite',
        'float-red':  'floatRed 6s ease-in-out infinite',
        'grid-pulse': 'gridPulse 8s ease-in-out infinite',
        'node-alert': 'nodeCompromised 2s ease-in-out infinite',
        'node-warn':  'nodeWarn 1s step-end infinite',
        'packet1':    'packetFlow1 2s linear infinite',
        'packet2':    'packetFlow2 2.5s linear 0.5s infinite',
        'packet3':    'packetFlow3 3s linear 1s infinite',
      },
    },
  },
  plugins: [],
}

export default config
