import { Injectable, Logger } from '@nestjs/common';

// Pluggable: Resend / Postmark / Nodemailer SMTP
// npm i resend   OR  npm i nodemailer
// ENV: EMAIL_PROVIDER=resend|nodemailer|log
//      RESEND_API_KEY=...
//      SMTP_HOST, SMTP_USER, SMTP_PASS
//      EMAIL_FROM="ChatCart <alerts@chatcart.com>"

type SendOpts = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  tags?: Record<string,string>;
};

@Injectable()
export class EmailService {
  private log = new Logger(EmailService.name);
  private provider = process.env.EMAIL_PROVIDER || 'log';

  async send(opts: SendOpts){
    if(this.provider === 'log'){
      this.log.log(`EMAIL → ${opts.to} | ${opts.subject}`);
      return { id: 'log_'+Date.now(), mocked:true };
    }
    if(this.provider === 'resend'){
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(process.env.RESEND_API_KEY!);
        const r = await resend.emails.send({
          from: process.env.EMAIL_FROM || 'ChatCart <alerts@chatcart.com>',
          to: opts.to,
          subject: opts.subject,
          html: opts.html,
          text: opts.text,
          tags: opts.tags ? Object.entries(opts.tags).map(([name,value])=>({name,value})) : undefined,
        });
        return r;
      } catch(e:any){ this.log.error('resend fail '+e?.message); throw e; }
    }
    // nodemailer fallback
    try {
      const nodemailer = await import('nodemailer');
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      });
      const info = await transporter.sendMail({
        from: process.env.EMAIL_FROM || 'ChatCart <alerts@chatcart.com>',
        to: opts.to,
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
      });
      return { id: info.messageId };
    } catch(e:any){
      this.log.error('smtp fail '+e?.message);
      throw e;
    }
  }

  // --- Templates ---

  savedSearchAlert(toName: string, query: string, count: number, items: {title:string; price:string; url:string; image?:string}[]){
    const itemHtml = items.slice(0,3).map(it=>`
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #eef2f0">
          <a href="${it.url}" style="color:#122423;text-decoration:none;font-weight:600">${it.title}</a>
          <div style="color:#00b14f;font-weight:700">${it.price}</div>
        </td>
      </tr>
    `).join('');
    const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:auto;color:#122423">
      <div style="background:#0b1b1a;color:#fff;padding:18px 22px;border-radius:14px 14px 0 0">
        <b><span style="color:#00b14f">Chat</span>Cart</b>
        <span style="float:right;font-size:12px;opacity:.7">Saved search alert</span>
      </div>
      <div style="border:1px solid #e6ece9;border-top:0;padding:22px;border-radius:0 0 14px 14px">
        <p>Hi ${toName || 'there'},</p>
        <p><b>${count} new match${count>1?'es':''}</b> for <b>“${query}”</b> just posted on ChatCart.</p>
        <table width="100%" style="margin:12px 0">${itemHtml}</table>
        ${count>3 ? `<p style="color:#687774;font-size:13px">+ ${count-3} more…</p>`:''}
        <p>
          <a href="https://chatcart.com/search?q=${encodeURIComponent(query)}"
             style="background:#00b14f;color:#fff;padding:11px 18px;border-radius:12px;text-decoration:none;font-weight:700;display:inline-block">
            View all ${count} →
          </a>
        </p>
        <p style="font-size:12px;color:#687774;margin-top:18px">
          You’re getting this because you saved this search on ChatCart.<br>
          <a href="https://chatcart.com/dashboard/saved-searches" style="color:#687774">Manage alerts</a> •
          ChatCart never holds money – chat direct with sellers.
        </p>
      </div>
      <p style="text-align:center;font-size:11px;color:#98a6a3;margin-top:12px">© ChatCart Ltd, Kampala, Uganda</p>
    </div>`;
    return {
      subject: `${count} new ${count>1?'matches':'match'}: ${query} – ChatCart`,
      html,
      text: `${count} new matches for "${query}" on ChatCart – https://chatcart.com/search?q=${encodeURIComponent(query)}`
    };
  }

  newMessageAlert(toName: string, fromName: string, listingTitle: string, snippet: string, threadUrl: string){
    const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto;color:#122423">
      <p><b>New message</b> from ${fromName}</p>
      <p style="background:#f7f8f7;border:1px solid #e6ece9;padding:12px;border-radius:12px">${snippet}</p>
      <p>Re: ${listingTitle}</p>
      <p><a href="${threadUrl}" style="background:#00b14f;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none;font-weight:700">Open Chat →</a></p>
      <p style="font-size:12px;color:#687774">Reply in ChatCart – or WhatsApp Click-to-Chat if urgent.</p>
    </div>`;
    return {
      subject: `New message: ${fromName} – ${listingTitle}`,
      html,
      text: `New message from ${fromName}: ${snippet} – ${threadUrl}`
    };
  }
}
