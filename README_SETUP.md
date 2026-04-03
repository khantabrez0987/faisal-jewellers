# Radimade Jewelry - E-commerce Website

A modern, fully-functional e-commerce website for Radimade Jewelry built with Next.js, TypeScript, Tailwind CSS, and Zustand for state management.

## 🎨 Features

✅ **Product Catalog** - Browse and filter jewelry by category
✅ **Shopping Cart** - Add/remove items and manage quantities
✅ **Checkout** - Multi-step checkout process
✅ **Contact Form** - Customer inquiries and messages
✅ **Responsive Design** - Works perfectly on desktop, tablet, and mobile
✅ **State Management** - Persistent cart using Zustand
✅ **TypeScript** - Type-safe development
✅ **API Routes** - Backend endpoints for products and contact

## 📁 Project Structure

```
jew/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── contact/route.ts    # Contact form API
│   │   │   └── products/route.ts   # Products API
│   │   ├── products/page.tsx       # Products listing page
│   │   ├── cart/page.tsx           # Shopping cart page
│   │   ├── checkout/page.tsx       # Checkout page
│   │   ├── contact/page.tsx        # Contact page
│   │   ├── layout.tsx              # Root layout
│   │   ├── page.tsx                # Home page
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   ├── Navigation.tsx          # Navigation bar
│   │   ├── ProductCard.tsx         # Product card component
│   │   ├── ProductGrid.tsx         # Product grid layout
│   │   ├── CartList.tsx            # Cart items list
│   │   ├── CartSummary.tsx         # Order summary
│   │   └── ContactForm.tsx         # Contact form
│   ├── lib/
│   │   ├── mockProducts.ts         # Sample products data
│   │   └── cartStore.ts            # Zustand cart store
│   ├── types/
│   │   └── index.ts                # TypeScript interfaces
│   └── hooks/                      # Custom React hooks (ready for expansion)
├── public/                         # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── .env.local                      # Environment variables

```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

```bash
# Navigate to the project directory
cd jew

# Install dependencies
npm install

# Run development server
npm run dev
```

The website will be available at `http://localhost:3000`

## 🔧 Configuration

### Environment Variables

Edit `.env.local` to configure:

```env
# Stripe Payment (optional - for future payment integration)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
STRIPE_SECRET_KEY=sk_test_your_key_here

# Email Configuration (for contact form notifications)
NEXT_PUBLIC_SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Store Information
NEXT_PUBLIC_STORE_NAME=Radimade Jewelry
NEXT_PUBLIC_STORE_EMAIL=info@radimade.com
```

## 📝 Available Scripts

```bash
# Development server (with hot reload)
npm run dev

# Production build
npm run build

# Start production server
npm start

# Run ESLint
npm run lint
```

## 🛍️ Product Management

Products are currently stored in `/src/lib/mockProducts.ts`. To update products:

1. Edit the `mockProducts.ts` file
2. Add/modify product objects with the `Product` interface:

```typescript
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;        // Full URL or public path
  category: string;
  inStock: boolean;
  rating: number;
  reviews: number;
}
```

## 🛒 Cart Management

The cart uses Zustand for state management. Key features:
- Items persist during the session
- Add/remove/update quantities
- Calculate totals with tax and shipping
- Clear cart after checkout

Cart store methods:
- `addItem(item)` - Add item to cart
- `removeItem(productId)` - Remove item from cart
- `updateQuantity(productId, quantity)` - Update item quantity
- `getTotalPrice()` - Get subtotal
- `getTotalItems()` - Get item count
- `clearCart()` - Clear entire cart

## 📧 Contact Form

The contact form is located at `/contact` and submits to the `/api/contact` endpoint. Currently, it logs submissions to the console. To enable email notifications:

1. Use a service like:
   - SendGrid
   - Mailgun
   - AWS SES
   - Resend
   - NodeMailer

2. Update `/src/app/api/contact/route.ts` with email sending logic

## 🎨 Customization

### Colors & Branding

Edit Tailwind classes throughout the components:
- Primary color: `purple-600` (can be changed to your brand color)
- Secondary color: `pink-600`

### Store Information

Update these files with your business details:
- [src/app/layout.tsx](src/app/layout.tsx) - Footer information
- [.env.local](.env.local) - Store name and email
- [src/components/Navigation.tsx](src/components/Navigation.tsx) - Logo and branding

## 📱 Pages Overview

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Landing page with featured products |
| Shop | `/products` | Full product catalog with filters |
| Cart | `/cart` | Shopping cart management |
| Checkout | `/checkout` | Order placement and payment |
| Contact | `/contact` | Customer contact form |

## 🔐 Security Notes

- Store sensitive credentials in `.env.local` (never commit this file)
- Validate all form inputs on the server side
- Use HTTPS in production
- Implement proper authentication for admin features (recommended)

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Login to Vercel CLI
npx vercel login

# Deploy
npx vercel
```

### Other Hosts

The project can be deployed to any Node.js hosting:
- Netlify
- Railway
- Render
- AWS Amplify
- DigitalOcean

## 📦 Future Enhancements

- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User authentication (NextAuth.js)
- [ ] Stripe payment processing
- [ ] Product search functionality
- [ ] Admin dashboard
- [ ] Order tracking
- [ ] Product reviews and ratings
- [ ] Wishlist feature
- [ ] Email notifications
- [ ] Analytics integration

## 🐛 Troubleshooting

### Port 3000 already in use
```bash
npm run dev -- -p 3001
```

### Build errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### TypeScript errors
```bash
# Run type check
npx tsc --noEmit
```

## 📞 Support

For questions or support:
- Email: info@radimade.com
- Phone: (555) 123-4567

## 📄 License

This project is created for Radimade Jewelry.

---

**Last Updated:** April 2, 2026
