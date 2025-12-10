# PhishGuard Setup and Usage Instructions

## 🚀 Quick Start Guide

### Step 1: Install Dependencies

```bash
# Install Node.js dependencies
npm install

# Install Python dependencies for ML service
cd ml-service
pip install -r requirements.txt
cd ..
```

### Step 2: Configure Environment

1. Open the `.env` file in the root directory
2. Add your GROQ API key (get one from https://console.groq.com):

```env
GROQ_API_KEY="gsk_your_actual_groq_api_key_here"
```

### Step 3: Setup Database

```bash
# Run database migrations
npx prisma migrate dev

# Generate Prisma Client  
npx prisma generate

# Seed database with phishing templates
npm run db:seed
```

### Step 4: Start the Services

You need to run **TWO terminals simultaneously**:

**Terminal 1 - Python ML Service:**
```bash
cd ml-service
python main.py
```

**Terminal 2 - Next.js Frontend:**
```bash
npm run dev
```

### Step 5: Access the Application

Open your browser and go to: **http://localhost:3000**

---

## 📱 Using the Application

### Dashboard (Home Page)
- View summary statistics of all analyzed emails
- See charts showing email analysis timeline
- View risk distribution pie chart
- Browse recent analyses in a table
- Click any email to view detailed analysis

### Analyze Email Page
1. Click **"Analyze Email"** in the sidebar
2. Fill in:
   - **Subject** (optional): Email subject line
   - **From** (optional): Sender email address
   - **Email Body** (required): Paste the full email content
3. Click **"Analyze Email"** button
4. View results:
   - Phishing score (0-100%)
   - Risk level (Low/Medium/High)
   - AI-generated explanation
   - Suspicious phrases highlighted
   - Similar known phishing templates

### Email Detail View
- Click on any email in the dashboard table
- View complete analysis including:
  - Email metadata
  - Original content with suspicious phrases highlighted
  - Detailed AI explanation
  - Matched phishing templates with similarity scores

---

## 🧪 Testing the Application

### Sample Phishing Email (High Risk)

```
Subject: URGENT: Account Suspension Notice

Dear Valued Customer,

Your account has been temporarily suspended due to suspicious activity detected from an unrecognized IP address. 

To prevent permanent account closure, you must verify your identity immediately by clicking the link below and providing your login credentials:

[VERIFY NOW]

Failure to verify within 24 hours will result in permanent account deletion and loss of all data.

This is an automated security measure. Do not reply to this email.

Security Team
```

### Sample Safe Email (Low Risk)

```
Subject: Your Order Confirmation #12345

Thank you for your order!

Order Details:
- Order Number: 12345
- Items: Premium Widget x2
- Total: $49.99

Your order will ship within 2-3 business days. You can track your shipment at any time by logging into your account.

Questions? Contact us at support@realcompany.com or call 1-800-555-1234.

Thank you for shopping with us!
Real Company Team
```

---

## 🔧 Troubleshooting

### ML Service Not Starting

**Problem**: Python ML service fails to start

**Solutions**:
1. Ensure Python 3.10+ is installed: `python --version`
2. Install dependencies: `pip install -r ml-service/requirements.txt`
3. Check if port 8000 is available
4. Try running with verbose output: `python ml-service/main.py`

### Database Errors

**Problem**: Database connection or migration errors

**Solutions**:
1. Delete the database file: `Remove-Item prisma\dev.db`
2. Run migrations again: `npx prisma migrate dev`
3. Regenerate Prisma client: `npx prisma generate`
4. Reseed database: `npm run db:seed`

### GROQ API Errors

**Problem**: LLM analysis not working

**Solutions**:
1. Verify your GROQ API key in `.env` file
2. Check API quota at https://console.groq.com
3. The app will work with mock responses if API is unavailable
4. Check network connectivity

### Next.js Build Errors

**Problem**: TypeScript or build errors

**Solutions**:
1. Delete node_modules and reinstall: 
   ```bash
   Remove-Item -Recurse node_modules
   npm install
   ```
2. Clear Next.js cache:
   ```bash
   Remove-Item -Recurse .next
   npm run dev
   ```

### Port Already in Use

**Problem**: Port 3000 or 8000 already in use

**Solutions**:
- Kill the process using the port
- Or change ports:
  - Next.js: `npm run dev -- -p 3001`
  - Python: Edit `main.py` and change port in `uvicorn.run()`

---

## 🛠️ Development Tips

### View Database
```bash
npx prisma studio
```
Opens a GUI at http://localhost:5555 to view/edit database records

### Reset Database
```bash
# Delete database
Remove-Item prisma\dev.db

# Recreate
npx prisma migrate dev
npm run db:seed
```

### Check ML Service API
Open http://localhost:8000/docs to see FastAPI interactive documentation

### Add More Phishing Templates
Edit `prisma/seed.ts` and run `npm run db:seed`

---

## 📊 Understanding the Analysis

### Phishing Score (0-100%)
- **0-30%**: Low risk (likely safe)
- **30-70%**: Medium risk (be cautious)
- **70-100%**: High risk (likely phishing)

### Categories
- **Account Alert**: Fake suspension/security warnings
- **Credential Harvesting**: Attempts to steal login info
- **Fake Rewards**: Prize scams, fake refunds
- **Urgent Payment**: Fake invoices, payment demands
- **Urgent Action**: Time-pressure tactics

### Suspicious Phrases
Common phishing indicators:
- Urgent language ("immediately", "act now")
- Threats ("suspended", "legal action")
- Requests for credentials
- Too-good-to-be-true offers
- Generic greetings

---

## 🔒 Security Best Practices

1. **Never** enter credentials via email links
2. **Always** verify sender email addresses
3. **Check** for spelling/grammar errors
4. **Hover** over links to see actual URL
5. **Contact** companies directly through official channels
6. **Use** two-factor authentication
7. **Keep** software updated

---

## 🎯 Next Steps

### For Production Use:
1. Add user authentication (NextAuth.js recommended)
2. Switch to PostgreSQL database
3. Add rate limiting
4. Enable HTTPS
5. Set up proper error monitoring
6. Add email source validation
7. Implement user accounts and history

### For Enhanced ML:
1. Train on larger dataset
2. Add deep learning models (BERT, RoBERTa)
3. Include email headers analysis
4. Add domain reputation checking
5. Integrate with threat intelligence feeds

---

## 📞 Support

For issues or questions:
1. Check this documentation first
2. Review error messages carefully
3. Check browser console (F12)
4. Review terminal output from both services
5. Ensure all prerequisites are installed

---

**Happy Phishing Detection! 🛡️**

Remember: This tool is for educational purposes. Always practice safe email habits and verify suspicious messages through official channels.
