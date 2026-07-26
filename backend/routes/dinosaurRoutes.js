import express from "express";
import Dinosaur from "../models/Dinosaur.js";

const router = express.Router();

// GET all dinosaurs
router.get("/", async (req, res) => {
  const dinos = await Dinosaur.find();
  res.json(dinos);
});

// GET single dinosaur
router.get("/:id", async (req, res) => {
  const dino = await Dinosaur.findById(req.params.id);
  res.json(dino);
});

export default router;