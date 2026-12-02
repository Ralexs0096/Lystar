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
};
