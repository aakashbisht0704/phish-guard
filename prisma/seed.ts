import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || 'file:./dev.db',
});

const prisma = new PrismaClient({ adapter });

const phishingTemplates = [
  {
    title: 'Account Suspension Alert',
    description: 'Fake account suspension warning',
    category: 'Account Alert',
    text: 'URGENT: Your account has been temporarily suspended due to unusual activity detected from your IP address. To prevent permanent closure, you must verify your identity immediately by clicking the link below and entering your login credentials. Failure to verify within 24 hours will result in permanent account deletion. Click here to verify now: [suspicious-link]',
  },
  {
    title: 'Prize Winner Notification',
    description: 'Fake lottery/prize scam',
    category: 'Fake Rewards',
    text: 'Congratulations! You have been randomly selected as the grand prize winner in our annual customer appreciation program. You have won $10,000 cash and a new laptop! To claim your prize, please click the link below and provide your personal information and bank account details for prize delivery. This offer expires in 48 hours. Claim your prize now!',
  },
  {
    title: 'Urgent Payment Verification',
    description: 'Payment information harvesting',
    category: 'Credential Harvesting',
    text: 'We need to verify your payment information immediately. Your credit card on file has expired and we were unable to process your recent transaction. Please update your billing details including card number, expiration date, and CVV code by clicking here. Failure to update within 24 hours will result in service suspension.',
  },
  {
    title: 'Security Breach Alert',
    description: 'Fake security alert',
    category: 'Credential Harvesting',
    text: 'SECURITY ALERT: We detected a suspicious login attempt to your account from an unknown device in Russia. For your protection, we have temporarily locked your account. Please verify your identity by logging in through the secure link below and confirming your account details including password and security questions. Act now to protect your account.',
  },
  {
    title: 'Package Delivery Failure',
    description: 'Fake shipping notification',
    category: 'Urgent Action',
    text: 'Your package delivery attempt failed. The courier was unable to deliver your parcel due to an incorrect address. To reschedule delivery and confirm your shipping address, please click here and provide your full name, address, and phone number. Your package will be returned to sender if not claimed within 3 days. Track your package now.',
  },
  {
    title: 'Password Reset Required',
    description: 'Forced password reset scam',
    category: 'Credential Harvesting',
    text: 'For your security, you are required to reset your password immediately. Unusual activity has been detected on your account and as a precautionary measure, all users must create a new password. Click the link below to reset your password. You must include your current password and choose a new one. This is mandatory for all users.',
  },
  {
    title: 'Overdue Invoice Notice',
    description: 'Fake invoice payment',
    category: 'Urgent Payment',
    text: 'FINAL NOTICE: Your invoice #892374 is now 30 days overdue. Total amount due: $1,247.50. Immediate payment is required to avoid legal action and additional late fees of $500. Click here to view invoice details and submit payment. Late fees will be added to your account if payment is not received within 48 hours.',
  },
  {
    title: 'Tax Refund Approval',
    description: 'IRS/Tax refund scam',
    category: 'Fake Rewards',
    text: 'Good news! You are approved for a tax refund of $2,850. The IRS has processed your return and found you eligible for an additional refund. To receive your refund via direct deposit, please verify your identity and provide your bank account information by clicking the secure link below. Refunds are issued on a first-come, first-served basis.',
  },
  {
    title: 'Bank Account Verification',
    description: 'Banking credential phishing',
    category: 'Credential Harvesting',
    text: 'Important: Your bank account requires immediate verification to comply with new federal regulations. To avoid account suspension, please log in through our secure portal and confirm your account number, routing number, online banking password, and answer your security questions. This verification must be completed by end of business today.',
  },
  {
    title: 'Subscription Expiration Warning',
    description: 'Fake renewal urgency',
    category: 'Urgent Action',
    text: 'Your premium subscription will expire in 24 hours! Don\'t lose access to all your saved data and premium features. Renew now to continue enjoying uninterrupted service. Click here to renew and update your payment method. Special offer: Renew within 12 hours and receive 20% off. Act fast before your account is downgraded and data is deleted.',
  },
  {
    title: 'CEO Urgent Request',
    description: 'Business email compromise',
    category: 'Urgent Payment',
    text: 'I need you to handle an urgent wire transfer immediately. I\'m currently in a meeting and cannot make calls. We need to send $15,000 to a new vendor for a time-sensitive deal. Please process this wire transfer ASAP and send confirmation. I\'ll explain more details later. This is confidential, do not discuss with others. Reply with confirmation.',
  },
  {
    title: 'COVID-19 Relief Fund',
    description: 'Pandemic-related scam',
    category: 'Fake Rewards',
    text: 'You are eligible for $1,200 COVID-19 relief payment from the government stimulus program. Due to high volume, funds are being distributed through our secure third-party processor. Click here to claim your payment by providing your Social Security number, date of birth, and bank account information. Payments are being processed on a first-come basis.',
  },
  {
    title: 'Apple ID Suspended',
    description: 'Brand impersonation',
    category: 'Account Alert',
    text: 'Your Apple ID has been suspended due to suspicious activity. Someone attempted to make unauthorized purchases on your account. To restore your Apple ID and prevent permanent deletion, you must verify your identity immediately. Click here to unlock your account and confirm your payment information. This suspension will become permanent in 24 hours.',
  },
  {
    title: 'LinkedIn Connection Request Scam',
    description: 'Social media phishing',
    category: 'Credential Harvesting',
    text: 'You have 15 new connection requests on LinkedIn! View your pending invitations now. Click here to log in and accept connections from industry professionals. Don\'t miss out on valuable networking opportunities. [Link leads to fake LinkedIn login page to steal credentials]',
  },
  {
    title: 'Microsoft Support Alert',
    description: 'Tech support scam',
    category: 'Urgent Action',
    text: 'WARNING: Your computer has been infected with a dangerous virus! Microsoft Security detected malware attempting to access your personal files and banking information. Your system will be locked in 15 minutes to prevent data theft. Call our emergency support line immediately at 1-800-XXX-XXXX or click here for instant remote assistance. Do not ignore this critical security alert.',
  },
];

const safeTemplates = [
  {
    title: 'Order Confirmation',
    description: 'Legitimate purchase receipt',
    category: 'Transaction Receipt',
    text: 'Thank you for your order! Order #12345 has been confirmed. You purchased: Premium Widget x2 for $49.99. Your order will ship within 2-3 business days. Track your shipment at: [legitimate-company-domain]/track. Questions? Contact us at support@legitimate-company.com or call 1-800-REAL-HELP.',
  },
  {
    title: 'Newsletter Subscription',
    description: 'Marketing newsletter',
    category: 'Newsletter',
    text: 'Welcome to our monthly newsletter! This month\'s highlights include new product releases, industry insights, and exclusive subscriber tips. Read our featured article about market trends. Unsubscribe anytime by clicking the link at the bottom of this email. We respect your privacy.',
  },
  {
    title: 'Appointment Reminder',
    description: 'Calendar reminder',
    category: 'Reminder',
    text: 'Reminder: You have an appointment scheduled for tomorrow, December 5th at 2:00 PM with Dr. Smith at Main Street Clinic. Please arrive 15 minutes early to complete paperwork. If you need to reschedule, please call our office at least 24 hours in advance. See you soon!',
  },
  {
    title: 'Monthly Statement Available',
    description: 'Legitimate bank statement',
    category: 'Account Statement',
    text: 'Your monthly account statement is now available for viewing. Log in to your account at your convenience to review your transactions and balance. For security, we never ask for your password via email. Contact us through official channels if you have questions about your statement.',
  },
];

async function main() {
  console.log('Starting database seed...');

  // Clear existing templates
  await prisma.phishingTemplate.deleteMany({});
  console.log('Cleared existing templates');

  // Insert phishing templates
  for (const template of phishingTemplates) {
    await prisma.phishingTemplate.create({
      data: template,
    });
  }
  console.log(`Created ${phishingTemplates.length} phishing templates`);

  // Insert safe templates
  for (const template of safeTemplates) {
    await prisma.phishingTemplate.create({
      data: template,
    });
  }
  console.log(`Created ${safeTemplates.length} safe email templates`);

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
