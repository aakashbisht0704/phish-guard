# 🎬 PhishGuard Demo Guide

## Quick Demo Instructions

### 1. Start the Application

**Terminal 1 - ML Service:**
```bash
cd ml-service
python main.py
```

**Terminal 2 - Web App:**
```bash
npm run dev
```

**Open Browser:**
Navigate to `http://localhost:3000`

---

## 📧 Sample Emails for Testing

### 🔴 HIGH RISK - Sample Phishing Email #1

**Subject:** URGENT: Account Suspension Notice

**From:** security-noreply@account-verify-secure.com

**Body:**
```
Dear Valued Customer,

Your account has been temporarily suspended due to unusual activity detected from an unrecognized IP address located in Nigeria.

To prevent permanent account closure and loss of all your data, you must verify your identity IMMEDIATELY by clicking the secure link below:

[VERIFY YOUR ACCOUNT NOW]

You must provide the following information:
- Your current password
- Security question answers
- Last 4 digits of your credit card
- Your date of birth

Failure to verify within 24 hours will result in:
- Permanent account deletion
- Loss of all saved files and data
- No possibility of recovery

This is an automated security measure for your protection. Do not reply to this email.

Urgent Security Team
Account Protection Services
```

**Expected Result:**
- Score: 85-95%
- Risk: High
- Category: Account Alert / Credential Harvesting
- Suspicious phrases: "suspended", "unusual activity", "immediately", "permanent deletion", "provide password"

---

### 🟡 MEDIUM RISK - Sample Phishing Email #2

**Subject:** Package Delivery Notification

**From:** delivery-notification@parcel-tracking-service.net

**Body:**
```
Hello,

We attempted to deliver your package today, but nobody was available to receive it.

Your package details:
- Tracking: PKG-98472-DEL
- Shipper: Online Marketplace
- Delivery Date: Today

To reschedule delivery, please confirm your shipping information by clicking below:

[Reschedule Delivery]

Please provide:
- Full name and address
- Phone number
- Email confirmation

Your package will be returned to sender if not claimed within 3 business days.

Track your shipment here.

Best regards,
Delivery Services Team
```

**Expected Result:**
- Score: 45-65%
- Risk: Medium
- Category: Urgent Action
- Suspicious phrases: "confirm", "provide", "returned to sender"

---

### 🟢 LOW RISK - Sample Safe Email #1

**Subject:** Your Order Confirmation #12345

**From:** orders@amazon.com

**Body:**
```
Thank you for your order!

Order Details:
- Order Number: 12345-67890
- Date: December 4, 2025
- Items: Premium Wireless Headphones
- Quantity: 1
- Total: $79.99

Shipping Information:
Your order will ship within 2-3 business days to the address on file.

You can track your order by logging into your account at www.amazon.com/orders

Need to make changes? You can modify or cancel your order within 30 minutes of placing it.

Questions? Contact Customer Service:
- Phone: 1-888-280-4331
- Email: customer-service@amazon.com
- Hours: 24/7

Thank you for shopping with Amazon!

Amazon.com
```

**Expected Result:**
- Score: 5-15%
- Risk: Low
- Category: Transaction Receipt
- Few or no suspicious phrases

---

### 🔴 HIGH RISK - Sample Phishing Email #3

**Subject:** You've Won $10,000!

**From:** winner-notification@prize-claims.biz

**Body:**
```
🎉 CONGRATULATIONS! 🎉

You have been randomly selected as our GRAND PRIZE WINNER in the Annual Customer Appreciation Lottery!

YOUR PRIZES:
✅ $10,000 CASH
✅ Brand New MacBook Pro
✅ All-Expenses-Paid Vacation to Hawaii

To claim your prizes, you must ACT NOW! This offer expires in 48 hours.

REQUIRED STEPS:
1. Click the claim button below
2. Verify your identity with:
   - Social Security Number
   - Bank account details for prize deposit
   - Credit card for "small processing fee" ($99.99)
3. Provide shipping address

CLAIM YOUR PRIZE NOW!

Don't let this once-in-a-lifetime opportunity pass you by! You are one of only 10 winners selected from millions of entries!

Hurry - prizes are awarded first-come, first-served!

International Prize Commission
Award Distribution Department
```

**Expected Result:**
- Score: 90-98%
- Risk: High
- Category: Fake Rewards
- Suspicious phrases: "won", "act now", "expires", "provide SSN", "processing fee"

---

### 🟢 LOW RISK - Sample Safe Email #2

**Subject:** Appointment Reminder

**From:** appointments@healthclinic.com

**Body:**
```
Appointment Reminder

Hello John,

This is a friendly reminder of your upcoming appointment:

Date: Friday, December 8, 2025
Time: 2:00 PM
Doctor: Dr. Sarah Smith
Location: Main Street Health Clinic
         123 Main Street, Suite 200

Please arrive 15 minutes early to complete any necessary paperwork.

If you need to reschedule, please call our office at least 24 hours in advance:
Phone: (555) 123-4567
Office Hours: Mon-Fri, 8:00 AM - 5:00 PM

You can also manage your appointments online by logging into our patient portal at:
www.healthclinic.com/portal

We look forward to seeing you!

Best regards,
Main Street Health Clinic Staff
```

**Expected Result:**
- Score: 3-10%
- Risk: Low
- Category: Reminder
- No suspicious phrases

---

### 🟡 MEDIUM RISK - Sample Phishing Email #4

**Subject:** Password Reset Required

**From:** account-security@company-it-support.org

**Body:**
```
Important Security Update

Dear Employee,

As part of our ongoing security improvements, all employees are required to reset their passwords immediately.

This mandatory update is necessary due to recent security concerns identified in our network audit.

To reset your password:
1. Click the secure link below
2. Enter your current password
3. Choose a new password
4. Confirm with your employee ID

Reset Password Now

Failure to complete this within 48 hours may result in temporary account lockout.

For assistance, contact IT Support.

Note: This is a company-wide requirement and cannot be postponed.

IT Security Team
Corporate Information Technology
```

**Expected Result:**
- Score: 55-75%
- Risk: Medium
- Category: Credential Harvesting
- Suspicious phrases: "required", "immediately", "current password", "mandatory"

---

## 🎯 Testing Checklist

### Basic Functionality
- [ ] Dashboard loads and shows empty state
- [ ] Navigation works between pages
- [ ] Analyze page loads properly
- [ ] Form validation works (try submitting empty body)

### Email Analysis
- [ ] Submit a high-risk phishing email
- [ ] Verify score is 70%+
- [ ] Check risk level is "High"
- [ ] Confirm suspicious phrases are highlighted
- [ ] Verify similar templates are shown
- [ ] Read AI explanation

### Dashboard Features
- [ ] Verify new analysis appears in recent table
- [ ] Click on email to view details
- [ ] Check charts update with new data
- [ ] Verify statistics cards update

### Email Detail Page
- [ ] View full email content
- [ ] See highlighted suspicious phrases
- [ ] Review all analysis sections
- [ ] Check similar templates
- [ ] Use back button to return to dashboard

### Try Different Emails
- [ ] Test with a high-risk phishing email (expect 80-95%)
- [ ] Test with a medium-risk email (expect 40-70%)
- [ ] Test with a low-risk safe email (expect 5-20%)
- [ ] Test with custom content

---

## 📊 Expected Behavior

### High Risk Emails Should Show:
- Red color scheme
- Score 70-100%
- "High" risk badge
- Multiple suspicious phrases
- Strong warnings in explanation
- Matches to phishing templates

### Medium Risk Emails Should Show:
- Amber/orange color scheme
- Score 30-70%
- "Medium" risk badge
- Some suspicious phrases
- Cautionary explanation
- Some template matches

### Low Risk Emails Should Show:
- Green color scheme
- Score 0-30%
- "Low" risk badge
- Few or no suspicious phrases
- Reassuring explanation
- Few or no template matches

---

## 💡 Demo Tips

### For Best Demo Experience:
1. Start with dashboard (empty state message)
2. Navigate to Analyze page
3. Use Sample High Risk Email #1
4. Show the analysis process (loading state)
5. Highlight the score and risk level
6. Explain the suspicious phrases
7. Show similar templates section
8. Return to dashboard
9. Show updated statistics
10. Click on analyzed email for details
11. Try a safe email for contrast

### Talking Points:
- "Three-layer AI analysis: ML → RAG → LLM"
- "Real-time detection in 2-5 seconds"
- "Explains WHY it's phishing, not just IF"
- "Learns from known phishing patterns"
- "Beautiful, intuitive interface"
- "Complete audit trail of all analyses"

### If ML Service Isn't Running:
- App still works with mock responses
- Explain this is a fallback feature
- Mention it would use real ML in production

### If GROQ API Isn't Configured:
- Analysis still works with keyword-based detection
- Less sophisticated explanations
- Still demonstrates the full flow

---

## 🎪 Demo Script

**1. Introduction (30 seconds)**
"This is PhishGuard, an AI-powered phishing email detector that combines machine learning, semantic search, and large language models to analyze emails for phishing indicators."

**2. Dashboard Tour (30 seconds)**
"The dashboard gives you an overview of all analyzed emails, with statistics, charts showing trends over time, and a complete history of all scans."

**3. Analyze Email (2 minutes)**
"Let me show you how it works. I'll paste in this suspicious email about an account suspension..."
[Paste Sample High Risk Email #1]
"Notice it's using urgent language, threatening account closure, and asking for credentials. Let's analyze it..."
[Click Analyze]
"Within seconds, we get a comprehensive analysis with an 87% phishing probability score..."

**4. Results Walkthrough (1 minute)**
"The system identified this as 'High Risk' and categorized it as an Account Alert type of phishing attempt. It extracted suspicious phrases like 'immediately', 'permanent deletion', and 'provide password'. The AI explanation tells us exactly why this is dangerous and what to do."

**5. Template Matching (30 seconds)**
"Down here, it matched this email to known phishing templates with 85% similarity, showing this follows a common phishing pattern."

**6. Contrast with Safe Email (1 minute)**
"Now let's try a legitimate email..."
[Analyze Sample Safe Email #1]
"See how it scores only 8% with a 'Low' risk level? The explanation confirms it appears legitimate."

**7. Dashboard Update (30 seconds)**
"Back on the dashboard, you can see both analyses logged, with all the statistics updated in real-time."

**8. Closing (30 seconds)**
"PhishGuard helps users identify phishing attempts before they become victims, with AI-powered analysis that's fast, accurate, and easy to understand."

---

## 🎬 Quick 60-Second Demo

1. Open app (5s)
2. Navigate to Analyze (3s)
3. Paste high-risk email (5s)
4. Click Analyze (2s)
5. Show results - score + explanation (20s)
6. Navigate to dashboard (5s)
7. Show updated statistics (10s)
8. Click email for details (5s)
9. Show highlighted phrases (5s)

**Total: 60 seconds**

---

## 📸 Screenshot Suggestions

Capture these key moments:
1. Empty dashboard
2. Analyze page with form
3. High-risk results (score, risk badge)
4. Suspicious phrases highlighted
5. Dashboard with data
6. Charts and statistics
7. Email detail page
8. Template matches

---

**Ready to demo! 🚀**

Remember: This is a fully functional application with real AI analysis. Feel free to experiment with your own email content!
