import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Button, Text, Box, HStack } from '@chakra-ui/react';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const calculateDistance = (location1, location2) => {
  const R = 6371;
  const dLat = (location2.lat - location1.lat) * Math.PI / 180;
  const dLon = (location2.lng - location1.lng) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(location1.lat * Math.PI / 180) * Math.cos(location2.lat * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const calculateScore = (distance) => {
  if (distance < 100) return 100;
  if (distance < 500) return 80;
  if (distance < 1000) return 60;
  if (distance < 2000) return 40;
  if (distance < 5000) return 20;
  return 0;
};

const MapClickHandler = ({ onMapClick, disabled }) => {
  useMapEvents({
    click(e) {
      if (!disabled) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
};

const MapComponent = ({ questions, setLocation }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [score, setScore] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  const currentQuestion = questions[currentQuestionIndex];

  const handleMapClick = (lat, lng) => {
    if (!currentQuestion || submitted) return;

    const guess = { lat, lng };
    setSelectedLocation(guess);
    setLocation(guess);
    setDistance(calculateDistance(guess, currentQuestion.correctLocation));
  };

  const submitAnswer = () => {
    if (!selectedLocation || submitted) return;

    const questionScore = calculateScore(distance);
    setScore(questionScore);
    setTotalScore((prev) => prev + questionScore);
    setSubmitted(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedLocation(null);
      setLocation(null);
      setDistance(null);
      setScore(null);
      setSubmitted(false);
    } else {
      alert(`Quiz finished! Total score: ${totalScore}`);
      setCurrentQuestionIndex(0);
      setSelectedLocation(null);
      setLocation(null);
      setDistance(null);
      setScore(null);
      setSubmitted(false);
      setTotalScore(0);
    }
  };

  if (!questions.length) {
    return <Text>No map quiz questions available.</Text>;
  }

  return (
    <Box>
      <Text fontSize="lg" fontWeight="bold" mb={2}>
        Question {currentQuestionIndex + 1} of {questions.length}
      </Text>
      <Text mb={4}>{currentQuestion.question}</Text>

      <HStack spacing={3} mb={4}>
        <Button
          colorScheme="green"
          onClick={submitAnswer}
          isDisabled={!selectedLocation || submitted}
        >
          Submit Answer
        </Button>
        <Button
          colorScheme="blue"
          onClick={nextQuestion}
          isDisabled={!submitted}
        >
          {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
        </Button>
      </HStack>

      {submitted && score !== null && (
        <Text mb={4}>
          Score: {score} | Distance: {distance.toFixed(2)} km | Total: {totalScore}
        </Text>
      )}

      <Box h="400px" w="100%" borderRadius="md" overflow="hidden">
        <MapContainer
          center={[20, 0]}
          zoom={2}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onMapClick={handleMapClick} disabled={submitted} />
          {selectedLocation && (
            <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
              <Popup>
                {submitted ? (
                  <>
                    <div>Distance: {distance.toFixed(2)} km</div>
                    <div>Score: {score}</div>
                  </>
                ) : (
                  <div>Your guess — click Submit Answer</div>
                )}
              </Popup>
            </Marker>
          )}
          {submitted && currentQuestion && (
            <Marker position={[currentQuestion.correctLocation.lat, currentQuestion.correctLocation.lng]}>
              <Popup>
                Correct Location: {currentQuestion.question.replace('Where is ', '').replace('?', '')}
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </Box>
    </Box>
  );
};

export default MapComponent;
