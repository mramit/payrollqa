const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

/**
 * Find a CSV file in a directory that matches the pattern "Time Clock Payroll - Summary"
 * @param {string} dir - Directory to search
 * @returns {string} - Full path of the file if found
 * @throws {Error} - Throws if file not found
 */
function findStudioFile(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file.startsWith('StudioMapping') && file.endsWith('.csv')) {
     const fullPath = path.join(dir, file);
     if (!fs.existsSync(fullPath)) {
        console.error(`File found but does not exist: ${fullPath}`);
        throw new Error(`File does not exist: ${fullPath}`);
      }
      return fullPath;
    }
  }
  throw new Error('Cannot find a file with the name "StudioMapping.csv"');
}


/**
 * Load a CSV file into an array of objects with fields: crName, id, name
 * @param {string} filePath - Path to the CSV file
 * @returns {Promise<Array>} - Resolves to array of objects
 */
function loadStudios(filePath) {
  return new Promise((resolve, reject) => {
    const dataArray = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        const record = {
          code: row['Code'],
          studio: row['Studio'] // adjust if CSV headers are different
        };
        dataArray.push(record);
      })
      .on('end', () => {
        resolve(dataArray);
      })
      .on('error', (err) => {
        reject(err);
      });
  });
}

module.exports = { findStudioFile, loadStudios };

