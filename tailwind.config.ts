import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--canvas)',
        surface: 'var(--surface)',
        'surface-sub': 'var(--surface-sub)',
        line: 'var(--line)',
        'line-soft': 'var(--line-soft)',
        ink: {
          DEFAULT: 'var(--text)',
          2: 'var(--text-2)',
          3: 'var(--text-3)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          on: 'var(--on-accent)',
        },
        side: {
          DEFAULT: 'var(--side)',
          hi: 'var(--side-hi)',
          text: 'var(--side-text)',
          mute: 'var(--side-mute)',
        },
        warn: 'var(--warn)',
        danger: {
          DEFAULT: 'var(--danger)',
          bg: 'var(--danger-bg)',
          line: 'var(--danger-line)',
        },
        ok: 'var(--ok)',
        highlight: 'var(--highlight)',
        seg: {
          on: 'var(--seg-on)',
          off: 'var(--seg-off)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        ctl: '6px',
        card: '8px',
      },
      boxShadow: {
        drawer: '0 0 0 1px var(--line)',
        toast: '0 4px 12px rgb(0 0 0 / 0.08)',
      },
      spacing: {
        sidebar: '232px',
        drawer: '480px',
      },
    },
  },
  plugins: [],
};

export default config;
