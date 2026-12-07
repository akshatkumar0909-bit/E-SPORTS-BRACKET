// config.js - EDIT THIS FILE with your own values (see SETUP_GUIDE.md).

// 1) Firebase web app config (Firebase console > Project settings > Your apps > Web app).
//    These values are not secret, but they must be yours.
var FIREBASE_CONFIG = {
  apiKey: "AIzaSyBtvJ5NP9oCTBqNuGbGEFF0NENtnBwRHjo",
  authDomain: "grinders-esports.firebaseapp.com",
  projectId: "grinders-esports",
  storageBucket: "grinders-esports.firebasestorage.app",
  messagingSenderId: "156535145852",
  appId: "1:156535145852:web:016212b7efe806b10410f9",
  measurementId: "G-PD8B54ZV2B"
};

// 2) Only these Google accounts can become HOST (everyone else picks Player or Viewer).
var HOST_EMAILS = ["your.email@gmail.com"];

// 3) Your Discord server invite link (Discord: Server > Invite people > edit link to never expire).
var DISCORD_URL = "https://discord.gg/YOUR_INVITE";

// 4) Test login buttons (Host / Player / Viewer). They show automatically while Firebase is NOT set up
//    (demo mode). Once your keys are pasted, set this to false so only Google sign-in remains.
var DEMO_LOGIN = false;
