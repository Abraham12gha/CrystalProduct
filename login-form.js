const switchButtons = document.querySelectorAll(".switcher button");
      const panelMap = {
        login: document.getElementById("login-panel"),
        signup: document.getElementById("signup-panel"),
      };
      const deckPanel = document.getElementById("deck-panel");

      function setMode(mode) {
        switchButtons.forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.mode === mode);
        });

        Object.entries(panelMap).forEach(([key, panel]) => {
          panel.classList.toggle("active", key === mode);
        });

        deckPanel.classList.toggle("active", mode === "login");
      }

      switchButtons.forEach((button) => {
        button.addEventListener("click", () => setMode(button.dataset.mode));
      });

      document.querySelectorAll('[data-mode="login"]').forEach((el) => {
        el.addEventListener("click", () => setMode("login"));
      });

  
      window.addEventListener("DOMContentLoaded", () => {
        document.body.style.opacity = "0";
        requestAnimationFrame(() => {
          document.body.style.transition = "opacity 0.6s ease";
          document.body.style.opacity = "1";
        });
      });

























function signupUser(e) {
    e.preventDefault();
    let name = document.getElementById("signup-name").value.trim();
    let email = document.getElementById("signup-email").value.trim();
    let password = document.getElementById("signup-password").value.trim();

    if (name && email && password) {
        let user = { name, email, password };


        let users = JSON.parse(localStorage.getItem("users")) || [];


        users.push(user);

        localStorage.setItem("users", JSON.stringify(users));

        alert("Signup successful");
        document.getElementById("signlyup-form").reset();
        window.location.href = "home.html";
        return true;
    } else {
        alert("Please fill in all fields");
        return false;
    }
}











function loginInvalidError(e) {
    e.preventDefault(); 

    let email = document.getElementById("login-email").value.trim();
    let password = document.getElementById("login-password").value.trim();
    let errorMessage = document.getElementById("error-message");
    let emptyMessage = document.getElementById("empty-message");

    errorMessage.style.display = "none";
    emptyMessage.style.display = "none";

    if (email.length === 0 && password.length === 0) {
        emptyMessage.style.display = "block";
        emptyMessage.innerText = "Please enter your email and password first";
        return false;
    }
    if (email.length === 0) {
        emptyMessage.style.display = "block";
        emptyMessage.innerText = "Please enter your email first";
        return false;
    }
    if (password.length === 0) {
        emptyMessage.style.display = "block";
        emptyMessage.innerText = "Please enter your password first";
        return false;
    }

  
    let users = JSON.parse(localStorage.getItem("users")) || [];

  
    let validUser = users.find(user => user.email === email && user.password === password);

    if (validUser) {
        alert("Login successfully, Welcome " + validUser.name + "!");
        window.location.href = "home.html";
        return true;
    } else {
        errorMessage.style.display = "block";
        return false;
    }
}



    window.addEventListener("load", function() {
      document.getElementById("loader").style.display = "none";
      document.getElementById("content").style.display = "block";
    });
