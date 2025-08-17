// Modern JavaScript for Promotional Wall

// Vendor data for infinite scroll
const vendorsData = [
    {
        name: "Sharma Ji Ka Dosa Corner",
        location: "Connaught Place",
        cuisine: "South Indian",
        rating: 4.8,
        reviews: 1250,
        image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=250&fit=crop",
        specialOffer: "Buy 2 Get 1 Free Dosa",
        badge: "Premium",
        priceRange: "₹50-150",
        growth: "+400%"
    },
    {
        name: "Raju's Chinese Express",
        location: "Karol Bagh",
        cuisine: "Chinese",
        rating: 4.7,
        reviews: 980,
        image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&h=250&fit=crop",
        specialOffer: "20% Off on Combo Meals",
        badge: "Featured",
        priceRange: "₹80-200",
        growth: "+250%"
    },
    {
        name: "Priya's Rajasthani Thali",
        location: "Lajpat Nagar",
        cuisine: "Rajasthani",
        rating: 4.9,
        reviews: 1580,
        image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=250&fit=crop",
        specialOffer: "Unlimited Thali @ ₹199",
        badge: "Top Rated",
        priceRange: "₹150-300",
        growth: "+350%"
    },
    {
        name: "Mumbai Street Chaat",
        location: "Chandni Chowk",
        cuisine: "Street Food",
        rating: 4.6,
        reviews: 750,
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=250&fit=crop",
        specialOffer: "Free Lassi with Every Order",
        badge: "Trending",
        priceRange: "₹30-100",
        growth: "+180%"
    },
    {
        name: "Delhi Paratha King",
        location: "Lajpat Nagar",
        cuisine: "North Indian",
        rating: 4.5,
        reviews: 890,
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=250&fit=crop",
        specialOffer: "Stuffed Paratha + Curd @ ₹99",
        badge: "Popular",
        priceRange: "₹60-180",
        growth: "+220%"
    },
    {
        name: "Kolkata Fish Fry",
        location: "CR Park",
        cuisine: "Bengali",
        rating: 4.7,
        reviews: 650,
        image: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=400&h=250&fit=crop",
        specialOffer: "Fish Thali Special ₹199",
        badge: "Authentic",
        priceRange: "₹120-250",
        growth: "+190%"
    },
    {
        name: "Punjabi Dhaba Express",
        location: "Rajouri Garden",
        cuisine: "Punjabi",
        rating: 4.4,
        reviews: 1100,
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=250&fit=crop",
        specialOffer: "Dal Makhani + Naan @ ₹149",
        badge: "Premium",
        priceRange: "₹100-250",
        growth: "+280%"
    },
    {
        name: "Biryani Junction",
        location: "Old Delhi",
        cuisine: "Mughlai",
        rating: 4.8,
        reviews: 2100,
        image: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=400&h=250&fit=crop",
        specialOffer: "Chicken Biryani + Raita @ ₹199",
        badge: "Featured",
        priceRange: "₹150-350",
        growth: "+320%"
    },
    {
        name: "South Spice Corner",
        location: "Laxmi Nagar",
        cuisine: "South Indian",
        rating: 4.6,
        reviews: 780,
        image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=250&fit=crop",
        specialOffer: "Idli Sambhar + Chutney @ ₹89",
        badge: "Top Rated",
        priceRange: "₹40-120",
        growth: "+200%"
    },
    {
        name: "Tandoor Nights",
        location: "Khan Market",
        cuisine: "North Indian",
        rating: 4.9,
        reviews: 1850,
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=250&fit=crop",
        specialOffer: "Tandoori Platter @ ₹299",
        badge: "Premium",
        priceRange: "₹200-400",
        growth: "+450%"
    }
];

let currentIndex = 0;
let isLoading = false;

// Create vendor card HTML
function createVendorCard(vendor) {
    const badgeClass = vendor.badge.toLowerCase().replace(' ', '-');
    return `
        <div class="vendor-card">
            <div class="vendor-image">
                <img src="${vendor.image}" alt="${vendor.name}">
                <div class="premium-badge ${badgeClass}">
                    <i class="fas fa-${getBadgeIcon(vendor.badge)}"></i>
                    ${vendor.badge}
                </div>
                <div class="growth-indicator">
                    <i class="fas fa-trending-up"></i>
                    ${vendor.growth}
                </div>
            </div>
            <div class="vendor-content">
                <h4>${vendor.name}</h4>
                <div class="vendor-meta">
                    <div class="location">
                        <i class="fas fa-map-marker-alt"></i>
                        ${vendor.location}
                    </div>
                    <div class="rating">
                        <i class="fas fa-star"></i>
                        ${vendor.rating} (${vendor.reviews.toLocaleString()})
                    </div>
                </div>
                <div class="vendor-details">
                    <span class="cuisine">${vendor.cuisine}</span>
                    <span class="price-range">${vendor.priceRange}</span>
                </div>
                <div class="special-offer">
                    <i class="fas fa-fire"></i>
                    ${vendor.specialOffer}
                </div>
            </div>
        </div>
    `;
}

// Get badge icon based on badge type
function getBadgeIcon(badge) {
    const icons = {
        'Premium': 'crown',
        'Featured': 'star',
        'Top Rated': 'trophy',
        'Trending': 'fire',
        'Popular': 'heart',
        'Authentic': 'certificate'
    };
    return icons[badge] || 'star';
}

// Load more vendors
function loadMoreVendors() {
    if (isLoading) return;

    isLoading = true;
    const loadingIndicator = document.getElementById('loadingIndicator');
    loadingIndicator.classList.add('show');

    // Simulate loading delay
    setTimeout(() => {
        const container = document.getElementById('vendorsContainer');
        const vendorsToLoad = 6; // Load 6 vendors at a time

        for (let i = 0; i < vendorsToLoad; i++) {
            const vendor = vendorsData[currentIndex % vendorsData.length];
            const vendorCard = createVendorCard(vendor);
            container.insertAdjacentHTML('beforeend', vendorCard);
            currentIndex++;
        }

        loadingIndicator.classList.remove('show');
        isLoading = false;

        // Add animation to new cards
        const newCards = container.querySelectorAll('.vendor-card:not(.animated)');
        newCards.forEach((card, index) => {
            card.classList.add('animated');
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });

    }, 1000);
}

// Infinite scroll
function handleScroll() {
    const scrollTop = window.pageYOffset;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;

    if (scrollTop + windowHeight >= documentHeight - 1000) {
        loadMoreVendors();
    }
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Load initial vendors
    loadMoreVendors();

    // Add scroll listener for infinite scroll
    window.addEventListener('scroll', handleScroll);

    // Add loading animation
    document.body.classList.add('loaded');
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .animate-in {
        animation: fadeInUp 0.8s ease-out forwards;
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    body {
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    body.loaded {
        opacity: 1;
    }
    
    .vendor-card, .benefit-card {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease;
    }
    
    .vendor-card.animate-in, .benefit-card.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
`;

document.head.appendChild(style);
