# 🛡️ PhishGuard - AI Phishing Email Detector

A full-stack web application that combines **Machine Learning**, **RAG (Retrieval-Augmented Generation)**, and **LLM** to detect and analyze phishing emails with an interactive dashboard.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![Python](https://img.shields.io/badge/Python-3.10+-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## 🌟 Features

- **Multi-layered AI Analysis**: ML classification + RAG template matching + LLM explanations
- **Real-time Scoring**: Instant phishing probability (0-100%)
- **Risk Assessment**: Categorized as Low, Medium, or High risk
- **Suspicious Phrase Detection**: Automatically highlights concerning language
- **Template Matching**: Semantic search against known phishing patterns
- **Interactive Dashboard**: Charts, statistics, and email history
- **Detailed Reports**: Comprehensive analysis with explanations

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│  Next.js    │─────▶│  Python ML   │      │   GROQ API  │
│  Frontend   │      │   Service    │      │   (LLM)     │
│             │◀─────│              │      │             │
└─────────────┘      └──────────────┘      └─────────────┘
      │                     │
      │                     │
      ▼                     ▼
┌─────────────────────────────────┐
│      Prisma + SQLite DB         │
└─────────────────────────────────┘
```

### Tech Stack

**Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, Recharts  
**Backend**: Next.js API Routes, Prisma ORM, SQLite  
**ML Service**: FastAPI, scikit-learn, sentence-transformers  
**LLM**: GROQ API (LLaMA 3.3 70B)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.10+ and pip
- [GROQ API Key](https://console.groq.com) (free tier available)

### Installation

1. **Clone and install dependencies**

```bash
# Frontend
npm install

# ML Service
cd ml-service
pip install -r requirements.txt
cd ..
```

2. **Configure environment**

Create `.env` in the root directory:

```env
DATABASE_URL="file:./dev.db"
GROQ_API_KEY="your_groq_api_key_here"
ML_SERVICE_URL="http://localhost:8000"
```

3. **Setup database**

```bash
npx prisma migrate dev
npx prisma generate
npm run db:seed
```

4. **Start services**

**Terminal 1** - ML Service:
```bash
cd ml-service
python main.py
```

**Terminal 2** - Web App:
```bash
npm run dev
```

5. **Access application**

Open `http://localhost:3000` in your browser.

## 📖 How It Works

### Analysis Pipeline

When you submit an email, PhishGuard runs through this pipeline:

```typescript
// 1. Create preliminary DB entry
const emailAnalysis = await prisma.emailAnalysis.create({
  data: { rawText: emailBody, phishingScore: 0, ... }
});

// 2. ML Classification (Python service)
const mlResponse = await fetch(`${ML_SERVICE_URL}/predict`, {
  method: 'POST',
  body: JSON.stringify({ text: emailBody })
});
// Returns: { score: 0.85, category: "Credential Harvesting" }

// 3. RAG Template Matching
const ragResponse = await fetch(`${ML_SERVICE_URL}/similar-templates`, {
  method: 'POST',
  body: JSON.stringify({ text: emailBody })
});
// Returns: Top 5 similar phishing templates with similarity scores

// 4. LLM Analysis (GROQ)
const llmAnalysis = await getPhishingExplanation({
  emailText: emailBody,
  mlScore: 0.85,
  category: "Credential Harvesting",
  similarTemplates: [...]
});
// Returns: explanation, riskLevel, suspiciousPhrases

// 5. Update database with complete analysis
await prisma.emailAnalysis.update({
  where: { id: emailAnalysis.id },
  data: { phishingScore: 85, riskLevel: "High", ... }
});
```

### ML Model Details

**Base Classifier** (`ml-service/main.py`):

```python
# TF-IDF Vectorization + Logistic Regression
vectorizer = TfidfVectorizer(max_features=500, ngram_range=(1, 2))
X_train_vec = vectorizer.fit_transform(training_emails)
classifier = LogisticRegression(random_state=42)
classifier.fit(X_train_vec, labels)

# Prediction
X = vectorizer.transform([email_text])
phishing_probability = classifier.predict_proba(X)[0][1]
```

**RAG System** (Semantic Search):

```python
# Load sentence transformer
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')

# Generate embeddings for email and templates
email_embedding = embedding_model.encode(email_text)
template_embeddings = [embedding_model.encode(t['text']) for t in templates]

# Cosine similarity search
similarities = [
    cosine_similarity(email_embedding, template_emb)
    for template_emb in template_embeddings
]
top_matches = sorted(similarities, reverse=True)[:5]
```

**LLM Integration** (`lib/groqClient.ts`):

```typescript
const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${GROQ_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'llama-3.3-70b-versatile',
    messages: [{
      role: 'system',
      content: 'You are a cybersecurity expert...'
    }, {
      role: 'user',
      content: buildPrompt({ emailText, mlScore, category, ... })
    }],
    temperature: 0.3
  })
});
```

## 📁 Project Structure

```
phishguard/
├── app/
│   ├── api/
│   │   ├── analyze-email/route.ts    # Main analysis endpoint
│   │   ├── stats/route.ts             # Dashboard statistics
│   │   └── emails/[id]/route.ts       # Email detail endpoint
│   ├── analyze/page.tsx               # Email analysis UI
│   ├── emails/[id]/page.tsx           # Email detail view
│   └── page.tsx                       # Dashboard
├── components/
│   ├── ui/                            # shadcn/ui components
│   └── Sidebar.tsx                    # Navigation
├── lib/
│   ├── prisma.ts                      # Prisma client
│   ├── groqClient.ts                  # GROQ LLM integration
│   └── utils.ts                       # Utilities
├── ml-service/
│   ├── main.py                        # FastAPI ML service
│   └── requirements.txt
└── prisma/
    ├── schema.prisma                  # Database schema
    └── seed.ts                        # Seed data
```

## 🔌 API Reference

### Next.js API Routes

**POST** `/api/analyze-email`

Analyzes an email and returns comprehensive results.

```typescript
// Request
{
  "subject": "Urgent: Verify Account",
  "sender": "noreply@suspicious.com",
  "body": "Your account will be suspended..."
}

// Response
{
  "id": "clx...",
  "phishingScore": 87.5,
  "riskLevel": "High",
  "category": "Credential Harvesting",
  "explanation": "This email shows strong indicators...",
  "suspiciousPhrases": ["urgent action", "verify account"],
  "similarTemplates": [...],
  "createdAt": "2024-12-04T..."
}
```

**GET** `/api/stats?days=30`

Returns dashboard statistics.

```typescript
// Response
{
  "totalEmails": 42,
  "safeCount": 15,
  "suspiciousCount": 27,
  "riskDistribution": { "Low": 15, "Medium": 12, "High": 15 },
  "timelineData": [...],
  "recentAnalyses": [...]
}
```

### Python ML Service

**POST** `/predict`

Returns ML-based phishing prediction.

```python
# Request
{ "text": "Your account has been suspended..." }

# Response
{
  "score": 0.85,           # 0-1 probability
  "category": "Account Alert",
  "confidence": 0.7
}
```

**POST** `/similar-templates?top_k=5`

Finds similar phishing templates using RAG.

```python
# Request
{ "text": "Click here to verify..." }

# Response
{
  "matches": [
    {
      "template_id": "t1",
      "title": "Account Suspension Alert",
      "category": "Account Alert",
      "similarity": 0.92,
      "snippet": "Your account has been..."
    }
  ]
}
```

## 💻 Usage Examples

### Analyzing an Email

```typescript
// Frontend component (app/analyze/page.tsx)
const handleAnalyze = async () => {
  const response = await fetch('/api/analyze-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subject: subject,
      sender: sender,
      body: body
    })
  });
  
  const result = await response.json();
  // Display: result.phishingScore, result.riskLevel, etc.
};
```

### Database Queries

```typescript
// Get all analyses
const analyses = await prisma.emailAnalysis.findMany({
  orderBy: { createdAt: 'desc' },
  take: 10
});

// Get statistics
const stats = await prisma.emailAnalysis.groupBy({
  by: ['riskLevel'],
  _count: { riskLevel: true }
});
```

## 🎨 UI Components

The app uses **shadcn/ui** components with a clean, Apple-inspired design:

```tsx
// Example: Score display with risk badge
<Card>
  <CardContent>
    <div className="text-5xl font-bold text-red-600">
      {phishingScore.toFixed(1)}%
    </div>
    <Badge className="bg-red-500">
      {riskLevel}
    </Badge>
  </CardContent>
</Card>
```

## 🔧 Development

### Key Commands

```bash
# Development
npm run dev                 # Start Next.js dev server
npm run build              # Build for production
npm run start              # Start production server

# Database
npx prisma studio          # Open Prisma Studio (DB GUI)
npx prisma migrate dev     # Create new migration
npm run db:seed            # Seed database

# Python ML Service
cd ml-service
python main.py             # Start ML service
```

### Database Schema

```prisma
model EmailAnalysis {
  id                String   @id @default(cuid())
  createdAt         DateTime @default(now())
  subject           String?
  sender            String?
  rawText           String
  phishingScore     Float    // 0-100
  riskLevel         String   // "Low" | "Medium" | "High"
  category          String
  explanation       String
  suspiciousPhrases String   // JSON array
  similarTemplates  String?  // JSON array
}
```

## 🐛 Troubleshooting

**ML Service not connecting**
- Ensure Python service is running on port 8000
- Check `ML_SERVICE_URL` in `.env`
- Verify firewall settings

**GROQ API errors**
- Verify API key is correct
- Check API quota/rate limits
- App falls back to mock responses if unavailable

**Database issues**
- Run `npx prisma generate` to regenerate client
- Delete `dev.db` and re-run migrations

## 🔒 Security Notes

- **Demo Application**: Educational/demonstration project
- **API Keys**: Never commit API keys to version control
- **Database**: SQLite for simplicity; use PostgreSQL for production
- **Authentication**: Not implemented; add for production use
- **HTTPS**: Use HTTPS in production environments

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite database path | `file:./dev.db` |
| `GROQ_API_KEY` | GROQ API key for LLM | Required |
| `ML_SERVICE_URL` | Python ML service URL | `http://localhost:8000` |

## 🤝 Contributing

This is an educational project. Feel free to:
- Improve ML models with real datasets
- Add authentication and user management
- Enhance UI/UX features
- Add more phishing detection techniques

## 📄 License

MIT License - Feel free to use for educational and personal projects.

---

**⚠️ Disclaimer**: This application is for educational purposes. Always verify suspicious emails through official channels and never click links or provide personal information to untrusted sources.
