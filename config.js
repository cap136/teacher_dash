/* =====================================================================
   TEACHER DASH SETTINGS
   This is the only file you need to change to make Teacher Dash yours.

   How to edit it on GitHub:
     1. Click config.js in your repository, then the pencil (Edit) button.
     2. Change the words between the "quote marks". Keep the quote marks
        and the commas at the ends of lines.
     3. Click "Commit changes". Your site updates in about a minute.

   Easier option: open your Teacher Dash, go to the "Set up" tab, fill in
   the boxes, and click "Download my config.js". Then upload that file to
   your repository (Add file > Upload files) to replace this one.
   ===================================================================== */

window.TEACHER_DASH = {

  /* ---------- About you ---------- */
  teacherName: "Ms. P",                  // how the greeting says your name
  school: "Your School Name",
  room: "Room 101",
  tagline: "Everything for my classroom in one place.",
  accentColor: "#5b3c88",                // header color (any color code)

  /* ---------- Your daily schedule (Today tab, Screens and home notes) ----------
     Use 24-hour times "HH:MM" so the dash can highlight what's happening now.
     "pic" is an emoji or a picture link. Easiest: on the Today tab click Edit on the schedule, tap a
     picture box (or "Add pictures for me"), Save, then Settings → Download my config.js. */
  schedule: [
    { start: "08:00", end: "08:30", what: "Morning meeting", pic: "🌅" },
    { start: "08:30", end: "09:15", what: "Reading centers", pic: "📖" },
    { start: "09:15", end: "10:00", what: "Math", pic: "🔢" },
    { start: "10:00", end: "10:20", what: "Sensory break", pic: "🧘" },
    { start: "10:20", end: "11:00", what: "Social skills (PATHS)", pic: "🌈" },
    { start: "11:00", end: "11:45", what: "Lunch and recess", pic: "🍽️" },
    { start: "11:45", end: "12:30", what: "Life skills", pic: "🧼" },
    { start: "12:30", end: "13:15", what: "Specials", pic: "🎨" },
    { start: "13:15", end: "14:00", what: "Independent work and IEP data", pic: "✏️" },
    { start: "14:00", end: "14:30", what: "Pack up and dismissal", pic: "🎒" }
  ],

  /* ---------- Your tools (the hubs folder) ----------
     "areas" are ABLLS-R area letters the tool helps with. The Find tab uses
     them (and the "keywords") to match tools to a student's needs.
     Set show: false to hide a tool you don't use. */
  tools: [
    { name: "Screens", emoji: "📺", url: "hubs/screens/index.html", show: true,
      about: "Your class display for the board: visual schedule, now and next, timers, First-Then, voice level, name picker. Press Present for full screen.",
      areas: ["A","M","N"], keywords: "screen projector board display visual schedule timer first then now next transitions voice level name picker classroomscreen" },
    { name: "made4u", emoji: "🖨️", url: "hubs/made4u/index.html", show: true,
      about: "One activity in, every learner's version out. Print or play adapted worksheets by profile.",
      areas: ["B","C","G","Q","R","S","T","Z"], keywords: "worksheet print adapt colors shapes counting matching sorting letters words play" },
    { name: "IEP Goal Bank", emoji: "🎯", url: "hubs/iep-goal-bank/index.html", show: true,
      about: "Search, individualize and print IEP goals and objectives, with ABLLS-R levels and student scores.",
      areas: ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","Q","R","S","T","U","V","W","X","Y","Z"], keywords: "iep goal objective baseline ablls present levels" },
    { name: "PATHS Extended", emoji: "🌈", url: "hubs/paths-extended/index.html", show: true,
      about: "Games, Stand or Sit, worksheets and cue cards for PATHS Units 1 to 10.",
      areas: ["L","K","M","A"], keywords: "social emotional feelings sel paths calm friendship problem solving" },
    { name: "Brain Games", emoji: "🧠", url: "hubs/brain-games/index.html", show: true,
      about: "Relaxed and Regulated games for kids and for staff training.",
      areas: ["A","L","M","Y"], keywords: "regulation calm brain break sensory staff pd movement" },
    { name: "Resource Library", emoji: "📚", url: "hubs/resources/index.html", show: true,
      about: "Ohio Standards Resource Library: 2,000+ worksheets, lessons and sites. Search by grade band, subject, source or standard.",
      areas: [], keywords: "resources library worksheets lessons ohio standards extended sel reading math science social studies" },

    /* ---- Regulation tools ---- */
    { name: "Calm Tools Library", emoji: "🌿", url: "https://script.google.com/macros/s/AKfycbzZZV_ikj0O-wJh2uFeHhC5ypGPpm23FVecrwEhuSSK0cB_cpV7ok9Y9dUhBteTQVXwNw/exec", show: true,
      about: "Calming sites and kid videos sorted by 5 regulation strategies, with student profile boards (staff PIN to exit).",
      areas: ["A","L","M"], keywords: "regulation calm calming breathing coping strategies meta-moment reframing attention shifting mindful videos student board feelings" },

    /* ---- Visual tools ---- */
    { name: "Visual Tools", emoji: "🧰", url: "https://script.google.com/macros/s/AKfycbyChUn4lQNhuv_SoJLjWQxbQeZmlU6p53ubKAKnY_EOnApoiUyyZixl15Qpl_sNUAof/exec", show: true,
      about: "One-tap visual timer, First-Then, visual schedule, token and choice boards, calm-down choices, feelings check-in, break/help cards and voice level.",
      areas: ["A","F","M","N"], keywords: "visual timer first then schedule token board choice board reinforcer calm down feelings break help wait voice level transitions" },
    { name: "Reinforcer Library", emoji: "🎁", url: "https://script.google.com/macros/s/AKfycbwMv0vCfO109zUaYqOedT0-D30AjibSi6GSxlGGnFQDLHz4k0G3sw4TttR6Xn2BNnBzsQ/exec", show: true,
      about: "Visual Supports & Reinforcers Library: reinforcers, tokens, interest ideas, preference tips and printable boards.",
      areas: ["A","F"], keywords: "reinforcers rewards tokens preference interests printable boards first then choice menu" },

    /* ---- Lesson planning ---- */
    { name: "Lesson Planner", emoji: "📝", url: "https://script.google.com/macros/s/AKfycbx6l0ShkhO00UWZuDZUixnfIMewYk8pM9H4hXGtlWllU5CT5Zl0dHGprzp3AlprFdMK/exec", show: true,
      about: "Lesson Plan Library: plan board, linked resources, standards map and Print day (one merged PDF).",
      areas: [], keywords: "lesson plan planning standards holidays print day unit" },

    /* ---- Staff and families ---- */
    { name: "I.S. Dash", emoji: "🗂️", url: "https://script.google.com/macros/s/AKfycbwetPt4rdL15xGOKmP0JMszQka_NjK4Guxvzh2CYdvVbQv5gPZQ7IPpTZCvCrwZg4UTDg/exec", show: true,
      about: "Staff home notes (assign, staff fill in, you approve, emailed home), staff tasks and contact log. Staff sign in with their PIN.",
      areas: [], keywords: "home notes staff tasks families parents contact log email" }
  ],

  /* ---------- Home notes (the Home notes tab) ----------
     appUrl: a button to another home notes app (leave "" for none).
     Change the lists to match your room. signOff is the last line of every note. */
  homeNotes: {
    appName: "I.S. Dash home notes",
    appUrl: "https://script.google.com/macros/s/AKfycbwetPt4rdL15xGOKmP0JMszQka_NjK4Guxvzh2CYdvVbQv5gPZQ7IPpTZCvCrwZg4UTDg/exec",
    signOff: "",
    ratings: ["Followed directions", "Did my work", "Was kind to friends", "Used my calm-down tools"],
    needs: ["Change of clothes", "Snack", "Water bottle", "Diapers or pull-ups", "Wipes", "Signed paper", "Library book", "Headphones"],
    phrases: ["Ask me about", "I worked hard on", "I'm proud of", "I had a great time at", "Tomorrow we will", "Please practice"]
  },

  /* ---------- Your Resource Directory sheet ----------
     In Google Sheets: File > Share > Publish to web > pick the sheet > CSV > Publish.
     Paste the link here. The sheet needs columns: Name, Type, Topic, Description, Link
     (the Ohio Standards Resource Library columns work too). A sheet shared as
     "Anyone with the link can view" also works with a .../gviz/tq?tqx=out:csv&sheet=TabName link.
     Leave it as "" if you don't have one yet. */
  resourceSheetCsv: "https://docs.google.com/spreadsheets/d/1AkPyujYVgRqOp8MqVjZCkBUxaxBnh9hSMSszJaVN3w4/gviz/tq?tqx=out:csv&headers=1&sheet=All%20Resources",
  resourceLibraryName: "Ohio Standards Resource Library",

  /* ---------- School links (the Links tab) ----------
     Add as many groups and links as you like. "areas" and "keywords" are
     optional; add them if you want a link to show up on the Find tab. */
  linkGroups: [
    { title: "School", links: [
      { name: "School website", url: "https://example.com", emoji: "🏫" },
      { name: "Staff calendar", url: "https://calendar.google.com", emoji: "📅" },
      { name: "Attendance", url: "https://example.com", emoji: "✅" }
    ]},
    { title: "Planning and data", links: [
      { name: "Google Drive", url: "https://drive.google.com", emoji: "📁" },
      { name: "Lesson plans", url: "https://docs.google.com", emoji: "📝" },
      { name: "IEP data sheets", url: "https://sheets.google.com", emoji: "📊", keywords: "data iep tracking" }
    ]},
    { title: "For students", links: [
      { name: "Visual timer", url: "https://www.online-stopwatch.com/", emoji: "⏱️", areas: ["N","M"], keywords: "timer transitions" },
      { name: "Read-aloud stories", url: "https://www.storylineonline.net/", emoji: "📖", areas: ["Q","C"], keywords: "reading listening stories" }
    ]}
  ],

  /* Which items show as big buttons on the Today tab (tool or link names). */
  pinned: ["Screens", "made4u", "IEP Goal Bank", "Lesson Planner", "Resource Library", "Calm Tools Library", "Visual Tools", "I.S. Dash", "Brain Games", "PATHS Extended"]
};
