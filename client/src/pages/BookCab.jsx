import React, { useEffect, useState } from 'react';
import Unav from '../components/Unav';
import { Container, Form, Button, Card, Row, Col, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

// City coordinates for distance calculation
const cityCoordinates = {
  'bangalore': { lat: 12.9716, lon: 77.5946 },
  'pune': { lat: 18.5204, lon: 73.8567 },
  'new delhi': { lat: 28.6139, lon: 77.2090 },
  'mumbai': { lat: 19.0760, lon: 72.8777 },
  'hyderabad': { lat: 17.3850, lon: 78.4867 },
  'chennai': { lat: 13.0827, lon: 80.2707 },
  'kolkata': { lat: 22.5726, lon: 88.3639 },
  'ahmedabad': { lat: 23.0225, lon: 72.5714 },
  'jaipur': { lat: 26.9124, lon: 75.7873 },
  'lucknow': { lat: 26.8467, lon: 80.9462 },
  'nagpur': { lat: 21.1458, lon: 79.0882 },
  'mysore': { lat: 12.2958, lon: 76.6394 },
  'surat': { lat: 21.1702, lon: 72.8311 },
  'chandigarh': { lat: 30.7333, lon: 76.7794 },
  'bhopal': { lat: 23.2599, lon: 77.4126 },
  'indore': { lat: 22.7196, lon: 75.8577 },
  'kochi': { lat: 9.9312, lon: 76.2673 },
  'patna': { lat: 25.5941, lon: 85.1376 },
  'guwahati': { lat: 26.1445, lon: 91.7362 },
  'nashik': { lat: 19.9975, lon: 73.7898 },
};

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function getDistance(pickupCity, dropCity) {
  const c1 = cityCoordinates[pickupCity.toLowerCase()];
  const c2 = cityCoordinates[dropCity.toLowerCase()];
  if (c1 && c2 && pickupCity.toLowerCase() !== dropCity.toLowerCase()) {
    return haversineDistance(c1.lat, c1.lon, c2.lat, c2.lon);
  }
  return Math.floor(Math.random() * 18) + 8;
}

const BookCab = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [formData, setFormData] = useState({
    pickupState: '', pickupCity: '', pickupText: '',
    dropState: '', dropCity: '', dropText: '',
    pickupDate: '', pickupTime: '', dropDate: '', dropTime: ''
  });
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [estimatedDistance, setEstimatedDistance] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/cars/${id}`);
        setCar(res.data);
      } catch (err) { setError('Failed to load car details'); }
    };
    fetchCar();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setEstimatedFare(null);
  };

  const handleEstimate = () => {
    if (!formData.pickupCity || !formData.dropCity || !formData.pickupDate) {
      return setError('Please select pickup city, drop city and date');
    }
    if (formData.pickupCity === formData.dropCity) {
      return setError('Pickup and drop city cannot be the same');
    }
    const distance = getDistance(formData.pickupCity, formData.dropCity);
    const fare = distance * car.pricePerKm;
    setEstimatedDistance(distance);
    setEstimatedFare(fare);
    setError('');
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!estimatedFare) return setError('Please calculate fare first');
    try {
      const payload = {
        carId: id,
        pickup: `${formData.pickupText}, ${formData.pickupCity}, ${formData.pickupState}`,
        dropoff: `${formData.dropText}, ${formData.dropCity}, ${formData.dropState}`,
        date: formData.pickupDate,
        pickupTime: formData.pickupTime,
        dropDate: formData.dropDate,
        dropTime: formData.dropTime,
        distance: estimatedDistance,
        fare: estimatedFare
      };
      await axios.post('http://localhost:8000/api/bookings/', payload,
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      navigate('/mybookings');
    } catch (err) { setError(err.response?.data?.message || 'Booking failed'); }
  };

  return (
    <>
      <Unav />
      <Container className="mt-5 mb-5 d-flex justify-content-center">
        <Card style={{ width: '700px' }} className="card-custom p-4">
          <h2 className="text-center mb-4 fw-bold">Book a Ride</h2>
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleBook}>
            <h5 className="text-muted border-bottom pb-2 mb-3">Pickup Location</h5>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Select State</Form.Label>
                  <Form.Select name="pickupState" onChange={handleChange} required>
                    <option value="">Select State</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Telangana">Telangana</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Assam">Assam</option>
                    <option value="Punjab">Punjab</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Select City</Form.Label>
                  <Form.Select name="pickupCity" onChange={handleChange} required>
                    <option value="">Select City</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Pune">Pune</option>
                    <option value="New Delhi">New Delhi</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Kolkata">Kolkata</option>
                    <option value="Ahmedabad">Ahmedabad</option>
                    <option value="Jaipur">Jaipur</option>
                    <option value="Lucknow">Lucknow</option>
                    <option value="Nagpur">Nagpur</option>
                    <option value="Mysore">Mysore</option>
                    <option value="Surat">Surat</option>
                    <option value="Chandigarh">Chandigarh</option>
                    <option value="Bhopal">Bhopal</option>
                    <option value="Indore">Indore</option>
                    <option value="Kochi">Kochi</option>
                    <option value="Patna">Patna</option>
                    <option value="Guwahati">Guwahati</option>
                    <option value="Nashik">Nashik</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-4">
              <Form.Control type="text" name="pickupText" placeholder="Specific pickup address" onChange={handleChange} required />
            </Form.Group>

            <h5 className="text-muted border-bottom pb-2 mb-3">Drop Location</h5>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Select State</Form.Label>
                  <Form.Select name="dropState" onChange={handleChange} required>
                    <option value="">Select State</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Telangana">Telangana</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Assam">Assam</option>
                    <option value="Punjab">Punjab</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Select City</Form.Label>
                  <Form.Select name="dropCity" onChange={handleChange} required>
                    <option value="">Select City</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Pune">Pune</option>
                    <option value="New Delhi">New Delhi</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Kolkata">Kolkata</option>
                    <option value="Ahmedabad">Ahmedabad</option>
                    <option value="Jaipur">Jaipur</option>
                    <option value="Lucknow">Lucknow</option>
                    <option value="Nagpur">Nagpur</option>
                    <option value="Mysore">Mysore</option>
                    <option value="Surat">Surat</option>
                    <option value="Chandigarh">Chandigarh</option>
                    <option value="Bhopal">Bhopal</option>
                    <option value="Indore">Indore</option>
                    <option value="Kochi">Kochi</option>
                    <option value="Patna">Patna</option>
                    <option value="Guwahati">Guwahati</option>
                    <option value="Nashik">Nashik</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-4">
              <Form.Control type="text" name="dropText" placeholder="Specific drop address" onChange={handleChange} required />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Pickup Date</Form.Label>
                  <Form.Control type="date" name="pickupDate" required onChange={handleChange} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Pickup Time</Form.Label>
                  <Form.Control type="time" name="pickupTime" required onChange={handleChange} />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-4">
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Drop Date</Form.Label>
                  <Form.Control type="date" name="dropDate" required onChange={handleChange} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Drop Time</Form.Label>
                  <Form.Control type="time" name="dropTime" required onChange={handleChange} />
                </Form.Group>
              </Col>
            </Row>

            {!estimatedFare ? (
              <Button className="btn-amber w-100 py-2 fs-5" type="button" onClick={handleEstimate}>
                Calculate Fare
              </Button>
            ) : (
              <>
                <Alert variant="warning" className="text-center fw-bold fs-5">
                  Distance: {estimatedDistance} km &nbsp;|&nbsp; Estimated Fare: Rs. {estimatedFare}
                </Alert>
                <Button className="btn-amber w-100 py-2 fs-5" type="submit">Book Ride</Button>
              </>
            )}
          </Form>
        </Card>
      </Container>
    </>
  );
};

export default BookCab;