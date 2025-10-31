// Listings management functionality
class ListingsManager {
  constructor() {
    this.dataManager = window.dataManager
    this.authManager = window.authManager
  }

  // Display listings on browse page
  displayListings(listings = null) {
    const listingsContainer = document.getElementById("listings-container")
    if (!listingsContainer) return

    const listingsToShow = listings || this.dataManager.getActiveListings()

    if (listingsToShow.length === 0) {
      listingsContainer.innerHTML = '<p class="no-results">No listings found.</p>'
      return
    }

    listingsContainer.innerHTML = listingsToShow
      .map((listing) => {
        const seller = this.dataManager.getUserById(listing.sellerId)
        return `
                <div class="listing-card" onclick="window.location.href='item.html?id=${listing.id}'">
                    <div class="listing-image">
                        <img src="${listing.images[0] || "/skateboard-gear.jpg"}" 
                             alt="${listing.title}">
                    </div>
                    <div class="listing-info">
                        <h3>${listing.title}</h3>
                        <p class="price">$${listing.price.toFixed(2)}</p>
                        <p class="condition">${listing.condition}</p>
                        <p class="location">${listing.location}</p>
                        <p class="seller">by ${seller ? seller.username : "Unknown"}</p>
                    </div>
                </div>
            `
      })
      .join("")
  }

  // Search and filter listings
  searchListings() {
    const searchInput = document.getElementById("search-input")
    const categoryFilter = document.getElementById("category-filter")
    const conditionFilter = document.getElementById("condition-filter")
    const minPriceFilter = document.getElementById("min-price")
    const maxPriceFilter = document.getElementById("max-price")

    const query = searchInput ? searchInput.value : ""
    const filters = {
      category: categoryFilter ? categoryFilter.value : "",
      condition: conditionFilter ? conditionFilter.value : "",
      minPrice: minPriceFilter ? minPriceFilter.value : "",
      maxPrice: maxPriceFilter ? maxPriceFilter.value : "",
    }

    const results = this.dataManager.searchListings(query, filters)
    this.displayListings(results)
  }

  // Display single listing details
  displayListingDetails(listingId) {
    const listing = this.dataManager.getListingById(listingId)
    if (!listing) {
      document.body.innerHTML = "<h1>Listing not found</h1>"
      return
    }

    const seller = this.dataManager.getUserById(listing.sellerId)
    const currentUser = this.authManager.getCurrentUser()
    const isOwner = currentUser && currentUser.id === listing.sellerId

    // Update page content
    document.title = `${listing.title} - SkateSwap`

    const itemContainer = document.getElementById("item-details")
    if (itemContainer) {
      itemContainer.innerHTML = `
                <div class="item-images">
                    <img src="${listing.images[0] || "/skateboard-gear.jpg"}" 
                         alt="${listing.title}" class="main-image">
                </div>
                <div class="item-info">
                    <h1>${listing.title}</h1>
                    <p class="price">$${listing.price.toFixed(2)}</p>
                    <p class="condition">Condition: ${listing.condition}</p>
                    <p class="category">Category: ${listing.category}</p>
                    <p class="brand">Brand: ${listing.brand}</p>
                    <p class="location">Location: ${listing.location}</p>
                    <div class="description">
                        <h3>Description</h3>
                        <p>${listing.description}</p>
                    </div>
                    <div class="seller-info">
                        <h3>Seller Information</h3>
                        <p>Username: ${seller ? seller.username : "Unknown"}</p>
                        <p>Location: ${seller ? seller.location : "Unknown"}</p>
                    </div>
                    <div class="actions">
                        ${
                          isOwner
                            ? `<button onclick="listingsManager.editListing('${listing.id}')">Edit Listing</button>
                             <button onclick="listingsManager.deleteListing('${listing.id}')" class="delete-btn">Delete Listing</button>`
                            : `<button onclick="listingsManager.contactSeller('${listing.sellerId}')">Contact Seller</button>`
                        }
                    </div>
                </div>
            `
    }
  }

  // Create new listing
  createListing(formData) {
    if (!this.authManager.requireAuth()) return

    try {
      const listing = this.dataManager.createListing(formData)
      alert("Listing created successfully!")
      window.location.href = `item.html?id=${listing.id}`
    } catch (error) {
      alert("Error creating listing: " + error.message)
    }
  }

  // Delete listing
  deleteListing(listingId) {
    if (!this.authManager.requireAuth()) return

    if (confirm("Are you sure you want to delete this listing?")) {
      this.dataManager.deleteListing(listingId)
      alert("Listing deleted successfully!")
      window.location.href = "browse.html"
    }
  }

  // Contact seller (placeholder)
  contactSeller(sellerId) {
    if (!this.authManager.requireAuth()) return

    const seller = this.dataManager.getUserById(sellerId)
    if (seller) {
      alert(`Contact ${seller.username} at ${seller.email}`)
    }
  }

  // Display user's listings in dashboard
  displayUserListings() {
    const currentUser = this.authManager.getCurrentUser()
    if (!currentUser) return

    const userListings = this.dataManager.getListingsBySeller(currentUser.id)
    const container = document.getElementById("user-listings")

    if (!container) return

    if (userListings.length === 0) {
      container.innerHTML = '<p>You have no listings yet. <a href="post.html">Create your first listing</a></p>'
      return
    }

    container.innerHTML = `
            <table class="listings-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${userListings
                      .map(
                        (listing) => `
                        <tr>
                            <td><a href="item.html?id=${listing.id}">${listing.title}</a></td>
                            <td>$${listing.price.toFixed(2)}</td>
                            <td>${listing.status}</td>
                            <td>${new Date(listing.createdAt).toLocaleDateString()}</td>
                            <td>
                                <button onclick="window.location.href='item.html?id=${listing.id}'">View</button>
                                <button onclick="listingsManager.deleteListing('${listing.id}')" class="delete-btn">Delete</button>
                            </td>
                        </tr>
                    `,
                      )
                      .join("")}
                </tbody>
            </table>
        `
  }
}

// Initialize global listings manager
window.listingsManager = new ListingsManager()
