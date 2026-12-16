# ShopSphere - Full-Stack E-Commerce Platform

ShopSphere is a full-stack e-commerce web application built to provide a seamless online shopping experience. The project focuses on secure user authentication, product management, product discovery, and shopping cart functionality.

**Project Status:** In Progress

## Features

### Implemented
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Role-based authorization for users and admins
- Product creation, retrieval, updating, and soft deletion
- Product search by name, brand, and description
- Category filtering
- Price range filtering
- Pagination
- MongoDB database integration
- Protected admin product management routes

### In Development
- Responsive React frontend
- Product listing and product details pages
- Shopping cart functionality
- Order management
- Checkout workflow
- Admin dashboard

## Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### Development Tools
- Git and GitHub
- Postman
- Visual Studio Code

## Project Structure

```text
ShopSphere/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── app.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   │
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ShopSphere
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=15m

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=7d
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate an existing user |

### Products

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/products` | Retrieve all active products | Public |
| GET | `/api/products/:id` | Retrieve a product by ID | Public |
| POST | `/api/products` | Create a new product | Admin |
| PUT | `/api/products/:id` | Update product details | Admin |
| DELETE | `/api/products/:id` | Deactivate a product | Admin |

### Product Query Parameters

The product listing endpoint supports the following query parameters:

- `search` - Search by product name, brand, or description
- `category` - Filter products by category
- `minPrice` - Set the minimum price
- `maxPrice` - Set the maximum price
- `page` - Specify the page number
- `limit` - Set the number of products per page

Example:

```text
/api/products?search=headphones&category=Electronics&page=1&limit=10
```

## Security

- Passwords are hashed using bcrypt.
- JWT-based authentication is implemented.
- Protected routes verify access tokens.
- Admin-only operations use role-based authorization.
- Sensitive configuration is stored in environment variables.

## API Testing

Backend APIs are tested using Postman. Testing includes authentication, product operations, search, filtering, pagination, and access control.

## Future Improvements

- Order placement and order history
- Admin dashboard
- Product reviews and ratings
- Wishlist functionality
- Payment gateway integration
- Deployment and production optimization

## Author

**Your Name**

GitHub: [Your GitHub Profile](https://github.com/YOUR_GITHUB_USERNAME)

---

This project is being developed as part of my full-stack web development learning journey.