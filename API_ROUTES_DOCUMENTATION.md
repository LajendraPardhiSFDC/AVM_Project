# API Routes Documentation

Complete list of all available API routes for AVM Tracking System.

## Base URL
- **Development:** `http://localhost:3000/apis`
- **Production:** `/apis` (or your production URL)

## Authentication

### Login
- **POST** `/apis/login`
- **Auth:** Public (no token required)
- **Body:** 
  ```json
  {
    "userUsername": "string",
    "userUserpassword": "string",
    "fcm_token": "string" (optional)
  }
  ```

---

## 👥 Users Routes

### Create/Update User
- **POST** `/apis/Users`
- **POST** `/apis/Users/set` (alternative route)
- **Auth:** Public (`cross` middleware)
- **Body:** User object (if `userId` is provided, updates existing; otherwise creates new)

### Get All Users
- **GET** `/apis/Users`
- **Auth:** Public (`cross` middleware)

### Get User by ID
- **GET** `/apis/Users/:userId`
- **Auth:** Public (`cross` middleware)

### Update User
- **PUT** `/apis/Users/:userId`
- **Auth:** Public (`cross` middleware)
- **Body:** User object

### Search Users
- **POST** `/apis/Users/search`
- **Auth:** Public (`cross` middleware)
- **Body:** Search criteria object

### Reset Password
- **POST** `/apis/Users/resetpassword`
- **Auth:** Required (`check_token` middleware)

### Get Current User
- **POST** `/apis/Users/get_me`
- **Auth:** Public (`cross` middleware)
- **Response:** Returns current session user and employee

---

## 👨‍💼 Employees Routes

### Create/Update Employee
- **POST** `/apis/Employee`
- **POST** `/apis/Employee/set` (alternative route)
- **Auth:** Required (`check_token` middleware)
- **Body:** Employee object (if `employeeId` is provided, updates existing; otherwise creates new)

### Get All Employees
- **GET** `/apis/Employee`
- **Auth:** Required (`check_token` middleware)

### Get Employee by ID
- **GET** `/apis/Employee/:employeeId`
- **Auth:** Required (`check_token` middleware)

### Update Employee
- **PUT** `/apis/Employee/:employeeId`
- **Auth:** Required (`check_token` middleware)
- **Body:** Employee object

### Search Employees
- **POST** `/apis/Employee/search`
- **Auth:** Required (`check_token` middleware)
- **Body:** Search criteria object

---

## 🏢 Branch Routes

### Create/Update Branch
- **POST** `/apis/Branch`
- **POST** `/apis/Branch/set` (alternative route)
- **Auth:** Required (`check_token` middleware)
- **Body:** Branch object (if `branchId` is provided, updates existing; otherwise creates new)

### Get All Branches
- **GET** `/apis/Branch`
- **Auth:** Required (`check_token` middleware)

### Get Branch by ID
- **GET** `/apis/Branch/:branchId`
- **Auth:** Required (`check_token` middleware)

### Update Branch
- **PUT** `/apis/Branch/:branchId`
- **Auth:** Required (`check_token` middleware)
- **Body:** Branch object

### Search Branches
- **POST** `/apis/Branch/search`
- **Auth:** Required (`check_token` middleware)
- **Body:** Search criteria object

---

## 🏷️ EmployeeType Routes

### Create/Update EmployeeType
- **POST** `/apis/Employeetype`
- **POST** `/apis/Employeetype/set` (alternative route)
- **Auth:** Required (`check_token` middleware)
- **Body:** EmployeeType object (if `employeeTypeId` is provided, updates existing; otherwise creates new)

### Get All EmployeeTypes
- **GET** `/apis/Employeetype`
- **Auth:** Required (`check_token` middleware)

### Get EmployeeType by ID
- **GET** `/apis/Employeetype/:employeeTypeId`
- **Auth:** Required (`check_token` middleware)

### Update EmployeeType
- **PUT** `/apis/Employeetype/:employeeTypeId`
- **Auth:** Required (`check_token` middleware)
- **Body:** EmployeeType object

### Search EmployeeTypes
- **POST** `/apis/Employeetype/search`
- **Auth:** Required (`check_token` middleware)
- **Body:** Search criteria object

---

## 📦 TotalStock Routes

### Create/Update Stock
- **POST** `/apis/TotalStock`
- **POST** `/apis/TotalStock/set` (alternative route)
- **Auth:** Required (`check_token` middleware)
- **Body:** Stock object (if `StockId` is provided, updates existing; otherwise creates new)

### Get All Stocks
- **GET** `/apis/TotalStock`
- **Auth:** Required (`check_token` middleware)

### Get Stock by ID
- **GET** `/apis/TotalStock/:StockId`
- **Auth:** Required (`check_token` middleware)

### Update Stock
- **PUT** `/apis/TotalStock/:StockId`
- **Auth:** Required (`check_token` middleware)
- **Body:** Stock object

### Search Stocks
- **POST** `/apis/TotalStock/search`
- **Auth:** Required (`check_token` middleware)
- **Body:** Search criteria object

---

## 📋 Inventory Assignments Routes

### Create/Update Assignment
- **POST** `/apis/InventoriesAssignment`
- **POST** `/apis/InventoriesAssignment/set` (alternative route)
- **Auth:** Required (`check_token` middleware)
- **Body:** Assignment object (if `assignmentId` is provided, updates existing; otherwise creates new)
- **Note:** Validates stock availability and updates stock balance

### Get All Assignments
- **GET** `/apis/InventoriesAssignment`
- **Auth:** Required (`check_token` middleware)

### Get Assignment by ID
- **GET** `/apis/InventoriesAssignment/:assignmentId`
- **Auth:** Required (`check_token` middleware)

### Update Assignment
- **PUT** `/apis/InventoriesAssignment/:assignmentId`
- **Auth:** Required (`check_token` middleware)
- **Body:** Assignment object

### Search Assignments
- **POST** `/apis/InventoriesAssignment/search`
- **Auth:** Required (`check_token` middleware)
- **Body:** Search criteria object

### Return Inventory
- **POST** `/apis/InventoriesAssignment/:assignmentId/return`
- **Auth:** Required (`check_token` middleware)
- **Body:** 
  ```json
  {
    "returnedQuantity": number (required),
    "returnDate": "date" (optional),
    "remarks": "string" (optional)
  }
  ```
- **Note:** Updates stock balance and assignment status

### Get Assignments by Employee
- **GET** `/apis/InventoriesAssignment/employee/:employeeId`
- **Auth:** Required (`check_token` middleware)

### Get Assignments by Stock
- **GET** `/apis/InventoriesAssignment/stock/:stockId`
- **Auth:** Required (`check_token` middleware)

---

## 🔐 Authentication Middleware

- **`cross`**: CORS middleware - allows public access
- **`check_token`**: JWT token validation - requires authentication

## 📝 Common Request/Response Patterns

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (in development)"
}
```

### HTTP Status Codes
- **200**: Success
- **201**: Created
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (authentication required)
- **404**: Not Found
- **500**: Internal Server Error

---

## 🔄 CRUD Operations Pattern

All models follow the same pattern:

1. **Create/Update**: `POST /apis/{ModelName}` or `POST /apis/{ModelName}/set`
   - If ID is provided in body → Update
   - If no ID → Create new

2. **Read All**: `GET /apis/{ModelName}`

3. **Read One**: `GET /apis/{ModelName}/:id`

4. **Update**: `PUT /apis/{ModelName}/:id`

5. **Search**: `POST /apis/{ModelName}/search`

---

## 📚 Models Summary

| Model | Routes | Auth Required |
|-------|--------|---------------|
| Users | 8 routes | Public (except resetpassword) |
| Employees | 5 routes | Yes |
| Branch | 5 routes | Yes |
| Employeetype | 5 routes | Yes |
| TotalStock | 5 routes | Yes |
| InventoriesAssignment | 9 routes | Yes |

**Total: 37 API endpoints**

---

## 🚀 Quick Reference

### Public Endpoints (No Auth)
- Login
- User CRUD (basic)
- Get Me

### Protected Endpoints (Require Auth)
- All Employee routes
- All Branch routes
- All Employeetype routes
- All TotalStock routes
- All InventoriesAssignment routes
- User password reset

---

**Last Updated:** Current
**Version:** 1.0.0




