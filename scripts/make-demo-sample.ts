/**
 * Generates a synthetic Amex Platinum export at samples/demo-sample.xlsx.
 * Structure matches the real export: sheet "Transaction Details", six intro
 * rows of metadata, header row 7, then transactions. Merchants chosen to
 * exercise the benefit-detection engine (Uber, Peacock, a Saks mention to
 * show the captured path, no CLEAR/Walmart+/Equinox to exercise "missed").
 */
import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";

type Tx = {
  date: string; // MM/DD/YYYY
  description: string;
  amount: number;
  extended: string;
  statementAs: string;
  address: string;
  cityState: string;
  zip: string;
  country: string;
  reference: string;
  category: string;
};

const out: Tx[] = [];
const state = "GA";
const city = "ATLANTA";

function d(month: number, day: number, year = 2025) {
  return `${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}/${year}`;
}

function push(tx: Partial<Tx> & { date: string; description: string; amount: number; category: string }) {
  out.push({
    extended: `${tx.description}\n${city}\n${state}`,
    statementAs: tx.description,
    address: "123 MAIN ST",
    cityState: `${city}\n${state}`,
    zip: "30309",
    country: "UNITED STATES",
    reference: `3200${Math.floor(Math.random() * 1e12)}`,
    ...tx,
  } as Tx);
}

// Monthly Peacock (hits Digital Entertainment all 12 months)
for (let m = 1; m <= 12; m++) {
  push({
    date: d(m, 21),
    description: "PEACOCK              NEW YORK CITY       NY",
    amount: 10.99,
    category: "Communications-Cable & Internet Comm",
  });
}

// Occasional Uber (hits Uber Cash ~6 of 12 months)
for (const m of [2, 4, 5, 7, 8, 11]) {
  push({ date: d(m, 10), description: "UBER", amount: 14.5, category: "Transportation-Taxis & Coach" });
}

// A couple Saks trips (semiannual benefit — one captured, one missed)
push({ date: d(3, 18), description: "SAKS FIFTH AVENUE   NEW YORK            NY", amount: 52.0, category: "Merchandise & Supplies-General Retail" });

// Airlines — for points + some Needs-Review airline incidentals
push({ date: d(4, 3), description: "DELTA AIR LINES", amount: 612.4, category: "Travel-Airline" });
push({ date: d(4, 10), description: "DELTA AIR LINES     ATLANTA", amount: 35.0, category: "Travel-Airline" });
push({ date: d(10, 14), description: "Southwest Airlines  DALLAS              TX", amount: 289.0, category: "Travel-Airline" });
push({ date: d(10, 16), description: "Southwest Airlines  DALLAS              TX", amount: 25.0, category: "Travel-Airline" });

// Hotels (for travel signal)
push({ date: d(4, 14), description: "MARRIOTT HOTELS     NASHVILLE           TN", amount: 412.5, category: "Travel-Lodging" });
push({ date: d(10, 17), description: "HILTON GARDEN INN   DALLAS              TX", amount: 298.0, category: "Travel-Lodging" });

// Dining (Gold/CSR sweet spot)
const restaurants = [
  "TST* BURGER CRUSH 00",
  "JERSEY MIKES 5020 50",
  "SHAKE SHACK 123",
  "CHIPOTLE 2045",
  "SWEETGREEN ATL",
  "AplPay SENOR TEQUILA",
];
for (let m = 1; m <= 12; m++) {
  for (let i = 0; i < 3; i++) {
    push({
      date: d(m, 5 + i * 8),
      description: `${restaurants[(m + i) % restaurants.length]} ${city}              ${state}`,
      amount: 18 + Math.random() * 40,
      category: Math.random() < 0.5 ? "Restaurant-Restaurant" : "Restaurant-Bar & Café",
    });
  }
}

// Groceries
for (let m = 1; m <= 12; m++) {
  push({
    date: d(m, 12),
    description: "SPROUTS FARMERS MARK ATLANTA             GA",
    amount: 60 + Math.random() * 50,
    category: "Merchandise & Supplies-Groceries",
  });
  push({
    date: d(m, 26),
    description: "WHOLE FOODS MKT      ATLANTA             GA",
    amount: 80 + Math.random() * 60,
    category: "Merchandise & Supplies-Groceries",
  });
}

// Gas
for (let m = 1; m <= 12; m++) {
  for (const day of [8, 22]) {
    push({
      date: d(m, day),
      description: "SHELL OIL 575        ATLANTA             GA",
      amount: 35 + Math.random() * 15,
      category: "Transportation-Fuel",
    });
  }
}

// General retail & online
for (let m = 1; m <= 12; m++) {
  push({
    date: d(m, 19),
    description: "AMAZON.COM          AMZN.COM/BILL       WA",
    amount: 40 + Math.random() * 80,
    category: "Merchandise & Supplies-Internet Purchase",
  });
  push({
    date: d(m, 4),
    description: "TARGET              ATLANTA             GA",
    amount: 65 + Math.random() * 40,
    category: "Merchandise & Supplies-General Retail",
  });
}

// A small refund to exercise credit handling
push({
  date: d(6, 22),
  description: "AMAZON.COM          AMZN.COM/BILL       WA",
  amount: -42.5,
  category: "Merchandise & Supplies-Internet Purchase",
});

// Build the sheet:  6 intro rows + header row + data rows.
const HEADERS = [
  "Date",
  "Description",
  "Amount",
  "Extended Details",
  "Appears On Your Statement As",
  "Address",
  "City/State",
  "Zip Code",
  "Country",
  "Reference",
  "Category",
];
const rows: unknown[][] = [
  ["Transaction Details", "Sample Platinum Card® / Jan 01, 2025 to Dec 31, 2025"],
  ["Prepared for", ""],
  ["DEMO USER", ""],
  ["Account Number", ""],
  ["XXXX-XXXXXX-00000", ""],
  ["", ""],
  HEADERS,
];
// Sort newest first to match real export ordering.
const sorted = [...out].sort((a, b) => {
  const da = new Date(a.date).getTime();
  const db = new Date(b.date).getTime();
  return db - da;
});
for (const tx of sorted) {
  rows.push([
    tx.date,
    tx.description,
    tx.amount.toFixed(2),
    tx.extended,
    tx.statementAs,
    tx.address,
    tx.cityState,
    tx.zip,
    tx.country,
    tx.reference,
    tx.category,
  ]);
}

const ws = XLSX.utils.aoa_to_sheet(rows);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Transaction Details");

const outPath = path.join(process.cwd(), "samples", "demo-sample.xlsx");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
XLSX.writeFile(wb, outPath);
console.log(`Wrote ${outPath}  (${sorted.length} transactions)`);
