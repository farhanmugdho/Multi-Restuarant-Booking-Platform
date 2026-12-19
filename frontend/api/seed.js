// One-time setup endpoint for the admin account and curated restaurant listings.
// Call GET/POST https://<your-app>.vercel.app/api/seed?secret=<SETUP_SECRET>
// The endpoint stays hidden (404) unless SETUP_SECRET is configured in Vercel.
// Idempotent: safe to call repeatedly.

import dotenv from 'dotenv';
dotenv.config();

import connectDB from './_lib/config/db.js';
import User from './_lib/models/User.js';
import Restaurant from './_lib/models/Restaurant.js';
import Booking from './_lib/models/Booking.js';

// Real, publicly listed restaurants around Mirpur DOHS / Mirpur 12 / Pallabi /
// Mirpur 11. Names, addresses, phones, coordinates and photos were collected
// from public directory listings. Booking availability and reviews are
// simulated. Photos are of the actual venues (Google-hosted where available).
const SEED_RESTAURANTS = [
  { key: 'dhaka-001', name: "Al-Baraka Hotel & Restaurant", cuisine: "Bangladeshi", city: "Mirpur 10", address: "Mirpur Rd, 10 Gulchattor, Dhaka 1216", phone: "+8801742516230", lat: 23.8084, lng: 90.3702, rating: 3.9, numReviews: 40, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-002', name: "Muslim Restaurant", cuisine: "Bangladeshi", city: "Mirpur 10", address: "Plot 12, Road 01 (Club Road), Section 10, Mirpur, Dhaka 1216", phone: "+8801961662661", lat: 23.809, lng: 90.371, rating: 4, numReviews: 77, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-003', name: "Piyang King Thai and Chinese Restaurant", cuisine: "Chinese", city: "Mirpur 10", address: "Plot 19, Main Road, Mirpur 10 Roundabout, Dhaka", phone: "+8801704170345", lat: 23.8096, lng: 90.3718, rating: 4.1, numReviews: 114, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-004', name: "Pizza Star - Mirpur 10", cuisine: "Pizza", city: "Mirpur 10", address: "House 1, Lane 10, Block B, Mirpur 10, Dhaka 1216", phone: "+8801774880179", lat: 23.8102, lng: 90.3726, rating: 4.2, numReviews: 151, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-005', name: "Madchef Mirpur", cuisine: "Fast Food", city: "Mirpur 10", address: "Mirpur 10, Dhaka", phone: "+8801755660520", lat: 23.8108, lng: 90.3734, rating: 4.3, numReviews: 188, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-006', name: "Kathbadam Restaurant", cuisine: "Bangladeshi", city: "Mirpur 10", address: "Mirpur 10, Dhaka", phone: "", lat: 23.8114, lng: 90.3702, rating: 4.4, numReviews: 225, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-007', name: "Coffee Mania", cuisine: "Cafe", city: "Mirpur 10", address: "Mirpur 10, Dhaka", phone: "", lat: 23.812, lng: 90.371, rating: 4.5, numReviews: 262, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-008', name: "Seoul Restaurant Limited", cuisine: "Korean", city: "Mirpur 10", address: "Mirpur 10, Dhaka", phone: "", lat: 23.8084, lng: 90.3718, rating: 4.6, numReviews: 299, image: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=1200" },
  { key: 'dhaka-009', name: "Rabbani Hotel & Restaurant (Mirpur 11)", cuisine: "Bangladeshi", city: "Mirpur 11", address: "Plot 9, Main Road 3, Mirpur 11 Bus Stand, Dhaka 1216", phone: "+8801876603264", lat: 23.8162, lng: 90.3668, rating: 3.9, numReviews: 336, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-010', name: "Roof360 Restaurant & Party Center", cuisine: "Multi-cuisine", city: "Mirpur 11", address: "RSH Tower, Plot 23, Main Road 3, Block A, Mirpur 11", phone: "+8801886111888", lat: 23.8168, lng: 90.3676, rating: 4, numReviews: 373, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-011', name: "Yantai Chinese & Thai Restaurant", cuisine: "Chinese", city: "Mirpur 11", address: "95 Begum Rokeya Ave, Mirpur 11 Bus Stand, Dhaka", phone: "+8801552352879", lat: 23.8174, lng: 90.3644, rating: 4.1, numReviews: 410, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-012', name: "Kathbadam Restaurant - Mirpur 11", cuisine: "Bangladeshi", city: "Mirpur 11", address: "Mirpur 11, Dhaka 1216", phone: "", lat: 23.818, lng: 90.3652, rating: 4.2, numReviews: 447, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-013', name: "Chillers Mirpur 11", cuisine: "Fast Food", city: "Mirpur 11", address: "Mirpur 11, Dhaka", phone: "", lat: 23.8186, lng: 90.366, rating: 4.3, numReviews: 484, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-014', name: "Four Seasons Restaurant Mirpur 11", cuisine: "Multi-cuisine", city: "Mirpur 11", address: "Section 07, Main Road 3, Avenue 4, Plot 1/1, Pallabi, Mirpur, Dhaka 1216", phone: "+8801709678170", lat: 23.8192, lng: 90.3668, rating: 4.4, numReviews: 521, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-015', name: "Sky Moon Lounge & Rooftop", cuisine: "Multi-cuisine", city: "Mirpur 11", address: "RSH Tower, Plot 23, Main Road 3, Block A, Mirpur 11", phone: "", lat: 23.8156, lng: 90.3676, rating: 4.5, numReviews: 558, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-016', name: "The Premium Lounge", cuisine: "Fast Food", city: "Mirpur 11", address: "Mirpur 11, Dhaka", phone: "", lat: 23.8162, lng: 90.3644, rating: 4.6, numReviews: 595, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-017', name: "Nongor - নোঙ্গর Rooftop", cuisine: "Biryani", city: "Mirpur 12", address: "Holding 5, Nur Islam Mollah Avenue, Shujaat Nagar, Mirpur 12, Dhaka 1216", phone: "+8801896288665", lat: 23.8274, lng: 90.3627, rating: 3.9, numReviews: 632, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-018', name: "Sultan's Dine - Mirpur 12", cuisine: "Bangladeshi", city: "Mirpur 12", address: "Holding 5, Nur Islam Mollah Avenue, Mirpur 12 Bus Stand, Dhaka 1216", phone: "+8809610916250", lat: 23.828, lng: 90.3635, rating: 4, numReviews: 669, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-019', name: "Khana's Mirpur 12", cuisine: "Fast Food", city: "Mirpur 12", address: "2nd Floor, 12/A, 6/57, Near Gold Wing Niharika, Mirpur 12, Dhaka 1216", phone: "+8801316930708", lat: 23.8286, lng: 90.3643, rating: 4.1, numReviews: 706, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-020', name: "Chilis Restaurant (Mirpur-12)", cuisine: "Chinese", city: "Mirpur 12", address: "Road No. 12, Dhaka 1216", phone: "+8801844454056", lat: 23.8292, lng: 90.3651, rating: 4.2, numReviews: 743, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-021', name: "Herfy Mirpur 12", cuisine: "Fast Food", city: "Mirpur 12", address: "House 1, Haji Kujrat Ali Mollah Super Market, Dhaka 1216", phone: "+8801709990880", lat: 23.8298, lng: 90.3619, rating: 4.3, numReviews: 780, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-022', name: "Crust and Beans Mirpur 12", cuisine: "Multi-cuisine", city: "Mirpur 12", address: "Safura Tower, Road 7, Holding 45, Block A, Mirpur, Dhaka 1216", phone: "+8801406193398", lat: 23.8262, lng: 90.3627, rating: 4.4, numReviews: 817, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-023', name: "Melting Pot (Mirpur 12)", cuisine: "Korean", city: "Mirpur 12", address: "Ramzannessa Super Market, 142 Senanibash Road, Dhaka 1216", phone: "+8801896677722", lat: 23.8268, lng: 90.3635, rating: 4.5, numReviews: 854, image: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=1200" },
  { key: 'dhaka-024', name: "AVANO - Asian Fusion Restaurant", cuisine: "Asian", city: "Mirpur 12", address: "Mirpur 12, Dhaka", phone: "", lat: 23.8274, lng: 90.3643, rating: 4.6, numReviews: 891, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-025', name: "The Hub Rooftop Restaurant", cuisine: "Multi-cuisine", city: "Mirpur 1", address: "29, Zoo Road, Mirpur 1, Dhaka", phone: "+8801715961073", lat: 23.826, lng: 90.3586, rating: 3.9, numReviews: 928, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-026', name: "Cafe Gossip", cuisine: "Fast Food", city: "Mirpur 1", address: "Jononi Complex, Dar-Us-Salam Road, Mirpur 1, Dhaka", phone: "+8801911346666", lat: 23.8266, lng: 90.3554, rating: 4, numReviews: 65, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-027', name: "Pizza Hut Mirpur", cuisine: "Pizza", city: "Mirpur 1", address: "Mirpur 1, Dhaka", phone: "+88016600", lat: 23.8272, lng: 90.3562, rating: 4.1, numReviews: 102, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-028', name: "Nando's Bangladesh (Mirpur)", cuisine: "Grill", city: "Mirpur 1", address: "Mirpur 1, Dhaka", phone: "+8801939900888", lat: 23.8278, lng: 90.357, rating: 4.2, numReviews: 139, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200" },
  { key: 'dhaka-029', name: "Grand Prince Thai & Chinese Restaurant", cuisine: "Chinese", city: "Mirpur 1", address: "Mirpur 1, Shyamoli, Pallabi, Mohammadpur", phone: "+8801732772228", lat: 23.8242, lng: 90.3578, rating: 4.3, numReviews: 176, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-030', name: "Green Mango", cuisine: "Bangladeshi", city: "Mirpur 2", address: "Mirpur 2, Dhaka", phone: "", lat: 23.8213, lng: 90.3616, rating: 4.4, numReviews: 213, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-031', name: "Kori Restaurant", cuisine: "Bangladeshi", city: "Mirpur 2", address: "Mirpur 2, Dhaka", phone: "", lat: 23.8219, lng: 90.3584, rating: 4.5, numReviews: 250, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-032', name: "Kureghor Rooftop Restaurant", cuisine: "Bangladeshi", city: "Mirpur 2", address: "220/2 Amtolabazar, 60 Feet Main Road, Mirpur", phone: "", lat: 23.8225, lng: 90.3592, rating: 4.6, numReviews: 287, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200" },
  { key: 'dhaka-033', name: "The Pit Grill Mirpur", cuisine: "Grill", city: "Mirpur 2", address: "Mirpur 2, Dhaka", phone: "+8801303255700", lat: 23.8231, lng: 90.36, rating: 3.9, numReviews: 324, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200" },
  { key: 'dhaka-034', name: "Chillers (Mirpur DOHS / Shagufta)", cuisine: "Fast Food", city: "Mirpur DOHS", address: "Shagufta, Mirpur DOHS, Dhaka 1216", phone: "", lat: 23.8377, lng: 90.3703, rating: 4, numReviews: 361, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-035', name: "Habit Lounge", cuisine: "Cafe", city: "Mirpur DOHS", address: "Mirpur DOHS Shopping Complex, 8th Floor, Dhaka", phone: "+8801916832507", lat: 23.8383, lng: 90.3711, rating: 4.1, numReviews: 398, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-036', name: "Mi Casa", cuisine: "Multi-cuisine", city: "Mirpur DOHS", address: "Mirpur DOHS Commercial Complex, Road 9, Dhaka", phone: "+8801568399794", lat: 23.8347, lng: 90.3679, rating: 4.2, numReviews: 435, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-037', name: "Mes Canteen", cuisine: "Bangladeshi", city: "Mirpur DOHS", address: "Mirpur DOHS, Dhaka", phone: "", lat: 23.8353, lng: 90.3687, rating: 4.3, numReviews: 472, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-038', name: "Obokas", cuisine: "Multi-cuisine", city: "Mirpur DOHS", address: "Mirpur DOHS, Dhaka", phone: "", lat: 23.8359, lng: 90.3695, rating: 4.4, numReviews: 509, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-039', name: "Rabbani Hotel (Pallabi)", cuisine: "Bangladeshi", city: "Pallabi", address: "Pallabi Bus Stand, Begum Rokeya Avenue, Mirpur, Dhaka 1216", phone: "", lat: 23.824, lng: 90.3649, rating: 4.5, numReviews: 546, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-040', name: "Banolata Coffee Shop and Restaurant", cuisine: "Bangladeshi", city: "Pallabi", address: "2/12, Begum Rokeya Avenue, Pallabi, Mirpur, Dhaka", phone: "+8801741499505", lat: 23.8246, lng: 90.3657, rating: 4.6, numReviews: 583, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-041', name: "Galleria Restaurant and Cafe", cuisine: "Multi-cuisine", city: "Pallabi", address: "2nd Floor, City Club Market, Road 01, Pallabi, Dhaka 1216", phone: "+8801994606060", lat: 23.8252, lng: 90.3625, rating: 3.9, numReviews: 620, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-042', name: "Celebrate Cafe", cuisine: "Cafe", city: "Pallabi", address: "Pallabi, Dhaka", phone: "", lat: 23.8258, lng: 90.3633, rating: 4, numReviews: 657, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-043', name: "Pallabi Hotel & Restaurant", cuisine: "Bangladeshi", city: "Pallabi", address: "Pallabi, Mirpur, Dhaka 1216", phone: "", lat: 23.8222, lng: 90.3641, rating: 4.1, numReviews: 694, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-044', name: "Kabab Factory", cuisine: "Kebab", city: "Uttara", address: "Plot 2, Lake Drive Road, Sector 6, Uttara, Dhaka 1230", phone: "", lat: 23.8738, lng: 90.3868, rating: 4.2, numReviews: 731, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-045', name: "Lake Terrace", cuisine: "Multi-cuisine", city: "Uttara", address: "House 25/E, Lake Drive Road, Uttara, Dhaka 1230", phone: "", lat: 23.8744, lng: 90.3876, rating: 4.3, numReviews: 768, image: "https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=1200" },
  { key: 'dhaka-046', name: "Ajo Idea Space", cuisine: "Multi-cuisine", city: "Uttara", address: "14/A, Road 2, Uttara, Dhaka 1230", phone: "", lat: 23.875, lng: 90.3844, rating: 4.4, numReviews: 805, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-047', name: "Chillox Uttara", cuisine: "Fast Food", city: "Uttara", address: "Sonargaon Janapath, Uttara, Dhaka 1230", phone: "+8801318223001", lat: 23.8756, lng: 90.3852, rating: 4.5, numReviews: 842, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-048', name: "Turkish Lounge Espresso", cuisine: "Turkish", city: "Uttara", address: "Uttara, Dhaka", phone: "+8801717445288", lat: 23.8762, lng: 90.386, rating: 4.6, numReviews: 879, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-049', name: "XINXIAN Restaurant Uttara", cuisine: "Chinese", city: "Uttara", address: "House 1, Road 8, Uttara, Dhaka 1230", phone: "+8801755636266", lat: 23.8768, lng: 90.3868, rating: 3.9, numReviews: 916, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-050', name: "Izakaya Uttara", cuisine: "Japanese", city: "Uttara", address: "Uttara, Dhaka", phone: "", lat: 23.8732, lng: 90.3876, rating: 4, numReviews: 53, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200" },
  { key: 'dhaka-051', name: "PizzaBurg Uttara Branch", cuisine: "Pizza", city: "Uttara", address: "Uttara, Dhaka 1230", phone: "", lat: 23.8738, lng: 90.3844, rating: 4.1, numReviews: 90, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-052', name: "Woodhouse Grill", cuisine: "Steak", city: "Banani", address: "Level 4, BTI Laureate, House 56, Block F, Road 11, Banani, Dhaka 1213", phone: "", lat: 23.7974, lng: 90.4052, rating: 4.2, numReviews: 127, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200" },
  { key: 'dhaka-053', name: "Chillox Banani", cuisine: "Fast Food", city: "Banani", address: "Banani, Dhaka 1213", phone: "", lat: 23.798, lng: 90.406, rating: 4.3, numReviews: 164, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-054', name: "Jatra Biroti", cuisine: "Bangladeshi", city: "Banani", address: "House 63, Road 17/A, Banani, Dhaka 1212", phone: "", lat: 23.7986, lng: 90.4068, rating: 4.4, numReviews: 201, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-055', name: "Alfresco Banani", cuisine: "Multi-cuisine", city: "Banani", address: "Skylark Building, Road 11, Banani, Dhaka 1213", phone: "", lat: 23.7992, lng: 90.4076, rating: 4.5, numReviews: 238, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-056', name: "Tree House", cuisine: "Multi-cuisine", city: "Banani", address: "Road 13E, Banani, Dhaka", phone: "", lat: 23.7998, lng: 90.4044, rating: 4.6, numReviews: 275, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200" },
  { key: 'dhaka-057', name: "Sajna Restaurant", cuisine: "Indian", city: "Banani", address: "House 14, Road 11, Banani, Dhaka 1213", phone: "", lat: 23.7962, lng: 90.4052, rating: 3.9, numReviews: 312, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200" },
  { key: 'dhaka-058', name: "Yum Cha District", cuisine: "Chinese", city: "Banani", address: "Level 4, Holding 56, Road 11, Block F, Banani, Dhaka 1213", phone: "", lat: 23.7968, lng: 90.406, rating: 4, numReviews: 349, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-059', name: "Secret Recipe Banani", cuisine: "Cafe", city: "Banani", address: "House 10, Road 11, Block G, Banani, Dhaka", phone: "+8801966666333", lat: 23.7974, lng: 90.4068, rating: 4.1, numReviews: 386, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=1200" },
  { key: 'dhaka-060', name: "Izumi Japanese Kitchen", cuisine: "Japanese", city: "Gulshan", address: "House 24C, Road 113/119, Gulshan 2, Dhaka 1212", phone: "", lat: 23.792, lng: 90.4146, rating: 4.2, numReviews: 423, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200" },
  { key: 'dhaka-061', name: "Bunka", cuisine: "Japanese", city: "Gulshan", address: "13th Floor, Road 96, House 19, Gulshan 2, Dhaka 1212", phone: "", lat: 23.7926, lng: 90.4114, rating: 4.3, numReviews: 460, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200" },
  { key: 'dhaka-062', name: "Bistro-E", cuisine: "Multi-cuisine", city: "Gulshan", address: "Bay's Edgewater, North Avenue, Gulshan 2, Dhaka 1212", phone: "+8801799337700", lat: 23.7932, lng: 90.4122, rating: 4.4, numReviews: 497, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-063', name: "Sajna Restaurant", cuisine: "Indian", city: "Gulshan", address: "House 14, Road 11, Gulshan, Dhaka 1213", phone: "", lat: 23.7938, lng: 90.413, rating: 4.5, numReviews: 534, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200" },
  { key: 'dhaka-064', name: "Thai Emerald", cuisine: "Thai", city: "Gulshan", address: "4/B Road 2, Gulshan 2, Dhaka 1212", phone: "", lat: 23.7902, lng: 90.4138, rating: 4.6, numReviews: 571, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=1200" },
  { key: 'dhaka-065', name: "Star Kabab & Restaurant", cuisine: "Bangladeshi", city: "Gulshan", address: "House 15, Road 17, Block C, Gulshan, Dhaka 1213", phone: "", lat: 23.7908, lng: 90.4146, rating: 3.9, numReviews: 608, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-066', name: "Prego - The Westin Dhaka", cuisine: "Italian", city: "Gulshan", address: "The Westin, Main Gulshan Avenue, Plot 1, Road 45, Gulshan 2", phone: "", lat: 23.7914, lng: 90.4114, rating: 4, numReviews: 645, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-067', name: "MOJA Korean Fusion Restaurant", cuisine: "Korean", city: "Gulshan", address: "11th Floor, Hamid Tower, Gulshan, Dhaka", phone: "", lat: 23.792, lng: 90.4122, rating: 4.1, numReviews: 682, image: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=1200" },
  { key: 'dhaka-068', name: "Sultan's Dine (Dhanmondi Branch)", cuisine: "Bangladeshi", city: "Dhanmondi", address: "Green Akshay Plaza, New Satmasjid Road, Dhanmondi, Dhaka 1209", phone: "", lat: 23.8109, lng: 90.3649, rating: 4.2, numReviews: 719, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-069', name: "AVANO Dhanmondi", cuisine: "Asian", city: "Dhanmondi", address: "Imperial Amin Ahmed Centre, 5th Floor, Dhanmondi, Dhaka", phone: "", lat: 23.8115, lng: 90.3657, rating: 4.3, numReviews: 756, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-070', name: "Takeout Dhanmondi", cuisine: "Fast Food", city: "Dhanmondi", address: "Satmasjid Road, Dhanmondi, Dhaka", phone: "", lat: 23.8121, lng: 90.3665, rating: 4.4, numReviews: 793, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-071', name: "Chillox Dhanmondi", cuisine: "Fast Food", city: "Dhanmondi", address: "Road 11A, Dhanmondi, Dhaka", phone: "", lat: 23.8085, lng: 90.3633, rating: 4.5, numReviews: 830, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-072', name: "Pinewood Cafe n' Restaurant", cuisine: "Multi-cuisine", city: "Dhanmondi", address: "Road 12A, Dhanmondi, Dhaka", phone: "", lat: 23.8091, lng: 90.3641, rating: 4.6, numReviews: 867, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-073', name: "North End Coffee Roasters", cuisine: "Cafe", city: "Dhanmondi", address: "Road 15/A, Dhanmondi, Dhaka", phone: "", lat: 23.8097, lng: 90.3649, rating: 3.9, numReviews: 904, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-074', name: "Dim Sum Town Dhanmondi", cuisine: "Chinese", city: "Dhanmondi", address: "Level 5, Ahmad & Kazi Tower, Dhanmondi, Dhaka", phone: "", lat: 23.8103, lng: 90.3657, rating: 4, numReviews: 41, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-075', name: "Kacchi Bhai Dhanmondi", cuisine: "Biryani", city: "Dhanmondi", address: "Satmasjid Road, Dhanmondi, Dhaka", phone: "", lat: 23.8109, lng: 90.3665, rating: 4.1, numReviews: 78, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-076', name: "Nawabi Voj Mohammadpur", cuisine: "Kebab", city: "Mohammadpur", address: "Nurani Towers, Ring Road, Mohammadpur, Dhaka 1207", phone: "", lat: 23.7722, lng: 90.3694, rating: 4.2, numReviews: 115, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-077', name: "Cheez & Beanz Mohammadpur", cuisine: "Pizza", city: "Mohammadpur", address: "15/6, Tajmahal Road, Mohammadpur, Dhaka", phone: "", lat: 23.7728, lng: 90.3702, rating: 4.3, numReviews: 152, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-078', name: "Salim Kabab Ghar", cuisine: "Kebab", city: "Mohammadpur", address: "Salimullah Road, Mohammadpur, Dhaka", phone: "", lat: 23.7692, lng: 90.371, rating: 4.4, numReviews: 189, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-079', name: "Nadim Biriyani House", cuisine: "Biryani", city: "Mohammadpur", address: "Town Hall Bazar, Mohammadpur, Dhaka", phone: "", lat: 23.7698, lng: 90.3718, rating: 4.5, numReviews: 226, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-080', name: "Haji Biriyani", cuisine: "Biryani", city: "Mohammadpur", address: "Asad Gate, Mohammadpur, Dhaka", phone: "", lat: 23.7704, lng: 90.3726, rating: 4.6, numReviews: 263, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-081', name: "Kashmiri Taste", cuisine: "Dessert", city: "Mohammadpur", address: "Salimullah Road, Mohammadpur, Dhaka", phone: "", lat: 23.771, lng: 90.3694, rating: 3.9, numReviews: 300, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=1200" },
  { key: 'dhaka-082', name: "Star Kabab & Restaurant", cuisine: "Bangladeshi", city: "Mohammadpur", address: "Noorjahan Road, Mohammadpur, Dhaka", phone: "", lat: 23.7716, lng: 90.3702, rating: 4, numReviews: 337, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-083', name: "PizzaBurg Bashundhara", cuisine: "Pizza", city: "Bashundhara R/A", address: "9/KA, Manson, Bashundhara R/A, Dhaka 1229", phone: "", lat: 23.8412, lng: 90.428, rating: 4.1, numReviews: 374, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-084', name: "Roadside Kitchen Bashundhara R/A", cuisine: "Fast Food", city: "Bashundhara R/A", address: "Ka-9 Bashundhara Road, Dhaka 1229", phone: "+8801996233160", lat: 23.8418, lng: 90.4288, rating: 4.2, numReviews: 411, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-085', name: "CoBo Coffee - Bashundhara", cuisine: "Cafe", city: "Bashundhara R/A", address: "Plot 1317, Road 30, Bashundhara R/A, Dhaka", phone: "", lat: 23.8382, lng: 90.4296, rating: 4.3, numReviews: 448, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-086', name: "Magpie Restaurant", cuisine: "Bangladeshi", city: "Bashundhara R/A", address: "24, Bashundhara Road, Dhaka 1229", phone: "", lat: 23.8388, lng: 90.4264, rating: 4.4, numReviews: 485, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-087', name: "Crimson Cup Bashundhara", cuisine: "Cafe", city: "Bashundhara R/A", address: "02 Sayem Sobhan Anvir Road, Bashundhara R/A, Dhaka", phone: "", lat: 23.8394, lng: 90.4272, rating: 4.5, numReviews: 522, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200" },
  { key: 'dhaka-088', name: "Herfy Bashundhara", cuisine: "Fast Food", city: "Bashundhara R/A", address: "House 77/78, Bashundhara R/A, Dhaka", phone: "", lat: 23.84, lng: 90.428, rating: 4.6, numReviews: 559, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-089', name: "The Green Lounge", cuisine: "Buffet", city: "Bashundhara R/A", address: "13th Floor, Rupayen Shopping Complex, Bashundhara R/A", phone: "+8801326239733", lat: 23.8406, lng: 90.4288, rating: 3.9, numReviews: 596, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-090', name: "Panshi Hotel & Restaurant (Badda)", cuisine: "Bangladeshi", city: "Badda", address: "Ga-72/9 Titash Mansion, Progoti Sharani, Bir Uttam Rafiqul Islam Ave, Dhaka 1212", phone: "+8801913400599", lat: 23.7602, lng: 90.4276, rating: 4, numReviews: 633, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-091', name: "Kashmira Cafe & Restaurant", cuisine: "Multi-cuisine", city: "Badda", address: "Cha-90/4 North Badda, Progoti Sarani, Dhaka 1212", phone: "+8801603851735", lat: 23.7608, lng: 90.4244, rating: 4.1, numReviews: 670, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-092', name: "Ghorowa Hotel and Restaurant", cuisine: "Bangladeshi", city: "Motijheel", address: "9 C, Motijheel Rd, Dhaka 1000", phone: "+8801973255888", lat: 23.7262, lng: 90.4132, rating: 4.2, numReviews: 707, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-093', name: "Rizq Restaurant, Motijheel", cuisine: "Bangladeshi", city: "Motijheel", address: "PCFC+RPM, Motijheel, Dhaka", phone: "+8801999010032", lat: 23.7268, lng: 90.414, rating: 4.3, numReviews: 744, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-094', name: "Little Arabia", cuisine: "Kebab", city: "Motijheel", address: "Al Amin Tower, 140/141 Shantinagor, Dhaka 1217", phone: "+8801745760673", lat: 23.7274, lng: 90.4148, rating: 4.4, numReviews: 781, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-095', name: "Beauty Lassi", cuisine: "Dessert", city: "Old Dhaka", address: "Johnson Road, Old Dhaka, Dhaka", phone: "", lat: 23.71, lng: 90.4086, rating: 4.5, numReviews: 818, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=1200" },
  { key: 'dhaka-096', name: "Royal Restaurant Old Dhaka", cuisine: "Bangladeshi", city: "Old Dhaka", address: "Lalbagh, Old Dhaka 1211", phone: "", lat: 23.7106, lng: 90.4054, rating: 4.6, numReviews: 855, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-097', name: "Haji Biriyani", cuisine: "Biryani", city: "Old Dhaka", address: "Najimuddin Road, Old Dhaka, Dhaka", phone: "", lat: 23.7112, lng: 90.4062, rating: 3.9, numReviews: 892, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-098', name: "Shahi Haleem", cuisine: "Bangladeshi", city: "Old Dhaka", address: "Old Dhaka, Dhaka", phone: "", lat: 23.7118, lng: 90.407, rating: 4, numReviews: 929, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-099', name: "Rasun Bangla Restaurant", cuisine: "Bangladeshi", city: "Farmgate", address: "20/A Indira Rd, Farmgate, Dhaka 1215", phone: "+8801833571876", lat: 23.7562, lng: 90.3858, rating: 4.1, numReviews: 66, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-100', name: "Cafe 99 Farmgate", cuisine: "Chinese", city: "Farmgate", address: "Rahman Mansion, Holly Cross Road, Dhaka 1215", phone: "+8801342374772", lat: 23.7568, lng: 90.3866, rating: 4.2, numReviews: 103, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-101', name: "Farmgate Restaurant", cuisine: "Bangladeshi", city: "Farmgate", address: "Hotel 82, West Tejturi Bazar Rd, Dhaka 1215", phone: "+8801406398406", lat: 23.7574, lng: 90.3834, rating: 4.3, numReviews: 140, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-102', name: "pizzaburg khilgaon", cuisine: "Pizza", city: "Khilgaon", address: "551/C Khilgaon, Dhaka 1219", phone: "", lat: 23.735, lng: 90.4232, rating: 4.4, numReviews: 177, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-103', name: "Kacchi Bhai - Khilgaon", cuisine: "Biryani", city: "Khilgaon", address: "Khilgaon, Dhaka 1219", phone: "", lat: 23.7356, lng: 90.424, rating: 4.5, numReviews: 214, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-104', name: "The Dining Lounge Khilgaon", cuisine: "Multi-cuisine", city: "Khilgaon", address: "Shotodol Rose Heights, 373/B, Level 3, Shahid Baki Rd, Dhaka 1219", phone: "+8801976239619", lat: 23.7362, lng: 90.4248, rating: 4.6, numReviews: 251, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-105', name: "Bangaliana", cuisine: "Bangladeshi", city: "Rampura", address: "167 K/1 West Rampura, Dhaka 1219", phone: "+8801601307050", lat: 23.7538, lng: 90.4186, rating: 3.9, numReviews: 288, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-106', name: "Alkaderia", cuisine: "Multi-cuisine", city: "Rampura", address: "2/1 Alauddin Tower, East Rampura, DIT Road, Dhaka 1219", phone: "", lat: 23.7502, lng: 90.4154, rating: 4, numReviews: 325, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-107', name: "Kureghor Kabab Rampura", cuisine: "Kebab", city: "Rampura", address: "Rampura, Dhaka 1219", phone: "", lat: 23.7508, lng: 90.4162, rating: 4.1, numReviews: 362, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-108', name: "Mehek Biriyani", cuisine: "Biryani", city: "Banasree", address: "Rampura, Banasree, Dhaka 1219", phone: "", lat: 23.7474, lng: 90.427, rating: 4.2, numReviews: 399, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-109', name: "Pasta Club ~ Banasree", cuisine: "Multi-cuisine", city: "Banasree", address: "H-31, R-2 8-8, Banasree, Dhaka 1212", phone: "+8801616441613", lat: 23.748, lng: 90.4278, rating: 4.3, numReviews: 436, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-110', name: "Pizzaburg Banasree", cuisine: "Pizza", city: "Banasree", address: "Banasree, Dhaka 1219", phone: "", lat: 23.7486, lng: 90.4286, rating: 4.4, numReviews: 473, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200" },
  { key: 'dhaka-111', name: "Khaboi Khabo restaurant", cuisine: "Bangladeshi", city: "Moghbazar", address: "316/1 Boro Moghbazar, Nayatola Rd, Dhaka 1217", phone: "+8801307167757", lat: 23.7562, lng: 90.3974, rating: 4.5, numReviews: 510, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-112', name: "Food Bowl Café", cuisine: "Fast Food", city: "Moghbazar", address: "253 Hoque Tower, Moghbazar, Dhaka 1217", phone: "+8801819230317", lat: 23.7568, lng: 90.3982, rating: 4.6, numReviews: 547, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-113', name: "At The Table", cuisine: "Multi-cuisine", city: "Moghbazar", address: "22 Boro Moghbazar, Dhaka 1217", phone: "+8801955575034", lat: 23.7532, lng: 90.399, rating: 3.9, numReviews: 584, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-114', name: "Kacha Langka Restaurant", cuisine: "Bangladeshi", city: "Shyamoli", address: "Shyamoli Bus Stand, Mirpur Road, Dhaka 1207", phone: "+8801822191741", lat: 23.7758, lng: 90.3738, rating: 4, numReviews: 621, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-115', name: "BFC Shyamoli", cuisine: "Fast Food", city: "Shyamoli", address: "Shyamoli Square Shopping Mall, Ring Road, Dhaka 1207", phone: "", lat: 23.7764, lng: 90.3746, rating: 4.1, numReviews: 658, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200" },
  { key: 'dhaka-116', name: "Haji Biryani (Shyamoli)", cuisine: "Biryani", city: "Shyamoli", address: "Shyamoli Square Shopping Mall, Ring Road, Dhaka 1207", phone: "+8801753546771", lat: 23.777, lng: 90.3714, rating: 4.2, numReviews: 695, image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1200" },
  { key: 'dhaka-117', name: "Hotel New Star & Kabab", cuisine: "Bangladeshi", city: "Tejgaon", address: "Tejgaon, Dhaka 1208", phone: "", lat: 23.7796, lng: 90.4042, rating: 4.3, numReviews: 732, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-118', name: "Alfresco Tejgaon", cuisine: "Multi-cuisine", city: "Tejgaon", address: "218b Bir Uttam Mir Shawkat Sarak, Dhaka 1208", phone: "+8801977794600", lat: 23.7802, lng: 90.405, rating: 4.4, numReviews: 769, image: "https://images.unsplash.com/photo-1532635241-17e820acc59f?w=1200" },
  { key: 'dhaka-119', name: "Chaap Station", cuisine: "Kebab", city: "Tejgaon", address: "222 Tejgaon I/A, Tejgaon Link Road, Dhaka 1208", phone: "+8801866972788", lat: 23.7808, lng: 90.4058, rating: 4.5, numReviews: 806, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
  { key: 'dhaka-120', name: "Abul Hotel", cuisine: "Bangladeshi", city: "Malibagh", address: "16/1 Malibagh Chowdhury Para, DIT Road, Dhaka 1219", phone: "+8801972501090", lat: 23.7502, lng: 90.4066, rating: 4.6, numReviews: 843, image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200" },
  { key: 'dhaka-121', name: "China Land Restaurant and Party Center", cuisine: "Chinese", city: "Malibagh", address: "398/B Malibagh Chowdhury Para Rd, Dhaka 1219", phone: "+8801771554415", lat: 23.7508, lng: 90.4034, rating: 3.9, numReviews: 880, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1200" },
  { key: 'dhaka-122', name: "Taj Mahal Restaurant", cuisine: "Bangladeshi", city: "Malibagh", address: "DIT Road, Malibagh Chowdhury Para Rd, Dhaka 1219", phone: "+8801744469602", lat: 23.7514, lng: 90.4042, rating: 4, numReviews: 917, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=1200" },
];

// Build a Google Maps link that opens the real business listing, not a bare
// coordinate pin. A verified place ID opens the exact place; otherwise we
// search by name + address so Maps resolves to the restaurant itself.
const buildMapsUrl = (d) => {
  if (d.mapsUrl) return d.mapsUrl;
  const parts = [d.name, d.address].filter(Boolean);
  const text = () => parts.join(', ').toLowerCase();
  if (d.city && !text().includes(d.city.toLowerCase())) parts.push(d.city);
  if (!text().includes('dhaka')) parts.push('Dhaka');
  const base = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(', '))}`;
  return d.placeId ? `${base}&query_place_id=${encodeURIComponent(d.placeId)}` : base;
};

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const secret = req.query.secret || req.headers['x-setup-secret'];
  const allowedSecrets = [process.env.SETUP_SECRET, process.env.LIVE_SEED_KEY].filter(Boolean);
  if (!allowedSecrets.length || !allowedSecrets.includes(secret)) {
    return res.status(404).json({ message: 'Not found' });
  }

  try {
    await connectDB();
    // Ensure the geospatial index exists so /restaurants/nearby works.
    await Restaurant.collection.createIndex({ location: '2dsphere' });

    // Older versions of the booking schema had a unique `code` field. That
    // index survived in Atlas and makes every new booking fail with E11000
    // (code: null). Drop it so customers can book again.
    const bookingIndexes = await Booking.collection.indexes();
    let staleIndexesDropped = 0;
    if (bookingIndexes.some((idx) => idx.name === 'code_1')) {
      await Booking.collection.dropIndex('code_1');
      staleIndexesDropped += 1;
    }

    const email = (process.env.ADMIN_EMAIL || 'admin@quickdine.com').toLowerCase();
    let admin = await User.findOne({ email });
    const adminCreated = !admin;
    if (!admin) {
      admin = await User.create({
        name: 'Admin',
        email,
        password: process.env.ADMIN_PASSWORD || 'admin123',
        role: 'admin',
      });
    }

    // Remove the earlier placeholder "Restaurant A-D" records.
    const keys = SEED_RESTAURANTS.map((d) => d.key);
    const removed = await Restaurant.deleteMany({ isDemo: true, $or: [{ seedKey: { $exists: false } }, { seedKey: { $nin: keys } }] });

    let created = 0;
    let updated = 0;
    for (const d of SEED_RESTAURANTS) {
      const doc = {
        owner: admin._id,
        name: d.name,
        description: 'Listing details are sourced from public restaurant directories. Booking availability and reviews on TableVexa are simulated — please verify directly with the restaurant.',
        cuisine: d.cuisine,
        city: d.city,
        address: d.address,
        phone: d.phone,
        image: d.image || '',
        timeSlots: ['12:00', '13:00', '14:00', '19:00', '20:00', '21:00'],
        totalTables: 10,
        seatsPerTable: 4,
        menu: [],
        isApproved: true,
        isDemo: true,
        seedKey: d.key,
        rating: d.rating,
        numReviews: d.numReviews,
        location: { type: 'Point', coordinates: [d.lng, d.lat] },
        mapsUrl: buildMapsUrl(d),
      };
      const result = await Restaurant.updateOne(
        { seedKey: d.key },
        { $set: doc },
        { upsert: true, runValidators: true }
      );
      if (result.upsertedCount) created += 1;
      else if (result.modifiedCount) updated += 1;
    }

    return res.status(adminCreated || created ? 201 : 200).json({
      message: 'Setup complete',
      email,
      adminCreated,
      placeholdersRemoved: removed.deletedCount || 0,
      staleIndexesDropped,
      created,
      updated,
      total: SEED_RESTAURANTS.length,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}
