const { execFileSync } = require("child_process");
const path = require("path");

const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const src = path.join(__dirname, "cv.html");
const out = path.join(__dirname, "..", "public", "Farida-Rashad-CV.pdf");

execFileSync(chrome, ["--headless", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${out}`, `file://${src}`], { stdio: "inherit" });
console.log("wrote", out);
