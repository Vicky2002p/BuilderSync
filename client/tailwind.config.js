/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "builderSync-dark": "#121212",
        "builderSync-card": "#1E1E1E",
        "builderSync-text": "#E0E0E0",
        "builderSync-accent": "#A0A0A0",
        "builderSync-hover": "#C0C0C0",
        "builderSync-border": "#555555",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in forwards",
        "slide-in": "slideIn 0.3s ease-in forwards",
        "fade-slow": "fadeSlow 2s ease-in forwards",
        "draw-blueprint": "drawBlueprint 2s ease-in forwards",
        "pulse-slow": "pulseSlow 3s ease-in-out infinite",
        smoke: "smoke 4s ease-in-out infinite",
        "sway-slow": "swaySlow 3s ease-in-out infinite",
        crane: "crane 3s ease-in-out infinite",
        scaffold: "scaffold 2s ease-in-out infinite",
        "move-vehicle": "moveVehicle 6s linear infinite",
        "draw-line": "drawLine 2s ease-in forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        slideIn: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeSlow: {
          "0%": { opacity: 0 },
          "100%": { opacity: 0.3 },
        },
        drawBlueprint: {
          "0%": { strokeDashoffset: 2000, opacity: 0 },
          "100%": { strokeDashoffset: 0, opacity: 1 },
        },
        pulseSlow: {
          "0%, 100%": { opacity: 0.3 },
          "50%": { opacity: 0.6 },
        },
        smoke: {
          "0%": { transform: "translateY(0)", opacity: 0.8 },
          "100%": { transform: "translateY(-50px)", opacity: 0 },
        },
        swaySlow: {
          "0%, 100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(5px)" },
        },
        crane: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(15px)" },
        },
        scaffold: {
          "0%, 100%": { opacity: 0.5 },
          "50%": { opacity: 0.8 },
        },
        moveVehicle: {
          "0%": { transform: "translateX(-100px)" },
          "100%": { transform: "translateX(800px)" }, // Adjusted for smaller SVG
        },
        drawLine: {
          "0%": { strokeDashoffset: 3200 },
          "100%": { strokeDashoffset: 0 },
        },
      },
      animationDelay: {
        100: "100ms",
        200: "200ms",
      },
    },
    fontFamily: {
      inter: ["Inter", "sans-serif"],
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    function ({ addUtilities }) {
      addUtilities({
        ".scrollbar-thin": {
          "scrollbar-width": "thin",
        },
        ".scrollbar-track-[#2A2A2A]": {
          "&::-webkit-scrollbar-track": {
            background: "#2A2A2A",
          },
        },
        ".scrollbar-thumb-[#A0A0A0]": {
          "&::-webkit-scrollbar-thumb": {
            background: "#A0A0A0",
          },
        },
        ".animation-delay-100": {
          "animation-delay": "100ms",
        },
        ".animation-delay-200": {
          "animation-delay": "200ms",
        },
      });
    },
  ],
};
