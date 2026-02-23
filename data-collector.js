/**
 * Data Collector
 * Collect data from websites using Playwright
 * 
 * Usage: node data-collector.js --url "https://example.com" --selector ".content" --output results.json
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function collectData(url, selector, outputFile) {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log(`🌐 Navigating to ${url}...`);
    await page.goto(url);
    
    const data = await page.evaluate((sel) => {
        const elements = document.querySelectorAll(sel);
        return Array.from(elements).map(el => ({
            text: el.innerText,
            html: el.innerHTML,
            tag: el.tagName
        }));
    }, selector);
    
    await browser.close();
    
    // Save results
    const outputPath = outputFile || 'results.json';
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
    console.log(`✅ Collected ${data.length} items saved to ${outputPath}`);
    
    return data;
}

// CLI interface
const args = process.argv.slice(2);
const urlArg = args.find(a => a.startsWith('--url='));
const selectorArg = args.find(a => a.startsWith('--selector='));
const outputArg = args.find(a => a.startsWith('--output='));

if (urlArg && selectorArg) {
    const url = urlArg.split('=')[1];
    const selector = selectorArg.split('=')[1];
    const output = outputArg ? outputArg.split('=')[1] : null;
    
    collectData(url, selector, output)
        .catch(console.error);
} else {
    console.log('Usage: node data-collector.js --url="https://example.com" --selector=".content" --output=results.json');
    console.log('\nExample:');
    console.log('  node data-collector.js --url="https://news.ycombinator.com" --selector=".storylink" --output=hn-stories.json');
}

module.exports = { collectData };
