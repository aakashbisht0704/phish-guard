import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get query parameters for date range filtering
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '30');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Total emails analyzed
    const totalEmails = await prisma.emailAnalysis.count();

    // Count by risk level
    const riskCounts = await prisma.emailAnalysis.groupBy({
      by: ['riskLevel'],
      _count: true,
    });

    const riskDistribution = {
      Low: 0,
      Medium: 0,
      High: 0,
    };

    riskCounts.forEach((item) => {
      if (item.riskLevel === 'Low' || item.riskLevel === 'Medium' || item.riskLevel === 'High') {
        riskDistribution[item.riskLevel] = item._count;
      }
    });

    // Calculate safe vs suspicious
    const safeCount = riskDistribution.Low;
    const suspiciousCount = riskDistribution.Medium + riskDistribution.High;

    // Get emails per day for the time range
    const emailsByDay = await prisma.emailAnalysis.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        createdAt: true,
        riskLevel: true,
      },
    });

    // Group by day
    const dailyStats: { [key: string]: { safe: number; suspicious: number; high: number } } = {};
    
    emailsByDay.forEach((email) => {
      const date = email.createdAt.toISOString().split('T')[0];
      if (!dailyStats[date]) {
        dailyStats[date] = { safe: 0, suspicious: 0, high: 0 };
      }
      
      if (email.riskLevel === 'Low') {
        dailyStats[date].safe++;
      } else if (email.riskLevel === 'Medium') {
        dailyStats[date].suspicious++;
      } else if (email.riskLevel === 'High') {
        dailyStats[date].high++;
      }
    });

    // Convert to array format for charts
    const timelineData = Object.entries(dailyStats).map(([date, counts]) => ({
      date,
      safe: counts.safe,
      suspicious: counts.suspicious,
      high: counts.high,
      total: counts.safe + counts.suspicious + counts.high,
    })).sort((a, b) => a.date.localeCompare(b.date));

    // Get recent analyses (last 10)
    const recentAnalyses = await prisma.emailAnalysis.findMany({
      take: 10,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        createdAt: true,
        subject: true,
        sender: true,
        phishingScore: true,
        riskLevel: true,
        category: true,
      },
    });

    // Today's count
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    
    const todayCount = await prisma.emailAnalysis.count({
      where: {
        createdAt: {
          gte: todayStart,
        },
      },
    });

    // Average risk score
    const allScores = await prisma.emailAnalysis.findMany({
      select: {
        phishingScore: true,
      },
    });

    const avgScore = allScores.length > 0
      ? allScores.reduce((sum, item) => sum + item.phishingScore, 0) / allScores.length
      : 0;

    // Category distribution
    const categoryStats = await prisma.emailAnalysis.groupBy({
      by: ['category'],
      _count: true,
    });

    const categoryDistribution = categoryStats.map((item) => ({
      category: item.category,
      count: item._count,
    }));

    return NextResponse.json({
      totalEmails,
      safeCount,
      suspiciousCount,
      todayCount,
      avgScore: parseFloat(avgScore.toFixed(2)),
      riskDistribution,
      timelineData,
      recentAnalyses,
      categoryDistribution,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch statistics',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
