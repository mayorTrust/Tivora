export const generateAIVoiceAudio = async (req, res) => {
  try {
    const { text, voice = 'Zephyr' } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ success: false, error: 'Text prompt required' });
    }

    const { GoogleGenAI } = await import("@google/genai");
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(200).json({ success: false, reason: 'NO_API_KEY' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const cleanText = text
      .replace(/[*_#`~[\]]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    // Request speech audio using Gemini models with audio modality
    const audioModels = [
      "gemini-3.6-flash",
      "gemini-3.7-flash"
    ];

    for (const modelName of audioModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: `Speak the following statement in an articulate, luxurious, calm, and sophisticated concierge voice: "${cleanText}"`,
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voice // e.g. 'Zephyr', 'Puck', 'Charon', 'Kore', 'Fenrir'
                }
              }
            }
          }
        });

        const candidateParts = response.candidates?.[0]?.content?.parts || [];
        for (const part of candidateParts) {
          if (part.inlineData && part.inlineData.data) {
            const mimeType = part.inlineData.mimeType || 'audio/mp3';
            const base64Audio = part.inlineData.data;
            return res.json({
              success: true,
              audioData: base64Audio,
              mimeType,
              voice
            });
          }
        }
      } catch (err) {
        console.warn(`Voice generation trial failed with model ${modelName}:`, err?.message || err);
      }
    }

    return res.json({ success: false, reason: 'MODALITY_UNAVAILABLE' });
  } catch (err) {
    console.error("AI Voice Generation Endpoint Error:", err);
    return res.status(500).json({ success: false, error: err?.message || 'Failed' });
  }
};
