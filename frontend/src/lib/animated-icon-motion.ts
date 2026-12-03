"use client";

/**
 * The `domAnimation` features of Motion for React in a file of their own, so `loadIconMotion`
 * (`#/lib/animated-icon`) can load them in a separate chunk. Import this file only with `import`: a
 * static import puts the features back in the first chunk.
 * @see https://motion.dev/docs/react-lazy-motion#dynamically-loading-features
 */
export { domAnimation as default } from "@/lib/motion";
