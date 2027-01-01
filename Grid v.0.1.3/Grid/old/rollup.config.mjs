import { nodeResolve } from "@rollup/plugin-node-resolve";

export default {
  input: "script.js", // Your main script
  output: {
    file: "bundle.js", // Output bundle file
    format: "iife" // Immediately-invoked function expression
  },
  plugins: [nodeResolve()]
};