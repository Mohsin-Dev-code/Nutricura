NutriCura | Storefront and admin dashboard

LOCAL SETUP
Extract the entire folder. Install Node.js 24 or newer.
Open a terminal in the folder containing package.json and run
npm start
Visit http://127.0.0.1:4173/ and http://127.0.0.1:4173/admin.html
Run npm test for isolated checks. No package download is needed.

Local development simulates the owner on loopback. Do not expose local.js
to a network or use it in production. Local data is in greenroots.sqlite.
It is independent of your hosted site. Do not share your database or
commit customer data. Run the server instead of opening HTML directly.

STORE OPERATIONS
Open Admin in the footer. Products lets you add and edit items, choose
from 12 photos, change PKR prices for all weights, feature a best seller
or uncheck Available in shop to hide an item without losing its history.
Orders shows new COD orders. Expand Order details for the address, phone,
items and delivery charge. Changing a status saves it immediately.
Use Refresh to see new orders. Delivered value includes delivery fees.
Arrange packing, delivery and cash collection yourself. No courier or
payment service is connected. Replace sample contacts, reviews, photos
and product claims before offering the shop to customers.

SOURCE
public/ contains eight HTML pages, css/, js/, images/ and vendor/.
public/js/products.js holds starter prices and products. The server
combines these defaults with database edits when serving this script.
public/js/three-scene.js contains procedural Three.js models, photo
fallback, drag and keyboard rotation, tilt, reveals and cart animation.
Three.js 0.160.1 and its license are bundled. Enable hardware acceleration
for WebGL. Reduced motion disables automatic movement.
worker/index.js handles the hosted API, order validation and admin checks.
drizzle/ holds the SQL migrations. database.js adapts SQLite for local use.
build.js packages the web assets and Worker. npm run build builds production.
The production Worker requires a D1 binding named DB and a trusted Sites
gateway that sets authenticated identity headers. Never trust headers
supplied directly by visitors. The owner hash in worker/index.js is the
SHA-256 hex digest of the signed-in owner's lowercase email. Change this
for a different owner. Hosted project identity and live records are omitted.
