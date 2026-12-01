document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form");
  if (!form) return;

  const feedbackBox = document.createElement("div");
  feedbackBox.id = "feedback-formulario";
  feedbackBox.setAttribute("role", "status");
  feedbackBox.setAttribute("aria-live", "polite");
  feedbackBox.style.marginTop = "12px";
  feedbackBox.style.padding = "10px 14px";
  feedbackBox.style.borderRadius = "8px";
  feedbackBox.style.fontSize = "0.95rem";
  feedbackBox.style.display = "none";

  const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
  if (submitBtn && submitBtn.parentNode) {
    submitBtn.parentNode.insertAdjacentElement("afterend", feedbackBox);
  } else {
    form.appendChild(feedbackBox);
  }

  const fields = Array.from(form.querySelectorAll("input, select, textarea"));

  fields.forEach((field) => {
    const identifier = `${field.id || ""} ${field.name || ""} ${field.placeholder || ""}`.toLowerCase();

    if (identifier.includes("telefone") || identifier.includes("fone") || identifier.includes("celular") || identifier.includes("whatsapp")) {
      field.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\D/g, "").slice(0, 11);
        if (value.length > 6) {
          value = value.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3");
        } else if (value.length > 2) {
          value = value.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
        } else if (value.length > 0) {
          value = value.replace(/^(\d*)/, "($1");
        }
        e.target.value = value;
      });
    }

    if (identifier.includes("cpf")) {
      field.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\D/g, "").slice(0, 11);
        value = value
          .replace(/(\d{3})(\d)/, "$1.$2")
          .replace(/(\d{3})(\d)/, "$1.$2")
          .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
        e.target.value = value;
      });
    }

    if (identifier.includes("cep")) {
      field.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\D/g, "").slice(0, 8);
        value = value.replace(/^(\d{5})(\d)/, "$1-$2");
        e.target.value = value;
      });
    }

    field.addEventListener("input", () => {
      clearFieldError(field);
    });
    field.addEventListener("change", () => {
      clearFieldError(field);
    });
  });

  function setFieldError(field, message) {
    field.style.borderColor = "#dc2626";
    field.setAttribute("aria-invalid", "true");

    let errorText = field.parentElement?.querySelector(".campo-erro");
    if (!errorText) {
      errorText = document.createElement("small");
      errorText.className = "campo-erro";
      errorText.style.color = "#dc2626";
      errorText.style.display = "block";
      errorText.style.marginTop = "4px";
      errorText.style.fontSize = "0.82rem";
      field.insertAdjacentElement("afterend", errorText);
    }
    errorText.textContent = message;
  }

  function clearFieldError(field) {
    field.style.borderColor = "";
    field.removeAttribute("aria-invalid");
    const errorText = field.parentElement?.querySelector(".campo-erro");
    if (errorText) {
      errorText.remove();
    }
  }

  function showFeedback(type, message) {
    feedbackBox.style.display = "block";
    if (type === "error") {
      feedbackBox.style.backgroundColor = "#fef2f2";
      feedbackBox.style.color = "#991b1b";
      feedbackBox.style.border = "1px solid #fecaca";
    } else {
      feedbackBox.style.backgroundColor = "#f0fdf4";
      feedbackBox.style.color = "#166534";
      feedbackBox.style.border = "1px solid #bbf7d0";
    }
    feedbackBox.textContent = message;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let isValid = true;
    let firstInvalidField = null;
    const formDataObj = {};

    fields.forEach((field) => {
      if (field.type === "submit" || field.type === "button" || field.disabled) return;

      clearFieldError(field);

      const identifier = `${field.id || ""} ${field.name || ""} ${field.type || ""}`.toLowerCase();
      const isCheckbox = field.type === "checkbox";
      const isRadio = field.type === "radio";

      if (isCheckbox) {
        if (field.required && !field.checked) {
          isValid = false;
          setFieldError(field, "Marque esta opção para continuar.");
          if (!firstInvalidField) firstInvalidField = field;
        }
        formDataObj[field.name || field.id || `checkbox_${fields.indexOf(field)}`] = field.checked;
        return;
      }

      if (isRadio) {
        const groupName = field.name;
        if (field.required && groupName) {
          const checkedInGroup = form.querySelector(`input[type="radio"][name="${groupName}"]:checked`);
          if (!checkedInGroup) {
            isValid = false;
            setFieldError(field, "Selecione uma opção.");
            if (!firstInvalidField) firstInvalidField = field;
          }
        }
        if (field.checked) {
          formDataObj[groupName || field.id] = field.value;
        }
        return;
      }

      const rawValue = field.value;
      const trimmedValue = typeof rawValue === "string" ? rawValue.trim() : rawValue;
      const isRequired = field.hasAttribute("required") || identifier.includes("nome") || identifier.includes("email") || identifier.includes("e-mail");

      if (isRequired && !trimmedValue) {
        isValid = false;
        setFieldError(field, "Este campo é obrigatório.");
        if (!firstInvalidField) firstInvalidField = field;
        return;
      }

      if ((field.type === "email" || identifier.includes("email") || identifier.includes("e-mail")) && trimmedValue) {
        if (!isValidEmail(trimmedValue)) {
          isValid = false;
          setFieldError(field, "Digite um e-mail válido.");
          if (!firstInvalidField) firstInvalidField = field;
          return;
        }
      }

      formDataObj[field.name || field.id || `campo_${fields.indexOf(field)}`] = trimmedValue;
    });

    if (!isValid) {
      showFeedback("error", "Confira os campos destacados antes de enviar.");
      if (firstInvalidField && typeof firstInvalidField.focus === "function") {
        firstInvalidField.focus();
      }
      return;
    }

    console.log("Dados do formulário validados:", formDataObj);
    showFeedback("success", "Formulário enviado com sucesso! Tudo certo por aqui.");
    form.reset();
  });
});
