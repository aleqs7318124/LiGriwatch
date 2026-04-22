//login.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js";

/* Firebase Config */
const firebaseConfig = {
  apiKey: "AIzaSyBHE2gE6F8XcA7NrebWc-n1CQ-R7ovvwnQ",
  authDomain: "ligriwatches.firebaseapp.com",
  projectId: "ligriwatches",
  storageBucket: "ligriwatches.firebasestorage.app",
  messagingSenderId: "475904325154",
  appId: "1:475904325154:web:f7a8f3c243c9939397bc7b"
};

/* Initialize Firebase */
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

/* Elements */
const msg = document.getElementById("message");

function show(text, color = "black") {
  msg.innerText = text;
  msg.style.color = color;
}

function emailValue() {
  return document.getElementById("email").value.trim();
}

function passValue() {
  return document.getElementById("password").value.trim();
}

/* Register */
window.register = async function () {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      emailValue(),
      passValue()
    );

    await sendEmailVerification(userCredential.user);

    show("Verification email sent 📩 Check your inbox", "green");

    await signOut(auth);

  } catch (error) {
    show(error.message, "red");
  }
};

/* Login */
window.login = async function () {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      emailValue(),
      passValue()
    );

    await userCredential.user.reload();

    if (userCredential.user.emailVerified) {
      show("Login successful ✅", "green");

      setTimeout(() => {
        window.location.href = "index.html";
      }, 1000);

    } else {
      show("Please verify your email first 📩", "orange");
      await signOut(auth);
    }

  } catch (error) {
    show(error.message, "red");
  }
};

/* Resend Verification */
window.resendVerification = async function () {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      emailValue(),
      passValue()
    );

    await sendEmailVerification(userCredential.user);

    show("Verification email resent 📩", "green");

    await signOut(auth);

  } catch (error) {
    show(error.message, "red");
  }
};