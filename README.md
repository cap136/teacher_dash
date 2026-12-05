# Teacher Dash

A free classroom control panel any teacher can copy and make their own. No coding needed.

**What's inside**

- **Today**: a greeting, your daily schedule (highlights what's happening now), a timer, a to-do list, a sticky note, and big buttons for the things you use most.
- **Students**: a profile for each student. Type ABLLS-R area scores (%) or just pick a level for each area (Priority, Emerging, Developing, Strength). Add other test scores too.
- **Find for a student**: pick a student, type what you need ("counting", "colors", "feelings"), and Teacher Dash matches made4u worksheets at the right level, IEP goal levels, and your own tools and links.
- **My tools**: everything in the `hubs` folder (see below).
- **School links**: your everyday websites, in groups.
- **Set up**: fill in boxes to personalize everything, then download your settings file.

Student profiles, to-dos and notes are saved only in your own web browser. They are never uploaded to GitHub.

## Set up your own copy (about 10 minutes)

1. Sign in or sign up (free) at [github.com](https://github.com).
2. At the top of this page, click the green **Use this template** button, then **Create a new repository**.
3. Name it `teacher-dash`, choose **Public**, and click **Create repository**.
4. In your new repository, click **Settings**, then **Pages** (left side). Under **Branch**, choose `main` and `/ (root)`, then click **Save**.
5. Wait a minute and refresh. GitHub shows your web address, like `https://yourname.github.io/teacher-dash/`. Bookmark it.
6. Open your dash, go to the **Set up** tab, fill in your name, school, schedule and links, and click **Download my config.js**.
7. Back in your repository, click **Add file → Upload files**, drop in the `config.js` you downloaded, and click **Commit changes**. Your dash updates in about a minute.

Prefer to type? Click `config.js` in your repository, click the pencil, change the words inside the "quote marks", and click **Commit changes**.

## The hubs folder

| Folder | What it is |
| --- | --- |
| `hubs/made4u` | Adapted K-2 worksheets printed (or played) in every learner's version at once |
| `hubs/iep-goal-bank` | Searchable, printable IEP goals and objectives with ABLLS-R levels and student scores |
| `hubs/paths-extended` | Games, worksheets and cue cards for PATHS Units 1 to 10 |
| `hubs/brain-games` | Relaxed & Regulated games for kids and staff |
| `hubs/resources` | A resource library that reads from your own Google Sheet |

**Resource library sheet:** make a Google Sheet with the columns `Name, Type, Topic, Description, Link`. Then File → Share → Publish to web → CSV → Publish, and paste the link into `resourceSheetCsv` in `config.js`.

**Add your own hub:** upload a folder into `hubs`, then add a line for it under `tools` in `config.js`.

## Tips

- Use the **Back up** button on the Set up tab to move students and notes to another computer.
- "Send to your other tools" on a student copies them into made4u and the IEP Goal Bank, because they all live on the same site.
- Use initials instead of full names if you share a computer.
