import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const analysis = await prisma.emailAnalysis.findUnique({
      where: { id },
    });

    if (!analysis) {
      return NextResponse.json(
        { error: 'Email analysis not found' },
        { status: 404 }
      );
    }

    // Parse JSON fields
    const response = {
      ...analysis,
      suspiciousPhrases: JSON.parse(analysis.suspiciousPhrases),
      similarTemplates: analysis.similarTemplates
        ? JSON.parse(analysis.similarTemplates)
        : [],
      metadata: analysis.metadata ? JSON.parse(analysis.metadata) : null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching email analysis:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch email analysis',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
