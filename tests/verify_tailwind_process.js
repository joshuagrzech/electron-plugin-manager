const postcss = require('postcss');
const tailwindcss = require('tailwindcss');
const autoprefixer = require('autoprefixer');
const path = require('path');

// Ensure we pick up the local config
const configPath = path.resolve(__dirname, '../tailwind.config.js');
const tailwindPlugin = tailwindcss(configPath);

const css = '@tailwind utilities; .test-class { color: theme("colors.charcoal"); }';

postcss([tailwindPlugin, autoprefixer])
  .process(css, { from: undefined })
  .then(result => {
    if (result.css.includes('#121212')) {
      console.log('PASS: Tailwind processed custom color');
    } else {
      console.error('FAIL: Custom color not found in output');
      // console.log(result.css); // Too verbose
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('FAIL: Processing error', error);
    process.exit(1);
  });
