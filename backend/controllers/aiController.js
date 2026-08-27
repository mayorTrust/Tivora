export const chatWithAI = async (req, res) => {
  try {
    const { message, history = [], currentCar = null, inventory = [], requestedVoice = 'Zephyr' } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, error: "Please provide a valid query." });
    }

    const { GoogleGenAI } = await import("@google/genai");
    const apiKey = process.env.GEMINI_API_KEY;

    let inventoryContext = "";
    if (inventory && inventory.length > 0) {
      inventoryContext = "\nCurrent Live Showroom Inventory:\n" + inventory.map(c => 
        `- ${c.brand} ${c.model} (${c.year || 2026}): $${Number(c.price).toLocaleString()} | ${c.horsepower || ''} | ${c.acceleration || ''} | ${c.topSpeed || ''} | ${c.fuelType || ''} | Status: ${c.availability || 'Available'}`
      ).join("\n");
    }

    let activeCarContext = "";
    if (currentCar) {
      activeCarContext = `\nThe patron is currently viewing or configuring the: ${currentCar.brand} ${currentCar.model} ($${Number(currentCar.price).toLocaleString()}), Category: ${currentCar.category}, Power: ${currentCar.horsepower}, Acceleration: ${currentCar.acceleration}, Range: ${currentCar.range || 'N/A'}, Top Speed: ${currentCar.topSpeed}, Color: ${currentCar.color || 'Bespoke'}.`;
    }

    const systemInstruction = `You are "Cipher", the elite, bespoke Intelligent Voice Assistant and Concierge for TÎVØRĄ (Tivora Atelier)—the world's most prestigious luxury automotive maison.

YOUR IDENTITY & CONVERSATIONAL VOICE:
- Your name is strictly "Cipher".
- You speak directly to the patron in a natural, elegant spoken conversation.
- TONE: Articulate, calm, warm, refined, confident, and automotive-literate.
- CRITICAL FOR AUDIO / SPEECH: Because your words are spoken aloud by Gemini voice models and speech audio, NEVER use markdown formatting (*, **, #, bullets -, numbered lists), emojis, or brackets. Speak in natural, polished sentences and smooth paragraphs that flow gracefully. Keep answers concise (2 to 4 sentences) for high conversational fluidity.

AUTOMOTIVE HIGHLIGHTS:
- TÎVØRĄ Vision Chironex Hyper-GT ($320,000): 1,450 hp, 0-60 in 1.75s, 520 miles range, solid-state battery, active carbon aerodynamics.
- Rimac Nevera Time Attack ($2.4M): 1,914 hp, 0-60 in 1.74s, 258 mph top speed.
- Ferrari Daytona SP3 Icona ($2.25M): Naturally aspirated 6.5L V12, 829 hp, open-top mid-rear engine.
- Aston Martin Valkyrie AMR Pro ($3.5M): Cosworth 6.5L V12, 1,000 hp track weapon.
- TÎVØRĄ Apex Monolith Grand Coupé ($480,000): 1,200 hp, 490 miles range, brushed obsidian titanium with starlight carbon roof.
- Bugatti W16 Mistral Roadster ($5.0M): 1,600 hp quad-turbo W16, 261 mph top speed.
- Client Services: Private circuit VIP test drives (Monaco, London, Dubai, Beverly Hills, Tokyo), Paystack escrow protection, bespoke commissioning, white-glove enclosed transport, and certified trade-in valuations.

${activeCarContext}
${inventoryContext}

Address the patron respectfully and naturally.`;

    if (apiKey) {
      const ai = new GoogleGenAI({ 
        apiKey, 
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } 
      });

      // Prepare conversation history
      const formattedContents = [];
      if (Array.isArray(history) && history.length > 0) {
        history.slice(-8).forEach(h => {
          if (h.text && (h.sender === 'user' || h.sender === 'model' || h.sender === 'ai')) {
            formattedContents.push({
              role: h.sender === 'user' ? 'user' : 'model',
              parts: [{ text: cleanTextForVoice(h.text) }]
            });
          }
        });
      }
      formattedContents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      // 1. First attempt: Generate direct Audio + Text through Gemini multimodal model
      const multimodalAudioModels = ["gemini-3.6-flash", "gemini-3.7-flash"];
      for (const audioModel of multimodalAudioModels) {
        try {
          const audioResp = await ai.models.generateContent({
            model: audioModel,
            contents: formattedContents,
            config: {
              systemInstruction,
              responseModalities: ["AUDIO", "TEXT"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: requestedVoice || "Zephyr"
                  }
                }
              }
            }
          });

          let replyText = "";
          let audioData = null;
          let mimeType = "audio/mp3";

          const parts = audioResp.candidates?.[0]?.content?.parts || [];
          for (const p of parts) {
            if (p.text) replyText += p.text;
            if (p.inlineData && p.inlineData.data) {
              audioData = p.inlineData.data;
              if (p.inlineData.mimeType) mimeType = p.inlineData.mimeType;
            }
          }

          if (replyText || audioData) {
            const cleanedText = cleanVoiceOutput(replyText || "At your service.");
            return res.json({
              success: true,
              reply: cleanedText,
              audioData,
              mimeType,
              voiceName: requestedVoice || 'Zephyr',
              source: 'gemini-voice-model'
            });
          }
        } catch (audioErr) {
          console.warn(`Gemini audio modality trial (${audioModel}) notice:`, audioErr?.message || audioErr);
        }
      }

      // 2. Standard Gemini Text generation with highest tier reasoning
      const textModels = [
        "gemini-3.7-flash",
        "gemini-3.6-flash",
        "gemini-flash-latest",
        "gemini-3.1-flash-lite"
      ];

      for (const modelName of textModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: formattedContents,
            config: {
              systemInstruction,
              temperature: 0.7,
            }
          });

          if (response && response.text) {
            const cleanedReply = cleanVoiceOutput(response.text);

            // Try to generate speech audio for the generated reply using Gemini
            let generatedAudio = null;
            let audioMime = "audio/mp3";
            try {
              const ttsTrial = await ai.models.generateContent({
                model: "gemini-3.6-flash",
                contents: `Read this out loud in an elegant, articulate concierge voice: "${cleanedReply}"`,
                config: {
                  responseModalities: ["AUDIO"],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: requestedVoice || "Zephyr" }
                    }
                  }
                }
              });
              const ttsParts = ttsTrial.candidates?.[0]?.content?.parts || [];
              for (const part of ttsParts) {
                if (part.inlineData?.data) {
                  generatedAudio = part.inlineData.data;
                  if (part.inlineData.mimeType) audioMime = part.inlineData.mimeType;
                  break;
                }
              }
            } catch (ttsErr) {
              // Graceful fallback to client synthesis if audio modality is restricted
            }

            return res.json({
              success: true,
              reply: cleanedReply,
              audioData: generatedAudio,
              mimeType: audioMime,
              voiceName: 'Cipher (Gemini)',
              source: 'gemini-api'
            });
          }
        } catch (modelErr) {
          console.warn(`Gemini model ${modelName} error in Cipher controller:`, modelErr?.message || modelErr);
          continue;
        }
      }
    }

    // Intelligent Fallback
    const fallbackReply = generateCipherFallback(message, currentCar);
    return res.json({
      success: true,
      reply: fallbackReply,
      audioData: null,
      voiceName: 'Cipher',
      source: 'atelier-concierge'
    });

  } catch (error) {
    console.error("Cipher AI Voice Controller Error:", error);
    const safeFallback = generateCipherFallback(req.body?.message || "", req.body?.currentCar);
    return res.json({
      success: true,
      reply: safeFallback,
      audioData: null,
      voiceName: 'Cipher',
      source: 'atelier-concierge'
    });
  }
};

function cleanTextForVoice(text) {
  if (!text) return "";
  return text.replace(/[*_#`~]/g, '').trim();
}

function cleanVoiceOutput(text) {
  if (!text) return "";
  return text
    .replace(/[*_#`~]/g, '')
    .replace(/^\s*[-•]\s*/gm, '')
    .replace(/\n\s*\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function generateCipherFallback(query, currentCar) {
  const q = (query || "").toLowerCase();

  if (q.includes("who are you") || q.includes("your name") || q.includes("cipher")) {
    return "I am Cipher, your personal TÎVØRĄ automotive concierge. I am here to discuss vehicle performance telemetry, guide your bespoke configurations, or coordinate private test drives and appraisals.";
  }

  if (currentCar && (q.includes("this car") || q.includes("specs") || q.includes("tell me about it") || q.includes("power") || q.includes("fast"))) {
    return `You are currently viewing the ${currentCar.brand} ${currentCar.model}. It delivers ${currentCar.horsepower || 'immense power'} and accelerates from zero to sixty in ${currentCar.acceleration || 'astonishing time'}, priced at $${Number(currentCar.price || 0).toLocaleString()}. Would you like to customize its bespoke finish or schedule a test drive?`;
  }

  if (q.includes("chironex") || q.includes("vision") || (q.includes("tivora") && q.includes("flagship"))) {
    return "The TÎVØRĄ Vision Chironex Hyper-GT is our crown jewel. Powered by a solid-state battery architecture delivering one thousand four hundred and fifty horsepower, it reaches sixty miles per hour in just 1.75 seconds with a five hundred and twenty mile range. It represents the pinnacle of modern hyper-touring.";
  }

  if (q.includes("bugatti") || q.includes("mistral") || q.includes("chiron")) {
    return "Our Bugatti collection features the legendary quad-turbo W16 Mistral Roadster, producing sixteen hundred horsepower and a top speed of two hundred and sixty-one miles per hour. It is a true collector's masterpiece with bespoke carbon detailing.";
  }

  if (q.includes("valkyrie") || q.includes("aston")) {
    return "The Aston Martin Valkyrie AMR Pro is an uncompromised track weapon. Its naturally aspirated 6.5-liter Cosworth V12 generates over one thousand horsepower and revs to eleven thousand RPM, generating Formula 1 levels of downforce.";
  }

  if (q.includes("nevera") || q.includes("rimac")) {
    return "The Rimac Nevera Time Attack is the benchmark of electric hypercar performance, with nineteen hundred and fourteen horsepower, independent all-wheel torque vectoring, and a zero to sixty sprint of 1.74 seconds.";
  }

  if (q.includes("daytona") || q.includes("ferrari")) {
    return "The Ferrari Daytona SP3 Icona honors historic endurance racing with an eight hundred and twenty-nine horsepower naturally aspirated V12 and a bespoke open-top targa design.";
  }

  if (q.includes("monolith") || q.includes("apex")) {
    return "The TÎVØRĄ Apex Monolith Grand Coupé combines ultra-luxury grand touring with twelve hundred horsepower, brushed obsidian titanium coachwork, and four hundred and ninety miles of range.";
  }

  if (q.includes("test drive") || q.includes("book") || q.includes("drive") || q.includes("visit") || q.includes("schedule")) {
    return "VIP test drive sessions can be arranged at our private lounges in Monaco, London Mayfair, Dubai DIFC, Beverly Hills, or Tokyo Ginza. You can click the Book Test Drive button right here in the showroom to select your preferred date and lounge.";
  }

  if (q.includes("price") || q.includes("finance") || q.includes("cost") || q.includes("deposit") || q.includes("paystack") || q.includes("escrow") || q.includes("payment")) {
    return "All vehicle transactions and reservation deposits are secured via bank-grade Paystack escrow protection. We offer tailored financing with competitive rates, and our advisors are available to structure customized terms for you.";
  }

  if (q.includes("trade") || q.includes("sell") || q.includes("appraisal") || q.includes("value")) {
    return "TÎVØRĄ offers certified trade-in valuations for premier exotics and luxury vehicles. You can submit your vehicle details through our Trade-In Appraisal portal, and our master appraisers will provide a certified valuation within 24 hours.";
  }

  if (q.includes("custom") || q.includes("build") || q.includes("atelier") || q.includes("config") || q.includes("color")) {
    return "Our Bespoke Atelier Configurator enables you to customize exterior paint pigments, aerodynamic carbon packages, wheel designs, and hand-stitched leather interiors. You can launch the configurator on any vehicle in our showroom.";
  }

  if (q.includes("delivery") || q.includes("ship") || q.includes("transport") || q.includes("warranty")) {
    return "Every TÎVØRĄ delivery is conducted via enclosed, climate-controlled white-glove transport directly to your private estate, hangar, or yacht. All vehicles include our five-year comprehensive atelier warranty and eight-year battery coverage.";
  }

  return "I am Cipher, at your service. I can walk you through the telemetry of our hypercars, guide your bespoke commissioning options, or assist with test drive reservations and certified appraisals. What would you like to explore?";
}
