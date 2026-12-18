const path = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Absolute paths: tailwind resolves content globs relative to the process
  // cwd, which is not guaranteed to be this app directory in an Nx workspace.
  content: [
    path.join(__dirname, 'app/**/*.{ts,tsx}'),
    path.join(__dirname, 'src/**/*.{ts,tsx}'),
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      // LyStar design tokens (source: Stitch "Catálogo / Inventario" mockup).
      colors: {
        background: '#f8f9ff',
        surface: '#f8f9ff',
        'surface-dim': '#cbdbf5',
        'surface-bright': '#f8f9ff',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#eff4ff',
        'surface-container': '#e5eeff',
        'surface-container-high': '#dce9ff',
        'surface-container-highest': '#d3e4fe',
        'surface-muted': '#f1f5f9',
        'surface-card': '#ffffff',
        'on-surface': '#0b1c30',
        'on-surface-variant': '#434655',
        primary: '#004ac6',
        'primary-container': '#2563eb',
        'primary-deep': '#1d4ed8',
        'primary-bright': '#3b82f6',
        'primary-subtle': '#eff6ff',
        'on-primary': '#ffffff',
        secondary: '#565e74',
        outline: '#737686',
        'outline-variant': '#c3c6d7',
        'border-subtle': '#e2e8f0',
        'border-strong': '#cbd5e1',
        'amber-subtle': '#fef3c7',
        'amber-text': '#b45309',
        error: '#ba1a1a',
        'error-container': '#ffdad6',
        'inverse-surface': '#213145',
      },
      // Type scale: <size, lineHeight>. Weight/tracking are set per component.
      fontSize: {
        display: ['36px', '44px'],
        'headline-lg': ['28px', '34px'],
        'headline-lg-mobile': ['24px', '30px'],
        'headline-md': ['20px', '26px'],
        'headline-sm': ['16px', '22px'],
        'numeric-currency': ['20px', '24px'],
        'body-lg': ['16px', '24px'],
        'body-md': ['14px', '20px'],
        'body-sm': ['12px', '16px'],
        'label-lg': ['14px', '20px'],
        'label-md': ['12px', '16px'],
        'label-sm': ['10px', '14px'],
      },
    },
  },
};
