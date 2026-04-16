# Authentication System Guide

## Overview
This application has a complete user authentication system with signup, login, and profile management. All data is stored locally in the browser using `localStorage`.

---

## Features Implemented

### 1. **Sign Up Page** (`signup.html`)
Users can create a new account with:
- First Name
- Last Name
- Email Address
- Username (3-20 characters, alphanumeric only)
- Password (minimum 6 characters)

**Validation:**
- All fields are required
- Username must be unique and alphanumeric
- Email format is validated
- Password minimum 6 characters

### 2. **Login Page** (`login.html`)
Changed from email-based to **username-based login**:
- Username
- Password
- "Remember me for 30 days" checkbox
- Links to signup page

**Error Handling:**
- Shows specific errors for missing fields
- Indicates if username doesn't exist
- Shows password mismatch error

### 3. **Dashboard Protection**
- All protected pages (index.html, settings.html) redirect to login if user not authenticated
- Logout button clears session and returns to login page

### 4. **User Profile Display**
On the dashboard (index.html):
- Shows user's first name in greeting (with time-based greetings: "Good morning/afternoon/evening")
- Displays profile card with user information
- User avatar shows first letter of first name

---

## Data Storage

### Local Storage Keys
```javascript
'rtq_currentUser'      // Currently logged in user object
'rtq_users'            // Array of all registered users
'rtq_exports'          // Data ready for OneDrive sync
```

### User Data Structure
```javascript
{
  id: 1234567890,
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  username: "johndoe",
  password: "password123",  // In production, should be hashed
  createdAt: "2026-04-14T10:30:00.000Z"
}
```

---

## OneDrive Integration

### Current Setup
Data is stored locally with a structure ready for OneDrive/Excel export:

```javascript
{
  sheet: 'EMAIL',
  workbook: 'WB-1',
  data: {
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    username: "johndoe",
    createdAt: "2026-04-14T10:30:00.000Z"
  }
}
```

### To Sync to OneDrive
**You need a backend service** because browsers cannot directly write to OneDrive for security reasons.

#### Option 1: Node.js + Microsoft Graph API
```javascript
// Backend would:
1. Receive user data from frontend
2. Authenticate with OneDrive
3. Write data to Excel sheet using Microsoft Graph API
4. Return confirmation to frontend
```

#### Option 2: Cloud Function (Azure, AWS Lambda)
```javascript
// Serverless function:
1. Triggered when user signs up
2. Calls Microsoft Graph API
3. Appends data to Excel sheet in OneDrive
```

#### Option 3: Power Automate
```
Trigger: HTTP request from your app
Action: Write data to Excel file in OneDrive
```

---

## Testing the System

### 1. Create Account
1. Go to `signup.html` (or click "Sign up for free" on login page)
2. Fill in all fields:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Username: johndoe
   - Password: password123
3. Click "Create Account"
4. Should redirect to login page after 2 seconds

### 2. Login
1. On login page, enter:
   - Username: johndoe
   - Password: password123
2. Click "Sign In"
3. Should see dashboard with greeting "Good morning, John"

### 3. Profile Card
- Dashboard displays user profile card in left column
- Shows full name, job title, email, and bio
- "Edit Profile" button links to settings page

### 4. Settings Page
1. Click "Settings" in navigation
2. Edit personal information (First Name, Last Name, Email, Job Title, Bio)
3. Click "Save Changes"
4. Success message appears
5. Navigation bar updates with new first name

### 5. Logout
- Click logout icon in top right
- Session cleared
- Redirected to login page

---

## File Structure

```
RTQ/
├── login.html              # Login page (username-based)
├── signup.html             # Sign up page
├── index.html              # Dashboard (protected)
├── settings.html           # Settings (protected)
├── auth.js                 # Authentication logic
├── user-profile.js         # Profile management
├── templatemo-daynight-script.js  # Theme toggle
└── templatemo-daynight-style.css  # Styles
```

---

## API Reference (auth.js)

### Auth Methods

```javascript
// Register user
Auth.register({
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  username: "johndoe",
  password: "password123"
});
// Returns: { success: boolean, message: string }

// Login user
Auth.login(username, password);
// Returns: { success: boolean, user: object, message: string }

// Get current user
Auth.getCurrentUser();
// Returns: { user object } or null

// Logout
Auth.logout();
// Clears session and redirects to login

// Get all users
Auth.getAllUsers();
// Returns: [{ user objects }]

// Export data for OneDrive
Auth.getExportData();
// Returns: [{ excel-formatted data }]
```

---

## Security Notes

⚠️ **Current Implementation** - For demonstration only:
- Passwords are stored in plain text (NOT SECURE)
- No password hashing
- No HTTPS enforcement
- No rate limiting

### For Production Use:
1. ✅ Hash passwords using bcrypt or similar
2. ✅ Use HTTPS only
3. ✅ Implement JWT tokens
4. ✅ Add CSRF protection
5. ✅ Implement rate limiting on login
6. ✅ Use secure session storage
7. ✅ Never store passwords in plain text
8. ✅ Validate all inputs server-side

---

## Troubleshooting

### "Cannot find module auth.js"
- Make sure `auth.js` file exists in the same folder as HTML files
- Check script src path is correct: `<script src="auth.js"></script>`

### Login not working
1. Check browser console for errors (F12)
2. Verify username exists: `Auth.getAllUsers()`
3. Verify credentials are correct (case-sensitive)
4. Check localStorage is not disabled

### Profile not updating
1. Make sure you're logged in
2. Check that "Save Changes" button was clicked
3. Refresh page to see updates
4. Check console for errors

### Data lost after page refresh
- This is normal for localStorage if browser cache is cleared
- Use `localStorage.clear()` in console to manually clear
- Users need to sign up again if localStorage is cleared

---

## Next Steps

1. **Add Backend Service** for OneDrive sync
2. **Implement Password Hashing** (bcrypt/argon2)
3. **Add Email Verification**
4. **Implement Password Reset**
5. **Add Two-Factor Authentication**
6. **SSL Certificate** for HTTPS

---

## Support

For questions or issues, check:
- Browser Console (F12 → Console tab)
- Account data: `JSON.parse(localStorage.getItem('rtq_users'))`
- Current user: `JSON.parse(localStorage.getItem('rtq_currentUser'))`
