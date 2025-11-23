// checkPayrollRange.js
const fs = require("fs");
const path = require("path");

/**
 * Parse the date range from a payroll filename.
 * Example filename: "Session Payroll - Summary 3154 - 10-1-2025 - 10-31-2025.csv"
 * Returns { startDate: "2025-10-01", endDate: "2025-10-31" }
 */
function parsePayrollFilename(filename) {
  const regex = /(\d{1,2})-(\d{1,2})-(\d{4}) - (\d{1,2})-(\d{1,2})-(\d{4})/;
  const match = filename.match(regex);
  console.log('the filaname passed is:',filename);
  console.log('the filaname matched is:',match);

  if (!match) {
    throw new Error("Could not parse date range from filename.");
  }

  const [, m1, d1, y1, m2, d2, y2] = match;
  const startDate = `${y1}-${String(m1).padStart(2, "0")}-${String(d1).padStart(2, "0")}`;
  const endDate   = `${y2}-${String(m2).padStart(2, "0")}-${String(d2).padStart(2, "0")}`;
  string = startDate + endDate;

  return { string };
}

/**
 * Load and parse date ranges from a file.
 * Each line is in the format: "YYYY-MM-DD - YYYY-MM-DD"
 * Returns an array of { start, end }
 */
function checkPayrollDatesFile(dirPath,searchString) {
  const files = fs.readdirSync(dir+ './payroll_dates.csv');
  const content = fs.readFileSync(filePath, 'utf8');

  const lines = content.split('\n');

  for (const line of lines) {
    if (line.includes(searchString)) {
      return line.trim();   // return the matching line
    }
  }
  return null;

 }



/**
 * Main function (run when executing directly)
 */
function main() {
  const args = process.argv.slice(2);
  const filename = args[0];
  const rangeFilePath = args[1] || path.join(__dirname, "dateRanges.txt");

  if (!filename) {
    console.error("Usage: node checkPayrollRange.js '<filename>' [rangeFilePath]");
    process.exit(1);
  }
   payperiod =  parsePayrollFilename(filename);
  periodExists = checkPayrollDateExists(filename, rangeFilePath, payperiod);
 console.log('periodExist', periodExists);
}

if (require.main === module) {
  main();
}

module.exports = { parsePayrollFilename, , checkPayrollDatesFile };

