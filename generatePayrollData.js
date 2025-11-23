const path = require('path');
const fs = require('fs');
const { findTimeClock,loadTimeClockPayrollFile } = require('./loadTimeClockPayrollFile');
const { findSession, loadSessionPayrollFile } = require('./loadSessionPayrollFile');
const {findEmployeeFile, loadNames } = require('./nameLoader.js');

/**
 * Generates payroll data from timeclock, session, and employee CSVs.
 * @param {string} directoryPath - Path to directory containing payroll-related files.
 * @returns {Promise<Array>} Array of payroll records.
 */
async function generatePayrollData(studio, directoryPath) {
  try {
    const payrollData = [];
    const timeclockFilePath = findTimeClock(directoryPath,studio);
    const sessionFilePath   = findSession(directoryPath,studio);
    const employeeFilePath  = findEmployeeFile(directoryPath);

    if (timeclockFilePath)  {  
       const timeclockData = await loadTimeClockPayrollFile(timeclockFilePath);
       const sessionData   = await loadSessionPayrollFile(sessionFilePath);
       const employees     = await loadNames(employeeFilePath);

       // add header record
       const header = [];
       header.push('Employee ID');
       header.push('Name');
       header.push('Hours');
       header.push('Adjusted Hours');
       header.push('Sessions');
       header.push('Session Pay');
       header.push('Comments');
       payrollData.push(header);
 

       for (const emp of employees) {
         const timeEntry    = timeclockData.find(entry => entry[0] === emp.crName);
         const sessionEntry = sessionData.find(entry => entry[0] === emp.crName);

         let hours = 0;
         let sessions = 0;
         let sessionPay = 0;
         let newHours = 0;
         let comment = '';
         const record = [];

        // Handle timeclock hours
        if (timeEntry) {
          const num = Number(timeEntry[1].replace(/,/g, ''));
          hours = Math.round((num / 60) * 100) / 100; // Convert minutes to hours, round to 2 decimals
        }

        // Handle session info
        if (sessionEntry) {
           sessions = Number(sessionEntry[1]) || 0;
           const hasNumber = /\d/.test(sessionEntry[2]);
           sessionPay = hasNumber
             ? parseFloat(sessionEntry[2].replace(/[^0-9.-]+/g, ''))
             : 0;
        }

        // Create record if either has data
        newHours = hours;
        if (hours || sessions) {
           if (hours < sessions * 0.83) {
             comment = 'Did not clock in enough hours - adjusted hours';
             newHours = Math.round(sessions * 1.05*100)/100; // Give the instructor 5% extra
           }

           record.push(
             emp.id,
             emp.crName,
             hours.toString(),
             newHours.toString(),
             sessions.toString(),
             sessionPay.toString(),
             comment
           );

           payrollData.push(record);
         }
      }
      let csvContent = '';

      for (const row of payrollData) {
         csvContent += row.join(',') + '\n';
      }
      let payroll_file = 'payroll-' + studio['studio'] + '.csv';
      fs.writeFileSync(payroll_file, csvContent, 'utf8');
      console.log(`✅ Payroll file generated,${payroll_file} (${payrollData.length} records)`);
    }
    else {
     //  console.log('file path ',timeclockFilePath);
    }
   

    return payrollData;

  } catch (error) {
    console.error('❌ Error generating payroll data:', error);
    throw error;
  }
}

module.exports = { generatePayrollData };



