import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import Dinosaur from "../models/Dinosaur.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI);

const dinos = JSON.parse(
  fs.readFileSync("./database/dinos.json", "utf-8")
);

const seedData = async () => {
  await Dinosaur.deleteMany();
  await Dinosaur.insertMany(dinos);
  console.log("Dinosaurs inserted 🦖");
  process.exit();
};

seedData();