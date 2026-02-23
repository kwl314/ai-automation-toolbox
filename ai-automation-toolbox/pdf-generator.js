/**
 * PDF Generator
 * Convert web pages to PDF
 * 
 * Usage: node pdf-generator.js --url "https://example.com" --output document.pdf
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function generatePDF(url, outputFile, options = {}) {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log(`📄 Generating PDF from ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle' });
    
    const defaultOptions = {
        format: 'A4',
        printBackground: true,
        margin: {
            top: '20mm',
            right: '20mm',
            bottom: '20mm',
            left: '20mm'
        }
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    await page.pdf({
        path: outputFile,
        ...finalOptions
    });
    
    await browser.close();
    
    const stats = fs.statSync(outputFile);
    console.log(`✅ PDF saved: ${outputFile} (${(stats.size / 1024).toFixed(2)} KB)`);
    
    return outputFile;
}

// CLI interface
const args = process.argv.slice(2);
const urlArg = args.find(a => a.startsWith('--url='));
const outputArg = args.find(a => a.startsWith('--output='));
const formatArg = args.find(a => a.startsWith('--format='));

if (urlArg && outputArg) {
    const url = urlArg.split('=')[1];
    const output = outputArg.split('=')[1];
    const format = formatArg ? formatArg.split('=')[1] : 'A4';
    
    generatePDF(url, output, { format })
        .catch(console.error);
} else {
    console.log('Usage: node pdf-generator.js --url="https://example.com" --output=document.pdf --format=A4');
    console.log('\nSupported formats: Letter, A4, Legal, Tabloid');
}

module.exports = { generatePDF };
