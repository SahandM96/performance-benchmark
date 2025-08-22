# User Management and KPI Tracking System - Node.js Version

A comprehensive enterprise-grade system for managing users and tracking Key Performance Indicators (KPIs) built with Node.js, Express.js, and Sequelize ORM.

## 🏗️ System Architecture

### Core Modules

1. **User Management**
   - User registration and authentication
   - Role-based access control (Admin, Manager, Employee)
   - User profile management
   - Department and position tracking

2. **KPI Management**
   - KPI creation and configuration
   - Multiple categories (Financial, Operational, Customer, Learning)
   - Configurable metrics and targets
   - Frequency-based tracking (Daily, Weekly, Monthly, Quarterly, Yearly)

3. **KPI Assignment System**
   - Assign KPIs to users with specific targets
   - Priority levels and deadline management
   - Progress tracking and status updates

4. **Performance Evaluation**
   - Regular KPI evaluations
   - Automated scoring and status calculation
   - Feedback and recommendations system

5. **Reporting & Analytics**
   - Performance dashboards
   - Trend analysis
   - Department and role-based reporting

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js 5.x
- **ORM**: Sequelize 6.x
- **Database**: SQLite (development), PostgreSQL (production)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: Helmet.js
- **Logging**: Morgan
- **CORS**: Express CORS middleware

## 📁 Project Structure

```
kpi_project_nodejs/
├── config/
│   └── database.js          # Database configuration
├── middleware/
│   ├── auth.js              # Authentication middleware
│   └── validation.js        # Request validation
├── models/
│   ├── index.js             # Database models and associations
│   ├── user.js              # User model
│   ├── kpi.js               # KPI model
│   ├── kpiAssignment.js     # KPI assignment model
│   └── kpiEvaluation.js     # KPI evaluation model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── users.js             # User management routes
│   └── kpis.js              # KPI management routes
├── index.js                  # Main application entry point
├── package.json             # Dependencies and scripts
├── env.example              # Environment variables template
└── README.md                # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kpi_project_nodejs
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start the application**
   ```bash
   npm start
   ```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `env.example`:

```bash
# Server Configuration
NODE_ENV=development
PORT=3000

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# Database Configuration
DB_DIALECT=sqlite  # or postgres for production
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_NAME=kpi_system
```

### Database Setup

The system automatically creates and syncs the database on startup. For production, consider using migrations:

```bash
# Install Sequelize CLI
npm install -g sequelize-cli

# Create migrations
npx sequelize-cli migration:generate --name create-users-table
npx sequelize-cli migration:generate --name create-kpis-table
# ... etc

# Run migrations
npx sequelize-cli db:migrate
```

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout
- `POST /api/auth/change-password` - Change password

### User Management Endpoints

- `GET /api/users` - Get all users (Admin/Manager only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile
- `PATCH /api/users/:id/deactivate` - Deactivate user
- `PATCH /api/users/:id/reactivate` - Reactivate user
- `GET /api/users/search` - Search users
- `GET /api/users/stats/overview` - User statistics

### KPI Management Endpoints

- `POST /api/kpis` - Create new KPI
- `GET /api/kpis` - Get all KPIs
- `GET /api/kpis/:id` - Get KPI by ID
- `PUT /api/kpis/:id` - Update KPI
- `DELETE /api/kpis/:id` - Delete KPI (Admin only)

### KPI Assignment Endpoints

- `POST /api/kpis/assign` - Assign KPI to user
- `GET /api/kpis/assignments` - Get KPI assignments
- `PUT /api/kpis/assignments/:id` - Update assignment

### KPI Evaluation Endpoints

- `POST /api/kpis/evaluations` - Create KPI evaluation
- `GET /api/kpis/evaluations` - Get KPI evaluations

### Reporting Endpoints

- `GET /api/kpis/dashboard/overview` - KPI dashboard
- `GET /api/kpis/reports/performance` - Performance reports

## 🔐 Authentication & Authorization

### JWT Token Usage

Include the JWT token in the Authorization header:

```bash
Authorization: Bearer <your-jwt-token>
```

### Role-Based Access Control

- **Admin**: Full access to all features
- **Manager**: Can manage KPIs, assignments, and team members
- **Employee**: Can view assigned KPIs and submit evaluations

### Permission System

The system implements a hierarchical permission system where higher roles inherit permissions from lower roles.

## 📊 Data Models

### User Model
- Basic info (username, email, password)
- Profile data (firstName, lastName, department, position)
- Role and status management
- Authentication and authorization methods

### KPI Model
- KPI definition (name, description, category)
- Metrics and targets
- Scoring algorithms and status calculation
- Frequency and weight configuration

### KPI Assignment Model
- Links users to KPIs
- Assignment-specific targets and deadlines
- Progress tracking and status management

### KPI Evaluation Model
- Performance measurements
- Automated scoring
- Feedback and recommendations

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test suites
npm run test:unit
npm run test:integration
```

### Test Structure

- Unit tests for models and utilities
- Integration tests for API endpoints
- Database testing with SQLite in-memory

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**: Set all production environment variables
2. **Database**: Use PostgreSQL or MySQL instead of SQLite
3. **Security**: Change default JWT secret and use strong passwords
4. **HTTPS**: Enable SSL/TLS encryption
5. **Rate Limiting**: Implement API rate limiting
6. **Logging**: Configure proper logging and monitoring
7. **Backup**: Set up database backup strategies

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🔒 Security Features

- **Password Hashing**: bcryptjs with configurable rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Comprehensive request validation
- **SQL Injection Protection**: Sequelize ORM with parameterized queries
- **CORS Protection**: Configurable cross-origin resource sharing
- **Security Headers**: Helmet.js for security headers
- **Rate Limiting**: Configurable API rate limiting

## 📈 Performance Features

- **Database Indexing**: Optimized database queries
- **Pagination**: Efficient data retrieval with pagination
- **Caching**: Ready for Redis integration
- **Connection Pooling**: Database connection optimization
- **Async/Await**: Non-blocking I/O operations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the API documentation
- Review the code examples

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
- User management and authentication
- KPI creation and assignment
- Performance evaluation system
- Basic reporting and analytics

---

**Built with ❤️ using Node.js and Express.js** 