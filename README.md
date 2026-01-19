# AVM Project - Asset and Work Management System

A comprehensive full-stack application for managing assets, work assignments, employees, and inventory with advanced filtering and Excel export capabilities.

## 🚀 Features

### Core Functionality
- **Work Management**: Create, assign, and track work tasks with status updates
- **Employee Management**: Complete employee profiles with branches and types
- **Asset/Stock Management**: Track inventory levels and assignments
- **Branch Management**: Multi-branch support for distributed operations
- **User Authentication**: Secure login system with role-based access

### Advanced Features
- **Excel Export**: Download filtered data as Excel files with formatted headers
- **Real-time Filtering**: Instant search across all data with debounced input
- **Responsive Design**: Modern UI that works on desktop and mobile
- **Data Visualization**: Status indicators and progress tracking

## 🛠 Technology Stack

### Backend
- **Node.js** with Express.js framework
- **Sequelize ORM** for database management
- **JWT** for authentication
- **xlsx** library for Excel generation
- **CORS** for cross-origin requests

### Frontend
- **Angular 17** with TypeScript
- **Angular Material** components
- **RxJS** for reactive programming
- **FormBuilder** for dynamic forms
- **Custom filter components**

### Database
- MySQL/MySQL2 for data persistence
- Relational database with proper foreign keys

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- MySQL database
- Git for version control

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd AVM_Project
```

### 2. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd app/Public
npm install
cd ../..
```

### 3. Database Setup
1. Create a MySQL database named `avm_database`
2. Update the database configuration in your environment file
3. The application will automatically create tables on first run

### 4. Environment Configuration
Create a `.env` file in the root directory:
```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=avm_database
JWT_SECRET=your_jwt_secret_key
PORT=3000
```

### 5. Start the Application
```bash
# Start the backend server
npm start

# In a new terminal, start the Angular frontend
cd app/Public
npm start
```

The application will be available at:
- Backend API: http://localhost:3000
- Frontend: http://localhost:4200

## 📁 Project Structure

```
AVM_Project/
├── app/
│   ├── controllers/          # API controllers
│   ├── models/              # Database models
│   ├── routes/              # API routes
│   └── Public/              # Angular frontend
│       ├── src/
│       │   ├── app/
│       │   │   ├── dashboard/    # Main dashboard components
│       │   │   ├── shared/       # Shared components
│       │   │   └── services/     # API services
│       │   └── environments/     # Environment configs
│       └── package.json
├── Server.js                 # Main server file
├── package.json             # Backend dependencies
└── README.md               # This file
```

## 🔧 Configuration

### Filter System
The application includes an advanced filtering system with:
- **Real-time search**: Filters apply automatically as you type
- **Multiple field types**: Text, select, date, and number inputs
- **Debounced input**: Prevents excessive API calls
- **Smart filtering**: Handles null values and edge cases

### Excel Export
- **Formatted headers**: Bold text with larger font size
- **Filtered data**: Only exports currently filtered results
- **Date ranges**: Filename includes filter date ranges
- **Professional styling**: Borders and background colors

## 📊 API Endpoints

### Authentication
- `POST /apis/login` - User login
- `POST /apis/Users/get_me` - Get current user info

### Work Management
- `GET /apis/Work` - Get all works
- `POST /apis/Work` - Create new work
- `PUT /apis/Work/:id` - Update work
- `DELETE /apis/Work/:id` - Delete work
- `GET /apis/Work/excel` - Download Excel file

### Employee Management
- `GET /apis/Employee` - Get all employees
- `POST /apis/Employee` - Create new employee
- `PUT /apis/Employee/:id` - Update employee
- `DELETE /apis/Employee/:id` - Delete employee

### Stock Management
- `GET /apis/TotalStock` - Get all stocks
- `POST /apis/TotalStock` - Create new stock
- `PUT /apis/TotalStock/:id` - Update stock
- `DELETE /apis/TotalStock/:id` - Delete stock

## 🎯 Usage

### Adding Work
1. Navigate to the Work tab
2. Click "Add New Work"
3. Fill in work details and assign employees
4. Click "Create Work"

### Filtering Data
1. Click the filter icon (🔍) in any tab
2. Enter filter criteria
3. Results update automatically (real-time filtering)
4. Click "Clear All" to reset filters

### Exporting to Excel
1. Apply desired filters (optional)
2. Click "Download Excel" button
3. File downloads with current date in filename

## 🔒 Security

- JWT-based authentication
- Password hashing
- Input validation and sanitization
- CORS protection
- SQL injection prevention with Sequelize ORM

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify MySQL is running
   - Check database credentials in `.env` file
   - Ensure database exists

2. **Port Already in Use**
   - Change port in `.env` file
   - Kill existing Node.js processes

3. **Frontend Build Errors**
   - Run `npm install` in `app/Public` directory
   - Clear Angular cache: `ng cache clean`

4. **Filter Not Working**
   - Check browser console for errors
   - Verify filter component is properly imported
   - Ensure data is loaded before filtering

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 📞 Support

For support and questions, please create an issue in the repository.

---

**Built with ❤️ using Node.js, Express, Angular, and MySQL**
