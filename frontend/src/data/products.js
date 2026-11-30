// Dynamic ITM E-Haat product & category data is served via backend database APIs.
export const PRODUCTS = [];

export const CATEGORIES = [];

export const CATEGORY_CIRCLES = [
  {
    id: "Indoor Plants",
    label: "Indoor Plants",
    badge: "Up to 40% OFF",
    img: "/images/categories/indoor_plants.jpg"
  },
  {
    id: "Flowering Plants",
    label: "Flowering Plants",
    badge: "Fresh Blooms",
    img: "/images/plants/peace_lily.png"
  },
  {
    id: "Fruits Plants",
    label: "Fruits Plants",
    badge: "Terrace Garden",
    img: "/images/plants/areca_palm.jpg"
  },
  {
    id: "Vegetables Crops",
    label: "Vegetables Crops",
    badge: "Kitchen Garden",
    img: "/images/plants/heirloom_seeds.jpg"
  }
];

export const HERO_SLIDES = [
  {
    id: 1,
    title: "Bring Nature Indoors",
    subtitle: "Lush Air Purifying Plants Grown with Love & Care",
    tagline: "INDIA'S PREMIUM ONLINE AGRI STORE",
    ctaText: "Shop Bestselling Plants",
    ctaLink: "Indoor Plants",
    bgGradient: "linear-gradient(135deg, rgba(10, 76, 54, 0.92) 0%, rgba(6, 56, 39, 0.85) 100%)",
    image: "/images/hero/bring_nature_indoors.jpg",
    badge: "FREE Delivery on ₹499+"
  },
  {
    id: 2,
    title: "Handcrafted Self-Watering Planters",
    subtitle: "Designed for Modern Homes. Never Worry About Overwatering Again.",
    tagline: "ELEGANT CERAMIC & ECO COLLECTION",
    ctaText: "Explore Pots & Planters",
    ctaLink: "Pots & Planters",
    bgGradient: "linear-gradient(135deg, rgba(20, 110, 75, 0.92) 0%, rgba(10, 76, 54, 0.85) 100%)",
    image: "/images/hero/self_watering_planters.png",
    badge: "AgriMart Quality Guarantee"
  },
  {
    id: 3,
    title: "Organic Gardening & Seeds",
    subtitle: "Grow Fresh Heirloom Vegetables & Herbs on Your Balcony",
    tagline: "100% NON-GMO HIGH GERMINATION SEEDS",
    ctaText: "Get Organic Seeds",
    ctaLink: "Seeds",
    bgGradient: "linear-gradient(135deg, rgba(26, 92, 60, 0.92) 0%, rgba(4, 40, 26, 0.88) 100%)",
    image: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=1200",
    badge: "Flat 40% OFF Combos"
  }
];

export const REVIEWS = [
  {
    id: "r1",
    name: "Priya Sharma",
    city: "Mumbai",
    rating: 5,
    date: "2 days ago",
    verified: true,
    title: "Unbelievable packaging! Delivered completely undamaged!",
    comment: "I was hesitant ordering live plants online, but ITMU e-haat blew my mind. The 5-layer eco packaging held the Monstera firm, and the soil was still damp. Leaves were super fresh!",
    productName: "Monstera Deliciosa",
    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "r2",
    name: "Ananya Roy",
    city: "Bengaluru",
    rating: 5,
    date: "1 week ago",
    verified: true,
    title: "The self-watering pots are a lifesaver",
    comment: "I travel frequently for work. The ribbed ceramic self-watering planter keeps my Snake plant hydrated for 2 weeks straight without issue. Premium quality!",
    productName: "Snake Plant Golden",
    img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "r3",
    name: "Vikram Malhotra",
    city: "Delhi NCR",
    rating: 5,
    date: "3 weeks ago",
    verified: true,
    title: "Best seed germination rate I've ever experienced",
    comment: "Planted the organic spinach and coriander seeds in ITMU e-haat potting mix. Germinated in just 4 days! Extremely happy with the results.",
    productName: "Heirloom Seeds Pack",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150"
  }
];

export const FAQS = [
  {
    q: "How does E-HAAT ensure plants stay safe during transit?",
    a: "We use a proprietary 5-Layer Eco Box structure with ventilated custom pot locks. This prevents any movement, keeps soil intact, and ensures your plant receives air flow during transit. We guarantee 100% healthy arrival or instant replacement!"
  },
  {
    q: "What is your 7-Day Plant Replacement Guarantee?",
    a: "If your plant arrives damaged or develops issues within 7 days of delivery, simply WhatsApp our Plant Doctor team at +91-9876543210 with a photo. We will send a free replacement immediately with zero hassle!"
  },
  {
    q: "How do self-watering pots work?",
    a: "Our self-watering pots have a dual-chamber design. Fill the bottom water reservoir, and the cotton wick slowly draws moisture into the roots as needed via capillary action. Perfect for avoiding root rot and overwatering."
  },
  {
    q: "Do you deliver pan-India? What is the shipping time?",
    a: "Yes! We ship across 20,000+ pincodes in India. Standard delivery takes 3 to 5 business days. Express pincode orders in tier-1 cities are delivered within 24 to 48 hours."
  }
];
