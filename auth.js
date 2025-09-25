
class AuthManager {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem("crystalUser") || "null")
    this.users = JSON.parse(localStorage.getItem("crystalUsers") || "[]")
    this.init()
  }

  init() {
    this.updateAuthUI()
    this.setupEventListeners()
    this.checkAuthStatus()
  }

  setupEventListeners() {

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("login-btn") || e.target.closest(".login-btn")) {
        this.showAuthModal("login")
      } else if (e.target.classList.contains("register-btn") || e.target.closest(".register-btn")) {
        this.showAuthModal("register")
      } else if (e.target.classList.contains("logout-btn") || e.target.closest(".logout-btn")) {
        this.logout()
      }
    })

    document.addEventListener("submit", (e) => {
      if (e.target.id === "loginForm") {
        e.preventDefault()
        this.handleLogin(e.target)
      } else if (e.target.id === "registerForm") {
        e.preventDefault()
        this.handleRegister(e.target)
      }
    })


    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("auth-overlay") || e.target.classList.contains("close-auth-modal")) {
        this.closeAuthModal()
      }
    })

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("auth-tab")) {
        const tabType = e.target.dataset.tab
        this.switchAuthTab(tabType)
      }
    })
  }

  showAuthModal(type = "login") {
    const modal = document.createElement("div")
    modal.className = "modal-overlay auth-overlay"
    modal.innerHTML = `
            <div class="auth-modal">
                <button class="close-auth-modal">&times;</button>
                <div class="auth-tabs">
                    <button class="auth-tab ${type === "login" ? "active" : ""}" data-tab="login">Login</button>
                    <button class="auth-tab ${type === "register" ? "active" : ""}" data-tab="register">Register</button>
                </div>
                
                <div class="auth-content">
                    <!-- Login Form -->
                    <div class="auth-form-container ${type === "login" ? "active" : ""}" id="loginContainer">
                        <h2>Welcome Back</h2>
                        <p>Sign in to your Crystal Haven account</p>
                        
                        <form id="loginForm" class="auth-form">
                            <div class="form-group">
                                <label for="loginEmail">Email Address</label>
                                <input type="email" id="loginEmail" name="email" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="loginPassword">Password</label>
                                <input type="password" id="loginPassword" name="password" required>
                            </div>
                            
                            <div class="form-options">
                                <label class="checkbox-label">
                                    <input type="checkbox" name="remember">
                                    <span class="checkmark"></span>
                                    Remember me
                                </label>
                                <a href="#" class="forgot-password">Forgot Password?</a>
                            </div>
                            
                            <button type="submit" class="auth-submit-btn">Sign In</button>
                        </form>
                        
                        <div class="auth-divider">
                            <span>or continue with</span>
                        </div>
                        
                        <div class="social-auth">
                            <button class="social-btn google-btn">
                                <i class="fab fa-google"></i>
                                Google
                            </button>
                            <button class="social-btn facebook-btn">
                                <i class="fab fa-facebook-f"></i>
                                Facebook
                            </button>
                        </div>
                    </div>
                    
                    <!-- Register Form -->
                    <div class="auth-form-container ${type === "register" ? "active" : ""}" id="registerContainer">
                        <h2>Create Account</h2>
                        <p>Join Crystal Haven and discover your perfect crystals</p>
                        
                        <form id="registerForm" class="auth-form">
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="registerFirstName">First Name</label>
                                    <input type="text" id="registerFirstName" name="firstName" required>
                                </div>
                                <div class="form-group">
                                    <label for="registerLastName">Last Name</label>
                                    <input type="text" id="registerLastName" name="lastName" required>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="registerEmail">Email Address</label>
                                <input type="email" id="registerEmail" name="email" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="registerPassword">Password</label>
                                <input type="password" id="registerPassword" name="password" required minlength="6">
                                <div class="password-strength">
                                    <div class="strength-bar"></div>
                                    <span class="strength-text">Password strength</span>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="registerConfirmPassword">Confirm Password</label>
                                <input type="password" id="registerConfirmPassword" name="confirmPassword" required>
                            </div>
                            
                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" name="terms" required>
                                    <span class="checkmark"></span>
                                    I agree to the <a href="#" class="terms-link">Terms of Service</a> and <a href="#" class="privacy-link">Privacy Policy</a>
                                </label>
                            </div>
                            
                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" name="newsletter">
                                    <span class="checkmark"></span>
                                    Subscribe to our newsletter for crystal insights and exclusive offers
                                </label>
                            </div>
                            
                            <button type="submit" class="auth-submit-btn">Create Account</button>
                        </form>
                        
                        <div class="auth-divider">
                            <span>or continue with</span>
                        </div>
                        
                        <div class="social-auth">
                            <button class="social-btn google-btn">
                                <i class="fab fa-google"></i>
                                Google
                            </button>
                            <button class="social-btn facebook-btn">
                                <i class="fab fa-facebook-f"></i>
                                Facebook
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `

    document.body.appendChild(modal)
    document.body.style.overflow = "hidden"


    this.setupPasswordStrength()
  }

  switchAuthTab(type) {
    const tabs = document.querySelectorAll(".auth-tab")
    const containers = document.querySelectorAll(".auth-form-container")

    tabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.tab === type)
    })

    containers.forEach((container) => {
      container.classList.toggle("active", container.id === `${type}Container`)
    })
  }

  setupPasswordStrength() {
    const passwordInput = document.getElementById("registerPassword")
    if (!passwordInput) return

    passwordInput.addEventListener("input", (e) => {
      const password = e.target.value
      const strength = this.calculatePasswordStrength(password)
      this.updatePasswordStrengthUI(strength)
    })
  }

  calculatePasswordStrength(password) {
    let score = 0
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      numbers: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    }

    score = Object.values(checks).filter(Boolean).length

    if (score <= 2) return { level: "weak", text: "Weak", color: "#ff4757" }
    if (score <= 3) return { level: "fair", text: "Fair", color: "#ffa502" }
    if (score <= 4) return { level: "good", text: "Good", color: "#2ed573" }
    return { level: "strong", text: "Strong", color: "#5352ed" }
  }

  updatePasswordStrengthUI(strength) {
    const strengthBar = document.querySelector(".strength-bar")
    const strengthText = document.querySelector(".strength-text")

    if (strengthBar && strengthText) {
      strengthBar.style.width = `${strength.level === "weak" ? 25 : strength.level === "fair" ? 50 : strength.level === "good" ? 75 : 100}%`
      strengthBar.style.backgroundColor = strength.color
      strengthText.textContent = strength.text
      strengthText.style.color = strength.color
    }
  }

  handleLogin(form) {
    const formData = new FormData(form)
    const email = formData.get("email")
    const password = formData.get("password")
    const remember = formData.get("remember")


    const user = this.users.find((u) => u.email === email)

    if (!user) {
      this.showAuthError("No account found with this email address")
      return
    }

    if (user.password !== this.hashPassword(password)) {
      this.showAuthError("Incorrect password")
      return
    }

    
    this.currentUser = {
      ...user,
      lastLogin: new Date().toISOString(),
      rememberMe: !!remember,
    }

    delete this.currentUser.password 

    localStorage.setItem("crystalUser", JSON.stringify(this.currentUser))

    if (remember) {
      localStorage.setItem(
        "crystalRememberUser",
        JSON.stringify({
          email: user.email,
          rememberMe: true,
        }),
      )
    }

    this.closeAuthModal()
    this.updateAuthUI()
    this.showAuthSuccess(`Welcome back, ${user.firstName}!`)
  }

  handleRegister(form) {
    const formData = new FormData(form)
    const userData = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
      terms: formData.get("terms"),
      newsletter: formData.get("newsletter"),
    }

    if (userData.password !== userData.confirmPassword) {
      this.showAuthError("Passwords do not match")
      return
    }

    if (userData.password.length < 6) {
      this.showAuthError("Password must be at least 6 characters long")
      return
    }

    if (this.users.find((u) => u.email === userData.email)) {
      this.showAuthError("An account with this email already exists")
      return
    }

   
    const newUser = {
      id: Date.now(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      password: this.hashPassword(userData.password),
      newsletter: !!userData.newsletter,
      createdAt: new Date().toISOString(),
      profile: {
        avatar: null,
        phone: "",
        address: {
          street: "",
          city: "",
          state: "",
          zipCode: "",
          country: "",
        },
        preferences: {
          favoriteCategories: [],
          notifications: {
            email: true,
            sms: false,
            push: true,
          },
        },
      },
    }

    this.users.push(newUser)
    localStorage.setItem("crystalUsers", JSON.stringify(this.users))

    this.currentUser = {
      ...newUser,
      lastLogin: new Date().toISOString(),
    }
    delete this.currentUser.password

    localStorage.setItem("crystalUser", JSON.stringify(this.currentUser))

    this.closeAuthModal()
    this.updateAuthUI()
    this.showAuthSuccess(`Welcome to Crystal Haven, ${newUser.firstName}!`)
  }

  logout() {
    this.currentUser = null
    localStorage.removeItem("crystalUser")
    localStorage.removeItem("crystalRememberUser")

    this.updateAuthUI()
    this.showAuthSuccess("You have been logged out successfully")

    if (window.location.pathname.includes("account") || window.location.pathname.includes("profile")) {
      window.location.href = "index.html"
    }
  }

  checkAuthStatus() {
    const rememberedUser = JSON.parse(localStorage.getItem("crystalRememberUser") || "null")
    if (rememberedUser && !this.currentUser) {
      const user = this.users.find((u) => u.email === rememberedUser.email)
      if (user) {
        this.currentUser = {
          ...user,
          lastLogin: new Date().toISOString(),
        }
        delete this.currentUser.password
        localStorage.setItem("crystalUser", JSON.stringify(this.currentUser))
        this.updateAuthUI()
      }
    }
  }

  updateAuthUI() {
    const authButtons = document.querySelectorAll(".auth-buttons")
    const userMenus = document.querySelectorAll(".user-menu")

    if (this.currentUser) {

      authButtons.forEach((container) => {
        container.innerHTML = `
                    <div class="user-dropdown">
                        <button class="user-btn">
                            <div class="user-avatar">
                                ${
                                  this.currentUser.profile?.avatar
                                    ? `<img src="${this.currentUser.profile.avatar}" alt="Avatar">`
                                    : `<i class="fas fa-user"></i>`
                                }
                            </div>
                            <span class="user-name">${this.currentUser.firstName}</span>
                            <i class="fas fa-chevron-down"></i>
                        </button>
                        <div class="user-dropdown-menu">
                            <a href="account.html" class="dropdown-item">
                                <i class="fas fa-user"></i> My Account
                            </a>
                            <a href="orders.html" class="dropdown-item">
                                <i class="fas fa-shopping-bag"></i> My Orders
                            </a>
                            <a href="wishlist.html" class="dropdown-item">
                                <i class="fas fa-heart"></i> Wishlist
                            </a>
                            <a href="settings.html" class="dropdown-item">
                                <i class="fas fa-cog"></i> Settings
                            </a>
                            <div class="dropdown-divider"></div>
                            <button class="dropdown-item logout-btn">
                                <i class="fas fa-sign-out-alt"></i> Logout
                            </button>
                        </div>
                    </div>
                `
      })

      this.setupUserDropdown()
    } else {
      authButtons.forEach((container) => {
        container.innerHTML = `
                    <button class="login-btn">Login</button>
                    <button class="register-btn">Sign Up</button>
                `
      })
    }
  }

  setupUserDropdown() {
    document.addEventListener("click", (e) => {
      if (e.target.closest(".user-btn")) {
        const dropdown = e.target.closest(".user-dropdown")
        dropdown.classList.toggle("active")
      } else {
        document.querySelectorAll(".user-dropdown").forEach((dropdown) => {
          dropdown.classList.remove("active")
        })
      }
    })
  }

  closeAuthModal() {
    const modal = document.querySelector(".auth-overlay")
    if (modal) {
      document.body.removeChild(modal)
      document.body.style.overflow = ""
    }
  }

  showAuthError(message) {
    this.showAuthNotification(message, "error")
  }

  showAuthSuccess(message) {
    this.showAuthNotification(message, "success")
  }

  showAuthNotification(message, type = "info") {
    const notification = document.createElement("div")
    notification.className = `auth-notification ${type}`
    notification.innerHTML = `
            <i class="fas fa-${type === "success" ? "check-circle" : type === "error" ? "exclamation-circle" : "info-circle"}"></i>
            <span>${message}</span>
        `

    document.body.appendChild(notification)

    setTimeout(() => {
      notification.classList.add("show")
    }, 100)

    setTimeout(() => {
      notification.classList.remove("show")
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification)
        }
      }, 300)
    }, 4000)
  }

  hashPassword(password) {
    let hash = 0
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash 
    }
    return hash.toString()
  }

  isLoggedIn() {
    return !!this.currentUser
  }

  getCurrentUser() {
    return this.currentUser
  }

  requireAuth() {
    if (!this.isLoggedIn()) {
      this.showAuthModal("login")
      return false
    }
    return true
  }

  createDemoUsers() {
    if (this.users.length === 0) {
      const demoUsers = [
        {
          id: 1,
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          password: this.hashPassword("password123"),
          newsletter: true,
          createdAt: new Date().toISOString(),
          profile: {
            avatar: null,
            phone: "+1 (555) 123-4567",
            address: {
              street: "123 Crystal Lane",
              city: "Mystic City",
              state: "CA",
              zipCode: "90210",
              country: "USA",
            },
            preferences: {
              favoriteCategories: ["Amethyst", "Clear Quartz"],
              notifications: {
                email: true,
                sms: false,
                push: true,
              },
            },
          },
        },
      ]

      this.users = demoUsers
      localStorage.setItem("crystalUsers", JSON.stringify(this.users))
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.authManager = new AuthManager()
  window.authManager.createDemoUsers() 
})
