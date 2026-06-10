import React, { useState } from 'react';
import { Text, Button } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import MapComponent from '../../components/MapComponent/MapComponent';
import mapQuestions from '../../data/mapQuestions.json';

const MapQuizPage = () => {
  const [location, setLocation] = useState(null);

  return (
    <div className="container my-3">
      <Text mb={2} fontSize="4xl">Map Quiz</Text>
      <Text mb={4} color="gray.600">
        Click on the map to place your guess, submit your answer, then move to the next question.
      </Text>
      <Button as={RouterLink} to="/" variant="outline" size="sm" mb={4}>
        Back to Home
      </Button>
      <hr />
      <MapComponent questions={mapQuestions} setLocation={setLocation} />
      {location && (
        <Text mt={2} fontSize="sm" color="gray.500">
          Selected: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
        </Text>
      )}
    </div>
  );
};

export default MapQuizPage;
