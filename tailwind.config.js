const { fontFamily } = require("tailwindcss/defaultTheme");

module.exports = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans:    ["DM Sans",  ...fontFamily.sans],
        display: ["Sora",     ...fontFamily.sans],
      },
      colors: {
        ev: {
          blue:    "#1d6af5",
          green:   "#05c46b",
          saffron: "#f59e0b",
          navy:    "#040810",
        },
      },
      borderRadius: {
        DEFAULT:   "8px",
        secondary: "4px",
        container: "12px",
        xl:        "12px",
        "2xl":     "16px",
        "3xl":     "24px",
      },
      animation: {
        "bounce-subtle": "bounce-subtle 2.5s ease-in-out infinite",
        "float":         "float 6s ease-in-out infinite",
        "float-delay":   "float-delay 8s ease-in-out infinite",
        "gradient":      "mesh-shift 14s ease infinite",
        "shimmer":       "shimmer 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
