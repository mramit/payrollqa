const path = require('path');
const {  findStudioFile, loadStudios } = require('./LoadStudioFile');
const { generatePayrollData } = require('./generatePayrollData');

const directoryPath = path.join(__dirname, 'files'); // folder where CSVs are stored
(async () => {
  const directoryPath = './payroll_files';
  const studioFilePath = findStudioFile(directoryPath);
  let studios = [];
  studios = await loadStudios(studioFilePath);
  
  for (const studio of studios) {
    let  payrollData = await generatePayrollData(studio, directoryPath);

  }
})

();

