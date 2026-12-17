import mongoose from 'mongoose';
import dns from 'node:dns';

// Atlas hosts expose IPv4 addresses only. Make sure Node resolves to IPv4 so
// Vercel's egress stays on addresses covered by the project IP access list.
dns.setDefaultResultOrder('ipv4first');

// Vercel invokes the same function instance for many requests, so the
// connection is created once and reused instead of being opened per request.
let connectionPromise = null;

export default async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  if (!process.env.MONGO_URI) {
    throw new Error(
      'MONGO_URI is not set. Add it to the Environment Variables of this Vercel project.'
    );
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI, {
      family: 4,
      serverSelectionTimeoutMS: 10000,
    }).catch((err) => {
      // Allow a later request to retry if the first connection attempt failed.
      connectionPromise = null;
      throw err;
    });
  }

  await connectionPromise;
}
