/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "builderSync-dark": "#1c1c1e",
        "builderSync-card": "#2c2c2e",
        "builderSync-text": "#f5f5f7",
        "builderSync-accent": "#ff7f50",
        "builderSync-hover": "#ffb347",
        "builderSync-border": "#3c3c3e",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-in": "slideIn 0.6s ease-out forwards",
        "fade-slow": "fadeSlow 2s ease-in forwards",
        "draw-blueprint": "drawBlueprint 2s ease-in forwards",
        "pulse-slow": "pulseSlow 3s ease-in-out infinite",
        smoke: "smoke 4s ease-in-out infinite",
        "sway-slow": "swaySlow 3s ease-in-out infinite",
        crane: "crane 3s ease-in-out infinite",
        scaffold: "scaffold 2s ease-in-out infinite",
        "move-vehicle": "moveVehicle 20s linear infinite",
        "draw-line": "drawLine 2s ease-in forwards",
        float: "float 6s ease-in-out infinite",
        "float-delayed": "float 8s ease-in-out infinite 1s",
        "float-slow": "float 10s ease-in-out infinite 2s",
        gradient: "gradient 3s ease infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeSlow: {
          "0%": { opacity: "0" },
          "100%": { opacity: "0.3" },
        },
        drawBlueprint: {
          "0%": { strokeDashoffset: "2000", opacity: "0" },
          "100%": { strokeDashoffset: "0", opacity: "1" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "0.3" },
          "50%": { opacity: "0.6" },
        },
        smoke: {
          "0%": { transform: "translateY(0)", opacity: "0.8" },
          "100%": { transform: "translateY(-50px)", opacity: "0" },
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
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "0.8" },
        },
        moveVehicle: {
          "0%": { transform: "translateX(-100px)" },
          "100%": { transform: "translateX(1700px)" },
        },
        drawLine: {
          "0%": { strokeDashoffset: "3200" },
          "100%": { strokeDashoffset: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        gradient: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        gridMove: {
          "0%": { transform: "translate(0, 0)" },
          "100%": { transform: "translate(50px, 50px)" },
        },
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
            background: "#ff7f50",
          },
        },
        ".delay-100": {
          "animation-delay": "100ms",
        },
        ".delay-200": {
          "animation-delay": "200ms",
        },
        ".delay-500": {
          "animation-delay": "500ms",
        },
        ".delay-1000": {
          "animation-delay": "1000ms",
        },
        ".delay-1500": {
          "animation-delay": "1500ms",
        },
      });
    },
  ],
};