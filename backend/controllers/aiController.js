const OpenAI = require('openai');
const Category = require('../models/Category');
const Clinic = require('../models/Clinic');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// @desc    Analyze symptoms and recommend specialty
// @route   POST /api/ai/analyze-symptoms
// @access  Private
exports.analyzeSymptoms = async (req, res, next) => {
  try {
    const { symptoms, patientAge, patientGender } = req.body;

    if (!symptoms || symptoms.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Please describe your symptoms in more detail' });
    }

    const categories = await Category.find({ isActive: true }).select('name nameAr description');
    const categoryList = categories.map((c) => c.name).join(', ');

    const prompt = `You are a medical triage assistant. A patient has described the following symptoms:

Symptoms: ${symptoms}
${patientAge ? `Patient Age: ${patientAge}` : ''}
${patientGender ? `Patient Gender: ${patientGender}` : ''}

Available medical specialties in our clinic system: ${categoryList}

Based on these symptoms, please provide:
1. The most suitable medical specialty from our list
2. Urgency level (Emergency, Urgent, Soon, Routine)
3. Brief explanation (2-3 sentences)
4. Key warning signs to watch for
5. Initial self-care tips (if appropriate)

Respond in JSON format:
{
  "recommendedSpecialty": "specialty name from the list",
  "urgencyLevel": "Emergency | Urgent | Soon | Routine",
  "urgencyColor": "red | orange | yellow | green",
  "explanation": "brief explanation",
  "warningSigns": ["sign1", "sign2"],
  "selfCareTips": ["tip1", "tip2"],
  "shouldGoToER": true/false
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(completion.choices[0].message.content);

    // Find matching clinics
    const matchingCategory = await Category.findOne({
      name: { $regex: result.recommendedSpecialty, $options: 'i' },
    });

    let recommendedClinics = [];
    if (matchingCategory) {
      recommendedClinics = await Clinic.find({
        categories: matchingCategory._id,
        isActive: true,
      })
        .select('name image location rating reviewCount emergencyAvailable')
        .limit(3);
    }

    res.json({
      success: true,
      data: {
        ...result,
        matchedCategory: matchingCategory,
        recommendedClinics,
      },
    });
  } catch (err) {
    if (err.code === 'invalid_api_key' || err.status === 401) {
      return res.status(503).json({
        success: false,
        message: 'AI service is not configured. Please contact administrator.',
      });
    }
    next(err);
  }
};

// @desc    AI Chat assistant
// @route   POST /api/ai/chat
// @access  Private
exports.chatWithAI = async (req, res, next) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    const systemPrompt = `You are a helpful medical assistant for Smart Medical Clinics System. 
You help patients:
- Understand their symptoms and which doctor to see
- Navigate appointment booking
- Get general health information
- Find appropriate clinics

Important rules:
- Always recommend seeing a real doctor for medical decisions
- For emergencies, always say to call emergency services immediately
- Be empathetic and professional
- Keep responses concise (under 150 words)
- Don't diagnose conditions definitively`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-10),
      { role: 'user', content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      temperature: 0.7,
      max_tokens: 300,
    });

    const reply = completion.choices[0].message.content;

    res.json({ success: true, data: { reply, role: 'assistant' } });
  } catch (err) {
    if (err.status === 401) {
      return res.json({
        success: true,
        data: {
          reply: "I'm currently unavailable. Please use our booking system or call the clinic directly for assistance.",
          role: 'assistant',
        },
      });
    }
    next(err);
  }
};
