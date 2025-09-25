
let products = []
let cart = JSON.parse(localStorage.getItem("crystalCart")) || []
const wishlist = JSON.parse(localStorage.getItem("crystalWishlist")) || []
let compareList = JSON.parse(localStorage.getItem("crystalCompare")) || []
let currentUser = JSON.parse(localStorage.getItem("crystalUser")) || null
const bootstrap = window.bootstrap 

document.addEventListener("DOMContentLoaded", () => {
  initializeApp()
})

async function initializeApp() {
  try {
    await loadProducts()

    updateCartCounter()
    updateWishlistCounter()
    updateCompareCounter()


    displayProducts(products)
    loadSpecialOffers()
    loadNewArrivals()


    initializeMap()


    setupEventListeners()

    console.log("Crystal Haven app initialized successfully!")
  } catch (error) {
    console.error("Error initializing app:", error)
  }
}


async function loadProducts() {
  try {
    const response = await fetch("products.json")
    const data = await response.json()
    products = data.products
    return products
  } catch (error) {
    console.error("Error loading products:", error)
    products = []
  }
}


function displayProducts(productsToShow, containerId = "productsGrid") {
  const container = document.getElementById(containerId)
  if (!container) return

  if (productsToShow.length === 0) {
    container.innerHTML = `
            <div class="col-12 text-center">
                <div class="glass-card">
                    <h4 class="text-white">No products found</h4>
                    <p class="text-white-50">Try adjusting your filters or check back later.</p>
                </div>
            </div>
        `
    return
  }

  container.innerHTML = productsToShow
    .map(
      (product) => `
        <div class="col-lg-4 col-md-6 mb-4" data-category="${product.category}">
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    <div class="product-actions">
                        <button class="action-btn" onclick="toggleWishlistItem(${product.id})" title="Add to Wishlist">
                            <i class="fas fa-heart ${isInWishlist(product.id) ? "text-danger" : ""}"></i>
                        </button>
                        <button class="action-btn" onclick="addToCompare(${product.id})" title="Compare">
                            <i class="fas fa-balance-scale ${isInCompare(product.id) ? "text-primary" : ""}"></i>
                        </button>
                        <button class="action-btn" onclick="viewProductDetails(${product.id})" title="Quick View">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                    ${product.isOnSale ? '<div class="badge bg-danger position-absolute top-0 start-0 m-2">Sale</div>' : ""}
                    ${product.isNew ? '<div class="badge bg-success position-absolute top-0 start-0 m-2" style="margin-top: ' + (product.isOnSale ? "40px" : "8px") + ' !important;">New</div>' : ""}
                </div>
                <div class="product-info">
                    <div class="product-category">${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</div>
                    <h5 class="product-title">${product.name}</h5>
                    <p class="product-description">${product.description.substring(0, 100)}...</p>
                    <div class="product-rating">
                        <div class="stars">
                            ${generateStars(product.rating)}
                        </div>
                        <span class="rating-text">(${product.reviews} reviews)</span>
                    </div>
                    <div class="product-price">
                        ${product.originalPrice ? `<span class="text-decoration-line-through text-muted me-2">$${product.originalPrice}</span>` : ""}
                        $${product.price}
                    </div>
                    
                    <button class="btn btn-primary glass-button w-100" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart me-2"></i>Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `,
    )
    .join("")
}




function generateStars(rating) {
  const fullStars = Math.floor(rating)
  const hasHalfStar = rating % 1 !== 0
  let starsHTML = ""

  for (let i = 0; i < fullStars; i++) {
    starsHTML += '<i class="fas fa-star"></i>'
  }

  if (hasHalfStar) {
    starsHTML += '<i class="fas fa-star-half-alt"></i>'
  }

  const emptyStars = 5 - Math.ceil(rating)
  for (let i = 0; i < emptyStars; i++) {
    starsHTML += '<i class="far fa-star"></i>'
  }

  return starsHTML
}


function filterProducts(category) {

  document.querySelectorAll(".filter-buttons .glass-button").forEach((btn) => {
    btn.classList.remove("active")
  })
  event.target.classList.add("active")


  const filteredProducts = category === "all" ? products : products.filter((product) => product.category === category)

  displayProducts(filteredProducts)

 
  scrollToSection("products")
}


function loadSpecialOffers() {
  const specialOffers = products.filter((product) => product.isOnSale).slice(0, 3)
  displayProducts(specialOffers, "specialOffersGrid")
}


function loadNewArrivals() {
  const newArrivals = products.filter((product) => product.isNew).slice(0, 3)
  displayProducts(newArrivals, "newArrivalsGrid")
}


function addToCart(productId) {
  const product = products.find((p) => p.id === productId)
  if (!product) return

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
  updateCartCounter()
  showNotification(`${product.name} added to cart!`, "success")
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId)
  localStorage.setItem("crystalCart", JSON.stringify(cart))
  updateCartCounter()
  displayCartItems()
}

function updateCartQuantity(productId, change) {
  const item = cart.find((item) => item.id === productId)
  if (!item) return

  item.quantity += change

  if (item.quantity <= 0) {
    removeFromCart(productId)
    return
  }

  localStorage.setItem("crystalCart", JSON.stringify(cart))
  updateCartCounter()
  displayCartItems()
}

function updateCartCounter() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  document.getElementById("cartCount").textContent = totalItems
}

function toggleCart() {
  displayCartItems()
  const cartModal = new bootstrap.Modal(document.getElementById("cartModal"))
  cartModal.show()
}

function displayCartItems() {
  const container = document.getElementById("cartItems")
  const totalElement = document.getElementById("cartTotal")

  if (cart.length === 0) {
    container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
                <h5 class="text-white">Your cart is empty</h5>
                <p class="text-white-50">Add some beautiful crystals to get started!</p>
            </div>
        `
    totalElement.textContent = "0.00"
    return
  }

  container.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="item-info">
                <div class="item-title">${item.name}</div>
                <div class="item-price">$${item.price}</div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, -1)">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `,
    )
    .join("")

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  totalElement.textContent = total.toFixed(2)
}

function toggleWishlistItem(productId) {
  const product = products.find((p) => p.id === productId)
  if (!product) return

  const existingIndex = wishlist.findIndex((item) => item.id === productId)

  if (existingIndex > -1) {
    wishlist.splice(existingIndex, 1)
    showNotification(`${product.name} removed from wishlist`, "info")
  } else {
    wishlist.push({
      ...product,
      addedAt: new Date().toISOString(),
    })
    showNotification(`${product.name} added to wishlist!`, "success")
  }

  localStorage.setItem("crystalWishlist", JSON.stringify(wishlist))
  updateWishlistCounter()

  const heartIcon = document.querySelector(`[onclick="toggleWishlistItem(${productId})"] i`)
  if (heartIcon) {
    heartIcon.classList.toggle("text-danger", isInWishlist(productId))
  }
}

function isInWishlist(productId) {
  return wishlist.some((item) => item.id === productId)
}

function updateWishlistCounter() {
  document.getElementById("wishlistCount").textContent = wishlist.length
}

function toggleWishlist() {
  displayWishlistItems()
  const wishlistModal = new bootstrap.Modal(document.getElementById("wishlistModal"))
  wishlistModal.show()
}

function displayWishlistItems() {
  const container = document.getElementById("wishlistItems")

  if (wishlist.length === 0) {
    container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-heart fa-3x text-muted mb-3"></i>
                <h5 class="text-white">Your wishlist is empty</h5>
                <p class="text-white-50">Save your favorite crystals for later!</p>
            </div>
        `
    return
  }

  container.innerHTML = wishlist
    .map(
      (item) => `
        <div class="wishlist-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="item-info">
                <div class="item-title">${item.name}</div>
                <div class="item-price">$${item.price}</div>
                <button class="btn btn-sm btn-primary glass-button mt-2" onclick="addToCart(${item.id})">
                    Add to Cart
                </button>
            </div>
            <button class="btn btn-sm btn-outline-danger" onclick="toggleWishlistItem(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `,
    )
    .join("")
}

function addToCompare(productId) {
  const product = products.find((p) => p.id === productId)
  if (!product) return

  if (compareList.length >= 3) {
    showNotification("You can only compare up to 3 products", "warning")
    return
  }

  if (isInCompare(productId)) {
    showNotification(`${product.name} is already in comparison`, "info")
    return
  }

  compareList.push(product)
  localStorage.setItem("crystalCompare", JSON.stringify(compareList))
  updateCompareCounter()
  showNotification(`${product.name} added to comparison!`, "success")

  const compareIcon = document.querySelector(`[onclick="addToCompare(${productId})"] i`)
  if (compareIcon) {
    compareIcon.classList.add("text-primary")
  }
}

function removeFromCompare(productId) {
  compareList = compareList.filter((item) => item.id !== productId)
  localStorage.setItem("crystalCompare", JSON.stringify(compareList))
  updateCompareCounter()
  displayCompareItems()
}

function isInCompare(productId) {
  return compareList.some((item) => item.id === productId)
}

function updateCompareCounter() {
  document.getElementById("compareCount").textContent = compareList.length
}

function toggleCompare() {
  displayCompareItems()
  const compareModal = new bootstrap.Modal(document.getElementById("compareModal"))
  compareModal.show()
}

function displayCompareItems() {
  const container = document.getElementById("compareItems")

  if (compareList.length === 0) {
    container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-balance-scale fa-3x text-muted mb-3"></i>
                <h5 class="text-white">No products to compare</h5>
                <p class="text-white-50">Add products to compare their features!</p>
            </div>
        `
    return
  }

  container.innerHTML = `
        <table class="compare-table">
            <thead>
                <tr>
                    <th>Product</th>
                    ${compareList
                      .map(
                        (item) => `
                        <th>
                            <img src="${item.image}" alt="${item.name}">
                            <h6 class="mt-2">${item.name}</h6>
                            <button class="btn btn-sm btn-outline-danger mt-2" onclick="removeFromCompare(${item.id})">
                                Remove
                            </button>
                        </th>
                    `,
                      )
                      .join("")}
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><strong>Price</strong></td>
                    ${compareList.map((item) => `<td>$${item.price}</td>`).join("")}
                </tr>
                <tr>
                    <td><strong>Rating</strong></td>
                    ${compareList.map((item) => `<td>${item.rating}/5 (${item.reviews} reviews)</td>`).join("")}
                </tr>
                <tr>
                    <td><strong>Origin</strong></td>
                    ${compareList.map((item) => `<td>${item.origin}</td>`).join("")}
                </tr>
                <tr>
                    <td><strong>Weight</strong></td>
                    ${compareList.map((item) => `<td>${item.weight}</td>`).join("")}
                </tr>
                <tr>
                    <td><strong>Chakra</strong></td>
                    ${compareList.map((item) => `<td>${item.chakra}</td>`).join("")}
                </tr>
                <tr>
                    <td><strong>Properties</strong></td>
                    ${compareList.map((item) => `<td>${item.properties.join(", ")}</td>`).join("")}
                </tr>
                <tr>
                    <td><strong>Actions</strong></td>
                    ${compareList
                      .map(
                        (item) => `
                        <td>
                            <button class="btn btn-sm btn-primary glass-button mb-2" onclick="addToCart(${item.id})">
                                Add to Cart
                            </button><br>
                            <button class="btn btn-sm btn-outline-light glass-button" onclick="toggleWishlistItem(${item.id})">
                                ${isInWishlist(item.id) ? "Remove from" : "Add to"} Wishlist
                            </button>
                        </td>
                    `,
                      )
                      .join("")}
                </tr>
            </tbody>
        </table>
    `
}


function viewProductDetails(productId) {
  const product = products.find((p) => p.id === productId)
  if (!product) return

  document.getElementById("productModalTitle").textContent = product.name
  document.getElementById("productModalBody").innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <img src="${product.image}" alt="${product.name}" class="img-fluid rounded">
            </div>
            <div class="col-md-6">
                <div class="product-category text-primary mb-2">${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</div>
                <h4 class="text-white mb-3">${product.name}</h4>
                <p class="text-white-50 mb-3">${product.description}</p>
                
                <div class="mb-3">
                    <div class="product-rating">
                        <div class="stars">
                            ${generateStars(product.rating)}
                        </div>
                        <span class="rating-text ms-2">${product.rating}/5 (${product.reviews} reviews)</span>
                    </div>
                </div>
                
                <div class="mb-3">
                    <h5 class="text-primary">
                        ${product.originalPrice ? `<span class="text-decoration-line-through text-muted me-2">$${product.originalPrice}</span>` : ""}
                        $${product.price}
                    </h5>
                </div>
                
                <div class="mb-3">
                    <h6 class="text-white">Properties:</h6>
                    <div class="d-flex flex-wrap gap-2">
                        ${product.properties.map((prop) => `<span class="badge bg-primary">${prop}</span>`).join("")}
                    </div>
                </div>
                
                <div class="row mb-3">
                    <div class="col-6">
                        <small class="text-white-50">Origin:</small><br>
                        <span class="text-white">${product.origin}</span>
                    </div>
                    <div class="col-6">
                        <small class="text-white-50">Weight:</small><br>
                        <span class="text-white">${product.weight}</span>
                    </div>
                </div>
                
                <div class="mb-3">
                    <small class="text-white-50">Associated Chakra:</small><br>
                    <span class="text-white">${product.chakra}</span>
                </div>
                
                <div class="mb-3">
                    <small class="text-white-50">Stock:</small><br>
                    <span class="text-white">${product.stock} available</span>
                </div>
                
                <div class="d-grid gap-2">
                    <button class="btn btn-primary glass-button" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart me-2"></i>Add to Cart
                    </button>
                    <div class="row">
                        <div class="col-6">
                            <button class="btn btn-outline-light glass-button w-100" onclick="toggleWishlistItem(${product.id})">
                                <i class="fas fa-heart me-2"></i>Wishlist
                            </button>
                        </div>
                        <div class="col-6">
                            <button class="btn btn-outline-light glass-button w-100" onclick="addToCompare(${product.id})">
                                <i class="fas fa-balance-scale me-2"></i>Compare
                            </button>
                        </div>
                        <div class="col-9">
                            <button class="btn btn-outline-light glass-button w-100" onclick="downloadProductDetails(${product.id})">
                                <i class="fa-solid fa-file-arrow-down"></i> Download Detail
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `

  const productModal = new bootstrap.Modal(document.getElementById("productModal"))
  productModal.show()
}









function downloadProductDetails(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;


  const details = `
Product Name: ${product.name}
Category: ${product.category}
Description: ${product.description}
Rating: ${product.rating}/5 (${product.reviews} reviews)
Price: $${product.price}${product.originalPrice ? ` (Original: $${product.originalPrice})` : ""}
Properties: ${product.properties.join(", ")}
Origin: ${product.origin}
Weight: ${product.weight}
Associated Chakra: ${product.chakra}
Stock: ${product.stock} available
  `;

  const blob = new Blob([details], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${product.name.replace(/\s+/g, "_")}_details.txt`;
  a.click();

  URL.revokeObjectURL(url);
}


function initializeMap() {
  const mapContainer = document.getElementById("map")
  if (mapContainer) {
    mapContainer.innerHTML = `
            <div class="d-flex align-items-center justify-content-center h-100 text-white">
                <div class="text-center">
                    <i class="fas fa-map-marker-alt fa-3x mb-3"></i>
                    <h5>Crystal Haven Store</h5>
                    <p>123 Crystal Street<br>Gemstone District<br>New York, NY 10001</p>
                    <small class="text-white-50">Interactive map would load here with Google Maps API</small>
                </div>
            </div>
        `
  }
}

function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: "smooth" })
  }
}

function showNotification(message, type = "info") {
  const notification = document.createElement("div")
  notification.className = `alert alert-${type === "error" ? "danger" : type} alert-dismissible fade show position-fixed`
  notification.style.cssText = "top: 100px; right: 20px; z-index: 9999; min-width: 300px;"
  notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `

  document.body.appendChild(notification)

  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove()
    }
  }, 5000)
}

function searchProducts(query) {
  if (!query.trim()) {
    displayProducts(products)
    return
  }

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.description.toLowerCase().includes(query.toLowerCase()) ||
      product.category.toLowerCase().includes(query.toLowerCase()) ||
      product.properties.some((prop) => prop.toLowerCase().includes(query.toLowerCase())),
  )

  displayProducts(filteredProducts)
}


document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault()
    const target = document.querySelector(this.getAttribute("href"))
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }
  })
})


function showLoading(elementId) {
  const element = document.getElementById(elementId)
  if (element) {
    element.innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="text-white mt-3">Loading crystals...</p>
            </div>
        `
  }
}

const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = "1"
      entry.target.style.transform = "translateY(0)"
    }
  })
}, observerOptions)

document.addEventListener("DOMContentLoaded", () => {
  const animatedElements = document.querySelectorAll(".glass-card, .product-card")
  animatedElements.forEach((el) => {
    el.style.opacity = "0"
    el.style.transform = "translateY(30px)"
    el.style.transition = "opacity 0.6s ease, transform 0.6s ease"
    observer.observe(el)
  })
})

console.log("🔮 Crystal Haven - Where magic meets technology! ✨")



















function openSideBar(){
    let sidebar = document.getElementById("sidebar-nav");
    let content = document.getElementById("main-content");
    sidebar.style.display = 'block';
    content.classList.add("blur-background");
}

function closeSideBar(){
    let sidebar = document.getElementById("sidebar-nav");
    let content = document.getElementById("main-content");
    sidebar.style.display = 'none';
    content.classList.remove("blur-background");
}
const crystals = [
  "Rose Quartz", 
  "Amethyst", 
  "Clear Quartz", 
  "Citrine", 
  "Obsidian", 
  "Tiger’s Eye", 
  "Moonstone", 
  "Aquamarine"
];

function showSuggestions(value) {
  const suggestionsBox = document.getElementById("suggestions");
  suggestionsBox.innerHTML = ""; 

  if (value.trim() === "") {
    suggestionsBox.style.display = "none";
    return;
  }


  const filtered = crystals.filter(item =>
    item.toLowerCase().includes(value.toLowerCase())
  );

  if (filtered.length === 0) {
    suggestionsBox.innerHTML = "<p>No results found</p>";
  } else {
    filtered.forEach(item => {
      let p = document.createElement("p");
      p.textContent = item;
      p.onclick = () => selectSuggestion(item);
      suggestionsBox.appendChild(p);
    });
  }

  suggestionsBox.style.display = "block";
}

function selectSuggestion(item) {
  document.getElementById("searchInput").value = item;
  document.getElementById("suggestions").style.display = "none";
}



    window.addEventListener("load", function() {
      document.getElementById("loader").style.display = "none";
      document.getElementById("content").style.display = "block";
    });
