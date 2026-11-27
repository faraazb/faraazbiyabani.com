import postcssGlobalData from "@csstools/postcss-global-data";
import postcssCustomMedia from "postcss-custom-media";

export default {
  plugins: [
    // Makes the @custom-media breakpoints visible to every stylesheet,
    // including scoped <style> blocks in .astro components.
    postcssGlobalData({ files: ["src/styles/media.css"] }),
    postcssCustomMedia(),
  ],
};
