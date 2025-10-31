// Authentication functionality
class AuthManager {
  constructor() {
    this.dataManager = window.dataManager
    this.initializeAuth()
  }

  initializeAuth() {
    this.updateAuthUI()
    this.setupAuthStateListener()
  }

  setupAuthStateListener() {
    window.addEventListener("storage", (e) => {
      if (e.key === "currentUser") {
        this.updateAuthUI()
      }
    })
  }

  // Login functionality
  login(email, password) {
    const user = this.dataManager.loginUser(email, password)
    if (user) {
      this.updateAuthUI()
      localStorage.setItem("loginTimestamp", Date.now().toString())
      return { success: true, user }
    }
    return { success: false, message: "Invalid email or password" }
  }

  // Register functionality
  register(userData) {
    try {
      // Check if user already exists
      if (this.dataManager.getUserByEmail(userData.email)) {
        return { success: false, message: "User with this email already exists" }
      }

      const newUser = this.dataManager.createUser(userData)
      // Auto-login after registration
      this.dataManager.loginUser(userData.email, userData.password)
      localStorage.setItem("loginTimestamp", Date.now().toString())
      this.updateAuthUI()
      return { success: true, user: newUser }
    } catch (error) {
      return { success: false, message: "Registration failed" }
    }
  }

  // Logout functionality
  logout() {
    this.dataManager.logoutUser()
    localStorage.removeItem("loginTimestamp")
    this.updateAuthUI()
    // Redirect to home page
    window.location.href = "index.html"
  }

  updateAuthUI() {
    const currentUser = this.dataManager.getCurrentUser()
    const authButtons = document.querySelector(".auth-buttons")
    const userMenu = document.querySelector(".user-menu")

    if (currentUser) {
      // User is logged in
      if (authButtons) authButtons.style.display = "none"
      if (userMenu) {
        userMenu.style.display = "flex"
        userMenu.innerHTML = `
          <div class="user-dropdown">
            <span class="username">Welcome, ${currentUser.username}</span>
            <div class="dropdown-content">
              <a href="dashboard.html">Dashboard</a>
              <a href="post.html">Post Item</a>
              <a href="browse.html">Browse</a>
              <button onclick="authManager.logout()" class="logout-btn">Logout</button>
            </div>
          </div>
        `
      }
    } else {
      // User is not logged in
      if (authButtons) authButtons.style.display = "flex"
      if (userMenu) userMenu.style.display = "none"
    }
  }

  // Check if user is logged in
  isLoggedIn() {
    return this.dataManager.getCurrentUser() !== null
  }

  // Get current user
  getCurrentUser() {
    return this.dataManager.getCurrentUser()
  }

  requireAuth() {
    if (!this.isLoggedIn()) {
      const currentPage = window.location.pathname.split("/").pop()
      localStorage.setItem("redirectAfterLogin", currentPage)
      alert("Please log in to access this page")
      window.location.href = "login.html"
      return false
    }
    return true
  }

  handlePostLoginRedirect() {
    const redirectPage = localStorage.getItem("redirectAfterLogin")
    if (redirectPage && redirectPage !== "login.html" && redirectPage !== "register.html") {
      localStorage.removeItem("redirectAfterLogin")
      window.location.href = redirectPage
    } else {
      window.location.href = "index.html"
    }
  }
}

// Initialize global auth manager
window.authManager = new AuthManager()
