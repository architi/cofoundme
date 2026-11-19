// Whoever signs the emails. Change to your name or "the CoFoundMe team".
const SIGNED_BY = "the CoFoundMe team";


const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Email sent when someone sends a connection request
const buildRequestEmailHtml = ({ toName, fromName, profileUrl }) => {
  const heading = "font-family:'Arial Black',Impact,Arial,sans-serif;";
  const hand = "font-family:'Caveat','Comic Sans MS','Bradley Hand',cursive;";
  const ruled =
    "background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 27px,#C9D3F0 27px,#C9D3F0 28px);";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap" rel="stylesheet">
<title>${escapeHtml(fromName)} just slid into your requests</title>
</head>
<body style="margin:0;padding:0;background:#293379;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#293379" style="background:#293379;">
<tr><td align="center" style="padding:0 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:Georgia,'Times New Roman',serif;color:#1f2240;">

  <tr><td style="padding:28px 0 20px;text-align:center;${heading}font-size:18px;letter-spacing:2px;color:#F6F0DF;">COFOUNDME</td></tr>

  <tr><td align="center" style="line-height:0;">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="110" height="22" bgcolor="#e6a300" style="background:#e6a300;font-size:0;line-height:0;border-radius:3px;">&nbsp;</td></tr></table>
  </td></tr>

  <tr><td bgcolor="#F6F0DF" style="background-color:#F6F0DF;${ruled}border-radius:6px;padding:28px 30px;">

    <div style="${heading}font-size:12px;line-height:28px;letter-spacing:2px;color:#ee7302;">PSST</div>

    <div style="${heading}font-size:30px;line-height:28px;text-transform:uppercase;color:#293379;">
      <span style="text-decoration:line-through;text-decoration-color:#ee7302;text-decoration-thickness:5px;color:#8F91AC;">Boring email alert.</span><br>${escapeHtml(fromName)} just slid into your requests.
    </div>

    <p style="margin:28px 0 0;${hand}font-size:26px;line-height:28px;">Hey ${escapeHtml(toName)},</p>
    <p style="margin:0;font-size:17px;line-height:28px;">Okay, don&rsquo;t panic, but ${escapeHtml(fromName)} wants to connect with you. Yes, you. Specifically.</p>
    <p style="margin:28px 0 0;font-size:17px;line-height:28px;">Check if they&rsquo;re your kind of weird. If you vibe, hit accept. If not, no stress. Not every match is your match.</p>

    <div style="margin-top:28px;height:56px;">
      <a href="${escapeHtml(profileUrl)}" style="display:inline-block;background:#ee7302;color:#1f2240;text-decoration:none;${heading}font-size:14px;letter-spacing:1px;padding:16px 28px;border-radius:999px;border:3px solid #1f2240;">OKAY, SHOW ME</a>
    </div>

    <p style="margin:28px 0 0;${hand}font-size:28px;line-height:28px;color:#293379;">Don&rsquo;t leave them hanging,<br>${escapeHtml(SIGNED_BY)}</p>
    <p style="margin:28px 0 0;font-size:15px;line-height:28px;"><strong>P.S.</strong> Your future co-founder could be one click away. No pressure. (Okay, a little pressure.)</p>
  </td></tr>

  <tr><td height="28" style="font-size:0;line-height:0;">&nbsp;</td></tr>

  <tr><td bgcolor="#e6a300" style="background:#e6a300;border-radius:40px 40px 0 0;padding:32px 24px 28px;text-align:center;${heading}font-size:22px;line-height:34px;text-transform:uppercase;color:#293379;">
    <span style="text-decoration:line-through;text-decoration-thickness:4px;color:#876B3C;">R&eacute;sum&eacute;s</span> Stories<br>
    <span style="text-decoration:line-through;text-decoration-thickness:4px;color:#876B3C;">Networking</span> Meeting your person<br>
    <span style="text-decoration:line-through;text-decoration-thickness:4px;color:#876B3C;">Paycheck</span> Passion
  </td></tr>

  <tr><td bgcolor="#F6F0DF" style="background:#F6F0DF;padding:22px 20px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#6b6b6b;">You&rsquo;re getting this because someone sent you a request.<br>Something off? Just reply, I actually read these.</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
};

module.exports = { buildRequestEmailHtml };
