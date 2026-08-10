const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  propertyId: { type: String, required: true },
  propertyTitle: { type: String },
  locality: { type: String },
  userId: { type: String, required: true },
  userName: { type: String },
  brokerId: { type: String },
  date: { type: String, required: true },
  time: { type: String, required: true },
  type: { type: String, enum: ['in-person', 'video'], default: 'in-person' },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'completed', 'cancelled'], 
    default: 'pending' 
  },
  notes: { type: String }
}, { timestamps: true });

BookingSchema.index({ userId: 1, date: 1 });
BookingSchema.index({ brokerId: 1, status: 1 });

module.exports = mongoose.model('Booking', BookingSchema);
