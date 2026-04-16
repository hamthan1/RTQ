// User Profile Management & Time-Based Greeting
// Handles localStorage operations and dynamic greeting generation

const UserProfile = {
    // Get greeting based on time of day
    getTimeBasedGreeting() {
        const hour = new Date().getHours();
        
        if (hour < 12) {
            return 'Good morning';
        } else if (hour < 18) {
            return 'Good afternoon';
        } else {
            return 'Good evening';
        }
    },

    // Load current user from Auth
    load() {
        const currentUser = Auth.getCurrentUser();
        if (currentUser) {
            return {
                firstName: currentUser.firstName,
                lastName: currentUser.lastName,
                email: currentUser.email,
                jobTitle: currentUser.jobTitle || 'Team Member',
                bio: currentUser.bio || 'Royaltech team member'
            };
        }
        // Fallback to default
        return {
            firstName: 'User',
            lastName: 'Guest',
            email: 'guest@royaltech.qa',
            jobTitle: 'Guest',
            bio: 'Welcome to Royaltech'
        };
    },

    // Save user profile to localStorage (optional for future use)
    save(profileData) {
        try {
            localStorage.setItem('userProfile', JSON.stringify(profileData));
            return true;
        } catch (e) {
            console.error('Error saving user profile:', e);
            return false;
        }
    },

    // Get full greeting with Royaltech Team
    getGreeting() {
        const timeGreeting = this.getTimeBasedGreeting();
        return `${timeGreeting}, Royaltech Team`;
    },

    // Update greeting on page load and periodically
    updateGreeting() {
        const greetingElement = document.getElementById('greeting');
        if (greetingElement) {
            greetingElement.textContent = this.getGreeting();
        }
        
        // Update user name in nav if element exists
        const userNameElement = document.querySelector('.user-name');
        if (userNameElement) {
            const profile = this.load();
            userNameElement.textContent = profile.firstName;
        }
        
        // Update user avatar initial
        const userAvatarElement = document.querySelector('.user-avatar');
        if (userAvatarElement) {
            const profile = this.load();
            userAvatarElement.textContent = profile.firstName.charAt(0).toUpperCase();
        }

        // Update profile card on dashboard if it exists
        this.updateProfileCard();
    },

    // Update profile card display
    updateProfileCard() {
        const profile = this.load();
        
        // Update profile full name
        const fullNameEl = document.getElementById('profileFullName');
        if (fullNameEl) {
            fullNameEl.textContent = `${profile.firstName} ${profile.lastName}`;
        }
        
        // Update job title
        const jobTitleEl = document.getElementById('profileJobTitle');
        if (jobTitleEl) {
            jobTitleEl.textContent = profile.jobTitle;
        }
        
        // Update email
        const emailEl = document.getElementById('profileEmail');
        if (emailEl) {
            emailEl.textContent = profile.email;
        }
        
        // Update bio
        const bioEl = document.getElementById('profileBio');
        if (bioEl) {
            bioEl.textContent = profile.bio;
        }
        
        // Update avatar in profile card
        const avatarEls = document.querySelectorAll('.user-avatar');
        avatarEls.forEach(el => {
            el.textContent = profile.firstName.charAt(0).toUpperCase();
        });
    },

    // Initialize greeting - call on page load
    init() {
        this.updateGreeting();
        
        // Update greeting every minute to reflect time changes
        setInterval(() => {
            this.updateGreeting();
        }, 60000); // Update every 60 seconds
    }
};

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    UserProfile.init();
});
