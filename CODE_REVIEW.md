# Code Review - AVM Project

## Issues Found

### 1. **CRITICAL: Broken `update` function in `users.controller.js` (Lines 31-56)**

**Problem:**
- Uses `userId.updateById()` which doesn't exist
- References `req.params.vehicle_id` instead of `req.params.userId`
- Uses callback pattern instead of async/await like other functions
- Variable name `userId` is not defined

**Current Code:**
```javascript
exports.update = (req, res) => {
  // ... validation ...
  userId.updateById(
    req.params.vehicle_id,
    new userId(req.body),
    (err, data) => { ... }
  );
};
```

**Should be:**
```javascript
exports.update = async (req, res) => {
  if (!req.body) {
    res.status(400).send({
      message: "Content can not be empty!",
    });
    return;
  }
  try {
    const result = await Users.update(req.body, { 
      where: { userId: req.params.userId } 
    });
    res.send(result);
  } catch (error) {
    res.status(500).send({
      message: "Error updating user with id " + req.params.userId,
      error: error.message
    });
  }
};
```

---

### 2. **Variable Declaration Issue in `login` function (Line 87)**

**Problem:**
- `fcm_token` is used without declaration (should use `let` or `const`)

**Current Code:**
```javascript
fcm_token = req.body?.fcm_token;
```

**Should be:**
```javascript
const fcm_token = req.body?.fcm_token;
```

---

### 3. **Missing Error Handling in `resetpassword` function (Lines 98-105)**

**Problem:**
- No check if user exists before accessing properties
- Could throw error if user is null/undefined

**Current Code:**
```javascript
exports.resetpassword = async (req, res) => {
  var user = await Users.findOne({
    where: { employeeEmployeeId: req.employee.employeeId },
  });
  user.userUserpassword = req.body.userUserpassword;
  user.save();
  res.send(user);
};
```

**Should be:**
```javascript
exports.resetpassword = async (req, res) => {
  try {
    const user = await Users.findOne({
      where: { employeeEmployeeId: req.employee.employeeId },
    });
    
    if (!user) {
      return res.status(404).send({
        message: "User not found for this employee"
      });
    }
    
    user.userUserpassword = req.body.userUserpassword;
    await user.save();
    res.send(user);
  } catch (error) {
    res.status(500).send({
      message: "Error resetting password",
      error: error.message
    });
  }
};
```

---

### 4. **fcm_token Field Not in Model**

**Problem:**
- `fcm_token` is used in controller but commented out in model
- Update will fail silently or throw error

**Location:** `app/models/Users.model.js` line 56-59

**Recommendation:**
- Uncomment and add `fcm_token` field to the model, OR
- Remove `fcm_token` usage from controller

---

### 5. **Inconsistent Variable Declarations**

**Issues:**
- Mix of `var`, `let`, and `const`
- Should use `const` for values that don't change, `let` for variables that change

**Examples:**
- Line 89: `var user` should be `const user`
- Line 99: `var user` should be `const user`

---

### 6. **Empty Function: `ShowNotification` (Lines 107-109)**

**Problem:**
- Function is defined but empty
- Should either implement it or remove it

---

### 7. **API Route Case Sensitivity**

**Note:**
- Routes use `/apis/Users` (capital U)
- Make sure Angular service matches this exactly

---

### 8. **Missing CORS Configuration for Angular**

**Location:** `Server.js`

**Recommendation:**
If Angular runs on different port (e.g., 4200), add CORS:
```javascript
const cors = require('cors');
app.use(cors());
```

---

## Recommendations

1. **Fix the `update` function immediately** - it's completely broken
2. **Add proper error handling** to all async functions
3. **Use consistent variable declarations** (prefer `const`, use `let` when needed)
4. **Add try-catch blocks** to all async functions
5. **Uncomment or remove `fcm_token`** from model
6. **Implement or remove `ShowNotification` function**
7. **Add input validation** for required fields
8. **Consider using consistent response format** (success/error structure)

---

## Positive Aspects

✅ Good use of async/await in most functions  
✅ Proper Sequelize model structure  
✅ CORS headers configured in middleware  
✅ Session-based authentication implemented  
✅ JWT token verification in middleware  





