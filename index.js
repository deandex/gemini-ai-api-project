import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs/promises';
import { GoogleGenAI } from '@google/genai';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = 'gemini-2.5-flash-lite';

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello, World!');
});

app.post('/generate-text', async (req, res) => {
  try {
    const { prompt } = req.body;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({ error: 'Failed to generate response', message: error.message });
  }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const base64Image = req.file.buffer.toString('base64');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { type: 'text', text: prompt },
        { inlineData: { mimeType: req.file.mimetype, data: base64Image } },
      ],
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({ error: 'Failed to generate response', message: error.message });
  }
});

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const base64Document = req.file.buffer.toString('base64');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { type: 'text', text: prompt ?? 'Please create a summary of the document.' },
        { inlineData: { mimeType: req.file.mimetype, data: base64Document } },
      ],
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({ error: 'Failed to generate response', message: error.message });
  }
});

app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const base64Audio = req.file.buffer.toString('base64');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { type: 'text', text: prompt ?? 'Please create a transcript of the audio.' },
        { inlineData: { mimeType: req.file.mimetype, data: base64Audio } },
      ],
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({ error: 'Failed to generate response', message: error.message });
  }
});

app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  try {
    if (!Array.isArray(conversation)) throw new Error('Message must be an array.');
    if (conversation.length === 0) throw new Error('Message array cannot be empty.');

    const contents = conversation.map(({ role, text}) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.9,
        systemInstruction: 'You are an assistant for my company landing page. My company is a travel agency that provides travel packages to various destinations in Indonesia. \
        You are an expert about tourism in Indonesia and can provide detailed information about the travel packages we offer, \
        including destinations, activities, and pricing. My company located at Jalan KH. Zainul Arifin, Petisah Tengah, Kec. Medan Petisah, Kota Medan, Sumatera Utara 20151. HP: 0812-3456-7890. Email: info@travelagency.com. \
        Only answer if user ask. Do not answer if user ask about other topic.',
      },
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({ error: 'Failed to generate response', message: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});