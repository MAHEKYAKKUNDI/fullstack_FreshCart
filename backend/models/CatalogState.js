import mongoose from "mongoose";

const catalogStateSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  seededAt: { type: Date, required: true, default: Date.now },
}, { versionKey: false });

export default mongoose.models.CatalogState || mongoose.model("CatalogState", catalogStateSchema);
