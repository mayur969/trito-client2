/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./screens/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        'yellow-light': '#FFF75E',
        'yellow-medium': '#FFE94E',
        'yellow-warm': '#FFDA3D',
        'red-warm': '	#FF6F61',
        'green-warm': '#4CAF50',
        'amber-warm': '#FDC43F',
        'amber-deep': '#FDB833',
        'feather-beige': '#FFFEFA',
      },
      spacing: {
        '10': '2.5rem',
      },
      fontFamily: {
        poppins: ["Poppins"],
        poppinsSemiBold: ["PoppinsSemiBold"],
        poppinsBold: ["PoppinsBold"],
      }
    },
  },
  plugins: [],
  safelist: [
    "px-3",
    "px-4",
    "py-2",
    "items-center",
    "rounded-3xl",
    "absolute",
    "shadow-md",
    "top-4",
    "left-4",
    "right-4",
    "z-10",
  ]
}

