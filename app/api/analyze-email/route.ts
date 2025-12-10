import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getPhishingExplanation } from '@/lib/groqClient';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

interface AnalyzeEmailRequest {
  subject?: string;
  sender?: string;
  body: string;
}

export async function POST(request: NextRequest) {
  try {
    const data: AnalyzeEmailRequest = await request.json();

    // Validate input
    if (!data.body || data.body.trim().length === 0) {
      return NextResponse.json(
        { error: 'Email body is required' },
        { status: 400 }
      );
    }

    // Step 1: Create preliminary DB entry
    const emailAnalysis = await prisma.emailAnalysis.create({
      data: {
        subject: data.subject || null,
        sender: data.sender || null,
        rawText: data.body,
        phishingScore: 0,
        riskLevel: 'Low',
        category: 'Pending',
        explanation: 'Analyzing...',
        suspiciousPhrases: JSON.stringify([]),
        similarTemplates: null,
        metadata: null,
      },
    });

    try {
      // Step 2: Call ML service for prediction
      const mlPredictResponse = await fetch(`${ML_SERVICE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: data.body }),
      });

      if (!mlPredictResponse.ok) {
        throw new Error('ML prediction service unavailable');
      }

      const mlPrediction = await mlPredictResponse.json();
      const mlScore = mlPrediction.score; // 0-1
      const category = mlPrediction.category;

      // Step 3: Call ML service for similar templates (RAG)
      let similarTemplates = [];
      try {
        const ragResponse = await fetch(
          `${ML_SERVICE_URL}/similar-templates?top_k=5`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: data.body }),
          }
        );

        if (ragResponse.ok) {
          const ragData = await ragResponse.json();
          similarTemplates = ragData.matches || [];
        }
      } catch (ragError) {
        console.error('RAG service error:', ragError);
        // Continue without RAG data
      }

      // Step 4: Call GROQ LLM for explanation
      const llmAnalysis = await getPhishingExplanation({
        emailText: data.body,
        subject: data.subject,
        mlScore: mlScore,
        category: category,
        similarTemplates: similarTemplates.map((t: any) => ({
          title: t.title,
          category: t.category,
          similarity: t.similarity,
        })),
      });

      // Step 5: Calculate final phishing score (0-100)
      const phishingScore = mlScore * 100;

      // Step 6: Update DB with complete analysis
      const updatedAnalysis = await prisma.emailAnalysis.update({
        where: { id: emailAnalysis.id },
        data: {
          phishingScore: phishingScore,
          riskLevel: llmAnalysis.riskLevel,
          category: category,
          explanation: llmAnalysis.explanation,
          suspiciousPhrases: JSON.stringify(llmAnalysis.suspiciousPhrases),
          similarTemplates: JSON.stringify(similarTemplates),
        },
      });

      // Step 7: Return complete analysis
      return NextResponse.json({
        id: updatedAnalysis.id,
        phishingScore: updatedAnalysis.phishingScore,
        riskLevel: updatedAnalysis.riskLevel,
        category: updatedAnalysis.category,
        explanation: updatedAnalysis.explanation,
        suspiciousPhrases: JSON.parse(updatedAnalysis.suspiciousPhrases),
        similarTemplates: updatedAnalysis.similarTemplates
          ? JSON.parse(updatedAnalysis.similarTemplates)
          : [],
        createdAt: updatedAnalysis.createdAt,
      });
    } catch (analysisError) {
      // If analysis fails, update DB with error state
      await prisma.emailAnalysis.update({
        where: { id: emailAnalysis.id },
        data: {
          phishingScore: 50,
          riskLevel: 'Medium',
          category: 'Analysis Error',
          explanation:
            'Unable to complete full analysis. ML service may be unavailable.',
          suspiciousPhrases: JSON.stringify([]),
        },
      });

      throw analysisError;
    }
  } catch (error) {
    console.error('Error analyzing email:', error);
    return NextResponse.json(
      {
        error: 'Failed to analyze email',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
