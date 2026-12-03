/**
 * ระบบดูแลต้นไม้ส่วนตัว (Plant Care System)
 * ระบบตรวจสอบความถูกต้องของแบบฟอร์ม (Form Validation)
 * รองรับการตรวจสอบข้อมูลที่จำเป็น แจ้งข้อผิดพลาดให้ชัดเจน และคำนึงถึง Accessibility
 */

const FormValidator = {
  // ฟังก์ชันล้างข้อความข้อผิดพลาดทั้งหมดในฟอร์ม
  clearErrors: function(formElement) {
    if (!formElement) return;
    const errorContainers = formElement.querySelectorAll(".field-error");
    errorContainers.forEach(el => {
      el.textContent = "";
      el.classList.remove("visible");
    });
    const invalidInputs = formElement.querySelectorAll(".is-invalid");
    invalidInputs.forEach(input => {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
    });
  },

  // แสดงข้อผิดพลาดเฉพาะฟิลด์
  setError: function(inputId, message) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");

    let errorEl = document.getElementById(`${inputId}-error`);
    if (!errorEl) {
      errorEl = document.createElement("div");
      errorEl.id = `${inputId}-error`;
      errorEl.className = "field-error visible";
      errorEl.setAttribute("role", "alert");
      input.parentNode.appendChild(errorEl);
    }
    errorEl.textContent = message;
    errorEl.classList.add("visible");
  },

  // ตรวจสอบรูปแบบอีเมล
  isValidEmail: function(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(String(email).trim());
  },

  // 1. ตรวจสอบฟอร์มเข้าสู่ระบบ (Screen 1)
  validateLogin: function(formData) {
    const errors = {};
    const email = (formData.email || "").trim();
    const password = (formData.password || "").trim();

    if (!email) {
      errors.loginEmail = "กรุณากรอกอีเมล";
    } else if (!this.isValidEmail(email)) {
      errors.loginEmail = "รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: user@example.com)";
    }

    if (!password) {
      errors.loginPassword = "กรุณากรอกรหัสผ่าน";
    } else if (password.length < 6) {
      errors.loginPassword = "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  },

  // 2. ตรวจสอบฟอร์มสมัครสมาชิก (Screen 2)
  validateRegister: function(formData) {
    const errors = {};
    const username = (formData.username || "").trim();
    const email = (formData.email || "").trim();
    const password = (formData.password || "").trim();
    const confirmPassword = (formData.confirmPassword || "").trim();

    if (!username) {
      errors.regUsername = "กรุณาระบุชื่อผู้ใช้";
    } else if (username.length < 2) {
      errors.regUsername = "ชื่อผู้ใช้ต้องมีความยาวอย่างน้อย 2 ตัวอักษร";
    }

    if (!email) {
      errors.regEmail = "กรุณากรอกอีเมล";
    } else if (!this.isValidEmail(email)) {
      errors.regEmail = "รูปแบบอีเมลไม่ถูกต้อง";
    }

    if (!password) {
      errors.regPassword = "กรุณากำหนดรหัสผ่าน";
    } else if (password.length < 6) {
      errors.regPassword = "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
    }

    if (!confirmPassword) {
      errors.regConfirmPassword = "กรุณายืนยันรหัสผ่าน";
    } else if (password !== confirmPassword) {
      errors.regConfirmPassword = "รหัสผ่านทั้งสองช่องไม่ตรงกัน";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  },

  // 3. ตรวจสอบฟอร์มเพิ่ม/แก้ไขต้นไม้ (Screen 5)
  validatePlant: function(formData) {
    const errors = {};
    const name = (formData.name || "").trim();
    const type = (formData.type || "").trim();
    const plantDate = (formData.plantDate || "").trim();
    const location = (formData.location || "").trim();

    if (!name) {
      errors.plantName = "กรุณากรอกชื่อต้นไม้";
    }

    if (!type) {
      errors.plantType = "กรุณาเลือกหรือระบุชนิดต้นไม้";
    }

    if (!plantDate) {
      errors.plantDate = "กรุณาระบุวันที่เริ่มปลูก";
    }

    if (!location) {
      errors.plantLocation = "กรุณาระบุตำแหน่งที่วางต้นไม้";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  },

  // 4. ตรวจสอบฟอร์มตั้งตารางดูแล (Screen 7)
  validateSchedule: function(formData) {
    const errors = {};
    const plantId = (formData.plantId || "").trim();
    const activityType = (formData.activityType || "").trim();
    const dueDate = (formData.dueDate || "").trim();
    const dueTime = (formData.dueTime || "").trim();

    if (!plantId) {
      errors.schedulePlantId = "กรุณาเลือกต้นไม้ที่ต้องการดูแล";
    }

    if (!activityType) {
      errors.scheduleActivity = "กรุณาเลือกประเภทกิจกรรม";
    }

    if (!dueDate) {
      errors.scheduleDueDate = "กรุณากำหนดวันที่ดูแล";
    }

    if (!dueTime) {
      errors.scheduleDueTime = "กรุณากำหนดเวลาดูแล";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  },

  // 5. ตรวจสอบฟอร์มบันทึกสุขภาพต้นไม้ (Screen 11)
  validateHealthLog: function(formData) {
    const errors = {};
    const plantId = (formData.plantId || "").trim();
    const date = (formData.date || "").trim();
    const symptom = (formData.symptom || "").trim();
    const note = (formData.note || "").trim();

    if (!plantId) {
      errors.healthPlantId = "กรุณาเลือกต้นไม้ที่พบอาการ";
    }

    if (!date) {
      errors.healthDate = "กรุณาระบุวันที่พบอาการ";
    }

    if (!symptom) {
      errors.healthSymptom = "กรุณาเลือกหรือระบุอาการที่พบ";
    }

    if (!note) {
      errors.healthNote = "กรุณากรอกรายละเอียดหรือหมายเหตุอาการ";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  }
};
