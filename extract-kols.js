const fs = require('fs');
const { JSDOM } = require('jsdom');

// Read the HTML file
const htmlContent = fs.readFileSync('./kol.html', 'utf8');

// Parse with JSDOM
const dom = new JSDOM(htmlContent);
const document = dom.window.document;

// Find all leaderboard user entries
const userEntries = document.querySelectorAll('.leaderboard_leaderboardUser__8OZpJ');

console.log(`Found ${userEntries.length} KOL entries`);
console.log('==========================================');

// Array to store all extracted KOL data
const kolsData = [];

userEntries.forEach((entry, index) => {
  try {
    // Extract username - always in the h1 inside the anchor tag
    let username = null;
    const usernameElement = entry.querySelector('a h1');
    if (usernameElement) {
      username = usernameElement.textContent.trim();
    }

    // Extract wallet address from href
    const profileLink = entry.querySelector('a[href*="/account/"]');
    const walletAddress = profileLink ? profileLink.getAttribute('href').split('/account/')[1] : null;



    // Extract profile image URL
    const profileImageElement = entry.querySelector('img[alt="pfp"]');
    const profileImageUrl = profileImageElement ? profileImageElement.getAttribute('src') : null;

    // Extract social media presence using DOM selectors and HTML string fallback
    const htmlString = entry.outerHTML || entry.innerHTML || '';

    // Debug the raw HTML for the first entry to see what we're working with
    if (index < 3) {
      console.log(`DEBUG HTML STRUCTURE for entry #${index + 1}:`);
      console.log(htmlString.substring(0, 300) + '...');
      console.log('---');
    }

    // Look for Twitter image using both DOM selectors and string matching
    let hasTwitter = false;
    const twitterImg = entry.querySelector('img[alt="twitter logo"]');
    if (twitterImg ||
      htmlString.includes('alt="twitter logo"') ||
      htmlString.includes('src="/images/Twitter.webp"') ||
      htmlString.includes('Twitter.webp')) {
      hasTwitter = true;
    }

    // Look for Telegram image using both DOM selectors and string matching
    let hasTelegram = false;
    const telegramImg = entry.querySelector('img[alt="telegram logo"]');
    if (telegramImg ||
      htmlString.includes('alt="telegram logo"') ||
      htmlString.includes('src="/images/Telegram.webp"') ||
      htmlString.includes('Telegram.webp')) {
      hasTelegram = true;
    }

    // Debug social media detection for first few entries
    if (index < 5) {
      console.log(`Entry #${index + 1} (${username || 'Unknown'}) - Twitter: ${hasTwitter}, Telegram: ${hasTelegram}`);
      if (twitterImg) console.log('  ✓ Found Twitter via DOM selector');
      if (telegramImg) console.log('  ✓ Found Telegram via DOM selector');
      if (hasTwitter && htmlString.includes('Twitter.webp')) console.log('  ✓ Found Twitter via string match');
      if (hasTelegram && htmlString.includes('Telegram.webp')) console.log('  ✓ Found Telegram via string match');
    }

    // Extract trading stats (buy/sell counts)
    let buyCount = 0, sellCount = 0;

    // Look for buy count pattern: <p style="color: var(--buy-color); margin-right: 2px;">2</p>
    const buyMatch = entry.innerHTML.match(/<p[^>]*--buy-color[^>]*>(\d+)<\/p>/);
    if (buyMatch) {
      buyCount = parseInt(buyMatch[1]) || 0;
    }

    // Look for sell count pattern: <p style="color: var(--sell-color); margin-left: 2px;">0</p>
    const sellMatch = entry.innerHTML.match(/<p[^>]*--sell-color[^>]*>(\d+)<\/p>/);
    if (sellMatch) {
      sellCount = parseInt(sellMatch[1]) || 0;
    }

    // Extract profit data
    const profitContainer = entry.querySelector('.leaderboard_totalProfitNum__HzfFO');
    let totalProfitSol = null, totalProfitUsd = null;
    if (profitContainer) {
      const profitElements = profitContainer.querySelectorAll('h1');
      if (profitElements.length >= 2) {
        const solText = profitElements[0].textContent.trim();
        const usdText = profitElements[1].textContent.trim();

        // Extract SOL amount
        const solMatch = solText.match(/([+-]?\d+\.?\d*)\s*Sol/i);
        totalProfitSol = solMatch ? parseFloat(solMatch[1]) : null;

        // Extract USD amount
        const usdMatch = usdText.match(/\$([+-]?[\d,]+\.?\d*)/);
        totalProfitUsd = usdMatch ? parseFloat(usdMatch[1].replace(/,/g, '')) : null;
      }
    }

    // Check if has first place trophy
    const hasFirstPlace = entry.classList.contains('leaderboard_firstPlace__AShOl');

    // Extract rank - either from trophy (rank 1) or from the rank number displayed
    let rank = index + 1;
    if (!hasFirstPlace) {
      // For non-first place, try to extract rank from the span h1 element
      const rankElement = entry.querySelector('span[style*="width: 30px"] h1');
      if (rankElement) {
        const rankText = rankElement.textContent.trim();
        const extractedRank = parseInt(rankText);
        if (!isNaN(extractedRank)) {
          rank = extractedRank;
        }
      }
    }

    // Create KOL data object with ONLY entity fields
    const kolData = {
      walletAddress: walletAddress,
      username: username,
      profileImageUrl: profileImageUrl,
      followerCount: 0,
      rank: rank,
      hasFirstPlace: hasFirstPlace,
      buyCount: buyCount,
      sellCount: sellCount,
      winCount: 0,
      lossCount: 0,
      hitRate: null,
      averageRoi: null,
      totalProfitSol: totalProfitSol,
      totalProfitUsd: totalProfitUsd,
      mentionCount: 0,
      topTokenAddress: null,
      topTokenSymbol: null,
      topTokenName: null,
      topTokenImageUrl: null,
      topTokenReturn: null,
      topTokenMultiplier: null,
      hasTwitter: hasTwitter,
      hasTelegram: hasTelegram,
      isActive: true,
      lastActivityDate: null
    };

    // Add to array
    kolsData.push(kolData);

    console.log(`#${rank} - ${username || 'Unknown'} | ${buyCount}/${sellCount} | ${totalProfitSol}SOL/$${totalProfitUsd}`);

  } catch (error) {
    console.error(`Error parsing entry ${index + 1}:`, error.message);
  }
});

console.log('==========================================');

// Save to JSON file
const outputFile = 'data/kols-data.json';
fs.writeFileSync(outputFile, JSON.stringify(kolsData, null, 2));

console.log(`✅ Extraction complete! Saved ${kolsData.length} KOL entries to ${outputFile}`);
console.log(`📊 Stats:`);
console.log(`  - Wallet addresses: ${kolsData.filter(k => k.walletAddress).length}`);
console.log(`  - With profit data: ${kolsData.filter(k => k.totalProfitSol !== null).length}`);
console.log(`  - Twitter users: ${kolsData.filter(k => k.hasTwitter).length}`);
console.log(`  - Telegram users: ${kolsData.filter(k => k.hasTelegram).length}`);