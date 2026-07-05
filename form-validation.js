/**
 * Accessible, progressively-enhanced validation for the commission form.
 * - Relies on native HTML5 constraint validation (required, type=email) as
 *   the source of truth, so the form still works with JS disabled (the
 *   browser's own validation UI takes over).
 * - Adds inline, associated error messages and a polite live region so
 *   screen reader users get the same feedback sighted users see.
 * - Moves focus to the first invalid field on submit, matching the order
 *   a keyboard/screen reader user would expect.
 */
(function () {
  "use strict";

  var form = document.getElementById("commission-form");
  if (!form) return;

  var status = document.getElementById("form-status");

  var fields = [
    {
      input: document.getElementById("full-name"),
      errorEl: document.getElementById("full-name-error"),
      message: "Enter your full name."
    },
    {
      input: document.getElementById("email"),
      errorEl: document.getElementById("email-error"),
      message: function (input) {
        return input.validity.typeMismatch
          ? "Enter an email address in the format name@example.com."
          : "Enter your email address.";
      }
    },
    {
      input: document.getElementById("message"),
      errorEl: document.getElementById("message-error"),
      message: "Add a few details about the project."
    },
    {
      input: document.getElementById("consent"),
      errorEl: document.getElementById("consent-error"),
      message: "Please confirm before sending."
    }
  ];

  var projectTypeError = document.getElementById("project-type-error");
  var projectTypeInputs = form.querySelectorAll('input[name="project-type"]');

  fields.forEach(function (field) {
    if (!field.input) return;
    field.input.addEventListener("blur", function () {
      field.input.setAttribute("data-touched", "true");
      validateField(field);
    });
    field.input.addEventListener("input", function () {
      if (field.input.getAttribute("data-touched") === "true") {
        validateField(field);
      }
    });
  });

  function validateField(field) {
    var input = field.input;
    var valid = input.checkValidity();
    if (valid) {
      field.errorEl.textContent = "";
      input.removeAttribute("aria-invalid");
    } else {
      var msg = typeof field.message === "function" ? field.message(input) : field.message;
      field.errorEl.textContent = msg;
      input.setAttribute("aria-invalid", "true");
    }
    return valid;
  }

  function validateProjectType() {
    var checked = Array.prototype.some.call(projectTypeInputs, function (r) {
      return r.checked;
    });
    projectTypeError.textContent = checked ? "" : "Choose a project type.";
    return checked;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var allValid = true;
    var firstInvalid = null;

    fields.forEach(function (field) {
      if (!field.input) return;
      field.input.setAttribute("data-touched", "true");
      var valid = validateField(field);
      if (!valid) {
        allValid = false;
        firstInvalid = firstInvalid || field.input;
      }
    });

    var projectTypeValid = validateProjectType();
    if (!projectTypeValid) {
      allValid = false;
      firstInvalid = firstInvalid || projectTypeInputs[0];
    }

    if (!allValid) {
      status.className = "form-status form-status--error";
      status.textContent = "There's a problem with the form. Check the highlighted fields below and try again.";
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // No backend is wired up in this template — replace this block with a
    // real fetch()/XHR call to your form endpoint.
    status.className = "form-status form-status--success";
    status.textContent = "Thanks — your enquiry has been sent. I'll reply within a week.";
    status.setAttribute("tabindex", "-1");
    status.focus();
    form.reset();

    fields.forEach(function (field) {
      if (field.input) field.input.removeAttribute("data-touched");
    });
  });
})();
