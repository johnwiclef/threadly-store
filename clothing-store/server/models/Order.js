const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String, image: String, price: Number, qty: Number, size: String, color: String,
        _id: false,
      },
    ],
    shippingAddress: { fullName: String, phone: String, address: String, city: String, state: String, pincode: String },
    paymentMethod: { type: String, default: 'COD' },
    total: Number,
    status: { type: String, enum: ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Placed' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', schema);
