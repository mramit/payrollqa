const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

/**
 * Find a CSV file in a directory that matches the pattern "Session Payroll - Summary"
 * @param {string} dir - Directory to search
 * @returns {string} - Full path of the file if found
 * @throws {Error} - Throws if file not found
 */
function findSession(dir,loc) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file.startsWith('Session Payroll - Summary '+ loc['code']) && file.endsWith('.csv')) {
     const fullPath = path.join(dir, file);
     if (!fs.existsSync(fullPath)) {
        console.error(`File found but does not exist: ${fullPath}`);
        throw new Error(`File does not exist: ${fullPath}`);
      }
      return fullPath;
    }
  }
//  throw new Error('Cannot find a file with the name "Session Payroll - Summary*.csv"');
}

/**
 * Load a CSV payroll file into an array
 * @param {string} filePath - Path to the CSV file
 * @returns {Promise<Array>} - Resolves to array of objects
 */
function loadSessionPayrollFile(filePath) {
  return new Promise((resolve, reject) => {
    const sessionArray = [];
    selectedRow = [];

    fs.createReadStream(filePath)
      .pipe(csv())
       .on('headers', (hdrs) => {
        headers = hdrs; // capture CSV headers
        })
      .on('data', (row) => {
        // Pick only the 2nd, 3rd, and 4th fields
         if (Object.keys(row).length > 0 ) {
           selectedRow = [];
         const name = row[headers[1]] + ' ' + row[headers[3]]; // put name
         selectedRow.push(name);
          selectedRow.push(row[headers[10]]); // 11thrd field
          selectedRow.push(row[headers[15]]); // 16th field

    //      console.log('session selected row',selectedRow);
          sessionArray.push(selectedRow);
         }
      })
      .on('end', () => {
        resolve(sessionArray);
      })
      .on('error', (err) => {
        reject(err);
      });
  });
}

module.exports = { findSession, loadSessionPayrollFile };
