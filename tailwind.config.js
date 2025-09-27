const defaultTheme = require("tailwindcss/defaultTheme");

module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts}",
    "node_modules/preline/dist/*.js",
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx",
  ],
  theme: {
    extend: {
      aspectRatio: {
        "4/3": "4 / 3",
        "3/4": "3 / 4",
      },

      fontFamily: {
        sans: ["Poppins", ...defaultTheme.fontFamily.sans],
        display: ["Poppins", ...defaultTheme.fontFamily.serif],
        body: ['"Open Sans"', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        // primary: "#F97B22",
        // secondary: "#FEE8B0",
        // primary2: "#7C9070",
        primary: "#66b741",
        secondary: "#feb534",
        primary2: "#c1f2b0",
        secondary2: "#9CA777",
        white: "#ffffff",
        primaryDark: "#264653",
        primaryLight: "#2A9D8F",
        base: "#E9C46A",
        secondaryLight: "#F4A261",
        secondaryDark: "#E76F51",
      },
      extend: {
        fontFamily: {
          sans: ["Poppins", ...defaultTheme.fontFamily.sans],
          display: ["Poppins", ...defaultTheme.fontFamily.serif],
          body: ['"Open Sans"', ...defaultTheme.fontFamily.sans],
        },
        fontWeight: {
          normal: 100,
          medium: 200,
          semibold: 300,
          bold: 500,
        },
        screens: {
          wide: "1366px",
        },
      },
    },
  },
  purge: [],
  plugins: [require("@tailwindcss/typography"), require("preline/plugin"), require('daisyui')],
};
