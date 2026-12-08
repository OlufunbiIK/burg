# Simi & Tobi · Burgundy Owambe IV

Digital wedding invitation by Eventlybuilt.

```bash
npm install
npm run dev     # http://localhost:3000
```

Deploy: push to GitHub, import in Vercel. No env vars needed.

Personal link per guest: `https://your-site.vercel.app/?to=Aunty%20Bisi`

- Wedding date (countdown): `WEDDING` at the top of `public/invite.js`
- Weekend programme + venues: `DAYS` in `public/invite.js`
- Aso-ebi fabrics + prices: `ASO` in `public/invite.js`
- Text, names, story: `app/markup.ts`
- Colours and fonts: `:root` vars in `app/globals.css`
- Images: `public/img/`

Note: RSVPs are demo-only (not saved). Hook the form submit in `public/invite.js` to Supabase to store them.
# burg
