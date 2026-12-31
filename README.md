# PokéVault

A free, static, installable-first Pokémon collection tracker designed for GitHub Pages.

## Included now
- Add/edit/delete raw and graded card records.
- Save card photos locally in the browser (compressed before storage).
- Collection value, copy counts, purchase cost and estimated gain/loss.
- Watchlist with target prices (manual tracking).
- Import JSON and CSV; export JSON backup and CSV.
- Basic offline cache / PWA install support.

## Deploy to GitHub Pages
1. Download and unzip the PokéVault package.
2. Open your existing GitHub repository (`Pokevault`).
3. Upload **all files inside this folder** to the repository root (not the enclosing folder).
4. Commit the changes.
5. In Settings → Pages, use the existing deployment settings. Wait for the Pages build to finish, then refresh the site.

## Importing Pulse TCG
Use a CSV or JSON export if Pulse TCG provides one. CSV headers supported include `name`, `set`, `number`, `condition`, `grade`, `quantity`, `paid`, `value`, `image`, `notes`. If the export uses different column names, the importer has a few common aliases, but may need a mapping adjustment.

## Important limitations
This is a working local-first front end, not a connected price-data service:
- UK eBay sold listings are not available through a safe, free, unauthenticated browser endpoint. Scraping eBay from the phone/browser is unreliable and may be blocked. A reliable live sold-price feature needs a compliant data source and usually a small server-side component / credentials.
- Camera input is included, and photos can be attached to cards. Automatic card identification requires an image-recognition API or a bundled card database/model.
- Watchlist targets are stored, but automatic price alerts require scheduled server-side checks or a notification service.
- Browser storage is local to that browser/device. Export backups regularly. Photos make backups larger.

No subscription or paid API is used by this version.

## Online Pokémon card catalogue (added)
The card form now includes a live catalogue search powered by CardCorpus public JSON data. Search by card name, set or collector number; choosing a match fills the name, set, number, rarity and card image where available. It requires an internet connection for the first catalogue fetch. It does not automatically determine market value: market pricing is a separate data feed and must not be confused with catalogue metadata.
