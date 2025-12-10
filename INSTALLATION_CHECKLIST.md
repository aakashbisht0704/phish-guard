# ✅ PhishGuard Installation Verification Checklist

Use this checklist to verify that PhishGuard has been installed and configured correctly.

## Pre-Installation Requirements

- [ ] **Node.js 18+** installed
  ```bash
  node --version
  # Should show v18.0.0 or higher
  ```

- [ ] **npm** available
  ```bash
  npm --version
  # Should show version 8.0.0 or higher
  ```

- [ ] **Python 3.10+** installed
  ```bash
  python --version
  # Should show Python 3.10.0 or higher
  ```

- [ ] **pip** available
  ```bash
  pip --version
  # Should show pip version
  ```

## Installation Steps

- [ ] **Clone or navigate to project folder**
  ```bash
  cd c:\Projects\academicProject\phishguard
  ```

- [ ] **Install Node.js dependencies**
  ```bash
  npm install
  # Should complete without errors
  ```

- [ ] **Install Python dependencies**
  ```bash
  cd ml-service
  pip install -r requirements.txt
  cd ..
  # Should install all packages successfully
  ```

- [ ] **Configure environment variables**
  - [ ] Copy `.env.example` to `.env` if needed
  - [ ] Edit `.env` and add GROQ_API_KEY
  - [ ] Verify DATABASE_URL is set
  - [ ] Verify ML_SERVICE_URL is set

- [ ] **Run database migrations**
  ```bash
  npx prisma migrate dev
  # Should create migrations folder and dev.db file
  ```

- [ ] **Generate Prisma Client**
  ```bash
  npx prisma generate
  # Should generate Prisma client successfully
  ```

- [ ] **Seed database**
  ```bash
  npm run db:seed
  # Should show: "Created 15 phishing templates" and "Created 4 safe email templates"
  ```

## Post-Installation Verification

### File Structure Check

- [ ] `node_modules/` folder exists (1000+ packages)
- [ ] `ml-service/` folder contains `main.py` and `requirements.txt`
- [ ] `prisma/dev.db` file exists (database file)
- [ ] `prisma/migrations/` folder exists with migrations
- [ ] `.env` file exists with configuration
- [ ] `package.json` exists
- [ ] `README.md` exists

### Database Verification

- [ ] **Check database has data**
  ```bash
  npx prisma studio
  # Opens browser at localhost:5555
  ```
  - [ ] Navigate to `PhishingTemplate` table
  - [ ] Should see 19 records (15 phishing + 4 safe)
  - [ ] Navigate to `EmailAnalysis` table
  - [ ] Should be empty initially

### ML Service Verification

- [ ] **Start ML service**
  ```bash
  cd ml-service
  python main.py
  ```
  - [ ] Should show "Starting server on http://localhost:8000"
  - [ ] Should show "API documentation: http://localhost:8000/docs"
  - [ ] No error messages

- [ ] **Test ML service endpoints** (in separate terminal)
  ```bash
  # Health check
  curl http://localhost:8000/health
  # Should return: {"status":"healthy"}
  ```

- [ ] **Open API docs**
  - Navigate to: http://localhost:8000/docs
  - [ ] Should see FastAPI documentation
  - [ ] Should see `/predict` endpoint
  - [ ] Should see `/similar-templates` endpoint

### Web Application Verification

- [ ] **Start Next.js app** (separate terminal from ML service)
  ```bash
  npm run dev
  ```
  - [ ] Should show "Ready in XXXms"
  - [ ] Should show "Local: http://localhost:3000"
  - [ ] No error messages

- [ ] **Open web application**
  - Navigate to: http://localhost:3000
  - [ ] Page loads successfully
  - [ ] No console errors (F12 to check)
  - [ ] Sidebar visible on left
  - [ ] PhishGuard logo visible
  - [ ] Navigation items visible

### Feature Verification

#### Dashboard Page (/)

- [ ] Dashboard loads
- [ ] Summary cards visible (Total Analyzed, Safe Emails, Suspicious, Today)
- [ ] Charts area visible (even if empty)
- [ ] Recent Analyses table visible
- [ ] Shows "No analyses yet" message if empty
- [ ] No error messages

#### Analyze Email Page (/analyze)

- [ ] Click "Analyze Email" in sidebar
- [ ] Page loads successfully
- [ ] Form visible with fields:
  - [ ] Subject (optional input)
  - [ ] From (optional input)
  - [ ] Email Body (required textarea)
  - [ ] Analyze Email button

- [ ] **Form Validation**
  - [ ] Try clicking "Analyze Email" with empty body
  - [ ] Should show error message
  - [ ] Fill in only body field
  - [ ] Should enable submission

- [ ] **Analyze Test Email**
  ```
  Subject: URGENT: Account Suspended
  From: noreply@suspicious.com
  Body: Your account has been suspended. Click here to verify immediately or account will be deleted.
  ```
  - [ ] Click "Analyze Email"
  - [ ] Loading spinner appears
  - [ ] Results appear after 2-5 seconds
  - [ ] Phishing score displayed (should be 70-95%)
  - [ ] Risk level badge shown (should be "High")
  - [ ] Category displayed
  - [ ] Explanation text visible
  - [ ] Suspicious phrases shown
  - [ ] Similar templates displayed (if available)
  - [ ] No error messages

#### Email Detail Page

- [ ] Return to Dashboard
- [ ] Recent analyses table shows new email
- [ ] Click on the analyzed email
- [ ] Detail page loads
- [ ] Shows all metadata
- [ ] Shows original email content
- [ ] Shows suspicious phrases highlighted
- [ ] Shows all analysis sections
- [ ] Back button works

### Integration Tests

- [ ] **ML Service Integration**
  - [ ] Analyze an email
  - [ ] Should complete without "ML service unavailable" error
  - [ ] Score should be realistic (not default mock score)

- [ ] **Database Integration**
  - [ ] Analyze an email
  - [ ] Open Prisma Studio
  - [ ] Check `EmailAnalysis` table
  - [ ] New record should exist
  - [ ] All fields populated

- [ ] **GROQ API Integration** (if configured)
  - [ ] Analyze an email
  - [ ] Explanation should be detailed and specific
  - [ ] Suspicious phrases should be relevant
  - [ ] If not configured, should use mock responses

### Performance Verification

- [ ] Page loads in < 2 seconds
- [ ] Email analysis completes in < 10 seconds
- [ ] Dashboard updates immediately after analysis
- [ ] No laggy interactions
- [ ] Smooth animations

### Browser Compatibility

- [ ] **Chrome/Edge**
  - [ ] All features work
  - [ ] UI looks correct

- [ ] **Firefox**
  - [ ] All features work
  - [ ] UI looks correct

- [ ] **Safari** (if available)
  - [ ] All features work
  - [ ] UI looks correct

### Responsive Design

- [ ] **Desktop (1920x1080)**
  - [ ] Layout looks good
  - [ ] All elements visible
  - [ ] Sidebar visible

- [ ] **Tablet (768px width)**
  - [ ] Layout adapts
  - [ ] Cards stack appropriately
  - [ ] Navigation works

- [ ] **Mobile (375px width)**
  - [ ] Layout is usable
  - [ ] Forms work
  - [ ] Content readable

## Troubleshooting Verification

If any checks fail, refer to:
- [ ] README.md for general information
- [ ] SETUP.md for detailed setup instructions
- [ ] DEMO_GUIDE.md for usage examples
- [ ] Check console for errors (F12)
- [ ] Check terminal output for errors

## Common Issues Checklist

- [ ] **Port 3000 already in use**
  - Kill process or use different port: `npm run dev -- -p 3001`

- [ ] **Port 8000 already in use**
  - Kill process or change port in `ml-service/main.py`

- [ ] **Database errors**
  - Delete `prisma/dev.db` and re-run migrations
  - Run `npx prisma generate`

- [ ] **ML service errors**
  - Check Python version
  - Reinstall dependencies: `pip install -r requirements.txt --force-reinstall`

- [ ] **Module not found errors**
  - Delete `node_modules` and reinstall: `npm install`
  - Run `npx prisma generate`

## Final Verification

- [ ] Both services running simultaneously (ML + Web)
- [ ] Can analyze emails end-to-end
- [ ] Results are saved and visible in dashboard
- [ ] All pages accessible
- [ ] No console errors
- [ ] No terminal errors

## ✅ Installation Complete!

If all checks pass, PhishGuard is successfully installed and ready to use!

### Quick Reference Commands

**Start Services:**
```bash
# Terminal 1
cd ml-service
python main.py

# Terminal 2 (separate terminal)
npm run dev
```

**Stop Services:**
- Press `Ctrl+C` in each terminal

**View Database:**
```bash
npx prisma studio
```

**Reseed Database:**
```bash
npm run db:seed
```

**Access Application:**
- Web App: http://localhost:3000
- ML API Docs: http://localhost:8000/docs
- Database GUI: http://localhost:5555 (when running Prisma Studio)

---

## Support

If you encounter issues:
1. ✅ Check this verification list
2. 📖 Read SETUP.md for detailed instructions
3. 🐛 Check for error messages in console/terminal
4. 🔄 Try restarting services
5. 🗑️ Try clean install (delete node_modules, reinstall)

**Installation Verified: _______________ (Date & Initials)**
