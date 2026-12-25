module.exports = { url: (process.env.SITE_URL || "").replace(/\/$/, ""), year: new Date().getFullYear() };
