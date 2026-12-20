# Shree's CleanX website

A static five-page site: no build step and no server code. Open `index.html` in a browser, or upload the whole folder to any static host (Netlify, GitHub Pages, Hostinger, cPanel and so on).

```
index.html         Home: hero with the Google rating, soap range with prices, a face, hair and body care section (one card each for face and skin care, hair care, body care and juices, listing each product with its price), welcome, what makes us different, founder note, ratings from Google, Justdial and magicpin, testimonials, and a link to the customer videos on the gallery page
products.html      Links to five categories at the top, which stay in view under the header while you scroll and mark the category you are looking at, then: Bathing bars (all 12, with skin-type buttons that also stay in view while you browse the bars), Face and skin care (8), Hair care (3), Body care (3) and Juices (3: Aloe Vera Ras, Amla Ras and Neem Karela Jamun Ras, each ₹400 for 500 ml). Each product has a photo, price, benefits, ingredients where known, how-to-use tips where known, "Order on WhatsApp" and "Add to my order"
about.html         Story, mission, core values, founder's full message
gallery.html       Two customer videos and four adverts (play with sound when tapped), photos of all twelve soaps and their boxes, and a silent ingredients video that plays on a loop while it is on screen
contact.html       Contact details, enquiry form, business partner section
css/styles.css     All styling
js/site.js         Menu, WhatsApp links, the order list, product filter, enquiry form, the gallery's looping video
assets/            The full logo (logo.jpg), the small header logo (logo-header.png), browser tab icons (favicon-32.png, icon-192.jpg, apple-touch-icon.png) and the founder’s photo (founder.jpg, 800 × 1000 px)
assets/products/   Square product photos, 800 × 800 px
assets/soaps/      Gallery photos of the twelve soaps and their boxes, 640 × 640 px
assets/tray/       The soap bars on the home page and at the top of the products and about pages, each cut out of its photo (WebP with a see-through background, 480 px on the long side)
assets/videos/     Gallery videos (MP4, mostly upright phone video) and a still frame for each (same name, .jpg), shown before a video plays
```

## Things you may want to change

- **Prices.** Each price appears twice: on `products.html` (the `₹` line under the product's name, and in the `data-order` text of its WhatsApp button) and on `index.html` (under each product's name, in the soap range and in the Face, hair and body care cards). Keep the `data-order` text in the form `Name (75 g, ₹80)`: the order list reads each item's name, size and price from it.
- **Sizes and photos.** Sizes and prices come from your price list, and the photos show the same sizes: Herbal Hair Serum 100 ml, Aloe Vera Gel 50 g, Under Eye Gel 50 g, Sun Shield Sunscreen 50 g, the three juices 500 ml, and the face packs in 30 g boxes. Where the price list gave ml but the pack says g (Under Eye Gel, Softening Foot Cream, Sun Shield Sunscreen), the site follows the pack.
- **A new product without a photo yet.** Every product has a photo now. If you add one before its photo is ready, use `<div class="product-media product-media--plain" aria-hidden="true"><svg><use href="#i-leaf"/></svg><span>Product name</span><small>Size</small></div>` in place of the photo: it shows a plain tile with the name. When the photo arrives, save it as a square image in `assets/products/` and swap the tile for `<div class="product-media"><img src="assets/products/your-photo.jpg" width="800" height="800" loading="lazy" alt="…"></div>`, as the other products have.
- **Categories.** Products are grouped into the sections `bathing-bars`, `face-care`, `hair-care`, `body-care` and `juices` on `products.html`. To add a product, copy a whole `<article class="product">` in its section, give it a new `id` and photo, and update the number next to that category in the links at the top of the page and in the matching card on `index.html`.
- **Ingredients.** The soap, face pack and ubtan ingredient lists and the soap descriptions come from the Premium Product Catalog. The face wash and foot cream lists come from their packaging. Charcoal Detox uses the list printed on its box, because the catalogue asks for its final list to be confirmed. For Golden Diva, Masoor Magic, Rice Right, Charcoal Detox, Papaya Glow and Multani Cool, the "Why you’ll love it" lists also include the features printed on their boxes, where the list did not already say the same thing. The other six boxes’ description and features panels have not been photographed yet; their points can be added the same way. As the catalogue says, check every list against the final production batch and packaging.
- **Ratings.** The Google (4.9 from 57 reviews), Justdial (4.8 from 50+ ratings) and magicpin (4.9 from 20+ reviews) figures are typed into `index.html`, once in the ratings row above the testimonials and once for Google under the hero. The counts are written as "50+" and "20+" so they stay true as reviews come in: change only the score, and raise a count when it passes the next ten (for example to "60+"). The star fill follows the number in each `style="--score: 4.9"`.
- **Delivery and payment.** "We deliver across India. Courier charges are extra. Pay by UPI." appears in the green strip at the top of every page (phones show a shorter wording, "All-India delivery, courier extra. Pay by UPI."), under each product's order buttons on `products.html`, in the order list, and in the contact details on `contact.html`. The WhatsApp messages and the order list also ask you to confirm the courier charge (in `js/site.js` and the order panel). If this changes, for example to add fixed courier charges or delivery times, search all four pages for "across India". When cash on delivery starts, add it to the same lines and to `paymentAccepted` in the `<script type="application/ld+json">` block of each page.
- **How to use and care.** The tips sit under each product on `products.html`, in its "How to use and care" section. Every bathing bar has the same tips; Coffee Craze (a scrub), Herbal Crown (hair) and the Winter Night Cream have their own. The three face packs share the steps printed on their posters; the Body Ubtan says to mix it fresh with water and use it weekly, and its other two steps (leave it on damp skin for a few minutes, rub it off gently as you rinse) are general ones. The face wash and foot cream steps are the ones printed on their packaging; the other new products have no steps yet. Edit any of them in `products.html`.
- **Gallery videos.** Upright phone videos work best. To add one, put the MP4 and a still frame from it (same name, `.jpg`) in `assets/videos/`, then copy one of the video blocks in `gallery.html` and change the file names, caption and length. The ingredients video has had its sound removed, so it can play on its own without sound. The four adverts were made with AI tools, and the tools’ small marks in the corners have been removed; the Rice Right close-up has also had its black bars cut off. Get permission from anyone who appears in a video before you add it.
- **Product photos.** Every product uses a square photo from `assets/products/` (800 × 800 px). To change one, save the new photo under the same name.
- **Soap bars on the home page.** All twelve bars there are pictures with the background cut away, in `assets/tray/`. The three bars at the top of `products.html` and of `about.html` use the same pictures. To change one, cut the bar out of its photo onto a see-through background and save it over the old file, 480 px on the long side.
- **Soap photos on the gallery page.** Each of the twelve soaps there has three square photos in `assets/soaps/` (640 × 640 px): the bar, the box, and the box with the bar. Multani Cool has no photo of the bar on its own yet, so its third photo is a second one of the bar with its box, showing the box’s description and features. Each soap’s card on the products page links to its photos. To add a photo, save it at that size and copy one of the photo lines in `gallery.html`.
- **Enquiry form.** With no server, "Send enquiry" shows a "Send on WhatsApp" button with the enquiry already written out, addressed to +91 73025 62455. To receive enquiries by email instead, create a free form endpoint (for example at formspree.io or web3forms.com) and paste its URL into `enquiryEndpoint` at the top of `js/site.js`.
- **Phone, WhatsApp, email.** The WhatsApp number is set once in `js/site.js` (`whatsapp`). Phone and email also appear as text in each page's footer and on `contact.html`.
- **Fonts** load from Google Fonts (Marcellus, Mukta, Baloo 2, Gelasio), so they need an internet connection.

## Ordering several items at once

Each product has two buttons. "Order on WhatsApp" sends a message for one of that item, in the same form as the list below (for example "• 1 × ₹80 each [Golden Diva Bar (75 g)] – ₹80"). "Add to my order" puts it on a list, shown in a bar along the bottom of every page with the number of items and the total at MRP. "View your order" opens the list, where quantities can be changed, and "Send order" opens WhatsApp with the whole list written out, each line giving the price of one and the line total:

```
Hello Shree's CleanX, I would like to order:
• 2 × ₹80 each [Golden Diva Bar (75 g)] – ₹160
• 1 × ₹300 each [Winter Night Cream (30 g)] – ₹300
Total at MRP: ₹460, plus courier charges
Please confirm availability and the courier charge.
```

The list is kept only while the browser tab is open. Nothing is sent anywhere until the visitor presses Send in WhatsApp, and the site takes no payments.

On phones, a round WhatsApp button stays in the bottom corner of every page. It steps aside while the order bar is showing.
