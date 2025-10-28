document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signupForm");
  const submitBtn = document.getElementById("submitBtn");

  // 所有欄位
  const inputs = form.querySelectorAll("input[required]");
  const password = document.getElementById("password");
  const confirmPassword = document.getElementById("confirmPassword");
  const hobbies = document.getElementById("hobbies");
  const strengthBar = document.getElementById("strengthBar");
  const strengthText = document.getElementById("strengthText");

  // ====== 恢復 localStorage 中的資料 ======
  restoreFormData();

  // ====== 每次輸入即時儲存 ======
  form.addEventListener("input", saveFormData);

  // ====== 密碼強度檢測 ======
  password.addEventListener("input", () => {
    const val = password.value;
    let strength = 0;
    if (val.match(/[a-z]/)) strength++;
    if (val.match(/[A-Z]/)) strength++;
    if (val.match(/[0-9]/)) strength++;
    if (val.length >= 8) strength++;

    const strengthLevels = ["弱", "中", "強"];
    const colors = ["#e74c3c", "#f1c40f", "#2ecc71"];
    const level = strength <= 2 ? 0 : strength === 3 ? 1 : 2;

    strengthBar.style.height = "6px";
    strengthBar.style.width = "100%";
    strengthBar.style.background = colors[level];
    strengthText.textContent = `密碼強度：${strengthLevels[level]}`;

    password.setCustomValidity("");
    showError(password);
  });

  // ====== 即時驗證 ======
  inputs.forEach(input => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => validateField(input));
  });

  // ====== 興趣事件委派 ======
  hobbies.addEventListener("change", () => {
    const checked = hobbies.querySelectorAll("input[type='checkbox']:checked");
    const errorEl = document.getElementById("hobbyError");
    if (checked.length === 0) {
      errorEl.textContent = "請至少選擇一個興趣。";
    } else {
      errorEl.textContent = "";
    }
    saveFormData();
  });

  // ====== 送出攔截 ======
  form.addEventListener("submit", e => {
    e.preventDefault();

    let isValid = true;
    for (let input of inputs) {
      if (!validateField(input)) {
        isValid = false;
      }
    }

    // 檢查興趣
    const checked = hobbies.querySelectorAll("input[type='checkbox']:checked");
    if (checked.length === 0) {
      document.getElementById("hobbyError").textContent = "請至少選擇一個興趣。";
      isValid = false;
    }

    if (!isValid) {
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // 防重送
    submitBtn.disabled = true;
    submitBtn.textContent = "送出中…";

    setTimeout(() => {
      alert("註冊成功！");
      form.reset();
      strengthText.textContent = "";
      strengthBar.style.background = "transparent";
      submitBtn.disabled = false;
      submitBtn.textContent = "註冊";
      localStorage.removeItem("signupFormData"); // 清空暫存資料
    }, 1000);
  });

  // ====== 重設按鈕 ======
  form.addEventListener("reset", () => {
    setTimeout(() => {
      inputs.forEach(input => {
        const errorEl = document.getElementById(input.id + "Error");
        if (errorEl) errorEl.textContent = "";
      });
      document.getElementById("hobbyError").textContent = "";
      strengthText.textContent = "";
      strengthBar.style.background = "transparent";
      localStorage.removeItem("signupFormData");
    }, 0);
  });

  // ====== 驗證函式 ======
  function validateField(input) {
    let msg = "";

    if (input.validity.valueMissing) {
      msg = "此欄位為必填。";
    } else if (input.type === "email" && input.validity.typeMismatch) {
      msg = "請輸入有效的 Email 格式。";
    } else if (input.id === "phone" && !/^\d{10}$/.test(input.value)) {
      msg = "手機號碼必須為 10 位數字。";
    } else if (input.id === "password" && !/(?=.*[a-zA-Z])(?=.*\d).{8,}/.test(input.value)) {
      msg = "密碼需至少 8 碼，且包含英文字母與數字。";
    } else if (input.id === "confirmPassword" && input.value !== password.value) {
      msg = "兩次密碼輸入不一致。";
    } else if (input.id === "terms" && !input.checked) {
      msg = "請勾選同意服務條款。";
    }

    input.setCustomValidity(msg);
    showError(input);
    return msg === "";
  }

  // ====== 顯示錯誤訊息 ======
  function showError(input) {
    const errorEl = document.getElementById(input.id + "Error");
    if (!errorEl) return;
    errorEl.textContent = input.validationMessage;
  }

  // ====== 儲存資料到 localStorage ======
  function saveFormData() {
    const data = {};
    form.querySelectorAll("input").forEach(input => {
      if (input.type === "checkbox") {
        if (!data[input.name]) data[input.name] = [];
        if (input.checked) data[input.name].push(input.value);
      } else {
        data[input.id] = input.value;
      }
    });
    localStorage.setItem("signupFormData", JSON.stringify(data));
  }

  // ====== 從 localStorage 還原資料 ======
  function restoreFormData() {
    const data = JSON.parse(localStorage.getItem("signupFormData"));
    if (!data) return;

    form.querySelectorAll("input").forEach(input => {
      if (input.type === "checkbox") {
        if (data[input.name] && data[input.name].includes(input.value)) {
          input.checked = true;
        }
      } else if (data[input.id]) {
        input.value = data[input.id];
      }
    });
  }
});
