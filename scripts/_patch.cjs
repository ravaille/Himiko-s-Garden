// tiny helper for patching files regardless of their line endings
const fs = require("fs");
exports.edit = (file, fn) => {
  let s = fs.readFileSync(file, "utf8");
  const crlf = s.includes("\r\n");
  s = s.replace(/\r\n/g, "\n");
  const rep = (a, b) => { if (!s.includes(a)) { console.error("MISSING in " + file + ": " + a.slice(0, 70)); process.exit(1); } s = s.replace(a, b); };
  fn(rep, () => s, (v) => { s = v; });
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, "\r\n") : s);
};
