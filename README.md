# Alpha Stone

A mobile-first technology portfolio built with Next.js, React, TypeScript, Redux Toolkit, and Framer Motion.

## Run locally

Use Node.js 20.9 or later.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000. Run `npm.cmd run build` for a production build and `npm.cmd run start` to serve it.

## Set up contact email

Copy `.env.example` to `.env.local` and restart Next.js after editing it. Keep SMTP credentials in server environment variables. The form sends to `alphastone365@gmail.com` by default and sets the visitor’s address as the reply-to.

For Gmail, use `smtp.gmail.com` on port `465`, set `SMTP_USER` to the sending Google account, and use that account’s app password as `SMTP_PASS` if available. You can also use another provider’s SMTP settings. Leave `SMTP_FROM` blank to use the authenticated sender address.

Deploy to a Next.js host with a Node.js runtime and outbound SMTP access. Add the same variables in the host’s environment settings.

The featured projects are sample concepts. Update their copy and images in `app/page.tsx` and `public/` when real project details are available.
