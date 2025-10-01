// ✅ Client-side JS: Form logic, visibility, and submission
function isWorkingDayAndHour() {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const totalMinutes = hour * 60 + minute;
  return day >= 1 && day <= 5 && totalMinutes >= 510 && totalMinutes <= 990;
}

function updateFormVisibility() {
  const form = document.getElementById("requestForm");
  const message = document.getElementById("formClosedMessage");
  if (!form || !message) return;
  form.style.display = isWorkingDayAndHour() ? "block" : "none";
  message.style.display = isWorkingDayAndHour() ? "none" : "block";
}

function changeView(viewId) {
  document.querySelectorAll("main section").forEach(section => {
    section.style.display = section.id === viewId ? "block" : "none";
  });
  document.querySelectorAll("nav ul li a").forEach(link => {
    const hrefView = new URL(link.href).searchParams.get("view");
    link.classList.toggle("active", hrefView === viewId);
  });
  if (viewId === "request") updateFormVisibility();
}

updateFormVisibility();
setInterval(() => {
  const section = document.getElementById("request");
  if (section && section.style.display !== "none") updateFormVisibility();
}, 60000);

window.addEventListener("DOMContentLoaded", () => {
  changeView(new URLSearchParams(window.location.search).get("view") || "home");

  const logo = document.getElementById("homeLogo");
  if (logo) logo.addEventListener("click", () => {
    changeView("home");
    history.replaceState(null, "", "?view=home");
  });

  const otherCheckbox = document.getElementById("otherRequest");
  const otherInput = document.getElementById("otherRequestInput");
  if (otherCheckbox && otherInput) {
    otherCheckbox.addEventListener("change", () => {
      otherInput.style.display = otherCheckbox.checked ? "block" : "none";
      if (!otherCheckbox.checked) otherInput.value = "";
    });
  }

  const form = document.getElementById("requestForm");
  let isSubmitting = false;
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      isSubmitting = true;

      const formData = new FormData(form);
      let requestTypes = Array.from(form.querySelectorAll('input[name="requestType"]:checked')).map(cb => cb.value);

      if (requestTypes.includes("Others")) {
        const otherText = formData.get("otherRequestDetail")?.trim();
        if (!otherText) {
          alert("Please specify your 'Others' request.");
          isSubmitting = false;
          return;
        }
        requestTypes[requestTypes.indexOf("Others")] = `Others: ${otherText}`;
      }

      if (requestTypes.length === 0) {
        alert("Please select at least one type of request.");
        isSubmitting = false;
        return;
      }

      const params = new URLSearchParams({
        studentName: formData.get("studentName"),
        studentNo: formData.get("studentNo"),
        email: formData.get("email"),
        program: formData.get("program"),
        block: formData.get("block"),
        semester: formData.get("semester"),
        year: formData.get("year"),
        requestType: requestTypes.join(", ")
      });

      const submitBtn = document.getElementById("submitButton");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";
      }

      fetch("https://script.google.com/macros/s/AKfycbzKYCP73RLjRedXh7v9UcZ2eO3L1fmdBshDtlijcRxwb4UeL-WbpbaVxP9BXF4BBzW_/exec?" + params.toString())
        .then(response => response.json())
        .then(data => {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Request";
          }

          if (data.result === "duplicate") {
            alert("Duplicate request detected. You already submitted this request recently.");
            return;
          }

          if (data.result === "success") {
            alert("Request submitted successfully!");
            form.reset();
            if (otherInput) otherInput.style.display = "none";
            changeView("home");
            history.replaceState(null, "", "?view=home");
          } else {
            alert("Submission failed: " + data.message);
          }
        })
        .catch(error => {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Request";
          }
          console.error("Error:", error);
          alert("An error occurred. Please try again later.");
        });
    });
  }
});
