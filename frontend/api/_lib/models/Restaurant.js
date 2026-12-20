import mongoose from 'mongoose';

// GeoJSON point for distance queries. MongoDB expects [longitude, latitude].
const locationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: ([lng, lat, ...rest]) =>
          rest.length === 0 &&
          Number.isFinite(lng) &&
          Number.isFinite(lat) &&
          Math.abs(lng) <= 180 &&
          Math.abs(lat) <= 90,
        message: 'Provide valid [longitude, latitude]',
      },
    },
  },
  { _id: false }
);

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
    mapsUrl: { type: String, default: '' }, // Google Maps place/search link (no API key)
    placeId: { type: String, default: undefined }, // Verified Google Places ID
    placeVerifiedAt: { type: Date, default: undefined },
    timeSlots: { type: [String], default: ['12:00', '13:00', '14:00', '19:00', '20:00', '21:00'] },
    totalTables: { type: Number, default: 10, min: 1 },
    seatsPerTable: { type: Number, default: 4, min: 1 },
    menu: [{ name: String, price: Number, description: String }],
    isApproved: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false },
    seedKey: { type: String, default: undefined },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

restaurantSchema.add({ location: { type: locationSchema, default: undefined } });

// Required for $geoNear. Documents without a valid point are skipped.
restaurantSchema.index({ location: '2dsphere' });

export default mongoose.model('Restaurant', restaurantSchema);
