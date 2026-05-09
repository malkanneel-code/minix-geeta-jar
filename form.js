document.addEventListener("DOMContentLoaded", function () {
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const submitBtn = loginForm.querySelector(".submit-btn");
      const originalBtnText = submitBtn.innerHTML;

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const number = document.getElementById("number").value.trim();

      // Basic validation
      if (!name || !email || !number) {
        showToast("Please fill in all fields!", "error");
        return;
      }

      // Email validation
      if (!isValidEmail(email)) {
        showToast("Please enter a valid email address!", "error");
        return;
      }

      // Phone validation (basic)
      if (number.length < 10) {
        showToast("Please enter a valid phone number!", "error");
        return;
      }

      // Show loading state
      submitBtn.classList.add("btn-loading");
      submitBtn.innerHTML = "Sending...";
      submitBtn.disabled = true;

      // Prepare data for Google Sheets
      const userData = {
        name: name,
        email: email,
        number: number,
        loginTime: new Date().toISOString(),
      };

      try {
        // Send data to Google Sheets via SheetDB
        const response = await fetch(SHEETDB_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify([userData]),
        });

        if (response.ok) {
          // Also save to localStorage as backup
          localStorage.setItem("animeworld_user", JSON.stringify(userData));

          // Show success message
          showToast(
            `Welcome, ${name}! Data saved to Google Sheets!`,
            "success",
          );

          // Reset form
          loginForm.reset();

          // Redirect to home after 2 seconds
          setTimeout(() => {
            window.location.href = "index.html";
          }, 2000);
        } else {
          throw new Error("Failed to save data");
        }
      } catch (error) {
        console.error("Error:", error);
        showToast("Error saving data. Please try again!", "error");

        // Restore button
        submitBtn.classList.remove("btn-loading");
        submitBtn.innerHTML = originalBtnText;
        submitBtn.disabled = false;
      }
    });

    // Reset button handler
    const resetBtn = loginForm.querySelector(".reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        showToast("Form cleared!", "info");
      });
    }
  }
});

// Email validation function
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Toast notification function
function showToast(message, type = "info") {
  // Remove existing toast if any
  const existingToast = document.querySelector(".toast");
  if (existingToast) {
    existingToast.remove();
  }

  // Create toast element
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const icons = {
    success: "✓",
    error: "✕",
    info: "ℹ",
  };

  toast.innerHTML = `<span>${icons[type] || "ℹ"}</span> ${message}`;
  toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#3b82f6"};
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        font-family: 'Segoe UI', sans-serif;
    `;

  // Add animation styles
  const style = document.createElement("style");
  style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
  document.head.appendChild(style);
  document.body.appendChild(toast);

  // Auto remove after 3 seconds
  setTimeout(() => {
    toast.style.animation = "slideIn 0.3s ease-out reverse";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Export to global scope
window.showToast = showToast;
