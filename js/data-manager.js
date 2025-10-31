// SkateSwap Data Management System
class DataManager {
  constructor() {
    this.initializeStorage()
  }

  // Initialize default data structure
  initializeStorage() {
    if (!localStorage.getItem("skateswap_users")) {
      localStorage.setItem("skateswap_users", JSON.stringify([]))
    }
    if (!localStorage.getItem("skateswap_products")) {
      localStorage.setItem("skateswap_products", JSON.stringify([]))
    }
    if (!localStorage.getItem("skateswap_listings")) {
      localStorage.setItem("skateswap_listings", JSON.stringify([]))
    }
    if (!localStorage.getItem("skateswap_current_user")) {
      localStorage.setItem("skateswap_current_user", JSON.stringify(null))
    }
  }

  // User Management
  createUser(userData) {
    const users = this.getUsers()
    const newUser = {
      id: this.generateId(),
      username: userData.username,
      email: userData.email,
      password: userData.password, // In real app, this should be hashed
      firstName: userData.firstName,
      lastName: userData.lastName,
      location: userData.location,
      phone: userData.phone,
      createdAt: new Date().toISOString(),
      avatar: userData.avatar || "/skater-avatar.jpg",
    }

    users.push(newUser)
    localStorage.setItem("skateswap_users", JSON.stringify(users))
    return newUser
  }

  getUsers() {
    return JSON.parse(localStorage.getItem("skateswap_users") || "[]")
  }

  getUserById(id) {
    const users = this.getUsers()
    return users.find((user) => user.id === id)
  }

  getUserByEmail(email) {
    const users = this.getUsers()
    return users.find((user) => user.email === email)
  }

  loginUser(email, password) {
    const user = this.getUserByEmail(email)
    if (user && user.password === password) {
      localStorage.setItem("skateswap_current_user", JSON.stringify(user))
      return user
    }
    return null
  }

  getCurrentUser() {
    return JSON.parse(localStorage.getItem("skateswap_current_user") || "null")
  }

  logoutUser() {
    localStorage.setItem("skateswap_current_user", JSON.stringify(null))
  }

  // Product Management
  createProduct(productData) {
    const products = this.getProducts()
    const newProduct = {
      id: this.generateId(),
      name: productData.name,
      brand: productData.brand,
      category: productData.category,
      subcategory: productData.subcategory,
      description: productData.description,
      specifications: productData.specifications || {},
      createdAt: new Date().toISOString(),
    }

    products.push(newProduct)
    localStorage.setItem("skateswap_products", JSON.stringify(products))
    return newProduct
  }

  getProducts() {
    return JSON.parse(localStorage.getItem("skateswap_products") || "[]")
  }

  getProductById(id) {
    const products = this.getProducts()
    return products.find((product) => product.id === id)
  }

  // Listing Management
  createListing(listingData) {
    const listings = this.getListings()
    const currentUser = this.getCurrentUser()

    if (!currentUser) {
      throw new Error("User must be logged in to create listings")
    }

    const newListing = {
      id: this.generateId(),
      productId: listingData.productId,
      sellerId: currentUser.id,
      title: listingData.title,
      description: listingData.description,
      price: Number.parseFloat(listingData.price),
      condition: listingData.condition,
      images: listingData.images || [],
      category: listingData.category,
      subcategory: listingData.subcategory,
      brand: listingData.brand,
      location: listingData.location || currentUser.location,
      status: "active", // active, sold, inactive
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    listings.push(newListing)
    localStorage.setItem("skateswap_listings", JSON.stringify(listings))
    return newListing
  }

  getListings() {
    return JSON.parse(localStorage.getItem("skateswap_listings") || "[]")
  }

  getListingById(id) {
    const listings = this.getListings()
    return listings.find((listing) => listing.id === id)
  }

  getListingsBySeller(sellerId) {
    const listings = this.getListings()
    return listings.filter((listing) => listing.sellerId === sellerId)
  }

  getActiveListings() {
    const listings = this.getListings()
    return listings.filter((listing) => listing.status === "active")
  }

  updateListing(id, updateData) {
    const listings = this.getListings()
    const index = listings.findIndex((listing) => listing.id === id)

    if (index !== -1) {
      listings[index] = {
        ...listings[index],
        ...updateData,
        updatedAt: new Date().toISOString(),
      }
      localStorage.setItem("skateswap_listings", JSON.stringify(listings))
      return listings[index]
    }
    return null
  }

  deleteListing(id) {
    const listings = this.getListings()
    const filteredListings = listings.filter((listing) => listing.id !== id)
    localStorage.setItem("skateswap_listings", JSON.stringify(filteredListings))
    return true
  }

  // Search and Filter
  searchListings(query, filters = {}) {
    let listings = this.getActiveListings()

    // Text search
    if (query) {
      const searchTerm = query.toLowerCase()
      listings = listings.filter(
        (listing) =>
          listing.title.toLowerCase().includes(searchTerm) ||
          listing.description.toLowerCase().includes(searchTerm) ||
          listing.brand.toLowerCase().includes(searchTerm),
      )
    }

    // Category filter
    if (filters.category) {
      listings = listings.filter((listing) => listing.category === filters.category)
    }

    // Price range filter
    if (filters.minPrice) {
      listings = listings.filter((listing) => listing.price >= Number.parseFloat(filters.minPrice))
    }
    if (filters.maxPrice) {
      listings = listings.filter((listing) => listing.price <= Number.parseFloat(filters.maxPrice))
    }

    // Condition filter
    if (filters.condition) {
      listings = listings.filter((listing) => listing.condition === filters.condition)
    }

    // Location filter
    if (filters.location) {
      listings = listings.filter((listing) => listing.location.toLowerCase().includes(filters.location.toLowerCase()))
    }

    return listings
  }

  // Utility functions
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  // Sample data initialization
  initializeSampleData() {
    // Create sample users
    const sampleUsers = [
      {
        username: "skater_mike",
        email: "mike@example.com",
        password: "password123",
        firstName: "Mike",
        lastName: "Johnson",
        location: "Los Angeles, CA",
        phone: "555-0123",
      },
      {
        username: "board_betty",
        email: "betty@example.com",
        password: "password123",
        firstName: "Betty",
        lastName: "Smith",
        location: "San Francisco, CA",
        phone: "555-0456",
      },
    ]

    sampleUsers.forEach((userData) => {
      if (!this.getUserByEmail(userData.email)) {
        this.createUser(userData)
      }
    })

    // Create sample listings
    const sampleListings = [
      {
        title: "Element Complete Skateboard - Barely Used",
        description: "Great condition Element complete board. Perfect for beginners or street skating.",
        price: 89.99,
        condition: "Like New",
        category: "Complete Boards",
        subcategory: "Street",
        brand: "Element",
        location: "Los Angeles, CA",
        images: ["/element-skateboard-complete-deck-wheels-trucks.jpg"],
      },
      {
        title: "Independent Trucks - Stage 11",
        description: "Solid Independent trucks, great for any setup. Some wear but still plenty of life.",
        price: 45.0,
        condition: "Good",
        category: "Parts & Hardware",
        subcategory: "Trucks",
        brand: "Independent",
        location: "San Francisco, CA",
        images: ["/independent-skateboard-trucks-silver-metal.jpg"],
      },
      {
        title: "Vans Old Skool - Size 10",
        description: "Classic Vans in great condition. Perfect for skating or casual wear.",
        price: 35.0,
        condition: "Good",
        category: "Shoes & Apparel",
        subcategory: "Skate Shoes",
        brand: "Vans",
        location: "Los Angeles, CA",
        images: ["/vans-old-skool-black-white-skateboard-shoes.jpg"],
      },
    ]

    // Only add sample listings if none exist
    if (this.getListings().length === 0) {
      const users = this.getUsers()
      sampleListings.forEach((listingData, index) => {
        // Assign to different users
        const user = users[index % users.length]
        if (user) {
          localStorage.setItem("skateswap_current_user", JSON.stringify(user))
          this.createListing(listingData)
        }
      })
      localStorage.setItem("skateswap_current_user", JSON.stringify(null))
    }
  }
}

// Initialize global data manager
window.dataManager = new DataManager()

// Initialize sample data on first load
if (localStorage.getItem("skateswap_initialized") !== "true") {
  window.dataManager.initializeSampleData()
  localStorage.setItem("skateswap_initialized", "true")
}
