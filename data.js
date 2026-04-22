//data.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "XXXXXXXX",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const msg = document.getElementById("message");

function show(text,color="black"){
    msg.innerText = text;
    msg.style.color = color;
}

function emailValue(){
    return document.getElementById("email").value.trim();
}

function passValue(){
    return document.getElementById("password").value.trim();
}

window.register = async function(){
    try{
        const user = await createUserWithEmailAndPassword(
            auth,
            emailValue(),
            passValue()
        );

        await sendEmailVerification(user.user);
        show("Registered! Verification email sent ✅","green");

    }catch(error){
        show(error.message,"red");
    }
};

window.login = async function(){
    try{
        const user = await signInWithEmailAndPassword(
            auth,
            emailValue(),
            passValue()
        );

        if(user.user.emailVerified){
            show("Login successful ✅","green");

            setTimeout(()=>{
                window.location.href = "index.html";
            },1000);
        }else{
            show("Please verify your email first 📩","orange");
        }

    }catch(error){
        show(error.message,"red");
    }
};

window.resendVerification = async function(){
    try{
        const user = await signInWithEmailAndPassword(
            auth,
            emailValue(),
            passValue()
        );

        await sendEmailVerification(user.user);
        show("Verification email resent 📩","green");

    }catch(error){
        show(error.message,"red");
    }
};