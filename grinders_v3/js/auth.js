// auth.js - Google sign-in (Firebase Authentication) and roles.
// Host   = Google account listed in HOST_EMAILS (config.js) with a verified email.
// Player / Viewer = chosen once after the first Google sign-in (remembered per Google account).
// NOTE: roles are checked in the browser. For real enforcement, move them to Firestore security rules.

function firebaseReady() {
  return typeof firebase !== 'undefined' && FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey.indexOf('PASTE') < 0;
}
function isHostEmail(email) {
  return HOST_EMAILS.some(function (e) { return e.toLowerCase() === String(email || '').toLowerCase(); });
}
function readRoles() { try { return JSON.parse(localStorage.getItem('eb_roles')) || {}; } catch (e) { return {}; } }
function saveRole(uid, role) { var r = readRoles(); r[uid] = role; try { localStorage.setItem('eb_roles', JSON.stringify(r)); } catch (e) {} }
function setSession(u, role) {
  var old = null; try { old = JSON.parse(localStorage.getItem('eb_session')); } catch (e) {}
  var s = { user: u.name, email: u.email, photo: u.photo, uid: u.uid, role: role, followedTeamId: old && old.uid === u.uid ? old.followedTeamId : null };
  try { localStorage.setItem('eb_session', JSON.stringify(s)); } catch (e) {}
}
function signOutAll() {
  try { if (firebaseReady()) firebase.auth().signOut(); } catch (e) {}
  try { localStorage.removeItem('eb_session'); } catch (e) {}
}

function initAuth(onChange) {
  var pending = null, fresh = false;

  function afterLogin(u) {
    if (isHostEmail(u.email) && u.verified) {            // approved host
      setSession(u, 'host'); done(u, 'host'); return;
    }
    var saved = readRoles()[u.uid];
    if (saved && saved !== 'host') { setSession(u, saved); done(u, saved); return; }
    pending = u;                                          // first time: ask for a role
    $('#g-btn').classList.add('hide'); $('#roleStep').classList.remove('hide');
  }
  function done(u, role) {
    $('#roleStep').classList.add('hide'); $('#g-btn').classList.remove('hide');
    if (fresh) toast('Welcome, ' + u.name + '! Signed in as ' + role + '.');
    fresh = false; onChange();
  }

  $('#g-btn').onclick = function () {
    if (!firebaseReady()) { $('#g-note').classList.remove('hide'); toast('Google sign-in is not set up yet. See SETUP_GUIDE.md'); return; }
    fresh = true;
    firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function (err) {
      fresh = false;
      toast(err && err.code === 'auth/popup-closed-by-user' ? 'Sign-in cancelled.' : 'Google sign-in failed: ' + ((err && err.code) || 'unknown error'));
    });
  };
  $$('#roleStep [data-pick]').forEach(function (b) {
    b.onclick = function () {
      if (!pending) return;
      saveRole(pending.uid, b.dataset.pick); setSession(pending, b.dataset.pick);
      var u = pending; pending = null; fresh = true; done(u, b.dataset.pick);
    };
  });

  if (firebaseReady()) {
    firebase.initializeApp(FIREBASE_CONFIG);
    firebase.auth().onAuthStateChanged(function (fu) {
      if (fu) {
        afterLogin({ uid: fu.uid, name: fu.displayName || String(fu.email).split('@')[0], email: fu.email, photo: fu.photoURL || '', verified: fu.emailVerified });
      } else {
        var s = null; try { s = JSON.parse(localStorage.getItem('eb_session')); } catch (e) {}
        if (s && String(s.uid).indexOf('dev-') !== 0) { localStorage.removeItem('eb_session'); onChange(); }
      }
    });
  } else {
    $('#g-note').classList.remove('hide');
  }

  if (DEMO_LOGIN || !firebaseReady()) {                                       // developer test login (config.js: DEMO_LOGIN = true)
    $('#devBox').classList.remove('hide');
    $$('#devBox [data-dev]').forEach(function (b) {
      b.onclick = function () {
        var role = b.dataset.dev, u = { uid: 'dev-' + role, name: 'Dev ' + role, email: 'dev-' + role + '@example.com', photo: '' };
        setSession(u, role); fresh = true; done(u, role);
      };
    });
  }
}
