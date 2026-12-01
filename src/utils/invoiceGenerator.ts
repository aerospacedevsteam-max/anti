import { DemoTransaction } from '../types';
import { PLAN_MAP } from '../data/plans';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildBillingStatementHtml(tx: DemoTransaction): string {
  const plan = PLAN_MAP[tx.planName];
  const ref = tx.transactionRef || tx.id;
  const issueDate = new Date(tx.createdAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const tax = tx.taxAmount ?? 0;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ShieldX Order Statement - ${escapeHtml(ref)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Inter, Arial, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      padding: 32px 16px;
    }
    .statement-card {
      position: relative;
      max-width: 760px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
    }
    .notice-banner {
      background: #eff6ff;
      border-bottom: 1px solid #bfdbfe;
      color: #1e3a8a;
      text-align: center;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 10px 16px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding: 28px 32px;
      background: linear-gradient(135deg, #050b18, #0f1a33);
      color: #ffffff;
    }
    .brand h1 { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
    .brand p { font-size: 12px; color: #94a3b8; margin-top: 4px; }
    .inv-meta { text-align: right; }
    .inv-meta .tag {
      display: inline-block;
      background: rgba(16, 185, 129, 0.18);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #6ee7b7;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      text-transform: uppercase;
    }
    .inv-meta p { font-size: 12px; color: #cbd5e1; margin-top: 8px; }
    .body { padding: 28px 32px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }
    .box h3 {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #64748b;
      margin-bottom: 6px;
    }
    .box p { font-size: 13px; line-height: 1.55; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th {
      text-align: left;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #475569;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 10px 12px;
    }
    td {
      font-size: 13px;
      padding: 14px 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    .right { text-align: right; }
    .totals {
      margin-top: 20px;
      margin-left: auto;
      max-width: 320px;
      font-size: 13px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      color: #475569;
    }
    .totals-row.grand {
      border-top: 2px solid #0f172a;
      margin-top: 8px;
      padding-top: 10px;
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
    }
    .footer-note {
      margin-top: 28px;
      padding: 14px 16px;
      border-radius: 10px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      font-size: 12px;
      color: #475569;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="statement-card">
    <div class="notice-banner">
      ORDER CONFIRMATION & BILLING STATEMENT — NON-SETTLEMENT RECORD
    </div>
    <div class="header">
      <div class="brand">
        <h1>ShieldX Antivirus</h1>
        <p>Cloud Cybersecurity Subscription Platform</p>
      </div>
      <div class="inv-meta">
        <span class="tag">Order Confirmed</span>
        <p><strong>Reference:</strong> ${escapeHtml(ref)}</p>
        <p><strong>Issued:</strong> ${escapeHtml(issueDate)}</p>
      </div>
    </div>
    <div class="body">
      <div class="grid">
        <div class="box">
          <h3>Subscriber</h3>
          <p>
            <strong>${escapeHtml(tx.customerName)}</strong><br />
            ${escapeHtml(tx.customerEmail)}<br />
            ${tx.billingAddress ? `${escapeHtml(tx.billingAddress)}<br />` : ''}
            ${escapeHtml(tx.billingCity)}, ${escapeHtml(tx.billingCountry)}
          </p>
        </div>
        <div class="box">
          <h3>Order Details</h3>
          <p>
            <strong>Payment Method:</strong> ${escapeHtml(tx.paymentMethodLabel)}<br />
            <strong>Status:</strong> Non-Settlement Order Confirmation<br />
            <strong>Billing Cycle:</strong> ${escapeHtml(tx.billingCycle.toUpperCase())}
          </p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Subscription Plan</th>
            <th>Billing Period</th>
            <th class="right">Plan Rate (INR)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>ShieldX ${escapeHtml(plan.name)}</strong><br />
              <span style="color:#64748b;font-size:12px;">${escapeHtml(plan.tagline)}</span>
            </td>
            <td style="text-transform:capitalize;">${escapeHtml(tx.billingCycle)}</td>
            <td class="right">₹${tx.subtotal.toLocaleString('en-IN')}</td>
          </tr>
        </tbody>
      </table>

      <div class="totals">
        <div class="totals-row">
          <span>Plan Subtotal</span>
          <span>₹${tx.subtotal.toLocaleString('en-IN')}</span>
        </div>
        ${
          tx.discount > 0
            ? `<div class="totals-row" style="color:#059669;">
                <span>Promo Discount (${escapeHtml(tx.couponCode || 'PROMO')})</span>
                <span>-₹${tx.discount.toLocaleString('en-IN')}</span>
              </div>`
            : ''
        }
        <div class="totals-row">
          <span>Taxes & Fees</span>
          <span>₹${tax.toLocaleString('en-IN')}</span>
        </div>
        <div class="totals-row grand">
          <span>Statement Amount (No Debit)</span>
          <span>₹${tx.total.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div class="footer-note">
        <strong>Statement Notice:</strong> This billing statement records subscription
        provisioning under an evaluation authorization profile. No live banking network
        settlement or monetary debit occurred, and no card, CVV, UPI PIN, or banking
        credentials were collected.
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function downloadSampleInvoice(tx: DemoTransaction): void {
  const html = buildBillingStatementHtml(tx);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const ref = tx.transactionRef || tx.id;
  link.href = url;
  link.download = `ShieldX-Statement-${ref}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
