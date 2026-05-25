import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "./config/db.js";
import User from "./models/User.model.js";
import Pin from "./models/Pin.model.js";

const samplePins = [
  { title: "Mountain Sunrise", description: "Golden light breaking through mountain peaks", category: "nature", tags: ["mountains", "sunrise", "landscape"], imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600" },
  { title: "Modern Architecture", description: "Stunning geometric building design", category: "architecture", tags: ["building", "modern", "glass"], imageUrl: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=600" },
  { title: "Sushi Platter", description: "Fresh sushi selection with wasabi and ginger", category: "food", tags: ["sushi", "japanese", "food"], imageUrl: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600" },
  { title: "Street Photography", description: "Urban life captured in a single moment", category: "photography", tags: ["street", "urban", "people"], imageUrl: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600" },
  { title: "Digital Art Concept", description: "Futuristic digital artwork with neon colors", category: "art", tags: ["digital", "neon", "futuristic"], imageUrl: "https://images.unsplash.com/photo-1633186710895-309db2eca9e4?w=600" },
  { title: "Paris Streets", description: "Walking through the charming streets of Paris", category: "travel", tags: ["paris", "france", "europe"], imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600" },
  { title: "Minimal Fashion", description: "Clean and minimal outfit inspiration", category: "fashion", tags: ["minimal", "outfit", "style"], imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600" },
  { title: "Code Setup", description: "Clean developer workspace setup", category: "technology", tags: ["coding", "workspace", "tech"], imageUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600" },
  { title: "Ocean Waves", description: "Powerful ocean waves crashing on rocks", category: "nature", tags: ["ocean", "waves", "sea"], imageUrl: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=600" },
  { title: "Abstract Design", description: "Colorful abstract geometric patterns", category: "design", tags: ["abstract", "colors", "geometric"], imageUrl: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=600" },
  { title: "Tokyo Nights", description: "Neon-lit streets of Shibuya, Tokyo", category: "travel", tags: ["tokyo", "japan", "neon"], imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600" },
  { title: "Latte Art", description: "Beautiful rosetta pattern on a cappuccino", category: "food", tags: ["coffee", "latte", "art"], imageUrl: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=600" },
  { title: "Forest Path", description: "Misty path through an ancient forest", category: "nature", tags: ["forest", "path", "misty"], imageUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=600" },
  { title: "Portrait Photography", description: "Dramatic portrait with natural lighting", category: "photography", tags: ["portrait", "dramatic", "light"], imageUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600" },
  { title: "Sneaker Collection", description: "Limited edition sneaker showcase", category: "fashion", tags: ["sneakers", "shoes", "collection"], imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600" },
  { title: "Watercolor Painting", description: "Delicate watercolor floral artwork", category: "art", tags: ["watercolor", "floral", "painting"], imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600" },
  { title: "Smart Home Setup", description: "Modern IoT-connected living room", category: "technology", tags: ["smart", "home", "iot"], imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600" },
  { title: "Glass Building", description: "Reflections in a modern glass skyscraper", category: "architecture", tags: ["glass", "skyscraper", "modern"], imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600" },
  { title: "Berry Smoothie Bowl", description: "Healthy smoothie bowl with fresh berries", category: "food", tags: ["smoothie", "healthy", "berries"], imageUrl: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600" },
  { title: "Northern Lights", description: "Aurora borealis dancing across the Arctic sky", category: "nature", tags: ["aurora", "arctic", "sky"], imageUrl: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600" },
];

async function seed() {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Pin.deleteMany({});
    console.log("Cleared database");

    // Create demo user using the actual model (password gets hashed by pre-save hook)
    const demoUser = await User.create({
      username: "zuntra_demo",
      email: "demo@zuntra.com",
      password: "password123",
      fullName: "Zuntra Demo",
      bio: "Discovering and sharing beautiful content ✨",
    });

    console.log("Created demo user: demo@zuntra.com / password123");

    // Create pins
    const pins = await Pin.insertMany(
      samplePins.map((p) => ({ ...p, creator: demoUser._id }))
    );

    console.log(`Created ${pins.length} sample pins`);
    console.log("\n✅ Seed complete!");
    console.log("Login with: demo@zuntra.com / password123\n");

    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
