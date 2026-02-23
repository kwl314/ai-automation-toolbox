/**
 * Email Extractor
 * Extract email addresses from web pages
 * 
 * Usage: node email-extractor.js --url "https://example.com" --output emails.json
 */

const { chromium } = require('playwright');
const fs = require('fs');

async function extractEmails(url, outputFile) {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log(`🔍 Extracting emails from ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle' });
    
    // Extract emails from page content
    const emails = await page.evaluate(() => {
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const text = document.body.innerText;
        const uniqueEmails = [...new Set(text.match(emailRegex) || [])];
        return uniqueEmails;
    });
    
    await browser.close();
    
    // Save results
    fs.writeFileSync(outputFile, JSON.stringify(emails, null, 2));
    console.log(`✅ Found ${emails.length} email addresses saved to ${outputFile}`);
    
    return emails;
}

// CLI interface
const args = process.argv.slice(2);
const urlArg = args.find(a => a.startsWith('--url='));
const outputArg = args.find(a => a.startsWith('--output='));

if (urlArg) {
    const url = urlArg.split('=')[1];
    const output = outputArg ? outputArg.split('=')[1] : 'emails.json';
    
    extractEmails(url, output)
        .catch(console.error);
} else {
    console.log('Usage: node email-extractor.js --url="https://example.com" --output=emails.json');
}

module.exports = { extractEmails };
