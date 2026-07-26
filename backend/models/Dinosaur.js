import mongoose from "mongoose";

const dinosaurSchema = new mongoose.Schema(
  {},
  { strict: false }
);

export default mongoose.model("Dinosaur", dinosaurSchema);