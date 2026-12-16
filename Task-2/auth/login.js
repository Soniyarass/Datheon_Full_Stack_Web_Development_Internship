
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("http://127.0.0.1:8000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("currentUser", JSON.stringify(data));
            alert("Login successful!");
            window.location.href = "../index.html";
        } else {
            alert(data.detail || "Invalid email or password");
        }

    } catch (error) {
        alert("Backend connection failed!");
    }
});
