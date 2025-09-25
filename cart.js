
class CartManager {
  constructor() {
    this.cart = JSON.parse(localStorage.getItem("crystalCart") || "[]")
    this.init()
  }

  init() {
    this.updateCartUI()
    this.setupEventListeners()
  }

  setupEventListeners() {
    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("cart-toggle") || e.target.closest(".cart-toggle")) {
        this.toggleCartSidebar()
      }
    })

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("remove-item")) {
        const productId = Number.parseInt(e.target.dataset.productId)
        this.removeFromCart(productId)
      } else if (e.target.classList.contains("quantity-btn")) {
        const productId = Number.parseInt(e.target.dataset.productId)
        const action = e.target.dataset.action
        this.updateQuantity(productId, action)
      }
    })


    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("checkout-btn")) {
        this.proceedToCheckout()
      }
    })


    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("cart-overlay") || e.target.classList.contains("close-cart")) {
        this.closeCartSidebar()
      }
    })
  }

  addToCart(product, quantity = 1) {
    const existingItem = this.cart.find((item) => item.id === product.id)

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      this.cart.push({
        ...product,
        quantity: quantity,
        addedAt: new Date().toISOString(),
      })
    }

    this.saveCart()
    this.updateCartUI()
    this.showCartNotification(`${product.name} added to cart!`)
  }

  removeFromCart(productId) {
    const itemIndex = this.cart.findIndex((item) => item.id === productId)
    if (itemIndex > -1) {
      const removedItem = this.cart[itemIndex]
      this.cart.splice(itemIndex, 1)
      this.saveCart()
      this.updateCartUI()
      this.showCartNotification(`${removedItem.name} removed from cart`)
    }
  }

  updateQuantity(productId, action) {
    const item = this.cart.find((item) => item.id === productId)
    if (!item) return

    if (action === "increase") {
      item.quantity += 1
    } else if (action === "decrease") {
      item.quantity -= 1
      if (item.quantity <= 0) {
        this.removeFromCart(productId)
        return
      }
    }

    this.saveCart()
    this.updateCartUI()
  }

  clearCart() {
    this.cart = []
    this.saveCart()
    this.updateCartUI()
    this.showCartNotification("Cart cleared")
  }

  saveCart() {
    localStorage.setItem("crystalCart", JSON.stringify(this.cart))
  }

  getCartTotal() {
    return this.cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  getCartItemCount() {
    return this.cart.reduce((total, item) => total + item.quantity, 0)
  }

  updateCartUI() {
    this.updateCartCount()
    this.updateCartSidebar()
  }

  updateCartCount() {
    const cartCountElements = document.querySelectorAll(".cart-count")
    const itemCount = this.getCartItemCount()

    cartCountElements.forEach((element) => {
      element.textContent = itemCount
      element.style.display = itemCount > 0 ? "flex" : "none"
    })
  }

  updateCartSidebar() {
    const cartSidebar = document.getElementById("cartSidebar")
    if (!cartSidebar) return

    const cartItems = cartSidebar.querySelector(".cart-items")
    const cartTotal = cartSidebar.querySelector(".cart-total")
    const emptyCart = cartSidebar.querySelector(".empty-cart")

    if (this.cart.length === 0) {
      cartItems.style.display = "none"
      cartTotal.style.display = "none"
      emptyCart.style.display = "block"
      return
    }

    cartItems.style.display = "block"
    cartTotal.style.display = "block"
    emptyCart.style.display = "none"

    cartItems.innerHTML = this.cart
      .map(
        (item) => `
            <div class="cart-item" data-product-id="${item.id}">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <div class="cart-item-price">$${item.price}</div>
                    <div class="cart-item-controls">
                        <div class="quantity-controls">
                            <button class="quantity-btn" data-product-id="${item.id}" data-action="decrease">-</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="quantity-btn" data-product-id="${item.id}" data-action="increase">+</button>
                        </div>
                        <button class="remove-item" data-product-id="${item.id}" title="Remove item">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="cart-item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `,
      )
      .join("")

    const total = this.getCartTotal()
    cartTotal.querySelector(".total-amount").textContent = `$${total.toFixed(2)}`
  }

  toggleCartSidebar() {
    const cartSidebar = document.getElementById("cartSidebar")
    const cartOverlay = document.getElementById("cartOverlay")

    if (cartSidebar && cartOverlay) {
      cartSidebar.classList.toggle("open")
      cartOverlay.classList.toggle("active")
      document.body.classList.toggle("cart-open")
    }
  }

  closeCartSidebar() {
    const cartSidebar = document.getElementById("cartSidebar")
    const cartOverlay = document.getElementById("cartOverlay")

    if (cartSidebar && cartOverlay) {
      cartSidebar.classList.remove("open")
      cartOverlay.classList.remove("active")
      document.body.classList.remove("cart-open")
    }
  }

  proceedToCheckout() {
    if (this.cart.length === 0) {
      this.showCartNotification("Your cart is empty", "warning")
      return
    }
    const checkoutData = {
      items: this.cart,
      total: this.getCartTotal(),
      timestamp: new Date().toISOString(),
    }

    localStorage.setItem("crystalCheckout", JSON.stringify(checkoutData))


    window.location.href = "checkout.html"
  }

  showCartNotification(message, type = "success") {
    const notification = document.createElement("div")
    notification.className = `cart-notification ${type}`
    notification.innerHTML = `
            <i class="fas fa-${type === "success" ? "check-circle" : "exclamation-triangle"}"></i>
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
    }, 2000)
  }
}

class WishlistManager {
  constructor() {
    this.wishlist = JSON.parse(localStorage.getItem("crystalWishlist") || "[]")
    this.init()
  }

  init() {
    this.updateWishlistUI()
    this.setupEventListeners()
  }

  setupEventListeners() {
    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("wishlist-toggle") || e.target.closest(".wishlist-toggle")) {
        this.toggleWishlistSidebar()
      }
    })

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("remove-from-wishlist")) {
        const productId = Number.parseInt(e.target.dataset.productId)
        this.removeFromWishlist(productId)
      }
    })

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("wishlist-overlay") || e.target.classList.contains("close-wishlist")) {
        this.closeWishlistSidebar()
      }
    })
  }

  addToWishlist(product) {
    const existingItem = this.wishlist.find((item) => item.id === product.id)

    if (!existingItem) {
      this.wishlist.push({
        ...product,
        addedAt: new Date().toISOString(),
      })
      this.saveWishlist()
      this.updateWishlistUI()
      this.showWishlistNotification(`${product.name} added to wishlist!`)
    }
  }

  removeFromWishlist(productId) {
    const itemIndex = this.wishlist.findIndex((item) => item.id === productId)
    if (itemIndex > -1) {
      const removedItem = this.wishlist[itemIndex]
      this.wishlist.splice(itemIndex, 1)
      this.saveWishlist()
      this.updateWishlistUI()
      this.showWishlistNotification(`${removedItem.name} removed from wishlist`)
    }
  }

  saveWishlist() {
    localStorage.setItem("crystalWishlist", JSON.stringify(this.wishlist))
  }

  updateWishlistUI() {
    this.updateWishlistCount()
    this.updateWishlistSidebar()
    this.updateWishlistButtons()
  }

  updateWishlistCount() {
    const wishlistCountElements = document.querySelectorAll(".wishlist-count")
    const itemCount = this.wishlist.length

    wishlistCountElements.forEach((element) => {
      element.textContent = itemCount
      element.style.display = itemCount > 0 ? "flex" : "none"
    })
  }

  updateWishlistSidebar() {
    const wishlistSidebar = document.getElementById("wishlistSidebar")
    if (!wishlistSidebar) return

    const wishlistItems = wishlistSidebar.querySelector(".wishlist-items")
    const emptyWishlist = wishlistSidebar.querySelector(".empty-wishlist")

    if (this.wishlist.length === 0) {
      wishlistItems.style.display = "none"
      emptyWishlist.style.display = "block"
      return
    }

    wishlistItems.style.display = "block"
    emptyWishlist.style.display = "none"

    wishlistItems.innerHTML = this.wishlist
      .map(
        (item) => `
            <div class="wishlist-item" data-product-id="${item.id}">
                <div class="wishlist-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="wishlist-item-details">
                    <h4 class="wishlist-item-name">${item.name}</h4>
                    <div class="wishlist-item-price">$${item.price}</div>
                    <div class="wishlist-item-actions">
                        <button class="add-to-cart-btn" data-product-id="${item.id}">
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                        <button class="remove-from-wishlist" data-product-id="${item.id}" title="Remove from wishlist">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `,
      )
      .join("")
  }

  updateWishlistButtons() {
    document.querySelectorAll(".wishlist-btn").forEach((btn) => {
      const productId = Number.parseInt(btn.dataset.productId)
      const isInWishlist = this.wishlist.some((item) => item.id === productId)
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

  toggleWishlistSidebar() {
    const wishlistSidebar = document.getElementById("wishlistSidebar")
    const wishlistOverlay = document.getElementById("wishlistOverlay")

    if (wishlistSidebar && wishlistOverlay) {
      wishlistSidebar.classList.toggle("open")
      wishlistOverlay.classList.toggle("active")
      document.body.classList.toggle("wishlist-open")
    }
  }

  closeWishlistSidebar() {
    const wishlistSidebar = document.getElementById("wishlistSidebar")
    const wishlistOverlay = document.getElementById("wishlistOverlay")

    if (wishlistSidebar && wishlistOverlay) {
      wishlistSidebar.classList.remove("open")
      wishlistOverlay.classList.remove("active")
      document.body.classList.remove("wishlist-open")
    }
  }

  showWishlistNotification(message, type = "success") {
    const notification = document.createElement("div")
    notification.className = `wishlist-notification ${type}`
    notification.innerHTML = `
            <i class="fas fa-${type === "success" ? "heart" : "exclamation-triangle"}"></i>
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
    }, 2000)
  }
}

class CompareManager {
  constructor() {
    this.compareList = JSON.parse(localStorage.getItem("crystalCompare") || "[]")
    this.maxCompareItems = 4
    this.init()
  }

  init() {
    this.updateCompareUI()
    this.setupEventListeners()
  }

  setupEventListeners() {
    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("compare-toggle") || e.target.closest(".compare-toggle")) {
        this.showCompareModal()
      }
    })

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("remove-from-compare")) {
        const productId = Number.parseInt(e.target.dataset.productId)
        this.removeFromCompare(productId)
      }
    })

    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("compare-overlay") || e.target.classList.contains("close-compare")) {
        this.closeCompareModal()
      }
    })
  }

  addToCompare(product) {
    if (this.compareList.length >= this.maxCompareItems) {
      this.showCompareNotification(`You can only compare up to ${this.maxCompareItems} products`, "warning")
      return false
    }

    const existingItem = this.compareList.find((item) => item.id === product.id)

    if (!existingItem) {
      this.compareList.push(product)
      this.saveCompareList()
      this.updateCompareUI()
      this.showCompareNotification(`${product.name} added to comparison!`)
      return true
    }

    return false
  }

  removeFromCompare(productId) {
    const itemIndex = this.compareList.findIndex((item) => item.id === productId)
    if (itemIndex > -1) {
      const removedItem = this.compareList[itemIndex]
      this.compareList.splice(itemIndex, 1)
      this.saveCompareList()
      this.updateCompareUI()
      this.showCompareNotification(`${removedItem.name} removed from comparison`)
    }
  }

  clearCompareList() {
    this.compareList = []
    this.saveCompareList()
    this.updateCompareUI()
    this.showCompareNotification("Comparison list cleared")
  }

  saveCompareList() {
    localStorage.setItem("crystalCompare", JSON.stringify(this.compareList))
  }

  updateCompareUI() {
    this.updateCompareCount()
    this.updateCompareButtons()
  }

  updateCompareCount() {
    const compareCountElements = document.querySelectorAll(".compare-count")
    const itemCount = this.compareList.length

    compareCountElements.forEach((element) => {
      element.textContent = itemCount
      element.style.display = itemCount > 0 ? "flex" : "none"
    })
  }

  updateCompareButtons() {
    document.querySelectorAll(".compare-btn").forEach((btn) => {
      const productId = Number.parseInt(btn.dataset.productId)
      const isInCompare = this.compareList.some((item) => item.id === productId)

      if (isInCompare) {
        btn.classList.add("active")
      } else {
        btn.classList.remove("active")
      }
    })
  }

  showCompareModal() {
    if (this.compareList.length === 0) {
      this.showCompareNotification("No products to compare", "warning")
      return
    }

    const modal = document.createElement("div")
    modal.className = "modal-overlay compare-modal-overlay"
    modal.innerHTML = `
            <div class="compare-modal">
                <div class="compare-header">
                    <h2>Compare Crystals</h2>
                    <button class="close-compare">&times;</button>
                </div>
                <div class="compare-content">
                    ${this.renderCompareTable()}
                </div>
            </div>
        `

    document.body.appendChild(modal)
    document.body.style.overflow = "hidden"

    
    modal.querySelector(".close-compare").addEventListener("click", () => {
      this.closeCompareModal()
    })

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        this.closeCompareModal()
      }
    })
  }

  renderCompareTable() {
    if (this.compareList.length === 0) {
      return '<div class="empty-compare">No products to compare</div>'
    }

    return `
            <div class="compare-table">
                <div class="compare-row compare-images">
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">
                            <img src="${product.image}" alt="${product.name}">
                            <button class="remove-from-compare" data-product-id="${product.id}">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Name</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">
                            <strong>${product.name}</strong>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Price</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">
                            <span class="price">$${product.price}</span>
                            ${product.originalPrice > product.price ? `<span class="original-price">$${product.originalPrice}</span>` : ""}
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Category</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">${product.category}</div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Properties</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">
                            ${product.properties.map((prop) => `<span class="property-tag">${prop}</span>`).join("")}
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Chakra</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">${product.chakra}</div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Origin</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">${product.origin}</div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Size</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">${product.size}</div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Rating</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">
                            <div class="rating">
                                ${this.renderStars(product.rating)}
                                <span>${product.rating}</span>
                            </div>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                
                <div class="compare-row">
                    <div class="compare-label">Actions</div>
                    ${this.compareList
                      .map(
                        (product) => `
                        <div class="compare-cell">
                            <button class="add-to-cart-btn" data-product-id="${product.id}">
                                <i class="fas fa-shopping-cart"></i> Add to Cart
                            </button>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
            </div>
        `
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

  closeCompareModal() {
    const modal = document.querySelector(".compare-modal-overlay")
    if (modal) {
      document.body.removeChild(modal)
      document.body.style.overflow = ""
    }
  }

  showCompareNotification(message, type = "success") {
    const notification = document.createElement("div")
    notification.className = `compare-notification ${type}`
    notification.innerHTML = `
            <i class="fas fa-${type === "success" ? "balance-scale" : "exclamation-triangle"}"></i>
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
    }, 2000)
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.cartManager = new CartManager()
  window.wishlistManager = new WishlistManager()
  window.compareManager = new CompareManager()
})
