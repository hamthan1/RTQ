// Authentication Module
// Handles user registration, login, and data management

const Auth = {
    // Get all registered users from localStorage
    getAllUsers() {
        const stored = localStorage.getItem('rtq_users');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Error parsing users:', e);
                return [];
            }
        }
        return [];
    },

    // Save users to localStorage
    saveUsers(users) {
        try {
            localStorage.setItem('rtq_users', JSON.stringify(users));
            return true;
        } catch (e) {
            console.error('Error saving users:', e);
            return false;
        }
    },

    // Check if username already exists
    usernameExists(username) {
        const users = this.getAllUsers();
        return users.some(user => user.username.toLowerCase() === username.toLowerCase());
    },

    // Validate username format (3-20 chars, alphanumeric)
    validateUsername(username) {
        const regex = /^[a-zA-Z0-9]{3,20}$/;
        return regex.test(username);
    },

    // Validate password (min 6 chars)
    validatePassword(password) {
        return password && password.length >= 6;
    },

    // Validate email format
    validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    // Register new user
    register(userData) {
        const { firstName, lastName, email, username, password } = userData;

        // Validation
        if (!firstName || !firstName.trim()) {
            return { success: false, message: 'First name is required' };
        }
        if (!lastName || !lastName.trim()) {
            return { success: false, message: 'Last name is required' };
        }
        if (!email || !email.trim()) {
            return { success: false, message: 'Email is required' };
        }
        if (!this.validateEmail(email)) {
            return { success: false, message: 'Invalid email format' };
        }
        if (!username || !username.trim()) {
            return { success: false, message: 'Username is required' };
        }
        if (!this.validateUsername(username)) {
            return { success: false, message: 'Username must be 3-20 characters (letters and numbers only)' };
        }
        if (this.usernameExists(username)) {
            return { success: false, message: 'Username already taken' };
        }
        if (!password) {
            return { success: false, message: 'Password is required' };
        }
        if (!this.validatePassword(password)) {
            return { success: false, message: 'Password must be at least 6 characters' };
        }

        // Add new user
        const users = this.getAllUsers();
        const newUser = {
            id: Date.now(),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            username: username.trim(),
            password: password, // In production, this should be hashed!
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        
        if (this.saveUsers(users)) {
            // Log to console (in production, this would sync to OneDrive)
            this.logToOneDriveFormat(newUser);
            return { success: true, message: 'Account created successfully!' };
        } else {
            return { success: false, message: 'Failed to create account' };
        }
    },

    // Login user
    login(username, password) {
        const users = this.getAllUsers();
        const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());

        if (!user) {
            return { success: false, message: 'Username not found' };
        }

        if (user.password !== password) {
            return { success: false, message: 'Password is incorrect' };
        }

        // Set logged in user
        localStorage.setItem('rtq_currentUser', JSON.stringify(user));
        
        return { success: true, message: 'Login successful!', user: user };
    },

    // Get current logged in user
    getCurrentUser() {
        const stored = localStorage.getItem('rtq_currentUser');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                return null;
            }
        }
        return null;
    },

    // Logout current user
    logout() {
        localStorage.removeItem('rtq_currentUser');
        window.location.href = 'login.html';
    },

    // Format data for OneDrive Excel export
    logToOneDriveFormat(user) {
        const excelData = {
            sheet: 'EMAIL',
            workbook: 'WB-1',
            data: {
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                username: user.username,
                createdAt: user.createdAt,
                // In production: password would NOT be stored in plain text!
            }
        };
        
        // Log to console - in production this would send to a backend service
        console.log('📊 Data to sync with OneDrive:', excelData);
        
        // Store export data
        const exports = JSON.parse(localStorage.getItem('rtq_exports') || '[]');
        exports.push(excelData);
        localStorage.setItem('rtq_exports', JSON.stringify(exports));
    },

    // Get all export data (for manual sync to OneDrive)
    getExportData() {
        return JSON.parse(localStorage.getItem('rtq_exports') || '[]');
    }
};

// SIGN UP FORM HANDLER
function handleSignup(event) {
    event.preventDefault();
    
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');

    // Clear previous messages
    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    // Register user
    const result = Auth.register({ firstName, lastName, email, username, password });

    if (result.success) {
        successDiv.textContent = result.message;
        successDiv.style.display = 'block';
        
        // Reset form
        document.getElementById('signupForm').reset();
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    } else {
        errorDiv.textContent = '❌ ' + result.message;
        errorDiv.style.display = 'block';
    }
}

// LOGIN FORM HANDLER
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    const usernameError = document.getElementById('usernameError');
    const passwordError = document.getElementById('passwordError');

    // Clear previous errors
    usernameError.style.display = 'none';
    passwordError.style.display = 'none';

    // Validate inputs
    if (!username) {
        usernameError.textContent = 'Username is required';
        usernameError.style.display = 'block';
        return;
    }

    if (!password) {
        passwordError.textContent = 'Password is required';
        passwordError.style.display = 'block';
        return;
    }

    // Attempt login
    const result = Auth.login(username, password);

    if (result.success) {
        // Redirect to dashboard
        window.location.href = 'index.html';
    } else {
        if (result.message.includes('Username')) {
            usernameError.textContent = result.message;
            usernameError.style.display = 'block';
        } else {
            passwordError.textContent = result.message;
            passwordError.style.display = 'block';
        }
    }
}

// Check if user is logged in (for protected pages)
function requireLogin() {
    const currentUser = Auth.getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
    }
    return currentUser;
}

// Display current user in navbar
function updateUserDisplay() {
    const currentUser = Auth.getCurrentUser();
    if (currentUser) {
        const userNameEl = document.querySelector('.user-name');
        const userAvatarEl = document.querySelector('.user-avatar');
        
        if (userNameEl) userNameEl.textContent = currentUser.firstName;
        if (userAvatarEl) userAvatarEl.textContent = currentUser.firstName.charAt(0).toUpperCase();
    }
}

// Initialize default Royaltech team members
function initializeDefaultUsers() {
    const users = Auth.getAllUsers();
    
    // Always ensure at least one default user exists
    if (users.length === 0) {
        const defaultUsers = [
            {
                id: 1,
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@royaltech.qa',
                username: 'admin',
                password: 'rtq',
                jobTitle: 'ADMINISTRATOR',
                bio: 'Default admin user for Royaltech Solutions.',
                createdAt: new Date().toISOString()
            }
        ];
        
        Auth.saveUsers(defaultUsers);
        console.log('✅ Default Royaltech admin user initialized successfully!');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeDefaultUsers();
    updateUserDisplay();
});
