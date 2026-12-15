import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    cuisine: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    image: { type: String, default: '' }, // image URL
    timeSlots: { type: [String], default: ['12:00', '13:00', '14:00', '19:00', '20:00', '21:00'] },
    totalTables: { type: Number, default: 10, min: 1 },
    seatsPerTable: { type: Number, default: 4, min: 1 },
    menu: [{ name: String, price: Number, description: String }],
    isApproved: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Restaurant', restaurantSchema);
