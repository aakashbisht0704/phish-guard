'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Shield, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface Stats {
  totalEmails: number;
  safeCount: number;
  suspiciousCount: number;
  todayCount: number;
  avgScore: number;
  riskDistribution: {
    Low: number;
    Medium: number;
    High: number;
  };
  timelineData: Array<{
    date: string;
    safe: number;
    suspicious: number;
    high: number;
    total: number;
  }>;
  recentAnalyses: Array<{
    id: string;
    createdAt: string;
    subject: string | null;
    sender: string | null;
    phishingScore: number;
    riskLevel: string;
    category: string;
  }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Failed to load dashboard data</p>
      </div>
    );
  }

  const riskPieData = [
    { name: 'Low Risk', value: stats.riskDistribution.Low, color: '#10b981' },
    { name: 'Medium Risk', value: stats.riskDistribution.Medium, color: '#f59e0b' },
    { name: 'High Risk', value: stats.riskDistribution.High, color: '#ef4444' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Overview of phishing email analysis
          </p>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Analyzed
              </CardTitle>
              <Shield className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{stats.totalEmails}</div>
              <p className="mt-1 text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Safe Emails
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-green-600">
                {stats.safeCount}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.totalEmails > 0
                  ? `${((stats.safeCount / stats.totalEmails) * 100).toFixed(1)}%`
                  : '0%'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Suspicious
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-amber-600">
                {stats.suspiciousCount}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.totalEmails > 0
                  ? `${((stats.suspiciousCount / stats.totalEmails) * 100).toFixed(1)}%`
                  : '0%'}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Today
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{stats.todayCount}</div>
              <p className="mt-1 text-xs text-muted-foreground">Scans today</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* Timeline Chart */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Email Analysis Timeline</CardTitle>
              <p className="text-sm text-muted-foreground">
                Last {stats.timelineData.length} days
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => format(new Date(value), 'MM/dd')}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    labelFormatter={(value) => format(new Date(value), 'MMM dd, yyyy')}
                  />
                  <Bar dataKey="safe" stackId="a" fill="#10b981" name="Safe" />
                  <Bar dataKey="suspicious" stackId="a" fill="#f59e0b" name="Medium Risk" />
                  <Bar dataKey="high" stackId="a" fill="#ef4444" name="High Risk" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Risk Distribution */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Risk Distribution</CardTitle>
              <p className="text-sm text-muted-foreground">
                Breakdown by risk level
              </p>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={riskPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {riskPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Analyses Table */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Recent Analyses</CardTitle>
            <p className="text-sm text-muted-foreground">
              Latest email scans
            </p>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Sender</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentAnalyses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No analyses yet. Start by analyzing an email!
                    </TableCell>
                  </TableRow>
                ) : (
                  stats.recentAnalyses.map((analysis) => (
                    <TableRow
                      key={analysis.id}
                      className="cursor-pointer transition-colors hover:bg-muted/50"
                    >
                      <TableCell className="font-medium">
                        <Link href={`/emails/${analysis.id}`}>
                          {format(new Date(analysis.createdAt), 'MMM dd, HH:mm')}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/emails/${analysis.id}`}>
                          {analysis.subject || 'No subject'}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/emails/${analysis.id}`}>
                          {analysis.sender || 'Unknown'}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/emails/${analysis.id}`}>
                          {analysis.phishingScore.toFixed(1)}%
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/emails/${analysis.id}`}>
                          <Badge
                            variant={
                              analysis.riskLevel === 'Low'
                                ? 'default'
                                : analysis.riskLevel === 'High'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className={
                              analysis.riskLevel === 'Low'
                                ? 'bg-green-500 hover:bg-green-600'
                                : analysis.riskLevel === 'High'
                                ? 'bg-red-500 hover:bg-red-600'
                                : 'bg-amber-500 hover:bg-amber-600'
                            }
                          >
                            {analysis.riskLevel}
                          </Badge>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/emails/${analysis.id}`} className="text-sm text-muted-foreground">
                          {analysis.category}
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
