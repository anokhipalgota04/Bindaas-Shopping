// lib/mockData.ts
import { Product, Review } from "@/types/catalog";

export const initialProducts: Product[] = [
  {
    id: "p1",
    name: "Aero Ultralight Laptop",
    slug: "aero-ultralight-laptop",
    description: "An incredibly thin and light laptop designed for professionals on the go. Features an anodized aluminum chassis, a stunning 14-inch QHD+ display with vibrant colors, and the latest energy-efficient processor. Incredible battery life up to 18 hours.",
    brand: "Apex",
    category: "Laptops",
    tags: ["laptop", "ultrabook", "productivity", "apex"],
    status: "active",
    condition: "new",
    imageUrls: [
      "https://images.unsplash.com/photo-1496181130204-755241544e35?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=60"
    ],
    featured: true,
    variants: [
      {
        id: "v1-1",
        label: "Intel Core Ultra 7 / 16GB RAM / 512GB SSD",
        sku: "APX-AERO-U7-16-512",
        price: 129900, // $1,299.00
        compareAtPrice: 149900, // $1,499.00 (Save ~13%)
        stock: 12,
        attributes: { CPU: "Core Ultra 7", RAM: "16GB", Storage: "512GB" }
      },
      {
        id: "v1-2",
        label: "Intel Core Ultra 9 / 32GB RAM / 1TB SSD",
        sku: "APX-AERO-U9-32-1T",
        price: 169900, // $1,699.00
        compareAtPrice: 189900, // $1,899.00 (Save ~11%)
        stock: 5,
        attributes: { CPU: "Core Ultra 9", RAM: "32GB", Storage: "1TB" }
      }
    ],
    createdAt: "2026-06-01T10:00:00Z",
    updatedAt: "2026-06-15T12:00:00Z"
  },
  {
    id: "p2",
    name: "Chronos Smartwatch v2",
    slug: "chronos-smartwatch-v2",
    description: "Keep track of your active lifestyle with Chronos v2. Built-in GPS, multi-sport tracking, sleep analysis, and blood oxygen monitoring. A gorgeous round AMOLED touchscreen display with customizable watch faces and up to 7 days of battery life.",
    brand: "Chronos",
    category: "Wearables",
    tags: ["smartwatch", "wearable", "fitness", "chronos"],
    status: "active",
    condition: "new",
    imageUrls: [
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=60"
    ],
    featured: true,
    variants: [
      {
        id: "v2-1",
        label: "Black Titanium / Silicon Band",
        sku: "CHR-CH2-BLK-TI",
        price: 24900, // $249.00
        compareAtPrice: 29900, // $299.00
        stock: 35,
        attributes: { Material: "Titanium", Color: "Black", Strap: "Silicon" }
      },
      {
        id: "v2-2",
        label: "Silver Titanium / Milanese Loop",
        sku: "CHR-CH2-SLV-MIL",
        price: 29900, // $299.00
        stock: 18,
        attributes: { Material: "Titanium", Color: "Silver", Strap: "Metal Link" }
      }
    ],
    createdAt: "2026-06-05T09:30:00Z",
    updatedAt: "2026-06-05T09:30:00Z"
  },
  {
    id: "p3",
    name: "Vortex Pro ANC Headphones",
    slug: "vortex-pro-anc-headphones",
    description: "Immerse yourself in pure high-fidelity sound. Features industry-leading Active Noise Cancellation (ANC), ambient sound mode, custom acoustic drivers, and spatial audio with dynamic head tracking. Premium memory foam earcups for all-day comfort.",
    brand: "Vortex",
    category: "Audio",
    tags: ["headphones", "anc", "audio", "vortex"],
    status: "active",
    condition: "new",
    imageUrls: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60"
    ],
    featured: true,
    variants: [
      {
        id: "v3-1",
        label: "Matte Black",
        sku: "VTX-PRO-BLK",
        price: 19900, // $199.00
        compareAtPrice: 24900, // $249.00
        stock: 42,
        attributes: { Color: "Black" }
      },
      {
        id: "v3-2",
        label: "Arctic White",
        sku: "VTX-PRO-WHT",
        price: 19900, // $199.00
        compareAtPrice: 24900, // $249.00
        stock: 0, // Out of Stock to test UI dimming
        attributes: { Color: "White" }
      }
    ],
    createdAt: "2026-06-10T14:20:00Z",
    updatedAt: "2026-06-20T16:00:00Z"
  },
  {
    id: "p4",
    name: "Nimbus Ergonomic Office Chair",
    slug: "nimbus-ergonomic-office-chair",
    description: "Designed for premium posture support and comfort. Built with high-tensile breathable mesh, adjustable 3D armrests, dynamic lumbar support, and tilt tension control. Heavy-duty aluminum wheelbase that supports up to 300 lbs.",
    brand: "ErgoDesign",
    category: "Furniture",
    tags: ["chair", "ergonomic", "furniture", "office"],
    status: "active",
    condition: "new",
    imageUrls: [
      "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=60"
    ],
    featured: false,
    variants: [
      {
        id: "v4-1",
        label: "Space Gray Mesh",
        sku: "ERG-NIM-GRY",
        price: 34900, // $349.00
        compareAtPrice: 42900, // $429.00
        stock: 8,
        attributes: { Color: "Space Gray" }
      }
    ],
    createdAt: "2026-06-12T08:00:00Z",
    updatedAt: "2026-06-12T08:00:00Z"
  },
  {
    id: "p5",
    name: "Spectra mechanical keyboard (Refurbished)",
    slug: "spectra-mechanical-keyboard-refurbished",
    description: "Full-sized layout premium hot-swappable mechanical keyboard featuring tactile brown switches, dual-shot PBT keycaps, and customizable per-key RGB backlighting. Refurbished directly by the manufacturer to look and function like new.",
    brand: "Apex",
    category: "Peripherals",
    tags: ["keyboard", "mechanical", "gaming", "apex"],
    status: "active",
    condition: "refurbished",
    imageUrls: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60"
    ],
    featured: false,
    variants: [
      {
        id: "v5-1",
        label: "RGB Backlight / Brown Switches",
        sku: "APX-SPEC-BRN-REF",
        price: 8900, // $89.00
        compareAtPrice: 12900, // $129.00
        stock: 15,
        attributes: { Switches: "Tactile Brown", Layout: "Full Size" }
      }
    ],
    createdAt: "2026-06-14T11:15:00Z",
    updatedAt: "2026-06-14T11:15:00Z"
  },
  {
    id: "p6",
    name: "Draft Product - Smart Flask",
    slug: "draft-product-smart-flask",
    description: "Insulated stainless steel water bottle with an LED temperature display on the cap, built-in hydration reminders, and 24-hour cold retention. Still in draft phase.",
    brand: "Apex",
    category: "Lifestyle",
    tags: ["flask", "smart", "lifestyle"],
    status: "draft",
    condition: "new",
    imageUrls: [
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60"
    ],
    featured: false,
    variants: [
      {
        id: "v6-1",
        label: "Matte Slate 500ml",
        sku: "APX-FLK-SLT-500",
        price: 4900,
        stock: 0,
        attributes: { Capacity: "500ml", Color: "Slate" }
      }
    ],
    createdAt: "2026-06-18T10:00:00Z",
    updatedAt: "2026-06-18T10:00:00Z"
  }
];

export const initialReviews: Review[] = [
  {
    id: "r1",
    productId: "p1",
    reviewerName: "David K.",
    rating: 5,
    title: "Incredible Machine",
    body: "Extremely fast, light, and the battery literally lasts me all day without bringing a charger to my workspace. Display is razor sharp.",
    verified: true,
    createdAt: "2026-06-16T10:30:00Z"
  },
  {
    id: "r2",
    productId: "p1",
    reviewerName: "Sarah M.",
    rating: 4,
    title: "Great but price is premium",
    body: "Build quality is top tier. Keyboard is wonderful to type on. Wish it had one more USB-A port but the USB-C coverage is nice.",
    verified: true,
    createdAt: "2026-06-17T15:20:00Z"
  },
  {
    id: "r3",
    productId: "p2",
    reviewerName: "John D.",
    rating: 5,
    title: "Vastly Improved over v1",
    body: "GPS connects instantly and sleep tracking matches my Ring statistics closely. AMOLED screen is bright even in full sunlight.",
    verified: true,
    createdAt: "2026-06-08T08:12:00Z"
  },
  {
    id: "r4",
    productId: "p3",
    reviewerName: "Emma W.",
    rating: 4,
    title: "Awesome sound, decent comfort",
    body: "ANC is truly outstanding. Blocks out the city transit completely. It sits slightly snug on my ears but the foam helps.",
    verified: true,
    createdAt: "2026-06-21T18:45:00Z"
  }
];
