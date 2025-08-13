const { connectPostgres, AppDataSource } = require('./services/postgres.service');
const fs = require('fs');
const path = require('path');

const kolWallets = require('./entities/kols-wallets.entity');
const TokenScan = require('./entities/token-scan.entity');

/**
 * Import KOL data from JSON file into database
 */
async function importKolsData(dataSource) {
  try {
    // Read the JSON file
    const jsonFilePath = path.join(__dirname, 'data', 'kols-data.json');
    console.log(`Reading KOLs data from ${jsonFilePath}`);

    if (!fs.existsSync(jsonFilePath)) {
      console.error(`File not found: ${jsonFilePath}`);
      return;
    }

    const kolsData = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8'));
    console.log(`Found ${kolsData.length} KOL entries in JSON file`);

    // Get repository for KolsWallets entity
    const kolsRepository = AppDataSource.getRepository(kolWallets);
    const tokenScanRepository = AppDataSource.getRepository(TokenScan);

    let created = 0;
    let updated = 0;
    let errors = 0;

    // Process each KOL entry
    for (const kol of kolsData) {
      try {
        // Skip entries without wallet address
        if (!kol.walletAddress) {
          console.log('Skipping entry without wallet address');
          continue;
        }

        // Check if KOL already exists in database
        const existingKol = await kolsRepository.findOne({
          where: { walletAddress: kol.walletAddress }
        });

        if (existingKol) {
          // Update existing KOL
          await kolsRepository.update(
            { walletAddress: kol.walletAddress },
            {
              username: kol.username,
              profileImageUrl: kol.profileImageUrl,
              rank: kol.rank,
              hasFirstPlace: kol.hasFirstPlace,
              buyCount: kol.buyCount,
              sellCount: kol.sellCount,
              totalProfitSol: kol.totalProfitSol,
              totalProfitUsd: kol.totalProfitUsd,
              hasTwitter: kol.hasTwitter,
              hasTelegram: kol.hasTelegram,
              updatedAt: new Date()
            }
          );
          updated++;
        } else {
          // Create new KOL
          await kolsRepository.save({
            ...kol,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          created++;
        }
      } catch (error) {
        console.error(`Error processing KOL ${kol.username || kol.walletAddress}: ${error.message}`);
        errors++;
      }

      // Log progress every 10 entries
      if ((created + updated + errors) % 10 === 0) {
        console.log(`Progress: ${created + updated + errors}/${kolsData.length} (Created: ${created}, Updated: ${updated}, Errors: ${errors})`);
      }
    }

    console.log(`Import completed: Created ${created}, Updated ${updated}, Errors ${errors}`);
  } catch (error) {
    console.error(`Import failed: ${error.message}`);
  }
}

/**
 * Main function
 */
(async () => {
  try {
    // Connect to database
    const dataSource = await connectPostgres();
    console.log('Connected to Postgres');

    // Import KOLs data
    await importKolsData(dataSource);

    console.log('Process completed');
  } catch (error) {
    console.error(`Error: ${error.message}`);
  }
})();