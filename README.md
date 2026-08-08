# Pizza Yard — GitHub Pages Pizza Ordering Website

Pizza Yard is a static, mobile-friendly pizza ordering site for Ti Rocher, Castries, Saint Lucia.

## Current menu/pricing

- 12" pizza with 1 topping: $20
- 12" pizza with 2 toppings: $25
- Each topping after the first 2: +$3
- Available toppings:
  - Corn
  - Pepperoni
  - Mushroom
  - Tuna
  - Bacon
  - Ham
  - Bell Peppers
  - Sausage
- Delivery: available for orders of 3 boxes and up
- Delivery fee: $5
- Location: Ti Rocher, Castries, Saint Lucia
- Order phones: 7121777, 4603191, 5187562

## Files

- `index.html` — page structure and order form
- `style.css` — responsive design
- `script.js` — pizza builder, pricing, validation, and Formspree submission

## Email setup

This project uses Formspree so it works on GitHub Pages without PHP, Node.js, or a private server.

1. Create an account at https://formspree.io/
2. Create a form.
3. Set the form's notification/destination email to the Pizza Yard business email.
4. Copy the Formspree endpoint, such as `https://formspree.io/f/xxxxxxxx`.
5. Open `script.js`.
6. Find:

   `endpoint: "YOUR_EMAIL_SERVICE_ENDPOINT"`

7. Replace the placeholder with your real Formspree endpoint.

Do not put an email password, SMTP password, or private API secret in `script.js`.

## Automatic order flow

Customer → Pizza Yard website → Formspree → Pizza Yard business email.

The customer stays on the website. The site does not open WhatsApp, SMS, or the customer's email app.

## GitHub Pages

Upload `index.html`, `style.css`, `script.js`, and optionally `README.md` to the repository root.

Then use:

Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.

## Test checklist

- [ ] 1 topping = $20
- [ ] 2 toppings = $25
- [ ] 3 toppings = $28
- [ ] 4 toppings = $31
- [ ] Quantity multiplies the pizza subtotal
- [ ] Pickup works
- [ ] Delivery requires at least 3 boxes
- [ ] Delivery for 3+ boxes adds exactly $5
- [ ] Delivery address is required
- [ ] Invalid email is rejected
- [ ] Invalid/short phone is rejected
- [ ] Formspree receives the complete order
- [ ] Business email receives the order
- [ ] Customer stays on the website
- [ ] Confirmation modal shows the correct total
- [ ] Failed submission keeps the entered order
