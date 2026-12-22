import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import Product from './models/Product.js';
import Order from './models/Order.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_, res) => res.json({ status: 'ok', service: 'shopease-api' }));

app.get('/api/products', async (req, res) => {
  const filter = req.query.category ? { category: req.query.category } : {};
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json(products);
});

app.post('/api/products', async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

app.post('/api/orders', async (req, res) => {
  const { customer, items, total } = req.body;
  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      { sku: item.sku, stock: { $gte: item.qty } },
      { $inc: { stock: -item.qty } },
      { new: true }
    );
    if (!updated) return res.status(409).json({ error: `Insufficient stock for ${item.sku}` });
  }
  const order = await Order.create({ customer, items, total, status: 'paid' });
  res.status(201).json(order);
});

app.post('/api/webhooks/stripe', (req, res) => {
  res.json({ received: true, event: req.body?.type || 'payment_intent.succeeded' });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`ShopEase API listening on :${PORT}`));
});
