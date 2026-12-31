# ReeshKeys — Future Discord Bot + Auto Email/SMS Fulfillment Blueprint

*(Planning doc only — do not deploy until Shopify + payment gateway are live.)*

## 1. End-to-End Automation Flow

```text
Customer Pays on Shopify (UPI / Cards)
        │
        ▼  (Shopify Webhook: orders/paid)
Discord Bot Server (Node.js / Railway / Cloudflare Worker)
        │
        ├──▶ 1. Creates private ticket channel: #order-1042
        │       Shows: Order ID, Product, Plan, Price, Email, Phone
        │
        ├──▶ 2. Admin runs slash command in ticket:
        │       /deliver order:1042 template:netflix user:... pass:...
        │
        ├──▶ 3. Bot sends Email (Resend / Brevo / Zoho SMTP)
        │       + SMS (MSG91 / Fast2SMS) with Order ID & follow-up rules
        │
        └──▶ 4. Bot marks Shopify Order as Fulfilled & archives ticket
```

## 2. Recommended Low-Cost Stack (India)
- **Discord Bot Host:** Node.js (`discord.js`) on Railway / Render free-tier / VPS.
- **Email Provider:** **Resend** (free tier: 3,000 emails/month) or **Brevo** (free tier: 300/day).
- **SMS Provider (India):** **MSG91** or **Fast2SMS** (note: DLT registration is required in India for automated transactional SMS templates).

---

## 3. Ready-to-Use Auto Templates

### A. Discord Ticket Card (Internal)
```text
🛒 NEW PAID ORDER — #{{order_id}}
Product: {{product_title}}
Plan: {{plan_label}}
Amount: ₹{{total_inr}}
Customer Email: {{customer_email}}
Phone: {{customer_phone}}
SLA Deadline: Within 24 hours

Command to deliver:
/deliver order:{{order_id}} template:{{template_type}} field1:... field2:...
```

### B. Email Template — Shared Subscription (e.g., Netflix Premium)
**Subject:** `Your ReeshKeys Order #{{order_id}} — Login Details Inside`
```text
Hi {{customer_name}},

Thank you for shopping with ReeshKeys! Here are your details for Order #{{order_id}}:

Product: {{product_title}} ({{plan_label}})
Login Email: {{account_email}}
Password: {{account_password}}
Profile / PIN: {{profile_pin}}

IMPORTANT TERMS TO FOLLOW (Required to keep your warranty valid):
1. 1 Device = 1 Login only. Do not share or switch devices repeatedly.
2. Do NOT change the account email, password, or billing settings.
3. For Household Code / OTP, reply with your Order ID (#{{order_id}}).
4. Once your plan expires without renewal, please log out of the account.
5. Digital orders are non-refundable after delivery; valid issues are fixed/replaced.

Full Terms: https://reeshkeys.shop/terms.html
Need help? Reply to this email with Order #{{order_id}} (10 AM – 11 PM IST).

— Team ReeshKeys
```

### C. Email Template — Digital Key (Steam / Epic / Xbox / PS5)
**Subject:** `Your ReeshKeys Order #{{order_id}} — Activation Key`
```text
Hi {{customer_name}},

Your order #{{order_id}} is ready!

Product: {{product_title}}
Region: {{region}}
Activation Key: {{license_key}}

How to Redeem:
{{redeem_instructions}}

Important:
• Please verify your account region matches ({{region}}) before redeeming.
• Keys are single-use and non-refundable once revealed.

Need help? Reply with Order #{{order_id}}.

— Team ReeshKeys
```

### D. SMS Notification Template
```text
ReeshKeys: Order #{{order_id}} delivered! Your login/key details have been sent to {{masked_email}}. Check Spam/Promotions if not in Inbox.
```
