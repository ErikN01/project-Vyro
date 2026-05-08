import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import XLSX from "xlsx";

function die(msg) {
  console.error(msg);
  process.exit(1);
}

const [, , xlsxPathArg] = process.argv;
if (!xlsxPathArg) die("Usage: node scripts/extract-economy-products.mjs <path-to-xlsx>");

const xlsxPath = path.resolve(xlsxPathArg);
if (!fs.existsSync(xlsxPath)) die(`File not found: ${xlsxPath}`);

const wb = XLSX.readFile(xlsxPath, { cellDates: true });
if (!wb.SheetNames?.length) die("No sheets found in workbook.");

const all = {
  source: {
    file: xlsxPath,
    sheets: wb.SheetNames,
  },
  sheets: {},
};

for (const sheetName of wb.SheetNames) {
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: null });
  const headers = rows.length ? Object.keys(rows[0]) : [];

  all.sheets[sheetName] = {
    rowCount: rows.length,
    headers,
    rows,
  };
}

const outPath = path.resolve("..", "backend", "economy.from-xlsx.raw.json");
fs.writeFileSync(outPath, JSON.stringify(all, null, 2), "utf8");

console.log(`Wrote ${outPath}`);
console.log(`Sheets: ${wb.SheetNames.join(", ")}`);

