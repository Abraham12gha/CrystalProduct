
class ProductManager {
  constructor() {
    this.products = []
    this.categories = []
    this.currentFilter = "All"
    this.currentSort = "featured"
    this.searchQuery = ""
    this.init()
  }

  async init() {
    await this.loadProducts()
    this.renderProducts()
    this.setupEventListeners()
  }

  async loadProducts() {
    try {
      const response = await fetch("./products.json")
      const data = await response.json()
      this.products = data.crystals
      this.categories = data.categories
      this.renderCategories()
    } catch (error) {
      console.error("Error loading products:", error)
      this.showError("Failed to load products. Please try again later.")
    }
  }

  renderCategories() {
    const categoryFilter = document.getElementById("categoryFilter")
    if (!categoryFilter) return

    categoryFilter.innerHTML = this.categories
      .map(
        (category) => `
            <button class="category-btn ${category === this.currentFilter ? "active" : ""}" 
                    data-category="${category}">
                ${category}
            </button>
        `,
      )
      .join("")
  }

  renderProducts() {
    const productsContainer = document.getElementById("productsContainer")
    if (!productsContainer) return

    const filteredProducts = this.getFilteredProducts()

    if (filteredProducts.length === 0) {
      productsContainer.innerHTML = `
                <div class="no-products">
                    <i class="fas fa-gem"></i>
                    <h3>No crystals found</h3>
                    <p>Try adjusting your filters or search terms</p>
                </div>
            `
      return
    }

    productsContainer.innerHTML = filteredProducts
      .map(
        (product) => `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    <div class="product-badges">
                        ${product.newArrival ? '<span class="badge new">New</span>' : ""}
                        ${product.specialOffer ? '<span class="badge sale">Sale</span>' : ""}
                        ${product.featured ? '<span class="badge featured">Featured</span>' : ""}
                    </div>
                    <div class="product-actions">
                        <button class="action-btn wishlist-btn" data-product-id="${product.id}" title="Add to Wishlist">
                            <i class="far fa-heart"></i>
                        </button>
                        <button class="action-btn compare-btn" data-product-id="${product.id}" title="Compare">
                            <i class="fas fa-balance-scale"></i>
                        </button>
                        <button class="action-btn quick-view-btn" data-product-id="${product.id}" title="Quick View">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-category">${product.category}</div>
                    <h3 class="product-name">${product.name}</h3>
                    <div class="product-properties">
                        ${product.properties
                          .slice(0, 2)
                          .map((prop) => `<span class="property-tag">${prop}</span>`)
                          .join("")}
                    </div>
                    <div class="product-rating">
                        <div class="stars">
                            ${this.renderStars(product.rating)}
                        </div>
                        <span class="rating-text">${product.rating} (${product.reviews})</span>
                    </div>
                    <div class="product-price">
                        <span class="current-price">$${product.price}</span>
                        ${product.originalPrice > product.price ? `<span class="original-price">$${product.originalPrice}</span>` : ""}
                    </div>
                    <button class="add-to-cart-btn" data-product-id="${product.id}">
                        <i class="fas fa-shopping-cart"></i>
                        Add to Cart
                    </button>
                </div>
            </div>
        `,
      )
      .join("")

    this.animateProductCards()
  }

  renderStars(rating) {
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0
    let stars = ""

    for (let i = 0; i < fullStars; i++) {
      stars += '<i class="fas fa-star"></i>'
    }

    if (hasHalfStar) {
      stars += '<i class="fas fa-star-half-alt"></i>'
    }

    const emptyStars = 5 - Math.ceil(rating)
    for (let i = 0; i < emptyStars; i++) {
      stars += '<i class="far fa-star"></i>'
    }

    return stars
  }

  getFilteredProducts() {
    let filtered = this.products


    if (this.currentFilter !== "All") {
      filtered = filtered.filter((product) => product.category === this.currentFilter)
    }

    if (this.searchQuery) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          product.properties.some((prop) => prop.toLowerCase().includes(this.searchQuery.toLowerCase())),
      )
    }

    return this.sortProducts(filtered)
  }

  sortProducts(products) {
    switch (this.currentSort) {
      case "price-low":
        return products.sort((a, b) => a.price - b.price)
      case "price-high":
        return products.sort((a, b) => b.price - a.price)
      case "rating":
        return products.sort((a, b) => b.rating - a.rating)
      case "newest":
        return products.sort((a, b) => b.newArrival - a.newArrival)
      case "name":
        return products.sort((a, b) => a.name.localeCompare(b.name))
      default: // featured
        return products.sort((a, b) => b.featured - a.featured)
    }
  }

  animateProductCards() {
    const cards = document.querySelectorAll(".product-card")
    cards.forEach((card, index) => {
      card.style.opacity = "0"
      card.style.transform = "translateY(20px)"

      setTimeout(() => {
        card.style.transition = "all 0.5s ease"
        card.style.opacity = "1"
        card.style.transform = "translateY(0)"
      }, index * 100)
    })
  }

  setupEventListeners() {

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("category-btn")) {
        this.currentFilter = e.target.dataset.category
        document.querySelectorAll(".category-btn").forEach((btn) => btn.classList.remove("active"))
        e.target.classList.add("active")
        this.renderProducts()
      }
    })

    const sortSelect = document.getElementById("sortSelect")
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        this.currentSort = e.target.value
        this.renderProducts()
      })
    }

    const searchInput = document.getElementById("searchInput")
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value
        this.renderProducts()
      })
    }

    document.addEventListener("click", (e) => {
      const productId = Number.parseInt(e.target.dataset.productId)

      if (e.target.classList.contains("add-to-cart-btn")) {
        this.addToCart(productId)
      } else if (
        e.target.classList.contains("wishlist-btn") ||
        e.target.parentElement.classList.contains("wishlist-btn")
      ) {
        this.toggleWishlist(productId)
      } else if (
        e.target.classList.contains("compare-btn") ||
        e.target.parentElement.classList.contains("compare-btn")
      ) {
        this.toggleCompare(productId)
      } else if (
        e.target.classList.contains("quick-view-btn") ||
        e.target.parentElement.classList.contains("quick-view-btn")
      ) {
        this.showQuickView(productId)
      }
    })
  }

  addToCart(productId) {
    const product = this.products.find((p) => p.id === productId)
    if (!product) return


    const cart = JSON.parse(localStorage.getItem("crystalCart") || "[]")


    const existingItem = cart.find((item) => item.id === productId)

    if (existingItem) {
      existingItem.quantity += 1
    } else {
      cart.push({
        ...product,
        quantity: 1,
        addedAt: new Date().toISOString(),
      })
    }

    
    localStorage.setItem("crystalCart", JSON.stringify(cart))


    this.updateCartCount()
    this.showNotification(`${product.name} added to cart!`, "success")


    const button = document.querySelector(`[data-product-id="${productId}"].add-to-cart-btn`)
    if (button) {
      button.innerHTML = '<i class="fas fa-check"></i> Added!'
      button.classList.add("added")
      setTimeout(() => {
        button.innerHTML = '<i class="fas fa-shopping-cart"></i> Add to Cart'
        button.classList.remove("added")
      }, 2000)
    }
  }

  toggleWishlist(productId) {
    const product = this.products.find((p) => p.id === productId)
    if (!product) return

    const wishlist = JSON.parse(localStorage.getItem("crystalWishlist") || "[]")
    const existingIndex = wishlist.findIndex((item) => item.id === productId)

    if (existingIndex > -1) {
      wishlist.splice(existingIndex, 1)
      this.showNotification(`${product.name} removed from wishlist`, "info")
    } else {
      wishlist.push({
        ...product,
        addedAt: new Date().toISOString(),
      })
      this.showNotification(`${product.name} added to wishlist!`, "success")
    }

    localStorage.setItem("crystalWishlist", JSON.stringify(wishlist))
    this.updateWishlistUI()
  }

  toggleCompare(productId) {
    const product = this.products.find((p) => p.id === productId)
    if (!product) return

    const compareList = JSON.parse(localStorage.getItem("crystalCompare") || "[]")
    const existingIndex = compareList.findIndex((item) => item.id === productId)

    if (existingIndex > -1) {
      compareList.splice(existingIndex, 1)
      this.showNotification(`${product.name} removed from comparison`, "info")
    } else {
      if (compareList.length >= 4) {
        this.showNotification("You can only compare up to 4 products", "warning")
        return
      }
      compareList.push(product)
      this.showNotification(`${product.name} added to comparison!`, "success")
    }

    localStorage.setItem("crystalCompare", JSON.stringify(compareList))
    this.updateCompareUI()
  }

  showQuickView(productId) {
    const product = this.products.find((p) => p.id === productId)
    if (!product) return


    const modal = document.createElement("div")
    modal.className = "modal-overlay"
    modal.innerHTML = `
            <div class="quick-view-modal">
                <button class="modal-close">&times;</button>
                <div class="quick-view-content">
                    <div class="quick-view-image">
                        <img src="${product.image}" alt="${product.name}">
                    </div>
                    <div class="quick-view-info">
                        <div class="product-category">${product.category}</div>
                        <h2>${product.name}</h2>
                        <div class="product-rating">
                            <div class="stars">${this.renderStars(product.rating)}</div>
                            <span>${product.rating} (${product.reviews} reviews)</span>
                        </div>
                        <div class="product-price">
                            <span class="current-price">$${product.price}</span>
                            ${product.originalPrice > product.price ? `<span class="original-price">$${product.originalPrice}</span>` : ""}
                        </div>
                        <p class="product-description">${product.description}</p>
                        <div class="product-details">
                            <div class="detail-item">
                                <strong>Properties:</strong> ${product.properties.join(", ")}
                            </div>
                            <div class="detail-item">
                                <strong>Chakra:</strong> ${product.chakra}
                            </div>
                            <div class="detail-item">
                                <strong>Origin:</strong> ${product.origin}
                            </div>
                            <div class="detail-item">
                                <strong>Size:</strong> ${product.size}
                            </div>
                        </div>
                        <div class="quick-view-actions">
                            <button class="add-to-cart-btn" data-product-id="${product.id}">
                                <i class="fas fa-shopping-cart"></i> Add to Cart
                            </button>
                            <button class="wishlist-btn" data-product-id="${product.id}">
                                <i class="far fa-heart"></i> Wishlist
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `

    document.body.appendChild(modal)
    document.body.style.overflow = "hidden"

  
    modal.querySelector(".modal-close").addEventListener("click", () => {
      document.body.removeChild(modal)
      document.body.style.overflow = ""
    })

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal)
        document.body.style.overflow = ""
      }
    })
  }

  updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("crystalCart") || "[]")
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

    const cartCountElements = document.querySelectorAll(".cart-count")
    cartCountElements.forEach((element) => {
      element.textContent = totalItems
      element.style.display = totalItems > 0 ? "block" : "none"
    })
  }

  updateWishlistUI() {
    const wishlist = JSON.parse(localStorage.getItem("crystalWishlist") || "[]")


    document.querySelectorAll(".wishlist-btn").forEach((btn) => {
      const productId = Number.parseInt(btn.dataset.productId)
      const isInWishlist = wishlist.some((item) => item.id === productId)
      const icon = btn.querySelector("i")

      if (isInWishlist) {
        icon.className = "fas fa-heart"
        btn.classList.add("active")
      } else {
        icon.className = "far fa-heart"
        btn.classList.remove("active")
      }
    })
  }

  updateCompareUI() {
    const compareList = JSON.parse(localStorage.getItem("crystalCompare") || "[]")

  
    document.querySelectorAll(".compare-btn").forEach((btn) => {
      const productId = Number.parseInt(btn.dataset.productId)
      const isInCompare = compareList.some((item) => item.id === productId)

      if (isInCompare) {
        btn.classList.add("active")
      } else {
        btn.classList.remove("active")
      }
    })


    const compareCountElements = document.querySelectorAll(".compare-count")
    compareCountElements.forEach((element) => {
      element.textContent = compareList.length
      element.style.display = compareList.length > 0 ? "block" : "none"
    })
  }

  showNotification(message, type = "info") {
    const notification = document.createElement("div")
    notification.className = `notification ${type}`
    notification.innerHTML = `
            <i class="fas fa-${type === "success" ? "check-circle" : type === "warning" ? "exclamation-triangle" : "info-circle"}"></i>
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
    }, 3000)
  }

  showError(message) {
    const productsContainer = document.getElementById("productsContainer")
    if (productsContainer) {
      productsContainer.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Oops! Something went wrong</h3>
                    <p>${message}</p>
                    <button onclick="location.reload()" class="retry-btn">Try Again</button>
                </div>
            `
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.productManager = new ProductManager()
})
