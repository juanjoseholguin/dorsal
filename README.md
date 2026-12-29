# Dorsal

**Your number is what you have solved.** Teams of 3 or 4 young people without work experience take on paid problems from small businesses. Everyone starts with a 0 on their shirt, and it goes up with every problem a business signs off. That shirt replaces the résumé.

Designed for Colombia, open to other countries. The interface is in English by default, and in Spanish when the browser is; a button in the header switches it and the choice is remembered.

**Live:** https://dorsal-app.vercel.app  
**Case study:** https://www.behance.net/gallery/260633055/Dorsal

> Prototype. People, businesses, challenges and reviews are sample data and labelled as such. No money moves and nothing leaves the device.

## The problem

- Youth unemployment (ages 15 to 28) was 15.5% in August to October 2026, up from 14.7% a year earlier ([DANE](https://www.dane.gov.co/files/operaciones/GEIH/bol-GEIHMLJ-ago-oct2026.pdf)).
- 70.2% of young Colombian job seekers surveyed say lack of experience makes it harder to be hired, and 11.8% of surveyed companies offer jobs to young people without it. The study is not a representative sample ([Junior Achievement and ManpowerGroup, via HSB Noticias](https://www.hsbnoticias.com/noticias/en-colombia-el-70-2-de-los-jovenes-que-busca-empleo-identifica-la-falta-de-experiencia)).

## What exists

| Product | Model | What Dorsal does differently |
|---|---|---|
| [Forage](https://careerhub.ufl.edu/blog/2026/01/26/no-internship-no-problem-these-tools-can-help-you-get-ahead/) | Free job simulations | Real problems, paid |
| [Parker Dewey](https://careerhub.ufl.edu/resources/parker-dewey-micro-internships/) | Short projects of 10 to 40 hours | Teams with positions |
| [Riipen Level UP](https://help.riipen.com/en/articles/4901687-level-up-faqs) | Paid projects for Canadian post-secondary students | No college required |
| [Interacpedia](https://www.larepublica.co/internet-economy/interacpedia-ha-conectado-a-unos-20000-estudiantes-y-600-empresas-2789907) | Company challenges for university students in Colombia (2018 data) | Small businesses, one team per challenge |

## Not free work in disguise

One team per challenge, payment held before it opens, three partial payments, 24 hours per person at most, and a floor of COP 12,000 per hour that the publishing form enforces. The 2026 minimum wage works out to COP 8,338 per hour ([source](https://www.noticiasrcn.com/economia/jornada-laboral-42-horas-calculo-horas-extra-julio-2026-1034497)); the margin above it is a product decision.

## Design

The visual language comes from the painted floors of neighbourhood sports courts. The lettering is drawn in code (`src/rotulo.jsx`): letters stretch while the stroke holds, so any name fills a shirt and any title fills a screen. See `DISENO.md` (Spanish).

## Run it

```bash
npm install
npm run dev
```

React 19 and Vite, no other runtime dependencies. All interface text lives in `src/textos/en.js` and `src/textos/es.js`. Body type is Fira Sans (SIL Open Font License).

## Checked

Full journey in English and Spanish, on phone and desktop viewports in Chromium, light and dark themes, text contrast of 4.5:1 or more on the main screens, keyboard use, reduced motion and widths from 320 px. Not yet tested on a real phone, in Safari, or with users.

Designed and built by Juan José Holguín.
