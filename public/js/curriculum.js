/* =========================================================
   UQZERA CODE QUEST — Curriculum dataset (part 1 of 2)
   ========================================================= */
(function () {
  "use strict";

  function defaultNichesForCourse(courseName, previewMode) {
    if (previewMode === "html") {
      return [
        {
          id: "niche1",
          nicheTag: "Niche 1: Personal Brand",
          title: "Web Developer Portfolio Website",
          filename: "niche1-developer-portfolio.html",
          goal: "Build a complete Web Developer Portfolio Website with semantic layout, navigation bar, skills table, projects list, and contact form.",
          assignedDetails: [
            "Full HTML5 boilerplate (<meta charset='UTF-8'>, <meta name='viewport'>, <title>)",
            "<header> with <nav> links (Home, Projects, Contact) and <h1> Developer Title",
            "<main> with About <p>, Featured Projects <ul>, and Contact <form>",
            "<footer> with copyright statement"
          ],
          reqs: [
            { label: "Full HTML5 boilerplate with <meta> tags", test: (c) => /<!doctype\s+html>/i.test(c) && /<body[\s>][\s\S]*<\/body>/i.test(c) },
            { label: "<nav> bar and <h1> hero heading", test: (c) => /<nav[\s>][\s\S]*<\/nav>/i.test(c) && /<h1[\s>][\s\S]+<\/h1>/i.test(c) },
            { label: "Projects list (<ul>) and Contact <form>", test: (c) => /<ul[\s>][\s\S]*<\/ul>/i.test(c) && /<form[\s>][\s\S]*<\/form>/i.test(c) }
          ]
        },
        {
          id: "niche2",
          nicheTag: "Niche 2: SaaS & AI Startup",
          title: "AI SaaS Product Landing Page",
          filename: "niche2-saas-landing.html",
          goal: "Build a high-converting AI SaaS Landing Website featuring a product hero, pricing comparison table, and early-access signup form.",
          assignedDetails: [
            "Complete HTML5 skeleton with <title>NovaAI SaaS Platform</title>",
            "<header> with product <nav> (Features, Pricing, Demo) and <h1> value proposition",
            "Pricing Comparison <table> with <th> Plan/Price headers and <td> rows",
            "Early Access <form> with <input type='email'> and <button>Start Free Trial</button>"
          ],
          reqs: [
            { label: "Complete HTML5 boilerplate & <h1> headline", test: (c) => /<!doctype\s+html>/i.test(c) && /<h1[\s>][\s\S]+<\/h1>/i.test(c) },
            { label: "Pricing <table> with <th> and <td> cells", test: (c) => /<table[\s>][\s\S]*<th[\s>][\s\S]*<td[\s>][\s\S]*<\/table>/i.test(c) },
            { label: "Signup <form> with email <input> and <button>", test: (c) => /<form[\s>][\s\S]*<input[\s\S]*<button[\s>][\s\S]*<\/form>/i.test(c) }
          ]
        },
        {
          id: "niche3",
          nicheTag: "Niche 3: Hospitality & Dining",
          title: "Artisan Restaurant & Reservation Website",
          filename: "niche3-restaurant-booking.html",
          goal: "Build a Restaurant & Table Booking Website with a signature menu list, chef story section, and table reservation form.",
          assignedDetails: [
            "Complete HTML5 skeleton with <title>Saffron & Stone Kitchen</title>",
            "<nav> bar with Menu, Story, and Reserve Table links",
            "Signature Dishes <ul> with at least 3 <li> menu items and <img> showcase",
            "Table Reservation <form> with guest name/email inputs and submit button"
          ],
          reqs: [
            { label: "Complete HTML5 boilerplate & <nav>", test: (c) => /<!doctype\s+html>/i.test(c) && /<nav[\s>][\s\S]*<\/nav>/i.test(c) },
            { label: "Menu <ul> with at least 3 <li> dishes", test: (c) => /<ul[\s>][\s\S]*<\/ul>/i.test(c) && (c.match(/<li[\s>]/gi) || []).length >= 3 },
            { label: "Reservation <form> with <input> and <button>", test: (c) => /<form[\s>][\s\S]*<input[\s\S]*<button[\s>][\s\S]*<\/form>/i.test(c) }
          ]
        }
      ];
    }

    const slug = courseName.toLowerCase().replace(/[^a-z0-9]/g, "");
    return [
      {
        id: "niche1",
        nicheTag: "Niche 1: Portfolio Platform",
        title: `${courseName} Portfolio Engine`,
        filename: `${slug}-niche1.html`,
        goal: `Build the ${courseName} core module powering a Developer Portfolio platform.`,
        assignedDetails: [`Implement clean, well-structured ${courseName} code for Niche 1`],
        reqs: [{ label: `Valid ${courseName} implementation (min 25 chars)`, test: (c) => c.trim().length >= 25 }]
      },
      {
        id: "niche2",
        nicheTag: "Niche 2: SaaS Analytics App",
        title: `${courseName} SaaS Analytics Module`,
        filename: `${slug}-niche2.html`,
        goal: `Build the ${courseName} data/logic layer for a multi-tenant SaaS Analytics product.`,
        assignedDetails: [`Implement clean, modular ${courseName} code for Niche 2`],
        reqs: [{ label: `Valid ${courseName} implementation (min 25 chars)`, test: (c) => c.trim().length >= 25 }]
      },
      {
        id: "niche3",
        nicheTag: "Niche 3: E-Commerce Storefront",
        title: `${courseName} E-Commerce Checkout Engine`,
        filename: `${slug}-niche3.html`,
        goal: `Build the ${courseName} engine handling catalog & checkout operations for an E-Commerce store.`,
        assignedDetails: [`Implement clean, production-ready ${courseName} code for Niche 3`],
        reqs: [{ label: `Valid ${courseName} implementation (min 25 chars)`, test: (c) => c.trim().length >= 25 }]
      }
    ];
  }

  function expandTopicsToClasses(courseMeta, topicList) {
    return topicList.map((t, idx) => ({
      title: `Class ${idx + 1}: ${t.title}`,
      overviewRu: t.ru,
      overviewEn: t.en,
      creator: t.creator || courseMeta.creatorDefault,
      purpose: t.purpose,
      targetCode: t.code,
      animSteps: t.anim || [
        { line: 0, diagram: `[Runtime Engine] -> Execute ${t.title}`, caption: t.en }
      ],
      previewMode: courseMeta.previewMode || "text",
      bossName: t.boss || `${courseMeta.name} Guardian Lv.${idx + 1}`,
      battlePrompt: t.battlePrompt,
      battleHint: t.battleHint,
      battleRules: t.battleRules
    }));
  }

  const coursesPart1 = [
    {
      id: "html5",
      name: "HTML5",
      category: "Frontend Web",
      level: "Beginner",
      creatorShort: "Tim Berners-Lee (1991)",
      desc: "Complete HTML5 mastery: Boilerplate, Headings, Text Formatting, Links, Images, Lists, Tables, Forms, Semantic Landmarks, Media & SEO Meta.",
      creatorDefault: "Invented by Sir Tim Berners-Lee at CERN in 1991, standardized as HTML5 by W3C & WHATWG.",
      niches: defaultNichesForCourse("HTML5", "html"),
      finalExam: {
        bossName: "Arch-Architect of Markup (Final Graduation Exam)",
        prompt: "FINAL GRADUATION TEST: Write from scratch a complete semantic HTML5 website containing <!DOCTYPE html>, <meta charset='UTF-8'>, <title>, <header><nav>...</nav></header>, <main><section><h1>...</h1><p>...</p></section></main>, and <footer>...</footer>.",
        hint: "Combine <!DOCTYPE html>, <html>, <head><meta charset='UTF-8'><title>...</title></head>, and <body><header><nav>...</nav></header><main><section><h1>...</h1><p>...</p></section></main><footer>...</footer></body>.",
        rules: [
          { weight: 20, test: (c) => /<!doctype\s+html>/i.test(c) && /<meta\b[^>]*charset/i.test(c), error: "Missing <!DOCTYPE html> or <meta charset='UTF-8'>." },
          { weight: 20, test: (c) => /<title[\s>][\s\S]+<\/title>/i.test(c), error: "Missing <title>...</title> inside <head>." },
          { weight: 20, test: (c) => /<header[\s>][\s\S]*<nav[\s>][\s\S]*<\/nav>[\s\S]*<\/header>/i.test(c), error: "Missing <nav> inside <header>." },
          { weight: 20, test: (c) => /<main[\s>][\s\S]*<section[\s>][\s\S]*<h1[\s>][\s\S]*<p[\s>][\s\S]*<\/section>[\s\S]*<\/main>/i.test(c), error: "Missing <section> with <h1> and <p> inside <main>." },
          { weight: 20, test: (c) => /<footer[\s>][\s\S]+<\/footer>/i.test(c), error: "Missing <footer>...</footer> landmark." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "HTML5", previewMode: "html", creatorDefault: "Invented by Sir Tim Berners-Lee at CERN in 1991, standardized as HTML5 by W3C & WHATWG." },
        [
          {
            title: "Origin, Purpose & Full HTML5 Skeleton",
            ru: "Har modern website <!DOCTYPE html>, <html>, <head> aur <body> ke mukammal HTML5 skeleton se shuru hoti hai.",
            en: "Every modern webpage starts with the complete HTML5 document skeleton: <!DOCTYPE html>, <html>, <head>, and <body>.",
            purpose: "Tells browsers how to parse document metadata and render visible page content.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>",
            anim: [
              { line: 0, diagram: "[Browser Parser] -> HTML5 Standards Mode", caption: "<!DOCTYPE html> activates modern HTML5 rendering." },
              { line: 3, diagram: "[Browser Tab] -> Title: 'Uqzera'", caption: "<title> sets the browser tab name." },
              { line: 6, diagram: "[Viewport] -> Render <h1>Hello World</h1>", caption: "<body> holds all visible page elements." }
            ],
            boss: "Syntax Goblin",
            battlePrompt: "Write from scratch a complete HTML5 document with <!DOCTYPE html>, <html>, <head><title>...</title></head>, and <body><h1>...</h1></body>.",
            battleHint: "Include <!DOCTYPE html>, <html>, <head><title>...</title></head>, <body><h1>...</h1></body>, and </html>.",
            battleRules: [
              { weight: 25, test: (c) => /<!doctype\s+html>/i.test(c), error: "Missing <!DOCTYPE html>." },
              { weight: 25, test: (c) => /<html[\s>][\s\S]*<\/html>/i.test(c), error: "Missing <html>...</html>." },
              { weight: 25, test: (c) => /<head[\s>][\s\S]*<title[\s>][\s\S]+<\/title>[\s\S]*<\/head>/i.test(c), error: "Missing <title> inside <head>." },
              { weight: 25, test: (c) => /<body[\s>][\s\S]*<h1[\s>][\s\S]+<\/h1>[\s\S]*<\/body>/i.test(c), error: "Missing <h1> inside <body>." }
            ]
          },
          {
            title: "Headings (<h1>–<h6>) & Paragraphs (<p>)",
            ru: "Content ko clear hierarchy dene ke liye <h1> se <h6> headings aur <p> paragraphs istemal hote hain.",
            en: "Use semantic headings (<h1> through <h6>) and paragraphs (<p>) to structure readable content hierarchy.",
            purpose: "Organizes sections visually and boosts search engine optimization (SEO).",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <h1>Main Title</h1>\n  <h2>Subheading</h2>\n  <p>Clean paragraph text.</p>\n</body>\n</html>",
            boss: "Hierarchy Troll",
            battlePrompt: "Write a complete HTML5 document containing <h1>, <h2>, and <p> inside <body>.",
            battleHint: "Wrap <h1>, <h2>, and <p> inside <body>...</body>.",
            battleRules: [
              { weight: 30, test: (c) => /<!doctype\s+html>/i.test(c) && /<body[\s>][\s\S]*<\/body>/i.test(c), error: "Missing HTML5 skeleton." },
              { weight: 35, test: (c) => /<h1[\s>][\s\S]+<\/h1>/i.test(c) && /<h2[\s>][\s\S]+<\/h2>/i.test(c), error: "Need both <h1> and <h2>." },
              { weight: 35, test: (c) => /<p[\s>][\s\S]+<\/p>/i.test(c), error: "Missing <p> paragraph." }
            ]
          },
          {
            title: "Text Formatting (<strong>, <em>, <mark>, <br>)",
            ru: "Ahem alfaz ko bold ya italic karne ke liye semantic <strong> aur <em> tags use hote hain.",
            en: "Highlight important phrases semantically using <strong> (strong importance) and <em> (emphasized stress).",
            purpose: "Communicates text emphasis to both visual readers and screen readers.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <p><strong>Bold</strong> and <em>Italic</em></p>\n</body>\n</html>",
            boss: "Typography Wraith",
            battlePrompt: "Write a full HTML5 document with a <p> containing both <strong>...</strong> and <em>...</em>.",
            battleHint: "Inside <p>, include <strong>important</strong> and <em>emphasized</em>.",
            battleRules: [
              { weight: 30, test: (c) => /<!doctype\s+html>/i.test(c) && /<body[\s>][\s\S]*<\/body>/i.test(c), error: "Missing HTML5 skeleton." },
              { weight: 35, test: (c) => /<strong[\s>][\s\S]+<\/strong>/i.test(c), error: "Missing <strong>...</strong>." },
              { weight: 35, test: (c) => /<em[\s>][\s\S]+<\/em>/i.test(c), error: "Missing <em>...</em>." }
            ]
          },
          {
            title: "Navigation Bar (<nav>), Links (<a>) & Lists (<ul>/<ol>)",
            ru: "Website navigation ke liye <nav>, <ul>, <li> aur <a href='...'> hyperlinks ka combination use hota hai.",
            en: "Combine <nav>, unordered/ordered lists (<ul>/<ol>), and <a href='...'> anchor links to connect pages and sections.",
            purpose: "Creates accessible navigation menus and structured item lists.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <nav>\n    <ul>\n      <li><a href=\"#home\">Home</a></li>\n      <li><a href=\"#work\">Work</a></li>\n    </ul>\n  </nav>\n</body>\n</html>",
            boss: "Broken Link Phantom",
            battlePrompt: "Write a full HTML5 document with <nav> containing a <ul> and two <li><a href='#...'>...</a></li> links.",
            battleHint: "Wrap two <li><a href='#...'>...</a></li> items inside <ul> and <nav>.",
            battleRules: [
              { weight: 25, test: (c) => /<!doctype\s+html>/i.test(c) && /<body[\s>][\s\S]*<\/body>/i.test(c), error: "Missing HTML5 skeleton." },
              { weight: 25, test: (c) => /<nav[\s>][\s\S]*<\/nav>/i.test(c), error: "Missing <nav>...</nav>." },
              { weight: 25, test: (c) => /<ul[\s>][\s\S]*<\/ul>/i.test(c) && (c.match(/<li[\s>]/gi) || []).length >= 2, error: "Need <ul> with at least 2 <li> items." },
              { weight: 25, test: (c) => (c.match(/<a\b[^>]*href\s*=/gi) || []).length >= 2, error: "Need at least 2 <a href='...'> links." }
            ]
          },
          {
            title: "Images (<img>) & Alt Accessibility",
            ru: "Webpage par images dikhane ke liye <img> tag ke saath src aur alt attributes lazmi lagaye jaate hain.",
            en: "Embed graphics with <img src='...' alt='...'> to provide visual media and accessible descriptions.",
            purpose: "Displays images while guaranteeing screen-reader and SEO accessibility.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <img src=\"hero.png\" alt=\"Hero Banner\">\n</body>\n</html>",
            boss: "Missing Alt Specter",
            battlePrompt: "Write a full HTML5 document with an <img> tag having both src and alt attributes.",
            battleHint: "Use <img src='photo.jpg' alt='Description'> inside <body>.",
            battleRules: [
              { weight: 30, test: (c) => /<!doctype\s+html>/i.test(c) && /<body[\s>][\s\S]*<\/body>/i.test(c), error: "Missing HTML5 skeleton." },
              { weight: 35, test: (c) => /<img\b[^>]*\bsrc\s*=\s*["'][^"']+["']/i.test(c), error: "Missing src attribute on <img>." },
              { weight: 35, test: (c) => /<img\b[^>]*\balt\s*=\s*["'][^"']+["']/i.test(c), error: "Missing alt attribute on <img>." }
            ]
          },
          {
            title: "HTML Data Tables (<table>, <thead>, <tr>, <th>, <td>)",
            ru: "Rows aur columns mein structured data dikhane ke liye <table>, <tr>, <th> aur <td> tags use hote hain.",
            en: "Organize tabular data into rows (<tr>), header cells (<th>), and data cells (<td>) inside <table>.",
            purpose: "Displays structured schedules, pricing plans, and comparative datasets.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <table>\n    <tr><th>Skill</th><th>Level</th></tr>\n    <tr><td>HTML5</td><td>Pro</td></tr>\n  </table>\n</body>\n</html>",
            boss: "Grid Ogre",
            battlePrompt: "Write a full HTML5 document with a <table> containing <tr>, <th>, and <td> cells.",
            battleHint: "Include <table><tr><th>...</th></tr><tr><td>...</td></tr></table>.",
            battleRules: [
              { weight: 30, test: (c) => /<!doctype\s+html>/i.test(c) && /<table[\s>][\s\S]*<\/table>/i.test(c), error: "Missing HTML5 skeleton or <table>." },
              { weight: 35, test: (c) => /<th[\s>][\s\S]+<\/th>/i.test(c), error: "Missing <th> header cell." },
              { weight: 35, test: (c) => /<td[\s>][\s\S]+<\/td>/i.test(c), error: "Missing <td> data cell." }
            ]
          },
          {
            title: "Forms, Labels, Inputs & Validation (<form>, <input>, <button>)",
            ru: "Users se data collect karne ke liye <form>, <label>, <input> aur <button> tags use hote hain.",
            en: "Build interactive user input forms with <form>, <label>, typed <input> controls, and <button>.",
            purpose: "Enables login, signup, search, and contact submissions on websites.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <form>\n    <label>Email</label>\n    <input type=\"email\" required>\n    <button type=\"submit\">Send</button>\n  </form>\n</body>\n</html>",
            boss: "Form Gargoyle",
            battlePrompt: "Write a full HTML5 document containing a <form> with <label>, <input type='email'>, and <button>.",
            battleHint: "Place <label>, <input type='email'>, and <button> inside <form>...</form>.",
            battleRules: [
              { weight: 25, test: (c) => /<!doctype\s+html>/i.test(c) && /<form[\s>][\s\S]*<\/form>/i.test(c), error: "Missing HTML5 skeleton or <form>." },
              { weight: 25, test: (c) => /<label[\s>][\s\S]+<\/label>/i.test(c), error: "Missing <label>." },
              { weight: 25, test: (c) => /<input\b[^>]*type\s*=\s*["']email["']/i.test(c), error: "Missing <input type='email'>." },
              { weight: 25, test: (c) => /<button[\s>][\s\S]+<\/button>/i.test(c), error: "Missing <button>." }
            ]
          },
          {
            title: "Semantic HTML5 Architecture (<header>, <main>, <section>, <article>, <footer>)",
            ru: "Professional websites layout ko meaningful semantic tags (<header>, <main>, <section>, <footer>) mein divide karti hain.",
            en: "Structure full webpage layouts cleanly using <header>, <main>, <section>, <article>, and <footer>.",
            purpose: "Replaces generic <div> clutter with meaningful landmarks for SEO and accessibility.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <header><h1>Site</h1></header>\n  <main><section><p>Info</p></section></main>\n  <footer><p>2026</p></footer>\n</body>\n</html>",
            boss: "Div-Soup Leviathan",
            battlePrompt: "Write a full HTML5 document using <header>, <main>, <section>, and <footer>.",
            battleHint: "Use <header>, <main><section>...</section></main>, and <footer> inside <body>.",
            battleRules: [
              { weight: 25, test: (c) => /<header[\s>][\s\S]*<\/header>/i.test(c), error: "Missing <header>." },
              { weight: 25, test: (c) => /<main[\s>][\s\S]*<\/main>/i.test(c), error: "Missing <main>." },
              { weight: 25, test: (c) => /<section[\s>][\s\S]*<\/section>/i.test(c), error: "Missing <section>." },
              { weight: 25, test: (c) => /<footer[\s>][\s\S]*<\/footer>/i.test(c), error: "Missing <footer>." }
            ]
          },
          {
            title: "HTML5 Audio, Video & Embedded Media (<video>, <audio>, <iframe>)",
            ru: "Browser mein native audio aur video chalane ke liye <video controls> aur <audio controls> tags use hote hain.",
            en: "Embed native multimedia players directly into webpages using <video controls> and <audio controls>.",
            purpose: "Plays media natively without external browser plugins.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Uqzera</title>\n</head>\n<body>\n  <video src=\"demo.mp4\" controls></video>\n</body>\n</html>",
            boss: "Codec Hydra",
            battlePrompt: "Write a full HTML5 document containing a <video src='...' controls></video> element.",
            battleHint: "Add <video src='intro.mp4' controls></video> inside <body>.",
            battleRules: [
              { weight: 40, test: (c) => /<!doctype\s+html>/i.test(c) && /<body[\s>][\s\S]*<\/body>/i.test(c), error: "Missing HTML5 skeleton." },
              { weight: 60, test: (c) => /<video\b[^>]*controls[^>]*>[\s\S]*<\/video>/i.test(c), error: "Missing <video ... controls></video>." }
            ]
          },
          {
            title: "SEO Meta Tags, Charset & Mobile Viewport (<meta>)",
            ru: "Har live website ke <head> mein UTF-8 charset aur responsive mobile viewport <meta> tags lagaye jaate hain.",
            en: "Configure character encoding, search descriptions, and responsive mobile scaling using <meta> tags in <head>.",
            purpose: "Ensures proper rendering on mobile phones and rich search engine snippets.",
            code: "<!DOCTYPE html>\n<html>\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>Uqzera</title>\n</head>\n<body>\n  <h1>SEO Ready</h1>\n</body>\n</html>",
            boss: "Viewport Dragon",
            battlePrompt: "Write a full HTML5 document with <meta charset='UTF-8'> and <meta name='viewport' content='width=device-width, initial-scale=1.0'> inside <head>.",
            battleHint: "Place both <meta> tags inside <head>...</head>.",
            battleRules: [
              { weight: 30, test: (c) => /<!doctype\s+html>/i.test(c) && /<body[\s>][\s\S]*<\/body>/i.test(c), error: "Missing HTML5 skeleton." },
              { weight: 35, test: (c) => /<meta\b[^>]*charset\s*=\s*["']utf-8["']/i.test(c), error: "Missing <meta charset='UTF-8'>." },
              { weight: 35, test: (c) => /<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(c), error: "Missing <meta name='viewport' ...>." }
            ]
          }
        ]
      )
    },

    {
      id: "css3",
      name: "CSS3",
      category: "Frontend Web",
      level: "Beginner",
      creatorShort: "Hakon Wium Lie (1994)",
      desc: "Complete CSS3 track: Selectors, Colors, Typography, Box Model, Flexbox, CSS Grid, Responsive Media Queries & Keyframe Animations.",
      creatorDefault: "Proposed by Hakon Wium Lie at CERN in 1994 alongside Bert Bos.",
      niches: defaultNichesForCourse("CSS3", "text"),
      finalExam: {
        bossName: "Grand Stylist Colossus (Final CSS3 Exam)",
        prompt: "FINAL GRADUATION TEST: Write CSS rules defining a Flexbox .navbar (display: flex; justify-content: space-between;) and a responsive CSS Grid .cards (display: grid; grid-template-columns: repeat(3, 1fr);).",
        hint: "Define both .navbar { display: flex; justify-content: space-between; } and .cards { display: grid; grid-template-columns: repeat(3, 1fr); }.",
        rules: [
          { weight: 50, test: (c) => /\.navbar\s*\{[\s\S]*display\s*:\s*flex[\s\S]*\}/i.test(c), error: "Missing .navbar with display: flex." },
          { weight: 50, test: (c) => /\.cards\s*\{[\s\S]*display\s*:\s*grid[\s\S]*\}/i.test(c), error: "Missing .cards with display: grid." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "CSS3", previewMode: "text", creatorDefault: "Proposed by Hakon Wium Lie at CERN in 1994 alongside Bert Bos." },
        [
          {
            title: "CSS Selectors, Colors & Typography",
            ru: "CSS selectors HTML elements ko target karke unka color, background aur font style karte hain.",
            en: "CSS selectors target HTML elements to apply colors, backgrounds, and crisp typography.",
            purpose: "Separates visual presentation from semantic HTML markup.",
            code: "body {\n  background: #0f172a;\n  color: #f8fafc;\n}",
            battlePrompt: "Write a CSS rule for body setting background and color.",
            battleHint: "body { background: #0f172a; color: #ffffff; }",
            battleRules: [{ weight: 100, test: (c) => /body\s*\{[\s\S]*background[\s\S]*color[\s\S]*\}/i.test(c), error: "Define body { background: ...; color: ...; }" }]
          },
          {
            title: "The CSS Box Model (Margin, Border, Padding)",
            ru: "Har HTML element ek rectangular box hota hai jisme content, padding, border aur margin shamil hote hain.",
            en: "Every HTML element is a box governed by content, padding, border, and outer margin.",
            purpose: "Controls spacing, card framing, and exact layout dimensions.",
            code: ".card {\n  padding: 16px;\n  border: 2px solid #d99b26;\n  margin: 12px;\n}",
            battlePrompt: "Write a .card CSS rule with padding, border, and margin.",
            battleHint: ".card { padding: 16px; border: 1px solid gold; margin: 10px; }",
            battleRules: [{ weight: 100, test: (c) => /\.card\s*\{[\s\S]*padding[\s\S]*border[\s\S]*margin[\s\S]*\}/i.test(c), error: "Include padding, border, and margin in .card." }]
          },
          {
            title: "Flexbox One-Dimensional Layouts",
            ru: "Navbar aur horizontal row alignment ke liye display: flex sab se powerful modern layout tool hai.",
            en: "Use display: flex with justify-content and align-items to align items along rows or columns.",
            purpose: "Builds responsive navigation bars and centered hero sections effortlessly.",
            code: ".nav {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}",
            battlePrompt: "Create a .nav class using display: flex and justify-content: space-between.",
            battleHint: ".nav { display: flex; justify-content: space-between; }",
            battleRules: [{ weight: 100, test: (c) => /\.nav\s*\{[\s\S]*display\s*:\s*flex[\s\S]*justify-content[\s\S]*\}/i.test(c), error: "Need display: flex and justify-content." }]
          },
          {
            title: "CSS Grid Two-Dimensional Layouts",
            ru: "Multi-column card grids banane ke liye display: grid aur grid-template-columns use hota hai.",
            en: "Use display: grid and grid-template-columns to design two-dimensional rows and columns.",
            purpose: "Powers modern dashboards, galleries, and e-commerce product grids.",
            code: ".grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}",
            battlePrompt: "Write a .grid class with display: grid and grid-template-columns.",
            battleHint: ".grid { display: grid; grid-template-columns: repeat(3, 1fr); }",
            battleRules: [{ weight: 100, test: (c) => /\.grid\s*\{[\s\S]*display\s*:\s*grid[\s\S]*grid-template-columns[\s\S]*\}/i.test(c), error: "Include display: grid and grid-template-columns." }]
          },
          {
            title: "Responsive Media Queries (@media)",
            ru: "Mobile aur tablet screens par layout adapt karne ke liye @media queries lagayi jaati hain.",
            en: "Use @media (max-width: 768px) rules to adapt layouts cleanly across mobile and desktop viewports.",
            purpose: "Guarantees mobile-first responsiveness on all screen sizes.",
            code: "@media (max-width: 768px) {\n  .grid {\n    grid-template-columns: 1fr;\n  }\n}",
            battlePrompt: "Write an @media (max-width: 768px) rule adjusting .grid.",
            battleHint: "@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }",
            battleRules: [{ weight: 100, test: (c) => /@media\s*\([\s\S]*max-width[\s\S]*\)\s*\{[\s\S]*\}/i.test(c), error: "Write a valid @media (max-width: ...) block." }]
          }
        ]
      )
    },

    {
      id: "javascript",
      name: "JavaScript",
      category: "Frontend Web",
      level: "Beginner",
      creatorShort: "Brendan Eich (1995)",
      desc: "Complete JavaScript track: Variables & Types, Functions & Arrow Syntax, Arrays & Map/Filter, Objects, DOM Events & Async/Await Fetch.",
      creatorDefault: "Created by Brendan Eich at Netscape in 10 days in May 1995.",
      niches: defaultNichesForCourse("JavaScript", "text"),
      finalExam: {
        bossName: "Async V8 Overlord (Final JS Exam)",
        prompt: "FINAL GRADUATION TEST: Write an async function loadProjects() that uses await fetch('/api/projects') and returns the parsed JSON.",
        hint: "async function loadProjects() { const res = await fetch('/api/projects'); return await res.json(); }",
        rules: [
          { weight: 50, test: (c) => /async\s+function\s+loadProjects/i.test(c), error: "Define async function loadProjects()." },
          { weight: 50, test: (c) => /await\s+fetch\s*\(/i.test(c), error: "Use await fetch(...) inside the function." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "JavaScript", previewMode: "text", creatorDefault: "Created by Brendan Eich at Netscape in 10 days in May 1995." },
        [
          {
            title: "Variables (const, let) & Data Types",
            ru: "Modern JavaScript mein immutable values ke liye const aur badalne wali values ke liye let use hota hai.",
            en: "Declare block-scoped variables using const for constants and let for reassignable state.",
            purpose: "Stores application state, strings, numbers, and booleans safely.",
            code: "const academy = \"Uqzera\";\nlet xp = 100;",
            battlePrompt: "Declare const academy and let xp in JavaScript.",
            battleHint: "const academy = 'Uqzera'; let xp = 100;",
            battleRules: [{ weight: 100, test: (c) => /const\s+academy\s*=/.test(c) && /let\s+xp\s*=/.test(c), error: "Declare both const academy and let xp." }]
          },
          {
            title: "Functions, Parameters & Arrow Syntax",
            ru: "Reusable logic likhne ke liye functions aur modern ES6 arrow functions (=>) use hote hain.",
            en: "Encapsulate reusable logic into functions and concise ES6 arrow expressions.",
            purpose: "Eliminates code repetition and structures modular programs.",
            code: "const add = (a, b) => a + b;\nconsole.log(add(5, 3));",
            battlePrompt: "Write an arrow function const add = (a, b) => a + b;",
            battleHint: "const add = (a, b) => a + b;",
            battleRules: [{ weight: 100, test: (c) => /const\s+add\s*=\s*\(\s*a\s*,\s*b\s*\)\s*=>/.test(c), error: "Define const add = (a, b) => a + b;" }]
          },
          {
            title: "Arrays & Higher-Order Methods (.map, .filter)",
            ru: "Data lists ko transform aur filter karne ke liye .map() aur .filter() methods use hote hain.",
            en: "Transform and query arrays declaratively using .map() and .filter().",
            purpose: "Powers dynamic UI lists, search filters, and shopping carts.",
            code: "const nums = [1, 2, 3];\nconst doubled = nums.map(n => n * 2);",
            battlePrompt: "Create an array nums and transform it using nums.map().",
            battleHint: "const nums = [1, 2, 3]; const doubled = nums.map(n => n * 2);",
            battleRules: [{ weight: 100, test: (c) => /nums\.map\s*\(/.test(c), error: "Call nums.map(...) on your array." }]
          },
          {
            title: "DOM Selection & Event Listeners",
            ru: "Webpage ke buttons aur elements ko interactive banane ke liye document.querySelector aur addEventListener use hote hain.",
            en: "Select DOM nodes with document.querySelector() and respond to clicks via addEventListener().",
            purpose: "Connects user clicks and keyboard input to live UI updates.",
            code: "const btn = document.querySelector(\"#btn\");\nbtn.addEventListener(\"click\", () => {});",
            battlePrompt: "Select '#btn' with document.querySelector and attach a 'click' event listener.",
            battleHint: "document.querySelector('#btn').addEventListener('click', () => {});",
            battleRules: [{ weight: 100, test: (c) => /document\.querySelector[\s\S]*addEventListener\s*\(\s*["']click["']/.test(c), error: "Use document.querySelector and addEventListener('click', ...)." }]
          },
          {
            title: "Promises & Async / Await API Fetch",
            ru: "Backend servers se data mangwane ke liye async/await aur fetch() API istemal hoti hai.",
            en: "Fetch remote JSON APIs cleanly without blocking the UI using async/await and fetch().",
            purpose: "Enables real-time data loading in modern web applications.",
            code: "async function getData() {\n  const res = await fetch(\"/api\");\n  return res.json();\n}",
            battlePrompt: "Write an async function getData() that awaits fetch('/api').",
            battleHint: "async function getData() { const res = await fetch('/api'); }",
            battleRules: [{ weight: 100, test: (c) => /async\s+function\s+getData[\s\S]*await\s+fetch/.test(c), error: "Define async function getData() using await fetch(...)." }]
          }
        ]
      )
    },

    {
      id: "typescript",
      name: "TypeScript",
      category: "Frontend Web",
      level: "Intermediate",
      creatorShort: "Anders Hejlsberg (2012)",
      desc: "Static Types, Interfaces, Union Types, Generics & Type-Safe APIs.",
      creatorDefault: "Created by Anders Hejlsberg at Microsoft in 2012.",
      niches: defaultNichesForCourse("TypeScript", "text"),
      finalExam: {
        bossName: "Strict Compiler Titan (Final TS Exam)",
        prompt: "FINAL GRADUATION TEST: Define interface Course { id: string; classes: number; } and a typed function getCount(c: Course): number.",
        hint: "interface Course { id: string; classes: number; } function getCount(c: Course): number { return c.classes; }",
        rules: [
          { weight: 50, test: (c) => /interface\s+Course\s*\{[\s\S]*id\s*:\s*string[\s\S]*classes\s*:\s*number/i.test(c), error: "Define interface Course with id: string and classes: number." },
          { weight: 50, test: (c) => /function\s+getCount\s*\(\s*c\s*:\s*Course\s*\)\s*:\s*number/i.test(c), error: "Define function getCount(c: Course): number." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "TypeScript", previewMode: "text", creatorDefault: "Created by Anders Hejlsberg at Microsoft in 2012." },
        [
          {
            title: "Type Annotations & Interfaces",
            ru: "TypeScript variables aur objects ko compile-time type safety deta hai.",
            en: "Define strict object contracts using TypeScript interfaces and primitive type annotations.",
            purpose: "Prevents undefined property bugs before code ever runs.",
            code: "interface Student {\n  name: string;\n  level: number;\n}",
            battlePrompt: "Define interface Student with name: string and level: number.",
            battleHint: "interface Student { name: string; level: number; }",
            battleRules: [{ weight: 100, test: (c) => /interface\s+Student\s*\{[\s\S]*name\s*:\s*string[\s\S]*level\s*:\s*number/.test(c), error: "Include name: string and level: number in interface Student." }]
          },
          {
            title: "Union Types & Generic Functions",
            ru: "Generics (<T>) aur union types (string | number) reusable type-safe utilities banate hain.",
            en: "Build flexible, reusable typed helpers using Generics (<T>) and Union types.",
            purpose: "Preserves exact type inference across data containers and APIs.",
            code: "function wrap<T>(item: T): T[] {\n  return [item];\n}",
            battlePrompt: "Write a generic function wrap<T>(item: T): T[] returning [item].",
            battleHint: "function wrap<T>(item: T): T[] { return [item]; }",
            battleRules: [{ weight: 100, test: (c) => /function\s+wrap\s*<\s*T\s*>/.test(c), error: "Define generic function wrap<T>(...)." }]
          }
        ]
      )
    },

    {
      id: "react",
      name: "React",
      category: "Frontend Web",
      level: "Intermediate",
      creatorShort: "Jordan Walke (2013)",
      desc: "JSX Components, Props, useState Hook, useEffect Lifecycle & Conditional Rendering.",
      creatorDefault: "Created by Jordan Walke at Meta in 2013.",
      niches: defaultNichesForCourse("React", "text"),
      finalExam: {
        bossName: "Virtual DOM Hydra (Final React Exam)",
        prompt: "FINAL GRADUATION TEST: Write a React component Counter() using useState(0) and returning a <button> that updates state.",
        hint: "function Counter() { const [count, setCount] = useState(0); return <button onClick={() => setCount(count + 1)}>{count}</button>; }",
        rules: [
          { weight: 50, test: (c) => /function\s+Counter\s*\([\s\S]*useState\s*\(/i.test(c), error: "Use useState inside function Counter()." },
          { weight: 50, test: (c) => /return[\s\S]*<button/i.test(c), error: "Return a <button> element." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "React", previewMode: "text", creatorDefault: "Created by Jordan Walke at Meta in 2013." },
        [
          {
            title: "Functional Components & JSX Props",
            ru: "React UI ko reusable components aur props mein divide karta hai.",
            en: "Compose declarative UIs from functional components accepting typed props.",
            purpose: "Makes large frontend applications modular and easy to maintain.",
            code: "function Hero({ name }) {\n  return <h1>Welcome {name}</h1>;\n}",
            battlePrompt: "Write a React component Hero({ name }) returning <h1>Welcome {name}</h1>.",
            battleHint: "function Hero({ name }) { return <h1>Welcome {name}</h1>; }",
            battleRules: [{ weight: 100, test: (c) => /function\s+Hero[\s\S]*return[\s\S]*<h1/.test(c), error: "Define function Hero returning <h1>." }]
          },
          {
            title: "Interactive State with useState()",
            ru: "Component ke andar live data badalne ke liye useState hook istemal hota hai.",
            en: "Manage reactive component state and trigger automatic UI re-renders with useState().",
            purpose: "Powers forms, counters, modals, and live search bars.",
            code: "const [xp, setXp] = useState(0);",
            battlePrompt: "Initialize state const [xp, setXp] = useState(0);",
            battleHint: "const [xp, setXp] = useState(0);",
            battleRules: [{ weight: 100, test: (c) => /const\s*\[\s*xp\s*,\s*setXp\s*\]\s*=\s*useState\s*\(\s*0\s*\)/.test(c), error: "Use const [xp, setXp] = useState(0);" }]
          }
        ]
      )
    },

    {
      id: "python",
      name: "Python Core",
      category: "Backend Web",
      level: "Beginner",
      creatorShort: "Guido van Rossum (1991)",
      desc: "Python Syntax, Loops, Functions, Lists & Dictionaries, File I/O & OOP Classes.",
      creatorDefault: "Created by Guido van Rossum in the Netherlands in 1991.",
      niches: defaultNichesForCourse("Python Core", "text"),
      finalExam: {
        bossName: "CPython Basilisk (Final Python Exam)",
        prompt: "FINAL GRADUATION TEST: Define a Python class Student with __init__(self, name) and a method greet(self) returning self.name.",
        hint: "class Student:\n  def __init__(self, name):\n    self.name = name\n  def greet(self):\n    return self.name",
        rules: [
          { weight: 50, test: (c) => /class\s+Student\s*:[\s\S]*def\s+__init__/i.test(c), error: "Define class Student with __init__." },
          { weight: 50, test: (c) => /def\s+greet\s*\(\s*self\s*\)\s*:[\s\S]*return/i.test(c), error: "Define def greet(self): returning self.name." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "Python Core", previewMode: "text", creatorDefault: "Created by Guido van Rossum in the Netherlands in 1991." },
        [
          {
            title: "Python Functions, Indentation & F-Strings",
            ru: "Python clean indentation aur readable f-strings ke zariye fast backend logic likhne deta hai.",
            en: "Write clean, indentation-scoped Python functions and formatted f-strings.",
            purpose: "Powers web backends, automation scripts, and AI pipelines.",
            code: "def greet(user):\n  return f\"Welcome {user}\"",
            battlePrompt: "Write def greet(user): returning f'Welcome {user}'.",
            battleHint: "def greet(user):\n  return f'Welcome {user}'",
            battleRules: [{ weight: 100, test: (c) => /def\s+greet\s*\(\s*user\s*\)\s*:[\s\S]*return/.test(c), error: "Define def greet(user): with return." }]
          },
          {
            title: "Dictionaries, Lists & Comprehensions",
            ru: "Structured JSON-like records store karne ke liye Python dictionaries aur list comprehensions use hoti hain.",
            en: "Store key-value records in dictionaries and transform sequences with list comprehensions.",
            purpose: "Ideal for API payloads, user profiles, and data filtering.",
            code: "student = {\"name\": \"Student\", \"level\": 1}\nprint(student[\"name\"])",
            battlePrompt: "Create a dictionary student with 'name' and print student['name'].",
            battleHint: "student = {'name': 'Student'}\nprint(student['name'])",
            battleRules: [{ weight: 100, test: (c) => /student\s*=\s*\{[\s\S]*print\s*\(/.test(c), error: "Create dictionary student and call print(...)." }]
          }
        ]
      )
    },

    {
      id: "nodejs",
      name: "Node.js & Express",
      category: "Backend Web",
      level: "Intermediate",
      creatorShort: "Ryan Dahl (2009)",
      desc: "HTTP Servers, Express REST Routing, Middleware, JSON Payloads & JWT Auth.",
      creatorDefault: "Created by Ryan Dahl in 2009 on Chrome's V8 engine.",
      niches: defaultNichesForCourse("Node.js & Express", "text"),
      finalExam: {
        bossName: "Event-Loop Leviathan (Final Node.js Exam)",
        prompt: "FINAL GRADUATION TEST: Write an Express POST route app.post('/users', (req, res) => { res.status(201).json({ created: true }); });",
        hint: "app.post('/users', (req, res) => { res.status(201).json({ created: true }); });",
        rules: [
          { weight: 50, test: (c) => /app\.post\s*\(\s*["']\/users["']/i.test(c), error: "Define app.post('/users', ...)." },
          { weight: 50, test: (c) => /res\.status\s*\(\s*201\s*\)[\s\S]*\.json\s*\(/i.test(c), error: "Return res.status(201).json(...)." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "Node.js & Express", previewMode: "text", creatorDefault: "Created by Ryan Dahl in 2009 on Chrome's V8 engine." },
        [
          {
            title: "REST API Routes & JSON Responses",
            ru: "Express server incoming HTTP GET aur POST requests ko handle karke JSON data return karta hai.",
            en: "Define Express REST endpoints that process requests and send structured JSON responses.",
            purpose: "Connects frontend web apps to backend databases.",
            code: "app.get(\"/api/health\", (req, res) => {\n  res.json({ status: \"ok\" });\n});",
            battlePrompt: "Write an Express GET route '/api/health' returning res.json({ status: 'ok' }).",
            battleHint: "app.get('/api/health', (req, res) => res.json({ status: 'ok' }));",
            battleRules: [{ weight: 100, test: (c) => /app\.get\s*\([\s\S]*res\.json/.test(c), error: "Define app.get(...) calling res.json(...)." }]
          }
        ]
      )
    },

    ];

  const coursesPart2 = [
    {
      id: "sql",
      name: "SQL & Databases",
      category: "Backend Web",
      level: "Intermediate",
      creatorShort: "Chamberlin & Boyce (1974)",
      desc: "SELECT Queries, WHERE Filtering, INSERT/UPDATE, INNER JOIN & Aggregations.",
      creatorDefault: "Developed at IBM by Donald Chamberlin and Raymond Boyce in 1974.",
      niches: defaultNichesForCourse("SQL & Databases", "text"),
      finalExam: {
        bossName: "Relational Schema Dragon (Final SQL Exam)",
        prompt: "FINAL GRADUATION TEST: Write a SQL query selecting students.name and courses.title using INNER JOIN on courses.id = students.course_id.",
        hint: "SELECT students.name, courses.title FROM students INNER JOIN courses ON courses.id = students.course_id;",
        rules: [
          { weight: 50, test: (c) => /select[\s\S]+from\s+students/i.test(c), error: "SELECT columns FROM students." },
          { weight: 50, test: (c) => /join\s+courses\s+on/i.test(c), error: "Use JOIN courses ON ..." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "SQL & Databases", previewMode: "text", creatorDefault: "Developed at IBM by Donald Chamberlin and Raymond Boyce in 1974." },
        [
          {
            title: "SELECT, WHERE & ORDER BY Queries",
            ru: "Database tables se specific records nikalne aur sort karne ke liye SELECT aur WHERE use hote hain.",
            en: "Retrieve, filter, and sort relational table records with SELECT, WHERE, and ORDER BY.",
            purpose: "Queries persistent student, order, and product records reliably.",
            code: "SELECT full_name, cnic FROM students WHERE level >= 1;",
            battlePrompt: "Write a SQL query selecting full_name and cnic from students.",
            battleHint: "SELECT full_name, cnic FROM students;",
            battleRules: [{ weight: 100, test: (c) => /select\s+full_name\s*,\s*cnic\s+from\s+students/i.test(c), error: "Write SELECT full_name, cnic FROM students;" }]
          }
        ]
      )
    },

    {
      id: "php",
      name: "PHP",
      category: "Backend Web",
      level: "Intermediate",
      creatorShort: "Rasmus Lerdorf (1994)",
      desc: "PHP Server Scripts, Superglobals ($_POST), Sessions & PDO Database Queries.",
      creatorDefault: "Created by Rasmus Lerdorf in 1994.",
      niches: defaultNichesForCourse("PHP", "text"),
      finalExam: {
        bossName: "Zend Engine Sentinel (Final PHP Exam)",
        prompt: "FINAL GRADUATION TEST: Write a PHP script reading $name = $_POST['name']; and outputting echo htmlspecialchars($name);",
        hint: "<?php $name = $_POST['name']; echo htmlspecialchars($name); ?>",
        rules: [
          { weight: 50, test: (c) => /<\?php[\s\S]*\$_POST/i.test(c), error: "Read from $_POST inside <?php ... ?>." },
          { weight: 50, test: (c) => /echo/i.test(c), error: "Output the result using echo." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "PHP", previewMode: "text", creatorDefault: "Created by Rasmus Lerdorf in 1994." },
        [
          {
            title: "PHP Server Variables & Echo Output",
            ru: "PHP server par HTML aur dynamic responses generate karne ke liye <?php tags use karta hai.",
            en: "Execute server-side PHP logic inside <?php ... ?> tags and stream output with echo.",
            purpose: "Powers server-rendered websites and CMS platforms.",
            code: "<?php\n$course = \"PHP\";\necho $course;\n?>",
            battlePrompt: "Write a PHP block assigning $course and echoing it.",
            battleHint: "<?php $course = 'PHP'; echo $course; ?>",
            battleRules: [{ weight: 100, test: (c) => /<\?php[\s\S]*\$course[\s\S]*echo/i.test(c), error: "Include <?php, $course, and echo." }]
          }
        ]
      )
    },

    {
      id: "python_ai",
      name: "Python for AI & ML",
      category: "AI & Machine Learning",
      level: "Beginner",
      creatorShort: "Travis Oliphant (NumPy, 2005)",
      desc: "NumPy Vectors & Matrices, Pandas DataFrames, Feature Scaling & Scikit-Learn Models.",
      creatorDefault: "Built on Python and Travis Oliphant's NumPy C-accelerated tensor engine.",
      niches: defaultNichesForCourse("Python for AI & ML", "text"),
      finalExam: {
        bossName: "Overfit Hydra (Final AI & ML Exam)",
        prompt: "FINAL GRADUATION TEST: Import LinearRegression from sklearn.linear_model, instantiate model = LinearRegression(), and call model.fit(X, y).",
        hint: "from sklearn.linear_model import LinearRegression\nmodel = LinearRegression()\nmodel.fit(X, y)",
        rules: [
          { weight: 50, test: (c) => /LinearRegression\s*\(/i.test(c), error: "Instantiate LinearRegression()." },
          { weight: 50, test: (c) => /model\.fit\s*\(\s*X\s*,\s*y\s*\)/i.test(c), error: "Call model.fit(X, y)." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "Python for AI & ML", previewMode: "text", creatorDefault: "Built on Python and Travis Oliphant's NumPy engine." },
        [
          {
            title: "NumPy Vectors & Matrix Operations",
            ru: "Machine learning datasets ko fast C-speed arrays mein process karne ke liye NumPy use hota hai.",
            en: "Represent features and weights as vectorized NumPy arrays for high-speed linear algebra.",
            purpose: "Accelerates numerical machine learning computations by orders of magnitude.",
            code: "import numpy as np\nw = np.array([0.5, 1.2])",
            battlePrompt: "Import numpy as np and create w = np.array([0.5, 1.2]).",
            battleHint: "import numpy as np\nw = np.array([0.5, 1.2])",
            battleRules: [{ weight: 100, test: (c) => /import\s+numpy\s+as\s+np[\s\S]*np\.array\s*\(/i.test(c), error: "Import numpy as np and call np.array(...)." }]
          }
        ]
      )
    },

    {
      id: "pytorch",
      name: "PyTorch & Deep Learning",
      category: "AI & Machine Learning",
      level: "Intermediate",
      creatorShort: "Soumith Chintala & Meta AI (2016)",
      desc: "GPU Tensors, Autograd Backpropagation, nn.Linear Layers & Training Loops.",
      creatorDefault: "Created by Soumith Chintala and Meta AI in 2016.",
      niches: defaultNichesForCourse("PyTorch", "text"),
      finalExam: {
        bossName: "Gradient Vanishing Titan (Final PyTorch Exam)",
        prompt: "FINAL GRADUATION TEST: Import torch.nn as nn and create a linear layer layer = nn.Linear(10, 2).",
        hint: "import torch.nn as nn\nlayer = nn.Linear(10, 2)",
        rules: [
          { weight: 50, test: (c) => /import\s+torch\.nn\s+as\s+nn/i.test(c), error: "Import torch.nn as nn." },
          { weight: 50, test: (c) => /nn\.Linear\s*\(\s*10\s*,\s*2\s*\)/i.test(c), error: "Create nn.Linear(10, 2)." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "PyTorch", previewMode: "text", creatorDefault: "Created by Soumith Chintala and Meta AI in 2016." },
        [
          {
            title: "PyTorch Tensors & Autograd Gradients",
            ru: "Deep neural networks train karne ke liye PyTorch tensors aur automatic differentiation use karta hai.",
            en: "Create multi-dimensional PyTorch tensors with requires_grad=True for backpropagation.",
            purpose: "Powers modern LLMs, computer vision, and deep neural networks.",
            code: "import torch\nx = torch.tensor([2.0], requires_grad=True)",
            battlePrompt: "Import torch and create x = torch.tensor([2.0], requires_grad=True).",
            battleHint: "import torch\nx = torch.tensor([2.0], requires_grad=True)",
            battleRules: [{ weight: 100, test: (c) => /import\s+torch[\s\S]*torch\.tensor\s*\(/i.test(c), error: "Import torch and call torch.tensor(...)." }]
          }
        ]
      )
    },

    {
      id: "r_lang",
      name: "R for Data Science",
      category: "AI & Machine Learning",
      level: "Beginner",
      creatorShort: "Ihaka & Gentleman (1993)",
      desc: "Statistical Vectors, Data Frames, Linear Modeling (lm) & Summary Analytics.",
      creatorDefault: "Created by Ross Ihaka and Robert Gentleman in 1993.",
      niches: defaultNichesForCourse("R Data Science", "text"),
      finalExam: {
        bossName: "Bayesian Sphinx (Final R Exam)",
        prompt: "FINAL GRADUATION TEST: Create a vector vals <- c(10, 20, 30) and compute sd(vals) and mean(vals).",
        hint: "vals <- c(10, 20, 30)\nmean(vals)\nsd(vals)",
        rules: [
          { weight: 50, test: (c) => /vals\s*<-\s*c\(/i.test(c), error: "Create vector vals <- c(...)." },
          { weight: 50, test: (c) => /mean\s*\(\s*vals\s*\)/i.test(c), error: "Compute mean(vals)." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "R Data Science", previewMode: "text", creatorDefault: "Created by Ross Ihaka and Robert Gentleman in 1993." },
        [
          {
            title: "Statistical Vectors & Summary Functions",
            ru: "Statistical analysis aur data science ke liye R language built-in vector operations deti hai.",
            en: "Analyze numeric distributions using R vectors and statistical functions like mean().",
            purpose: "Standard language for biostatistics, finance, and academic research.",
            code: "scores <- c(88, 92, 95)\nmean(scores)",
            battlePrompt: "Define scores <- c(88, 92, 95) and call mean(scores).",
            battleHint: "scores <- c(88, 92, 95)\nmean(scores)",
            battleRules: [{ weight: 100, test: (c) => /scores\s*<-\s*c\([\s\S]*mean\s*\(\s*scores\s*\)/i.test(c), error: "Define scores <- c(...) and call mean(scores)." }]
          }
        ]
      )
    },

    {
      id: "mojo",
      name: "Mojo for AI Systems",
      category: "AI & Machine Learning",
      level: "Intermediate",
      creatorShort: "Chris Lattner (2023)",
      desc: "Compiled fn Functions, Structs, SIMD Vectorization & Zero-Overhead AI Kernels.",
      creatorDefault: "Created by Chris Lattner at Modular in 2023.",
      niches: defaultNichesForCourse("Mojo AI", "text"),
      finalExam: {
        bossName: "MLIR Kernel Sovereign (Final Mojo Exam)",
        prompt: "FINAL GRADUATION TEST: Write a compiled Mojo function fn square(x: Int) -> Int: returning x * x.",
        hint: "fn square(x: Int) -> Int:\n  return x * x",
        rules: [
          { weight: 50, test: (c) => /fn\s+square\s*\(\s*x\s*:\s*Int\s*\)\s*->\s*Int\s*:/i.test(c), error: "Define fn square(x: Int) -> Int:." },
          { weight: 50, test: (c) => /return\s+x\s*\*\s*x/i.test(c), error: "Return x * x." }
        ]
      },
      classes: expandTopicsToClasses(
        { name: "Mojo AI", previewMode: "text", creatorDefault: "Created by Chris Lattner at Modular in 2023." },
        [
          {
            title: "Compiled fn Functions & Hardware Speed",
            ru: "Mojo Python jaisi syntax ke saath C++ aur CUDA jaisi hardware performance deta hai.",
            en: "Write strongly-typed fn functions that compile via MLIR directly to SIMD hardware instructions.",
            purpose: "Bridges AI research and high-performance systems engineering.",
            code: "fn main():\n  print(\"Fast AI Kernel\")",
            battlePrompt: "Write fn main(): calling print('Fast AI Kernel').",
            battleHint: "fn main():\n  print('Fast AI Kernel')",
            battleRules: [{ weight: 100, test: (c) => /fn\s+main\s*\(\)\s*:[\s\S]*print\s*\(/i.test(c), error: "Write fn main(): with print(...)." }]
          }
        ]
      )
    }
  ];

  const COURSES = coursesPart1.concat(coursesPart2);

  function getCourseById(id) {
    return COURSES.find((c) => c.id === id) || null;
  }

  window.UQZERA_CURRICULUM = {
    COURSES,
    getCourseById,
    defaultNichesForCourse
  };
})();
