/**
 * Screenshot Taker
 * Take screenshots of multiple URLs
 * 
 * Usage: node screenshot.js --urls "url1,url2" --output ./screenshots
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function takeScreenshots(urls, outputDir) {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    // Create output directory
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const urlList = urls.split(',').map(u => u.trim());
    console.log(`📸 Taking screenshots of ${urlList.length} URLs...`);
    
    for (let i = 0; i < urlList.length; i++) {
        const url = urlList[i];
        const filename = `screenshot-${i + 1}-${Date.now()}.png`;
        const filepath = path.join(outputDir, filename);
        
        console.log(`  [${i + 1}/${urlList.length}] ${url}`);
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.screenshot({ path: filepath, fullPage: true });
        console.log(`    ✅ Saved: ${filename}`);
    }
    
    await browser.close();
    console.log(`\n🎉 All screenshots saved to ${outputDir}`);
}

// CLI interface
const args = process.argv.slice(2);
const urlsArg = args.find(a => a.startsWith('--urls='));
const outputArg = args.find(a => a.startsWith('--output='));

if (urlsArg) {
    const urls = urlsArg.split('=')[1];
    const output = outputArg ? outputArg.split('=')[1] : './screenshots';
    
    takeScreenshots(urls, output)
        .catch(console.error);
} else {
    console.log('Usage: node screenshot.js --urls="https://site1.com,https://site2.com" --output=./screenshots');
}

module.exports = { takeScreenshots };
