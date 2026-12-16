# ShopSphere

ShopSphere is a full-stack e-commerce web application developed using the MERN stack. It allows users to browse products, view product details, search and filter products, manage their shopping cart, and create an account.

**Live Demo:** https://shop-sphere-kohl.vercel.app/

## Features

- Browse products with images and descriptions.
- View detailed product information.
- Search products by name.
- Filter products by category.
- Sort and paginate product listings.
- Add products to the shopping cart.
- Increase or decrease product quantities.
- Remove items from the cart.
- Maintain cart data after refreshing the page.
- User registration and login.
- JWT-based authentication.
- Responsive interface for desktop and mobile devices.

## Technologies Used

**Frontend**
- React
- Vite
- Tailwind CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens
- bcrypt

**Deployment**
- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas (Database)

## Project Structure

```text
ShopSphere/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── README.md
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account

### Clone the Repository

```bash
git clone https://github.com/Ananyarastogi09/ShopSphere.git
cd ShopSphere
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and add the required environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d
FRONTEND_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite.

## Deployment

The application is deployed using the following services:

- Frontend: https://shop-sphere-kohl.vercel.app/
- Backend: https://shopsphere-qu71.onrender.com
- Database: MongoDB Atlas

## Developer

**Ananya Rastogi**

GitHub: [Ananyarastogi09](https://github.com/Ananyarastogi09)

LinkedIn: [Ananya Rastogi](https://www.linkedin.com/in/ananya-rastogi-94156840b/)

---

This project was developed to gain practical experience with full-stack web development, REST APIs, database management, authentication, and application deployment.