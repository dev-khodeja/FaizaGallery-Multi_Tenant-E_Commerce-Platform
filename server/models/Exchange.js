import mongoose from 'mongoose';

const exchangeSchema = new mongoose.Schema(
  {
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    orderItemId: { type: mongoose.Schema.Types.ObjectId, required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    issueType: {
      type: String,
      enum: ['Wrong product', 'Damaged product', 'Defective product', 'Missing item', 'Other'],
      default: 'Other',
    },
    reason: { type: String, required: true },
    resolutionType: { type: String, enum: ['exchange', 'refund'], required: true },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Completed'],
      default: 'Pending',
    },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

const Exchange = mongoose.model('Exchange', exchangeSchema);

export default Exchange;
