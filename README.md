# Credora | Decentralized University

## Campus flythrough

Scroll, swipe or use the arrow keys to move through five stops. The library entrance leads to a study desk for My learning, a lecture theatre for courses, the university archives for verification and a faculty office for instructor tools. Menu actions travel to the appropriate stop before opening a form.

The five stops share one procedural Three.js environment. A pair of Catmull-Rom splines control position and aim along the same route in both directions. Every menu shortcut passes through the intermediate rooms. The library stacks, gallery, lamps, lecture desks, archive cabinets and office objects use instanced geometry. The renderer uses AI-generated walnut, carpet and shelf textures, a reflection probe and a precomputed lightmap. The lightmap stores warm light, daylight and ambient occlusion for the existing box surfaces. Its face coordinates in src/materials/atlas.bin are specific to this mesh layout and instance order. Re-bake these two assets before changing the geometry. The camera never swaps to a background photo. There are no camera cuts or motion blur.

A WebGL 2 capable browser and hardware acceleration are recommended. Reduced motion skips travel. If WebGL is unavailable the navigation and course tools remain accessible. This is a guided camera tour, not a free-walking simulator.

An independent educational project inspired by https://github.com/GymC0der/decentralised-university. The interface, course content and Solidity implementation are new. Built with Vite, vanilla JavaScript, Three.js and WebGL, ethers v6 and Solidity. Fonts are Manrope and Montserrat. Icons are from Lucide.

## Vercel demo

1. Extract the archive. Push the contents to a GitHub repository with package.json and index.html at its root.
2. In Vercel, import that repository. Use the Vite preset, npm run build and output directory dist. Leave the environment variables empty for the wallet-free demo. Deploy.
3. Open Explore courses, choose Blockchain Foundations, enroll and pass the one-question quiz. Copy the demo ID and check it under Verify. Try Instructor desk to revoke the award. Reload and verify again.

Demo progress and credentials live in localStorage on the same browser and origin. Anyone can modify them. Connecting a wallet in demo mode displays the address only. No transactions are sent. This is a teaching prototype with three short lessons.

## Local development

Use Node 22 and npm. Run npm ci, npm test, npm run dev. Run npm run build to generate dist. Tests compile contracts/Credora.sol, refresh src/abi.json and exercise the registry on an in-memory Ganache chain. A native µWS warning can appear when Ganache uses its JavaScript fallback.

## Optional Ethereum Sepolia deployment

Use a disposable testnet-only wallet with Sepolia test ETH. The deploying address permanently controls issuance and revocation. Keep the test wallet available in a browser wallet to access Instructor desk.

1. Install dependencies. Create a private local .env file with RPC_URL set to a Sepolia HTTPS RPC URL and DEPLOYER_KEY set to the test wallet private key. Never commit it or put private keys in VITE_ variables or Vercel. Never use a funded mainnet wallet.
2. Run node --env-file=.env scripts/deploy.js once. Save the VITE_REGISTRY address it prints. Remove the private .env file when finished.
3. Set VITE_REGISTRY and VITE_RPC_URL in Vercel and redeploy. Use a browser-compatible public Sepolia RPC endpoint with CORS and usage limits. Both variables are public in the build. For local testing set those two values in .env.local and restart Vite.
4. Check the footer says Ethereum Sepolia. Enroll with a student wallet. After reviewing work independently, switch to the deploying wallet and issue from Instructor desk using the student address and course. Open My learning in the student account to copy the verification link. Anyone can read that link without a wallet. Revocation is permanent. Switching registries changes which records a link checks.

The contract stores wallet addresses, course numbers, timestamps and revocation status publicly. Use test data only. Course IDs 1–3 correspond to Blockchain Foundations, Smart Contracts and Decentralized Storage. Keep this mapping stable. The quiz runs in the browser and cannot prove completion to the contract. The instructor makes that decision. A valid record proves issuance by this registry, not accreditation or the real-world identity of a student. This contract has no external audit. No mainnet use is intended.

## Interview demo

Show a valid credential, revoke it and check the same ID. Explain the difference between a local practice record and the shared registry. Walk through the permission tests in tests/registry.js and the credential ID derived from chain, contract, wallet and course.
