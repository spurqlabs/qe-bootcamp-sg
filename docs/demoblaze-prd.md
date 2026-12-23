# Product Requirements Document: Demoblaze Online Store

|             |                                  |
| ----------- | -------------------------------- |
| **Product** | Demoblaze, "PRODUCT STORE" (web) |
| **Owner**   | Product Owner                    |
| **Version** | 1.0                              |
| **Status**  | Draft for review                 |
| **Date**    | 2026-12-22                       |

---

## 1. Background and problem

Customers who want a new phone, laptop or monitor have to wade through large marketplaces full of unrelated products,
long checkout flows and mandatory sign-ups. We want a small, focused store that sells a curated range of consumer
electronics and lets a customer go from landing on the site to a completed order in a few clicks, with no account
required.

## 2. Vision and goals

**Vision:** the simplest place to buy a phone, laptop or monitor online.

| #   | Goal                                                                        |
| --- | --------------------------------------------------------------------------- |
| G1  | Customers can find a product in under a minute using categories and paging. |
| G2  | Customers can see the price and a clear description before deciding to buy. |
| G3  | Customers can complete a purchase without creating an account.              |
| G4  | Customers can reach the store with a question or learn about the company.   |
| G5  | Customers who want an account can create one and sign in.                   |

## 3. Target users

| Persona                   | Who they are                                       | What they need                                          |
| ------------------------- | -------------------------------------------------- | ------------------------------------------------------- |
| **Guest shopper**         | A first-time visitor who wants to buy quickly      | Browse, add to cart and pay without registering         |
| **Registered shopper**    | A returning customer who prefers having an account | Sign up, log in and log out                             |
| **Customer with a query** | A visitor who is unsure or needs help              | The store's contact details and a way to send a message |

## 4. Scope

### 4.1 In scope for version 1.0

- Home page with a promotional carousel, category navigation and a paged product grid
- Three categories: Phones, Laptops, Monitors
- Product detail page with image, price and description
- Shopping cart for guests (add, view, remove, total)
- Checkout dialog and order confirmation
- Sign up and log in
- Contact form and an "About us" video
- Shared header and footer on every page

### 4.2 Out of scope for version 1.0

Search, sorting, price or brand filters, item quantities, product reviews, wishlists, order history, password reset,
discount codes, shipping options, choice of payment method, multiple currencies and languages.

## 5. User stories

| ID   | As a...              | I want to...                                                   | So that...                             |
| ---- | -------------------- | -------------------------------------------------------------- | -------------------------------------- |
| US-1 | Guest shopper        | see all products on the home page, a page at a time            | I can get a feel for the range         |
| US-2 | Guest shopper        | narrow the list to Phones, Laptops or Monitors                 | I only see what I am interested in     |
| US-3 | Guest shopper        | open a product and read its price and description              | I can decide whether to buy it         |
| US-4 | Guest shopper        | add products to a cart and see the total                       | I know what I will pay                 |
| US-5 | Guest shopper        | remove a product from my cart                                  | I can change my mind                   |
| US-6 | Guest shopper        | enter my details and pay without an account                    | I can buy quickly                      |
| US-7 | Prospective customer | read the store address, phone and email, and message the store | I can get help before buying           |
| US-8 | Prospective customer | watch a short video about the company                          | I can decide whether I trust the store |
| US-9 | Registered shopper   | create an account and log in                                   | I have an identity on the site         |

## 6. Functional requirements

### FR-1 Home page

| ID     | Requirement                                                                                                           |
| ------ | --------------------------------------------------------------------------------------------------------------------- |
| FR-1.1 | The browser tab title is **"STORE"**.                                                                                 |
| FR-1.2 | A promotional carousel with three slides is shown at the top, with Previous and Next controls.                        |
| FR-1.3 | A category list headed **"CATEGORIES"** offers the links **Phones**, **Laptops** and **Monitors**.                    |
| FR-1.4 | A product grid shows, for each product, its image, name (linking to the product page), price and a short description. |
| FR-1.5 | The shared header and footer (section 6.10) are shown.                                                                |

### FR-2 Product listing and paging

| ID     | Requirement                                                                                 |
| ------ | ------------------------------------------------------------------------------------------- |
| FR-2.1 | With no category chosen, the grid shows **9 products per page**.                            |
| FR-2.2 | **Next** shows the following page of products and **Previous** returns to the earlier page. |
| FR-2.3 | With the launch catalogue (section 7), the listing is 2 pages: 9 products, then 6.          |

### FR-3 Category filter

| ID     | Requirement                                                                    |
| ------ | ------------------------------------------------------------------------------ |
| FR-3.1 | Choosing a category replaces the grid with only the products in that category. |
| FR-3.2 | The change happens on the same page, without a full page reload.               |
| FR-3.3 | The launch catalogue yields 7 Phones, 6 Laptops and 2 Monitors.                |

### FR-4 Product detail

| ID     | Requirement                                                                                                      |
| ------ | ---------------------------------------------------------------------------------------------------------------- |
| FR-4.1 | Each product has its own page showing the product image, name, price and a "Product description".                |
| FR-4.2 | The price is shown in US dollars with the note **"\*includes tax"**.                                             |
| FR-4.3 | An **Add to cart** button adds the product to the customer's cart and confirms with the message "Product added". |
| FR-4.4 | After adding, the customer stays on the product page and can keep shopping.                                      |

### FR-5 Shopping cart

| ID     | Requirement                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------------ |
| FR-5.1 | The cart page lists the added products in a table with the columns **Pic, Title, Price** and a remove column.            |
| FR-5.2 | Each product occupies one row with its picture, title, price and a **Delete** link. Quantities are not supported in 1.0. |
| FR-5.3 | A **Total** shows the sum of the prices and is empty when the cart is empty.                                             |
| FR-5.4 | **Delete** removes the product from the cart immediately and updates the total.                                          |
| FR-5.5 | A guest's cart is kept for them in their browser, so no login is needed to have a cart.                                  |
| FR-5.6 | A **Place Order** button starts checkout.                                                                                |

### FR-6 Checkout

The **Place order** dialog shows the order total and collects the customer's details.

| Field       | Required | Description       |
| ----------- | -------- | ----------------- |
| Name        | Yes      | Customer's name   |
| Country     | No       | Delivery country  |
| City        | No       | Delivery city     |
| Credit card | Yes      | Card number       |
| Month       | No       | Card expiry month |
| Year        | No       | Card expiry year  |

| ID     | Requirement                                                                                                                                        |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-6.1 | The dialog has **Purchase** and **Close** buttons.                                                                                                 |
| FR-6.2 | If Name or Credit card is empty, the order is not placed and the message **"Please fill out Name and Creditcard."** is shown.                      |
| FR-6.3 | On a valid purchase, a confirmation headed **"Thank you for your purchase!"** shows the order Id, amount in USD, card number, name and order date. |
| FR-6.4 | The order date shown is the date the order was placed.                                                                                             |
| FR-6.5 | Choosing **OK** on the confirmation takes the customer back to the home page.                                                                      |
| FR-6.6 | After a successful purchase the customer's cart is empty.                                                                                          |

### FR-7 Log in

| ID     | Requirement                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------- |
| FR-7.1 | **Log in** in the header opens a dialog with Username, Password (masked), **Log in** and **Close**. |
| FR-7.2 | If either field is empty, the message **"Please fill out Username and Password."** is shown.        |
| FR-7.3 | If the username does not exist, the message **"User does not exist."** is shown.                    |
| FR-7.4 | A correct username and password signs the customer in, and a **Log out** option becomes available.  |
| FR-7.5 | A signed-in customer can log out and is returned to the signed-out state.                           |

### FR-8 Sign up

| ID     | Requirement                                                                                   |
| ------ | --------------------------------------------------------------------------------------------- |
| FR-8.1 | **Sign up** in the header opens a dialog with Username, Password, **Sign up** and **Close**.  |
| FR-8.2 | If either field is empty, the message **"Please fill out Username and Password."** is shown.  |
| FR-8.3 | A valid new username and password creates the account, and the customer is told it succeeded. |
| FR-8.4 | A username that is already taken is rejected with a message.                                  |

### FR-9 Contact and About us

| ID     | Requirement                                                                                                                       |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| FR-9.1 | **Contact** opens a **"New message"** dialog with Contact Email, Contact Name and Message fields, **Send message** and **Close**. |
| FR-9.2 | Sending a message tells the customer it was sent.                                                                                 |
| FR-9.3 | **About us** opens a dialog with a company video the customer can play, pause, mute, view full screen and close.                  |

### 6.10 Shared header and footer (all pages)

- **Header:** the **"PRODUCT STORE"** logo (links to Home), **Home**, **Contact**, **About us**, **Cart**, **Log in**,
  **Sign up**, and **Log out** once signed in.
- **Footer:** an "About Us" statement, "Get in Touch" details (address 2390 El Camino Real, phone +440 123456, email
  demo@blazemeter.com) and a "Copyright © Product Store" line.

## 7. Launch catalogue

15 products at launch. All prices are in US dollars and include tax.

| Category     | Products                                                                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phones**   | Samsung galaxy s6 ($360), Nokia lumia 1520 ($820), Nexus 6 ($650), Samsung galaxy s7 ($800), Iphone 6 32gb ($790), Sony xperia z5 ($320), HTC One M9 ($700) |
| **Laptops**  | Sony vaio i5 ($790), Sony vaio i7 ($790), MacBook air ($700), Dell i7 8gb ($700), 2017 Dell 15.6 Inch ($700), MacBook Pro ($1100)                           |
| **Monitors** | Apple monitor 24 ($400), ASUS Full HD ($230)                                                                                                                |

Each product has an image, a name, a price and a description supplied by the merchandising team.

## 8. Customer messages

All customer-facing messages are fixed text so that support and training material can quote them.

| When                                           | Message                                |
| ---------------------------------------------- | -------------------------------------- |
| Product added to cart                          | Product added                          |
| Checkout submitted without Name or Credit card | Please fill out Name and Creditcard.   |
| Log in submitted with an empty field           | Please fill out Username and Password. |
| Log in with an unknown username                | User does not exist.                   |
| Sign up submitted with an empty field          | Please fill out Username and Password. |
| Purchase completed                             | Thank you for your purchase!           |

## 9. Non-functional requirements

| Area              | Requirement                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Performance**   | The home page, product pages and cart show their content within 3 seconds on a normal broadband connection.       |
| **Availability**  | The store is available 24 hours a day, with a target of 99.5% monthly uptime.                                     |
| **Compatibility** | Works on the current versions of Chrome, Edge, Firefox and Safari on desktop.                                     |
| **Security**      | All traffic is over HTTPS. Passwords are never shown on screen. Card details are used only to complete the order. |
| **Accessibility** | Navigation, forms and dialogs can be used with a keyboard and have meaningful labels.                             |
| **Localisation**  | English and US dollars only in 1.0.                                                                               |
| **Architecture**  | Pages are rendered in the browser and get catalogue, cart and account data from a backend service.                |

## 10. Success metrics

Proposed targets for the first three months after launch, to be agreed with stakeholders.

| Metric                                         | Target      |
| ---------------------------------------------- | ----------- |
| Visitors who view at least one product page    | 60% or more |
| Visitors who add a product to the cart         | 15% or more |
| Carts that reach a completed order             | 40% or more |
| Median time from landing to order confirmation | Under 3 min |
| Checkout attempts blocked by validation        | Under 10%   |

## 11. Assumptions and dependencies

- Merchandising supplies product images, names, prices and descriptions before launch.
- A backend service provides the catalogue, cart, sign-in and order processing.
- Orders are recorded for the store, and fulfilment is handled outside this product.
- Browser alerts or dialogs are acceptable for short confirmations and errors in 1.0.

## 12. Release plan

| Milestone | Content                                                           |
| --------- | ----------------------------------------------------------------- |
| **1.0**   | Everything in section 6 with the launch catalogue in section 7    |
| **1.1**   | Search and sorting by price                                       |
| **1.2**   | Item quantities, order history and password reset                 |
| **Later** | Reviews, wishlists, discount codes, more languages and currencies |

## 13. Open questions

1. Which payment provider will process cards, and what card checks (format, expiry) are required?
2. Should the order confirmation show the full card number, or only the last four digits?
3. What are the exact rules for usernames and passwords?
4. Should a signed-in customer's cart be linked to their account?
5. Who owns the content of the "About us" video and the contact inbox?
