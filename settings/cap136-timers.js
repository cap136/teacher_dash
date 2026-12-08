/* MY TIMER PRESETS (cap136)
   Made with Teacher Dash Visuals Studio on 12/8/2026.
   Change them in Visuals Studio (hubs/timers/). */

window.TD_TIMERS = [
 {
  "id": "s-left",
  "name": "Time left in this activity",
  "emoji": "⏳",
  "source": "manual",
  "style": "tokens",
  "opts": {
   "face": "fit",
   "tokKind": "pic",
   "tokMode": "each",
   "tokMin": 0.5,
   "token": "❤️"
  },
  "min": 2.5
 },
 {
  "id": "s-day",
  "name": "Our day wheel",
  "emoji": "🎡",
  "source": "routine",
  "style": "pie",
  "opts": {
   "pics": true,
   "digits": false,
   "textFont": "block"
  },
  "min": 5,
  "steps": [
   {
    "what": "Step 1",
    "pic": "1️⃣",
    "min": 2
   },
   {
    "what": "Step 2",
    "pic": "2️⃣",
    "min": 2
   }
  ]
 },
 {
  "id": "s-next3",
  "name": "Next 3 activities",
  "emoji": "📏",
  "source": "day",
  "style": "timeline",
  "opts": {
   "count": "3",
   "names": true
  }
 },
 {
  "id": "s-ftday",
  "name": "First, then (by the clock)",
  "emoji": "1️⃣",
  "source": "day",
  "style": "firstthen",
  "opts": {
   "textSize": 1.4,
   "ftTimer": "ring",
   "ftWhere": "card"
  }
 },
 {
  "id": "s-5",
  "name": "5-minute timer",
  "emoji": "🔴",
  "source": "manual",
  "min": 5,
  "label": "Timer",
  "pic": "⏱️",
  "style": "wedge",
  "opts": {
   "face": "60",
   "warn": 1
  }
 },
 {
  "id": "s-work",
  "name": "Work, then break",
  "emoji": "✏️",
  "source": "manual",
  "min": 10,
  "label": "Work",
  "pic": "https://static.arasaac.org/pictograms/22147/22147_300.png",
  "then": {
   "what": "Break",
   "pic": "https://static.arasaac.org/pictograms/27339/27339_300.png"
  },
  "style": "firstthen",
  "opts": {
   "ftTimer": "ring",
   "bg": "soft",
   "size": 0.8,
   "speak": true
  }
 },
 {
  "id": "s-clean",
  "name": "Clean up",
  "emoji": "🧹",
  "source": "manual",
  "min": 3,
  "label": "Clean up",
  "pic": "🧹",
  "style": "jar",
  "opts": {
   "color": "#1e88e5"
  }
 },
 {
  "id": "s-stars",
  "name": "Earn 5 stars",
  "emoji": "⭐",
  "source": "manual",
  "min": 10,
  "label": "Work time",
  "pic": "✏️",
  "style": "tokens",
  "opts": {
   "tokens": 5,
   "token": "⭐"
  }
 },
 {
  "id": "s-big",
  "name": "Big countdown",
  "emoji": "🔢",
  "source": "manual",
  "min": 2,
  "label": "Line up",
  "pic": "🚶",
  "style": "digital",
  "opts": {
   "color": "#1d1626"
  }
 },
 {
  "id": "s-batt",
  "name": "Battery break",
  "emoji": "🔋",
  "source": "manual",
  "min": 5,
  "label": "Break",
  "pic": "🧸",
  "style": "battery",
  "opts": {
   "cells": 5,
   "color": "#2bb673"
  }
 },
 {
  "id": "s-hands",
  "name": "Wash hands",
  "emoji": "🧼",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Wet hands",
    "pic": "💧",
    "min": 0.5
   },
   {
    "what": "Soap",
    "pic": "🧼",
    "min": 0.5
   },
   {
    "what": "Scrub",
    "pic": "🙌",
    "min": 0.5
   },
   {
    "what": "Rinse",
    "pic": "🚰",
    "min": 0.5
   },
   {
    "what": "Dry",
    "pic": "🧻",
    "min": 0.5
   }
  ],
  "opts": {
   "autoNext": true,
   "speak": true,
   "names": true
  }
 },
 {
  "id": "s-arrive",
  "name": "Morning arrival",
  "emoji": "🎒",
  "source": "routine",
  "style": "steps",
  "steps": [
   {
    "what": "Hang up backpack",
    "pic": "🎒",
    "min": 2
   },
   {
    "what": "Wash hands",
    "pic": "🧼",
    "min": 2
   },
   {
    "what": "Breakfast",
    "pic": "🥣",
    "min": 10
   },
   {
    "what": "Morning work",
    "pic": "✏️",
    "min": 10
   }
  ],
  "opts": {
   "autoNext": false,
   "names": true
  }
 }
];
