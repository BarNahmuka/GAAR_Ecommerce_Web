# Project Overview

This project is a complete e-commerce solution with a Node.js and Express backend and a React frontend. <br />
It manages user accounts, product listings, shopping carts, orders, and payments via Stripe.  <br />
The frontend is built for a smooth user experience with a modular component structure and custom CSS.  <br />

## Features

User Management: Registration, login, profile updates, and password management. <br />
Product Catalog: CRUD operations with filtering, and detailed views for individual products. <br />
Shopping Cart and Checkout: Add/remove items, adjust quantities, and proceed to checkout with Stripe.  <br />
Order Tracking: View order history and individual order details. <br />

## Key Frontend Components

Home: Landing page with introductory information. <br />
Login and Register: User authentication and account creation. <br />
ForgotPassword and ResetPassword: Password recovery and reset functionality. <br />
ProductDetail: Detailed view of individual products. <br />
Cart: Manages items added to the user's shopping cart. <br />
MyOrders: Shows the user’s order history. <br />
ProductsByCategory: Displays products filtered by category. <br />
Navbar, Footer, and Sidebar: Navigation elements. <br />

## Authentication and Permissions

Login returns a signed JWT, and the client sends it in the `Authorization: Bearer` header. <br />
The server verifies the token on every private route (`backend/Middleware/auth.js`). <br />
Users can only access their own details, cart and orders. <br />
Only users with the `admin` role can add, edit, delete or import products. The role is set in the database (`role: "admin"`). <br />

## Setup

Create a `config.env` file in the project root. It is ignored by Git: <br />

```
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=1h
STRIPE_SECRET_KEY=
EMAIL_USERNAME=
EMAIL_PASSWORD=
CLIENT_URL=http://localhost:3000
```

Then run `npm install` and `npm run dev`. <br />
