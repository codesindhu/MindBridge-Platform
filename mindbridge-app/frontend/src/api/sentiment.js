import axios from 'axios';
export const analyzeMessage = async (message) => {
  const { data } = await axios.post('http://localhost:5000/api/analyze-message', { content: message });
  return data;
};
