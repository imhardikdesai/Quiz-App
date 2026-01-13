import React, { useState, useEffect } from "react";
import { Text } from "@chakra-ui/react";
import MapComponent from "../../components/MapComponent/MapComponent";

const MapQuizPage = () => {
  const [questions, setQuestions] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [location, setLocation] = useState(null);
  const [loading, setloading] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setloading(true);
        const res = await fetch(
          "https://map-api-production.up.railway.app/questions"
        );
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        setQuestions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setloading(false);
      }
    };
    fetchQuestions();
  }, []);

  if (loading) return <div>Loading Questions...</div>;
  if (!loading && questions.length === 0) return <div>NO Data Found</div>;

  return (
    <div className="container my-3">
      <Text mb={4} fontSize="4xl">
        Map Quiz
      </Text>
      <hr />
      <MapComponent questions={questions} setLocation={setLocation} />
    </div>
  );
};

export default MapQuizPage;
