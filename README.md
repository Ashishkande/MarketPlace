# Marketplace - Full-Stack Second-Hand Trading Platform

A modern, scalable, and production-ready full-stack second-hand marketplace web application similar to OLX, where users can buy and sell used products.

## 🚀 Features

### User Features
- **User Authentication**: Secure JWT-based registration and login system
- **Product Browsing**: Dynamic feed of recently listed products with advanced search and filtering
- **Product Details**: Detailed product pages with image galleries, seller information, and contact options
- **Sell Products**: Easy product listing with multiple image uploads and drag-and-drop functionality
- **Real-time Chat**: WebSocket-based instant messaging between buyers and sellers
- **Wishlist**: Save favorite products for later
- **User Dashboard**: Manage listings, track inquiries, and update profile
- **Location-Based Discovery**: Browse products by city and nearby areas

### AI-Powered Features
- **Auto-Generated Content**: AI suggests titles, descriptions, categories, and prices from product images
- **Image Quality Assessment**: Automatic detection of blurry, dark, or low-quality images
- **Personalized Recommendations**: AI-powered product suggestions based on user activity

### Admin Features
- **Admin Dashboard**: Comprehensive analytics and platform insights
- **User Management**: Verify users, manage accounts, and handle suspensions
- **Content Moderation**: Review flagged listings and remove fraudulent content
- **Product Management**: Feature products and manage listings
- **Analytics**: Track daily active users, total listings, category performance, and engagement metrics

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Authentication**: JWT (python-jose)
- **Image Storage**: Cloudinary
- **Caching**: Redis
- **Background Tasks**: Celery
- **AI/ML**: OpenAI GPT-4 Vision
- **Real-time**: WebSockets

### Frontend
- **Framework**: React.js with Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Routing**: React Router
- **HTTP Client**: Axios
- **Icons**: Lucide React

### DevOps
- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Database Migrations**: Alembic

## 📋 Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd saleproduct
```

### 2. Environment Setup

Copy the example environment file and configure your variables:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:
- Database credentials
- JWT secret key
- Cloudinary API credentials
- OpenAI API key (for AI features)
- Redis URL

### 3. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Start the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## 🐳 Docker Setup

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# Start with Celery workers
docker-compose --profile with-celery up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Individual Services

```bash
# Build and start backend
docker-compose up -d backend postgres redis

# Build and start frontend
docker-compose up -d frontend
```

## 📁 Project Structure

```
saleproduct/
├── backend/
│   ├── alembic/              # Database migrations
│   ├── routers/              # API route handlers
│   │   ├── auth.py           # Authentication endpoints
│   │   ├── products.py       # Product CRUD operations
│   │   ├── users.py          # User management
│   │   ├── chat.py           # WebSocket chat
│   │   ├── categories.py     # Category management
│   │   ├── notifications.py  # Notification system
│   │   ├── admin.py          # Admin endpoints
│   │   └── reports.py        # Report handling
│   ├── models.py             # SQLAlchemy models
│   ├── schemas.py            # Pydantic schemas
│   ├── auth.py               # Authentication utilities
│   ├── ai_service.py         # AI-powered features
│   ├── cloudinary_config.py  # Cloudinary configuration
│   ├── database.py           # Database connection
│   ├── config.py             # Configuration settings
│   ├── main.py               # FastAPI application
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/           # Page components
│   │   ├── store/           # Zustand state management
│   │   ├── services/        # API service functions
│   │   ├── lib/             # Utility libraries
│   │   ├── utils/           # Helper functions
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   ├── public/              # Static assets
│   ├── index.html           # HTML template
│   ├── vite.config.js       # Vite configuration
│   ├── tailwind.config.js   # Tailwind CSS config
│   └── package.json         # Node dependencies
├── docker-compose.yml       # Docker services
└── README.md               # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update user profile

### Products
- `GET /api/products` - List products with filters
- `GET /api/products/featured` - Get featured products
- `GET /api/products/{id}` - Get product details
- `POST /api/products` - Create new product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product
- `POST /api/products/{id}/images` - Upload product image
- `POST /api/products/{id}/ai-suggestions` - Get AI suggestions
- `POST /api/products/{id}/wishlist` - Add to wishlist
- `DELETE /api/products/{id}/wishlist` - Remove from wishlist

### Categories
- `GET /api/categories` - List categories
- `GET /api/categories/{id}` - Get category details
- `POST /api/categories` - Create category (admin)
- `PUT /api/categories/{id}` - Update category (admin)
- `DELETE /api/categories/{id}` - Delete category (admin)

### Chat
- `POST /api/chat/conversations` - Create conversation
- `GET /api/chat/conversations` - List conversations
- `GET /api/chat/conversations/{id}` - Get conversation details
- `GET /api/chat/conversations/{id}/messages` - Get messages
- `POST /api/chat/conversations/{id}/messages` - Send message
- `PUT /api/chat/messages/{id}/read` - Mark as read
- `WS /api/chat/ws/{user_id}` - WebSocket connection

### Notifications
- `GET /api/notifications` - List notifications
- `GET /api/notifications/{id}` - Get notification
- `PUT /api/notifications/{id}/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `GET /api/notifications/unread/count` - Get unread count

### Admin
- `GET /api/admin/dashboard` - Dashboard analytics
- `GET /api/admin/analytics` - Detailed analytics
- `GET /api/admin/reports` - List reports
- `PUT /api/admin/reports/{id}/resolve` - Resolve report
- `GET /api/admin/products/pending` - Pending products
- `PUT /api/admin/products/{id}/feature` - Feature product

## 🧪 Testing

### Backend Tests

```bash
cd backend
pytest
```

### Frontend Tests

```bash
cd frontend
npm test
```

## 🚢 Deployment

### AWS Deployment

1. **Database**: Use AWS RDS for PostgreSQL
2. **Storage**: Use AWS S3 or Cloudinary for images
3. **Cache**: Use AWS ElastiCache for Redis
4. **Hosting**: Use AWS ECS or EC2 for backend, S3 + CloudFront for frontend
5. **CI/CD**: GitHub Actions for automated deployment

### Environment Variables for Production

Make sure to set these in your production environment:
- `SECRET_KEY`: Strong random string
- `DATABASE_URL`: Production database URL
- `CLOUDINARY_*`: Cloudinary credentials
- `OPENAI_API_KEY`: OpenAI API key
- `REDIS_URL`: Production Redis URL

## 🔒 Security Considerations

- All passwords are hashed using bcrypt
- JWT tokens with expiration
- CORS configured for specific origins
- SQL injection prevention via SQLAlchemy ORM
- Input validation via Pydantic schemas
- Rate limiting (implement with nginx)
- HTTPS in production
- Environment variables for sensitive data

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📧 Support

For support, email support@marketplace.com or open an issue in the repository.
