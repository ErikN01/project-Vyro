import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import XLSX from "xlsx";

function die(msg) {
  console.error(msg);
  process.exit(1);
}

const [, , xlsxPathArg] = process.argv;
if (!xlsxPathArg) die("Usage: node scripts/extract-shop-catalog-products.mjs <path-to-xlsx>");

const xlsxPath = path.resolve(xlsxPathArg);
if (!fs.existsSync(xlsxPath)) die(`File not found: ${xlsxPath}`);

const wb = XLSX.readFile(xlsxPath, { cellDates: true });
const sheetName = "Shop_Catalog";
if (!wb.Sheets[sheetName]) die(`Sheet not found: ${sheetName}`);

const ws = wb.Sheets[sheetName];
const rows = XLSX.utils.sheet_to_json(ws, { defval: null });

// The sheet is laid out as:
// Row 0: "Catalog"
// Row 1: header row ("Category", "Slot", "Item Name", ...)
// Row 2+: data rows
const products = [];

for (const r of rows) {
  const category = r["Cosmetic Shop Catalog & Coin Sinks"];
  const slot = r["__EMPTY"];
  const itemName = r["__EMPTY_1"];
  const rarity = r["__EMPTY_2"];
  const levelReq = r["__EMPTY_3"];
  const coinPrice = r["__EMPTY_4"];

  if (!itemName || itemName === "Item Name") continue;
  if (!category || category === "Category") continue;

  const pointsCost = Number(coinPrice);
  if (!Number.isFinite(pointsCost)) continue;

  const normalizedCategory = String(category).trim().toLowerCase().replace(/\s+/g, "-");

  const descriptionParts = [
    rarity ? `Rarity: ${rarity}` : null,
    slot ? `Slot: ${slot}` : null,
    Number.isFinite(Number(levelReq)) ? `Level required: ${levelReq}` : null,
    `Cost: ${pointsCost} coins`,
  ].filter(Boolean);

  products.push({
    name: String(itemName).trim(),
    description: descriptionParts.join(" • "),
    category: normalizedCategory,
    pointsCost,
    stock: -1,
    isActive: true,
  });
}

// De-duplicate by name (keep first)
const seen = new Set();
const unique = [];
for (const p of products) {
  const key = p.name.toLowerCase();
  if (seen.has(key)) continue;
  seen.add(key);
  unique.push(p);
}

const outPath = path.resolve("..", "backend", "Seed", "shop-catalog.products.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ sourceFile: xlsxPath, count: unique.length, products: unique }, null, 2), "utf8");

console.log(`Wrote ${outPath}`);
console.log(`Products: ${unique.length}`);

