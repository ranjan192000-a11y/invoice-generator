import mongoose from 'mongoose';

const HistoryEntrySchema = new mongoose.Schema(
  {
    docType: { type: String, required: true, enum: ['invoice', 'agreement', 'timeline', 'leadsheet'] },
    label: { type: String, required: true },
    company: { type: mongoose.Schema.Types.Mixed, required: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

HistoryEntrySchema.index({ docType: 1, createdAt: -1 });

export default mongoose.model('HistoryEntry', HistoryEntrySchema);
