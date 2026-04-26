const Booking = require('../models/MyBookingSchema');
const Car = require('../models/CarSchema');

// Real coordinates for major Indian cities
const cityCoordinates = {
  // Maharashtra
  'pune': { lat: 18.5204, lon: 73.8567 },
  'mumbai': { lat: 19.0760, lon: 72.8777 },
  'nagpur': { lat: 21.1458, lon: 79.0882 },
  'nashik': { lat: 19.9975, lon: 73.7898 },
  'aurangabad': { lat: 19.8762, lon: 75.3433 },
  'solapur': { lat: 17.6599, lon: 75.9064 },
  'kolhapur': { lat: 16.7050, lon: 74.2433 },
  // Karnataka
  'bangalore': { lat: 12.9716, lon: 77.5946 },
  'bengaluru': { lat: 12.9716, lon: 77.5946 },
  'mysore': { lat: 12.2958, lon: 76.6394 },
  'hubli': { lat: 15.3647, lon: 75.1240 },
  'mangalore': { lat: 12.9141, lon: 74.8560 },
  // Delhi / NCR
  'delhi': { lat: 28.6139, lon: 77.2090 },
  'new delhi': { lat: 28.6139, lon: 77.2090 },
  'noida': { lat: 28.5355, lon: 77.3910 },
  'gurgaon': { lat: 28.4595, lon: 77.0266 },
  'gurugram': { lat: 28.4595, lon: 77.0266 },
  'faridabad': { lat: 28.4089, lon: 77.3178 },
  // Tamil Nadu
  'chennai': { lat: 13.0827, lon: 80.2707 },
  'coimbatore': { lat: 11.0168, lon: 76.9558 },
  'madurai': { lat: 9.9252, lon: 78.1198 },
  // Telangana / Andhra
  'hyderabad': { lat: 17.3850, lon: 78.4867 },
  'visakhapatnam': { lat: 17.6868, lon: 83.2185 },
  'vizag': { lat: 17.6868, lon: 83.2185 },
  // West Bengal
  'kolkata': { lat: 22.5726, lon: 88.3639 },
  // Gujarat
  'ahmedabad': { lat: 23.0225, lon: 72.5714 },
  'surat': { lat: 21.1702, lon: 72.8311 },
  'vadodara': { lat: 22.3072, lon: 73.1812 },
  // Rajasthan
  'jaipur': { lat: 26.9124, lon: 75.7873 },
  'jodhpur': { lat: 26.2389, lon: 73.0243 },
  'udaipur': { lat: 24.5854, lon: 73.7125 },
  // Uttar Pradesh
  'lucknow': { lat: 26.8467, lon: 80.9462 },
  'kanpur': { lat: 26.4499, lon: 80.3319 },
  'agra': { lat: 27.1767, lon: 78.0081 },
  'varanasi': { lat: 25.3176, lon: 82.9739 },
  // Punjab / Haryana
  'chandigarh': { lat: 30.7333, lon: 76.7794 },
  'amritsar': { lat: 31.6340, lon: 74.8723 },
  'ludhiana': { lat: 30.9010, lon: 75.8573 },
  // Madhya Pradesh
  'bhopal': { lat: 23.2599, lon: 77.4126 },
  'indore': { lat: 22.7196, lon: 75.8577 },
  // Kerala
  'kochi': { lat: 9.9312, lon: 76.2673 },
  'thiruvananthapuram': { lat: 8.5241, lon: 76.9366 },
  'trivandrum': { lat: 8.5241, lon: 76.9366 },
  'kozhikode': { lat: 11.2588, lon: 75.7804 },
  // Others
  'patna': { lat: 25.5941, lon: 85.1376 },
  'ranchi': { lat: 23.3441, lon: 85.3096 },
  'guwahati': { lat: 26.1445, lon: 91.7362 },
  'bhubaneswar': { lat: 20.2961, lon: 85.8245 },
};

// Haversine formula to calculate distance between two coordinates in km
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Extract city name from location string
function extractCity(location) {
  if (!location) return null;
  const lower = location.toLowerCase().trim();
  // Check direct match first
  for (const city in cityCoordinates) {
    if (lower.includes(city)) {
      return city;
    }
  }
  return null;
}

// Get distance between two location strings
function getDistance(pickup, dropoff) {
  const pickupCity = extractCity(pickup);
  const dropoffCity = extractCity(dropoff);

  if (pickupCity && dropoffCity && pickupCity !== dropoffCity) {
    const c1 = cityCoordinates[pickupCity];
    const c2 = cityCoordinates[dropoffCity];
    return haversineDistance(c1.lat, c1.lon, c2.lat, c2.lon);
  }

  // Same city or unknown - use realistic local distance (8 to 25 km)
  return Math.floor(Math.random() * 18) + 8;
}

const createBooking = async (req, res, next) => {
  try {
    const { carId, pickup, dropoff, date, pickupTime, dropDate, dropTime } = req.body;

    const car = await Car.findById(carId);
    if (!car) { res.status(404); throw new Error('Car not found'); }

    const calcDistance = getDistance(pickup, dropoff);
    const calcFare = calcDistance * car.pricePerKm;

    const booking = await Booking.create({
      userId: req.user.id,
      carId,
      pickup,
      dropoff,
      date,
      pickupTime,
      dropDate,
      dropTime,
      distance: calcDistance,
      fare: calcFare
    });

    res.status(201).json(booking);
  } catch (error) { next(error); }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id }).populate('carId').sort('-createdAt');
    res.json(bookings);
  } catch (error) { next(error); }
};

const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({}).populate('userId', 'name email').populate('carId').sort('-createdAt');
    res.json(bookings);
  } catch (error) { next(error); }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) { res.status(404); throw new Error('Booking not found'); }
    booking.status = status;
    const updatedBooking = await booking.save();
    res.json(updatedBooking);
  } catch (error) { next(error); }
};

const deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) { res.status(404); throw new Error('Booking not found'); }
    if (req.user.role !== 'admin' && booking.userId.toString() !== req.user.id) {
      res.status(403); throw new Error('Not authorized to delete this booking');
    }
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking removed' });
  } catch (error) { next(error); }
};

module.exports = { createBooking, getMyBookings, getAllBookings, updateBookingStatus, deleteBooking };