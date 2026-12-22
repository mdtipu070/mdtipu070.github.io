import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  customer: { name: String, email: String, address: String },
  items: [{ sku: String, name: String, qty: Number, price: Number }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'paid', 'shipped'], default: 'paid' }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
