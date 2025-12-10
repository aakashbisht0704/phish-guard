/**
 * GROQ LLM Client for PhishGuard
 * Provides AI-powered analysis and explanation of phishing emails
 */

interface TemplateMatch {
  title: string;
  category: string;
  similarity: number;
}

interface PhishingAnalysisRequest {
  emailText: string;
  subject?: string;
  mlScore: number;
  category: string;
  similarTemplates?: TemplateMatch[];
}

interface PhishingAnalysisResponse {
  explanation: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  suspiciousPhrases: string[];
}

/**
 * Call GROQ API to get phishing analysis
 */
export async function getPhishingExplanation(
  request: PhishingAnalysisRequest
): Promise<PhishingAnalysisResponse> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    // Return mock response if API key not configured
    return getMockResponse(request);
  }

  try {
    // Prepare the prompt for GROQ
    const prompt = buildPrompt(request);

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a cybersecurity expert specializing in phishing email detection. Analyze emails and provide clear, actionable explanations. Return responses in JSON format only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      console.error('GROQ API error:', response.status, response.statusText);
      return getMockResponse(request);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      return getMockResponse(request);
    }

    // Parse JSON response
    const parsed = parseGroqResponse(content);
    return parsed;

  } catch (error) {
    console.error('Error calling GROQ API:', error);
    return getMockResponse(request);
  }
}

/**
 * Build the prompt for GROQ
 */
function buildPrompt(request: PhishingAnalysisRequest): string {
  const { emailText, subject, mlScore, category, similarTemplates } = request;

  const templateInfo = similarTemplates && similarTemplates.length > 0
    ? `\n\nSimilar known phishing templates:\n${similarTemplates
        .slice(0, 3)
        .map((t) => `- ${t.title} (${t.category}, ${(t.similarity * 100).toFixed(0)}% similar)`)
        .join('\n')}`
    : '';

  return `Analyze this email for phishing indicators:

${subject ? `Subject: ${subject}\n` : ''}
Email Content:
${emailText}

ML Model Score: ${(mlScore * 100).toFixed(1)}% phishing probability
Category: ${category}${templateInfo}

Provide your analysis in the following JSON format:
{
  "explanation": "A clear 2-3 sentence explanation of why this email is or isn't phishing, and what the user should do",
  "riskLevel": "Low" | "Medium" | "High",
  "suspiciousPhrases": ["phrase1", "phrase2", "phrase3"]
}

Guidelines:
- Risk Level: Low (<30% score), Medium (30-70% score), High (>70% score)
- Suspicious phrases: Extract 3-7 actual phrases from the email that indicate phishing (urgent language, requests for credentials, suspicious links, etc.)
- If the email appears legitimate, explain why and set riskLevel to "Low"
- Be specific and actionable in your explanation

Return only the JSON object, no additional text.`;
}

/**
 * Parse GROQ response (handles both JSON and text responses)
 */
function parseGroqResponse(content: string): PhishingAnalysisResponse {
  try {
    // Try to extract JSON from markdown code blocks if present
    const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
    const jsonStr = jsonMatch ? jsonMatch[1] : content;

    const parsed = JSON.parse(jsonStr);

    return {
      explanation: parsed.explanation || 'Analysis completed.',
      riskLevel: parsed.riskLevel || 'Medium',
      suspiciousPhrases: Array.isArray(parsed.suspiciousPhrases)
        ? parsed.suspiciousPhrases
        : [],
    };
  } catch (error) {
    console.error('Error parsing GROQ response:', error);
    // Attempt to extract information from text
    return {
      explanation: content.substring(0, 500),
      riskLevel: 'Medium',
      suspiciousPhrases: [],
    };
  }
}

/**
 * Generate mock response when GROQ API is unavailable
 */
function getMockResponse(request: PhishingAnalysisRequest): PhishingAnalysisResponse {
  const { mlScore, category, emailText } = request;

  // Determine risk level based on score
  let riskLevel: 'Low' | 'Medium' | 'High';
  if (mlScore < 0.3) riskLevel = 'Low';
  else if (mlScore < 0.7) riskLevel = 'Medium';
  else riskLevel = 'High';

  // Extract suspicious phrases (simple keyword matching)
  const suspiciousKeywords = [
    'urgent',
    'immediate action',
    'verify your account',
    'click here',
    'suspended',
    'unusual activity',
    'confirm your identity',
    'expires',
    'winner',
    'prize',
    'congratulations',
    'payment required',
    'update your information',
  ];

  const foundPhrases: string[] = [];
  const textLower = emailText.toLowerCase();

  for (const keyword of suspiciousKeywords) {
    if (textLower.includes(keyword) && foundPhrases.length < 5) {
      foundPhrases.push(keyword);
    }
  }

  // Generate explanation
  let explanation = '';
  if (riskLevel === 'High') {
    explanation = `This email shows strong indicators of phishing (${category}). It contains urgent language and requests for sensitive information. Do not click any links or provide personal details. Verify directly with the organization through official channels.`;
  } else if (riskLevel === 'Medium') {
    explanation = `This email shows some concerning characteristics typical of ${category} attempts. Exercise caution and verify the sender's authenticity before taking any action. Look for official contact information and confirm directly.`;
  } else {
    explanation = `This email appears relatively safe based on the analysis. However, always verify sender authenticity and be cautious with links. If anything seems unusual, contact the organization directly through official channels.`;
  }

  return {
    explanation,
    riskLevel,
    suspiciousPhrases: foundPhrases,
  };
}
