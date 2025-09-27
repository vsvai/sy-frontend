import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetTypography,
  presetUno,
  // presetWebFonts,
  transformerDirectives,
  transformerVariantGroup,
} from "unocss";

export default defineConfig({
  shortcuts: [
    [
      "btn",
      "px-4 py-1 rounded inline-block bg-teal-700 text-white cursor-pointer hover:bg-teal-800 disabled:cursor-default disabled:bg-gray-600 disabled:opacity-50",
    ],
    [
      "icon-btn",
      "inline-block cursor-pointer select-none opacity-75 transition duration-200 ease-in-out hover:opacity-100 hover:text-teal-600",
    ],
  ],
  theme: {
    // ...
    colors: {
      veryCool: "#0000ff", // class="text-very-cool"
      brand: {
        primary: "hsla(var(--hue, 217), 78%, 51%)", //class="bg-brand-primary"
      },
      primary: "#F97B22",
      secondary: "#FEE8B0",
      secondaryTwo: "#9CA777",
      primaryTwo: "#7C9070",
      white: "#ffffff",
      primaryDark: "#264653",
      primaryLight: "#2A9D8F",
      base: "#E9C46A",
      secondaryLight: "#F4A261",
      secondaryDark: "#E76F51",
    },
  },
  presets: [
    presetUno(),
    presetAttributify(),
    presetIcons({
      scale: 1.2,
      warn: true,
    }),
    presetTypography(),
    // presetWebFonts({
    //   fonts: {
    //     sans: "DM Sans",
    //     serif: "DM Serif Display",
    //     mono: "DM Mono",
    //   },
    // }),
  ],
  transformers: [
    transformerDirectives(),
    transformerVariantGroup(),
    // require("preline/plugin"),
  ],
  safelist: "prose prose-sm m-auto text-left".split(" "),
});
