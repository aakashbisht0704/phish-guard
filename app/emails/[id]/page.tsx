'use client';

import { useEffect, useState, use } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mail, User, Calendar, Shield, AlertCircle, FileText, Info } from 'lucide-react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

interface EmailAnalysis {
  id: string;
  createdAt: string;
  subject: string | null;
  sender: string | null;
  rawText: string;
  phishingScore: number;
  riskLevel: string;
  category: string;
  explanation: string;
  suspiciousPhrases: string[];
  similarTemplates: Array<{
    title: string;
    category: string;
    similarity: number;
    snippet: string;
  }>;
}

export default function EmailDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [analysis, setAnalysis] = useState<EmailAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    try {
      const response = await fetch(`/api/emails/${resolvedParams.id}`);
      if (response.ok) {
        const data = await response.json();
        setAnalysis(data);
      }
    } catch (error) {
      console.error('Error fetching analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-sm text-muted-foreground">Loading analysis...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Analysis not found</p>
        <Button onClick={() => router.push('/')}>Go to Dashboard</Button>
      </div>
    );
  }

  const getRiskColor = (level: string) => {
    if (level === 'Low') return 'text-green-600';
    if (level === 'High') return 'text-red-600';
    return 'text-amber-600';
  };

  const getRiskBgColor = (level: string) => {
    if (level === 'Low') return 'bg-green-500';
    if (level === 'High') return 'bg-red-500';
    return 'bg-amber-500';
  };

  // Highlight suspicious phrases in the text
  const highlightText = (text: string) => {
    if (!analysis.suspiciousPhrases.length) return text;

    let highlightedText = text;
    const phrasesToHighlight = [...analysis.suspiciousPhrases].sort(
      (a, b) => b.length - a.length
    );

    phrasesToHighlight.forEach((phrase) => {
      const regex = new RegExp(`(${phrase})`, 'gi');
      highlightedText = highlightedText.replace(
        regex,
        '<mark class="bg-amber-200 px-1 rounded">$1</mark>'
      );
    });

    return highlightedText;
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-background via-background to-primary/5">
      <div className="container mx-auto max-w-5xl p-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.push('/')}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">Email Analysis Details</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Analyzed on {format(new Date(analysis.createdAt), 'MMMM dd, yyyy at HH:mm')}
          </p>
        </div>

        {/* Email Metadata */}
        <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Subject:</span>
              <span className="text-muted-foreground">
                {analysis.subject || 'No subject'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">From:</span>
              <span className="text-muted-foreground">
                {analysis.sender || 'Unknown sender'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Analyzed:</span>
              <span className="text-muted-foreground">
                {format(new Date(analysis.createdAt), 'PPpp')}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Score and Risk */}
        <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
          <CardContent className="p-8">
            <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
              <div className="text-center md:text-left">
                <p className="text-sm font-medium text-muted-foreground">
                  Phishing Score
                </p>
                <div className={`text-5xl font-bold ${getRiskColor(analysis.riskLevel)}`}>
                  {analysis.phishingScore.toFixed(1)}%
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    Risk Level:
                  </span>
                  <Badge className={`${getRiskBgColor(analysis.riskLevel)} text-white`}>
                    {analysis.riskLevel}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    Category:
                  </span>
                  <Badge variant="outline">{analysis.category}</Badge>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className={`h-full rounded-full ${
                    analysis.riskLevel === 'Low'
                      ? 'bg-green-500'
                      : analysis.riskLevel === 'High'
                      ? 'bg-red-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${analysis.phishingScore}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Explanation */}
        <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Analysis Explanation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed text-foreground">{analysis.explanation}</p>
          </CardContent>
        </Card>

        {/* Original Email with Highlights */}
        <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Original Email Content
            </CardTitle>
            {analysis.suspiciousPhrases.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Suspicious phrases are highlighted
              </p>
            )}
          </CardHeader>
          <CardContent>
            <div
              className="whitespace-pre-wrap rounded-lg bg-muted/50 p-4 font-mono text-sm"
              dangerouslySetInnerHTML={{
                __html: highlightText(analysis.rawText),
              }}
            />
          </CardContent>
        </Card>

        {/* Suspicious Phrases */}
        {analysis.suspiciousPhrases.length > 0 && (
          <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                Suspicious Phrases
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {analysis.suspiciousPhrases.map((phrase, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-amber-100 px-3 py-1 text-amber-800"
                  >
                    "{phrase}"
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Similar Templates */}
        {analysis.similarTemplates.length > 0 && (
          <Card className="mb-6 border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Similar Known Phishing Templates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.similarTemplates.slice(0, 5).map((template, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border/50 bg-muted/30 p-4"
                  >
                    <div className="mb-2 flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">{template.title}</h4>
                        <Badge variant="outline" className="mt-1 text-xs">
                          {template.category}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium text-primary">
                          {(template.similarity * 100).toFixed(0)}%
                        </span>
                        <p className="text-xs text-muted-foreground">similarity</p>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {template.snippet}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
