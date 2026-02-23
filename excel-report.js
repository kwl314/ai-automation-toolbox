/**
 * Excel Report Generator
 * Generate formatted Excel reports with charts
 * 
 * Usage: node excel-report.js --data data.json --output report.xlsx --title "Monthly Report"
 */

const ExcelJS = require('exceljs');
const fs = require('fs');

async function generateReport(dataFile, outputFile, title) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Report');
    
    // Load data
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    
    // Title
    worksheet.mergeCells('A1:D1');
    worksheet.getCell('A1').value = title || 'Report';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };
    
    // Headers
    const headers = Object.keys(data[0] || {});
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.eachCell(cell => {
        cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE0E0E0' }
        };
    });
    
    // Data rows
    data.forEach(row => {
        worksheet.addRow(Object.values(row));
    });
    
    // Auto-fit columns
    worksheet.columns.forEach(column => {
        column.width = 15;
    });
    
    // Save
    await workbook.xlsx.writeFile(outputFile);
    console.log(`✅ Excel report saved: ${outputFile}`);
    
    return outputFile;
}

// CLI interface
const args = process.argv.slice(2);
const dataArg = args.find(a => a.startsWith('--data='));
const outputArg = args.find(a => a.startsWith('--output='));
const titleArg = args.find(a => a.startsWith('--title='));

if (dataArg && outputArg) {
    const data = dataArg.split('=')[1];
    const output = outputArg.split('=')[1];
    const title = titleArg ? titleArg.split('=')[1] : 'Report';
    
    generateReport(data, output, title)
        .catch(console.error);
} else {
    console.log('Usage: node excel-report.js --data=data.json --output=report.xlsx --title="My Report"');
}

module.exports = { generateReport };
