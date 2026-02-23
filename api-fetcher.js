/**
 * API Data Fetcher
 * Fetch and process data from REST APIs
 * 
 * Usage: node api-fetcher.js --url "https://api.example.com/data" --output data.json --method GET
 */

const axios = require('axios');
const fs = require('fs');

async function fetchAPI(url, outputFile, options = {}) {
    const defaultOptions = {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000
    };
    
    const config = { ...defaultOptions, ...options };
    
    console.log(`🌐 Fetching: ${url}`);
    
    try {
        const response = await axios({
            url,
            ...config
        });
        
        const result = {
            status: response.status,
            data: response.data,
            timestamp: new Date().toISOString()
        };
        
        fs.writeFileSync(outputFile, JSON.stringify(result, null, 2));
        console.log(`✅ Saved ${JSON.stringify(result.data).length} bytes to ${outputFile}`);
        
        return result;
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        throw error;
    }
}

// CLI interface
const args = process.argv.slice(2);
const urlArg = args.find(a => a.startsWith('--url='));
const outputArg = args.find(a => a.startsWith('--output='));
const methodArg = args.find(a => a.startsWith('--method='));
const dataArg = args.find(a => a.startsWith('--data='));

if (urlArg && outputArg) {
    const url = urlArg.split('=')[1];
    const output = outputArg.split('=')[1];
    const method = methodArg ? methodArg.split('=')[1] : 'GET';
    const data = dataArg ? JSON.parse(dataArg.split('=')[1]) : undefined;
    
    fetchAPI(url, output, { method, data })
        .catch(console.error);
} else {
    console.log('Usage: node api-fetcher.js --url="https://api.example.com" --output=result.json --method=GET');
    console.log('  --data=\'{"key":"value"}\' for POST body');
}

module.exports = { fetchAPI };
