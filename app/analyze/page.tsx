'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Mail, User, FileText, AlertCircle, CheckCircle2, Info } from 'lucide-react';

interface AnalysisResult {
  id: string;
  phishingScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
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

export default function AnalyzePage() {
  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [body, setBody] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!body.trim()) {
      setError('Please enter email content');
      return;
    }

    setAnalyzing(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/analyze-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: subject || undefined,
          sender: sender || undefined,
          body: body,
        }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError('Failed to analyze email. Please ensure the ML service is running.');
      console.error('Analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-linear-to-br from-background via-background to-primary/5">
      <div className="container mx-auto max-w-5xl p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">Analyze Email</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Paste email content to check for phishing indicators
          </p>
        </div>

        {/* Input Form */}
        <Card className="mb-8 border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Mail className="h-5 w-5" />
              Email Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium">
                <FileText className="h-4 w-4" />
                Subject (optional)
              </label>
              <Input
                placeholder="e.g., Urgent: Verify your account"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="transition-all focus:ring-2"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium">
                <User className="h-4 w-4" />
                From (optional)
              </label>
              <Input
                placeholder="e.g., noreply@example.com"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                className="transition-all focus:ring-2"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium">
                <Mail className="h-4 w-4" />
                Email Body
              </label>
              <Textarea
                placeholder="Paste the full email content here..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="min-h-[200px] font-mono text-sm transition-all focus:ring-2"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            <Button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="w-full bg-primary py-6 text-base font-medium shadow-md transition-all hover:shadow-lg disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  Analyzing Email...
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-5 w-5" />
                  Analyze Email
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Score Card */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
              <CardContent className="p-8">
                <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
                  <div className="text-center md:text-left">
                    <p className="text-sm font-medium text-muted-foreground">
                      Phishing Score
                    </p>
                    <div className={`text-5xl font-bold ${getRiskColor(result.riskLevel)}`}>
                      {result.phishingScore.toFixed(1)}%
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Risk Level:
                      </span>
                      <Badge
                        className={`${getRiskBgColor(result.riskLevel)} text-white`}
                      >
                        {result.riskLevel}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Category:
                      </span>
                      <Badge variant="outline">{result.category}</Badge>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-6">
                  <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        result.riskLevel === 'Low'
                          ? 'bg-green-500'
                          : result.riskLevel === 'High'
                          ? 'bg-red-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${result.phishingScore}%` }}
                    ></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Explanation */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Analysis Explanation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="leading-relaxed text-foreground">{result.explanation}</p>
              </CardContent>
            </Card>

            {/* Suspicious Phrases */}
            {result.suspiciousPhrases.length > 0 && (
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-amber-500" />
                    Suspicious Phrases Detected
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {result.suspiciousPhrases.map((phrase, index) => (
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
            {result.similarTemplates.length > 0 && (
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Similar Known Phishing Templates
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    This email matches known phishing patterns
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {result.similarTemplates.slice(0, 3).map((template, index) => (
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

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => {
                  setSubject('');
                  setSender('');
                  setBody('');
                  setResult(null);
                }}
                className="flex-1"
              >
                Analyze Another Email
              </Button>
              <Button
                onClick={() => window.location.href = `/emails/${result.id}`}
                className="flex-1"
              >
                View Full Details
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
