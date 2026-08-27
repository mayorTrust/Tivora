import Car from '../models/Car.js';
import mongoose from 'mongoose';

const DEFAULT_CARS = [
  {
    id: "1",
    brand: "Tesla",
    model: "Model S Plaid",
    year: 2024,
    price: 89990,
    images: ["https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2070&auto=format&fit=crop"],
    category: "Electric",
    acceleration: "1.99s 0-60",
    horsepower: "1020 hp",
    range: "359 mi"
  },
  {
    id: "2",
    brand: "Porsche",
    model: "911 GT3",
    year: 2024,
    price: 169700,
    images: ["https://images.unsplash.com/photo-1503376713919-4876b668d2f5?q=80&w=2070&auto=format&fit=crop"],
    category: "Sports",
    acceleration: "3.2s 0-60",
    horsepower: "502 hp",
    range: "N/A"
  },
  {
    id: "3",
    brand: "Mercedes-Benz",
    model: "AMG GT 63",
    year: 2024,
    price: 149200,
    images: ["https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=2070&auto=format&fit=crop"],
    category: "Luxury",
    acceleration: "3.1s 0-60",
    horsepower: "577 hp",
    range: "N/A"
  },
  {
    id: "4",
    brand: "TÎVØRĄ",
    model: "EOS GT-V",
    year: 2025,
    price: 184200,
    images: ["https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2070&auto=format&fit=crop"],
    category: "Electric Hypercar",
    acceleration: "2.1s 0-60",
    horsepower: "1150 hp",
    range: "460 mi"
  }
];

// @desc    Fetch all cars
// @route   GET /api/cars
export const getCars = async (req, res) => {
  try {
    // If mongoose is connected (readyState 1), query the DB
    if (mongoose.connection.readyState === 1) {
      const cars = await Car.find({});
      if (cars && cars.length > 0) {
        return res.json(cars);
      }
    }
    // Return default luxury showroom fleet
    return res.json(DEFAULT_CARS);
  } catch (error) {
    console.warn("Falling back to default car inventory:", error.message);
    return res.json(DEFAULT_CARS);
  }
};

// @desc    Fetch single car
// @route   GET /api/cars/:id
export const getCarById = async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const car = await Car.findById(req.params.id);
      if (car) {
        return res.json({ success: true, data: car });
      }
    }
    const fallbackCar = DEFAULT_CARS.find(c => c.id === req.params.id);
    if (fallbackCar) {
      return res.json({ success: true, data: fallbackCar });
    }
    return res.status(404).json({ success: false, message: 'Car not found' });
  } catch (error) {
    const fallbackCar = DEFAULT_CARS.find(c => c.id === req.params.id);
    if (fallbackCar) {
      return res.json({ success: true, data: fallbackCar });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};
