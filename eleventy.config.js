module.exports = function(eleventyConfig) {
    eleventyConfig.ignores.add("README.md");

    eleventyConfig.addPassthroughCopy("style.css");
    eleventyConfig.addPassthroughCopy("Media");
    eleventyConfig.addPassthroughCopy("theme.js");
    eleventyConfig.addPassthroughCopy("fact-panel.js");
    eleventyConfig.addPassthroughCopy("form.js");
};
