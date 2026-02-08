# Personal Blog Platform
## Author

Shynar Balgatay
SE-2439

## Project Overview

This project is a personal blog platform built with Node.js, Express.js, and MongoDB. It allows users to:
- Register and login with secure JWT authentication
- Create, read, update, and delete blog posts
- View tech news from external API
- Manage user profiles

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (JSON Web Tokens), bcrypt
- **Validation:** Joi
- **External API:** NewsAPI
- **Frontend:** HTML, CSS, Bootstrap 5, vanilla JavaScript

## Project Structure

```
project/
├── config/
│   └── db.js                 # Database connection
├── controllers/
│   ├── authController.js     # Authentication logic
│   ├── userController.js     # User profile logic
│   ├── postController.js     # Post CRUD logic
│   └── newsController.js     # External API integration
├── middleware/
│   ├── authMiddleware.js     # JWT verification
│   ├── errorMiddleware.js    # Global error handler
│   ├── validateMiddleware.js # Input validation
│   └── asyncHandler.js       # Async error wrapper
├── models/
│   ├── User.js               # User schema
│   └── Post.js               # Post schema
├── routes/
│   ├── authRoutes.js         # Auth routes
│   ├── userRoutes.js         # User routes
│   ├── postRoutes.js         # Post routes
│   └── newsRoutes.js         # News routes
├── public/                   # Frontend files
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── post.html
│   ├── view.html
│   ├── profile.html
│   ├── css/styles.css
│   └── js/app.js
├── .env                      # Environment variables
├── .gitignore
├── screenshots/ 
├── package.json
├── server.js                 # Entry point
├── app.js                    # Express app setup
└── README.md                 # This file
```

## Setup and Installation

### Prerequisites
- Node.js
- MongoDB (local or Atlas)
- NewsAPI key (free at https://newsapi.org)

### Installation Steps

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd personal-blog
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/blog
JWT_SECRET=your_super_secret_key_here
NEWS_API_KEY=your_newsapi_key_here
```

4. **Start the server**
```bash
npm start
```

5. **Open in browser**
```
http://localhost:5000
```

## API Documentation

### Authentication Routes (Public)

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| POST | /api/auth/register | Register new user | `{ username, email, password }` |
| POST | /api/auth/login | Login user | `{ email, password }` |

![Register new user](screenshots/image-8.png)
![Login user](screenshots/image-9.png)

### User Routes (Private)

| Method | Endpoint | Description | Headers |
|--------|----------|-------------|---------|
| GET | /api/users/profile | Get current user profile | `Authorization: Bearer <token>` |
| PUT | /api/users/profile | Update user profile | `Authorization: Bearer <token>` |

![Get current user profile](screenshots/image-6.png)
![Update user profile](screenshots/image-7.png)

### Post Routes

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/posts | Public | Get all posts |
| GET | /api/posts/:id | Public | Get single post by ID |
| POST | /api/posts | Private | Create new post |
| PUT | /api/posts/:id | Private | Update own post |
| DELETE | /api/posts/:id | Private | Delete own post |

![Get all posts](screenshots/image-1.png)
![Get single post by ID](screenshots/image-2.png)
![Create new post](screenshots/image-3.png)
![Update own post](screenshots/image-4.png)
![Delete own post](screenshots/image-5.png)

**Create/Update Post Body:**
```json
{
  "title": "Post Title",
  "content": "Post content here...",
  "category": "tech|travel|food|lifestyle",
  "imageUrl": "https://example.com/image.jpg"
}
```

### News Routes (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/news/tech | Get top 5 tech news headlines |

![Get top 5 tech news headlines](screenshots/image.png)

## Error Handling

All errors are handled by centralized error middleware in `middleware/errorMiddleware.js`:

| Status Code | Error Type | Description |
|-------------|------------|-------------|
| 400 | Bad Request | Validation error, duplicate data, invalid credentials |
| 401 | Unauthorized | Missing or invalid JWT token |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

**Error Response Format:**
```json
{
  "msg": "Error message description"
}
```

## Security Features

- Password hashing with bcrypt (salt rounds: 10)
- JWT authentication with 1-hour expiration
- Protected routes with auth middleware
- Input validation with Joi
- CORS enabled
- MongoDB injection protection via Mongoose

## External API Integration

**NewsAPI** - Fetches top technology headlines
- Endpoint: `https://newsapi.org/v2/top-headlines`
- Category: technology
- Results: 5 articles

## Validation Rules

**Register:**
- username: min 3 characters, required
- email: valid email format, required
- password: min 6 characters, required

**Login:**
- email: valid email format, required
- password: required

**Post:**
- title: min 3 characters, required
- content: min 10 characters, required
- category: enum ['tech', 'travel', 'food', 'lifestyle'], required
- imageUrl: valid URL, optional

## Deployment

### Render.com
1. Push code to GitHub
2. Connect repository on Render
3. Add environment variables in dashboard
4. Build Command: `npm install`
5. Start Command: `npm start`

### Environment Variables for Production
```
PORT=5000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/blog
JWT_SECRET=your_production_secret
NEWS_API_KEY=your_api_key
```
