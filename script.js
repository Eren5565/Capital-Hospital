// 1. دالة التحقق من حالة تسجيل الدخول (تُستدعى عند تحميل الصفحة)
function checkLoginStatus() {
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  const currentPage = window.location.pathname.split('/').pop();
  
  // صفحات المصادقة (تسجيل الدخول/إنشاء حساب)
  const authPages = ['login.html', ''];
  
  // إذا كان المستخدم مسجلاً دخوله وهو في صفحة تسجيل الدخول، انقله للصفحة الرئيسية
  if (isLoggedIn === 'true' && authPages.includes(currentPage)) {
    window.location.href = 'index.html';
    return;
  }
}

// دالة التحقق من تسجيل الدخول قبل تنفيذ الإجراءات المحمية
function requireLogin(actionCallback) {
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  if (isLoggedIn !== 'true') {
    const confirmLogin = confirm('يجب تسجيل الدخول للمتابعة. هل تريد الانتقال إلى صفحة تسجيل الدخول؟');
    if (confirmLogin) {
      window.location.href = 'login.html';
    }
    return false;
  }
  return actionCallback ? actionCallback() : true;
}

// دالة محسنة للتحقق من تسجيل الدخول مع حفظ بيانات النموذج
function requireLoginWithFormSave(formId = null, formData = null) {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (isLoggedIn === 'true') {
        return true;
    }
    
    // حفظ بيانات النموذج إذا كان موجوداً
    if (formId && formData) {
        saveFormData(formId, formData);
    }
    
    const confirmLogin = confirm('يجب تسجيل الدخول للمتابعة. هل تريد الانتقال إلى صفحة تسجيل الدخول؟\nسيتم حفظ بياناتك مؤقتاً.');
    if (confirmLogin) {
        window.location.href = 'login.html';
    }
    return false;
}

// إدارة عرض أزرار تسجيل الدخول/تسجيل الخروج بناءً على حالة المستخدم
function updateAuthUI() {
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  const loginIcons = document.querySelectorAll('.login-icon');
  const logoutLis = document.querySelectorAll('#logout-li');
  const loginLinks = document.querySelectorAll('a[href="login.html"]');

  if (isLoggedIn === 'true') {
    // إخفاء أيقونات تسجيل الدخول وإظهار أزرار تسجيل الخروج
    loginIcons.forEach(icon => {
      if (icon) icon.style.display = 'none';
    });
    loginLinks.forEach(link => {
      if (link.parentElement) link.parentElement.style.display = 'none';
    });
    logoutLis.forEach(logoutLi => {
      if (logoutLi) logoutLi.style.display = 'block';
    });
  } else {
    // إظهار أيقونات تسجيل الدخول وإخفاء أزرار تسجيل الخروج
    loginIcons.forEach(icon => {
      if (icon) icon.style.display = 'block';
    });
    loginLinks.forEach(link => {
      if (link.parentElement) link.parentElement.style.display = 'block';
    });
    logoutLis.forEach(logoutLi => {
      if (logoutLi) logoutLi.style.display = 'none';
    });
  }
}

// دالة للتحقق من البيانات قبل الإرسال
function validateFormData(formData) {
    console.log('=== التحقق من البيانات المرسلة ===');
    let isValid = true;
    
    for (let [key, value] of formData.entries()) {
        console.log(`${key}: ${value}`);
        if (!value || value.trim() === '') {
            console.error(`حقل ${key} فارغ!`);
            isValid = false;
        }
    }
    
    console.log('=== انتهاء التحقق ===');
    return isValid;
}

// ========================================================================
// دوال لحفظ واستعادة بيانات النماذج
// ========================================================================

// دالة لحفظ بيانات النموذج
function saveFormData(formId, formData) {
    const formState = {
        timestamp: new Date().getTime(),
        data: Object.fromEntries(formData)
    };
    localStorage.setItem(`form_${formId}`, JSON.stringify(formState));
    console.log(`تم حفظ بيانات النموذج: ${formId}`);
}

// دالة لاستعادة بيانات النموذج
function restoreFormData(formId) {
    try {
        const saved = localStorage.getItem(`form_${formId}`);
        if (saved) {
            const formState = JSON.parse(saved);
            // التحقق من أن البيانات ليست قديمة (أقل من 30 دقيقة)
            if (new Date().getTime() - formState.timestamp < 30 * 60 * 1000) {
                const form = document.getElementById(formId);
                if (form) {
                    Object.keys(formState.data).forEach(key => {
                        const input = form.querySelector(`[name="${key}"]`);
                        if (input) {
                            input.value = formState.data[key];
                        }
                    });
                    console.log(`تم استعادة بيانات النموذج: ${formId}`);
                    return true;
                }
            } else {
                // حذف البيانات القديمة
                localStorage.removeItem(`form_${formId}`);
                console.log(`تم حذف البيانات القديمة للنموذج: ${formId}`);
            }
        }
    } catch (error) {
        console.error('Error restoring form data:', error);
    }
    return false;
}

// دالة لمسح بيانات النموذج المحفوظة
function clearFormData(formId) {
    localStorage.removeItem(`form_${formId}`);
    console.log(`تم مسح بيانات النموذج: ${formId}`);
}

// دوال إظهار/إخفاء كلمة المرور
function initPasswordToggles() {
    // دالة لتبديل حالة إظهار/إخفاء كلمة المرور
    function togglePasswordVisibility(inputId, toggleIcon) {
        const passwordInput = document.getElementById(inputId);
        if (!passwordInput) return;
        
        const isPasswordVisible = passwordInput.type === 'text';
        
        if (isPasswordVisible) {
            passwordInput.type = 'password';
            toggleIcon.classList.remove('fa-eye-slash');
            toggleIcon.classList.add('fa-eye');
        } else {
            passwordInput.type = 'text';
            toggleIcon.classList.remove('fa-eye');
            toggleIcon.classList.add('fa-eye-slash');
        }
    }

    // تهيئة أزرار إظهار/إخفاء كلمة المرور
    const loginPasswordToggle = document.getElementById('loginPasswordToggle');
    const signupPasswordToggle = document.getElementById('signupPasswordToggle');
    const signupConfirmPasswordToggle = document.getElementById('signupConfirmPasswordToggle');

    if (loginPasswordToggle) {
        loginPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('loginPassword', this);
        });
    }

    if (signupPasswordToggle) {
        signupPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('signupPassword', this);
        });
    }

    if (signupConfirmPasswordToggle) {
        signupConfirmPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('signupConfirmPassword', this);
        });
    }
}

// دالة لإعدادات EmailJS
function initEmailJS() {
    if (typeof emailjs !== 'undefined') {
        emailjs.init("VnSDECyinHKbHvK0d");
        console.log('✅ EmailJS initialized successfully');
    } else {
        console.error('❌ EmailJS not loaded');
    }
}

// دالة لإرسال البريد الإلكتروني
function sendEmail(form, templateId, successMessage) {
    const SERVICE_ID = "service_5n7g9di";
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    
    submitBtn.textContent = 'جاري الإرسال...';
    submitBtn.disabled = true;

    console.log('📤 إرسال البيانات إلى EmailJS...');
    console.log('القالب المستخدم:', templateId);
    
    // عرض البيانات المرسلة للتdebug
    const formData = new FormData(form);
    console.log('بيانات النموذج:');
    for (let [key, value] of formData.entries()) {
        console.log(`  ${key}: ${value}`);
    }

    emailjs.sendForm(SERVICE_ID, templateId, form)
        .then((response) => {
            console.log('✅ البريد الإلكتروني تم إرساله بنجاح:', response);
            showNotification(successMessage, 'success');
            form.reset();
            
            // إغلاق المودال إذا كان موجوداً
            const modal = document.getElementById("bookingModal");
            if (modal) {
                modal.style.display = "none";
            }
        }, (error) => {
            console.error('❌ خطأ في إرسال البريد الإلكتروني:', error);
            showNotification('فشل إرسال الطلب. يرجى المحاولة مرة أخرى.', 'error');
        })
        .finally(() => {
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
        });
}

// الكود الرئيسي الذي يتم تنفيذه بعد تحميل محتوى الصفحة
document.addEventListener('DOMContentLoaded', function () {
  // استدعاء دالة التحقق من تسجيل الدخول أولاً
  checkLoginStatus();

  // تحديث واجهة المستخدم للمصادقة
  updateAuthUI();

  // تهيئة EmailJS
  initEmailJS();

  // 2. التعامل مع قائمة الهمبرغر (Hamburger Menu)
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      // تفعيل/إلغاء تفعيل الفئات لتغيير شكل الزر وإظهار/إخفاء القائمة
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
    });
  }

  // 3. تفعيل الوضع الليلي (Dark Mode)
  const modeToggle = document.getElementById('modeToggle');
  const authModeToggle = document.getElementById('authModeToggle');

  // دالة لتطبيق الثيم بناءً على القيمة المحفوظة
  const applyDarkMode = (isDark) => {
    if (isDark) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };

  // تحميل الثيم المحفوظ من الـ localStorage عند تحميل الصفحة
  const savedDarkMode = localStorage.getItem('darkMode') === 'true';
  applyDarkMode(savedDarkMode);

  // دالة لمعالجة الضغط على زر تبديل الوضع
  const handleModeToggle = () => {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
  };

  // ربط الدالة بالأزرار الموجودة في الصفحة
  if (modeToggle) {
    modeToggle.onclick = handleModeToggle;
  }
  if (authModeToggle) {
    authModeToggle.onclick = handleModeToggle;
  }

  // ========================================================================
  // 4. تبديل بين نماذج تسجيل الدخول وإنشاء الحساب
  // ========================================================================
  const showSignup = document.getElementById('showSignup');
  const showLogin = document.getElementById('showLogin');
  const loginFormContainer = document.getElementById('loginForm');
  const signupFormContainer = document.getElementById('signupForm');

  if (showSignup && showLogin && loginFormContainer && signupFormContainer) {
    showSignup.onclick = () => {
      loginFormContainer.style.display = 'none';
      signupFormContainer.style.display = 'block';
    };
    showLogin.onclick = () => {
      signupFormContainer.style.display = 'none';
      loginFormContainer.style.display = 'block';
    };
  }

  // ========================================================================
  // 5. التعامل مع نموذج تسجيل الدخول
  // ========================================================================
  const loginFormElement = document.getElementById('loginFormElement');
  if (loginFormElement) {
    loginFormElement.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      const passwordError = document.getElementById('loginPasswordError');

      if (password.length < 8) {
        passwordError.textContent = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';
        return;
      }
      
      passwordError.textContent = '';
      // محاكاة تسجيل دخول ناجح
      localStorage.setItem('user', JSON.stringify({ email }));
      localStorage.setItem('isLoggedIn', 'true');
      
      // تحديث واجهة المستخدم وتوجيه للصفحة الرئيسية
      updateAuthUI();
      window.location.href = 'index.html';
    });
  }

  // ========================================================================
  // 6. التعامل مع نموذج إنشاء حساب
  // ========================================================================
  const signupFormElement = document.getElementById('signupFormElement');
  if (signupFormElement) {
    signupFormElement.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('signupName').value;
      const email = document.getElementById('signupEmail').value;
      const password = document.getElementById('signupPassword').value;
      const confirmPassword = document.getElementById('signupConfirmPassword').value;

      // إعادة تعيين رسائل الخطأ
      document.getElementById('signupNameError').textContent = '';
      document.getElementById('signupPasswordError').textContent = '';
      document.getElementById('signupConfirmPasswordError').textContent = '';

      let isValid = true;

      if (name.trim() === '') {
        document.getElementById('signupNameError').textContent = 'الاسم مطلوب.';
        isValid = false;
      }
      if (password.length < 8) {
        document.getElementById('signupPasswordError').textContent = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';
        isValid = false;
      }
      if (password !== confirmPassword) {
        document.getElementById('signupConfirmPasswordError').textContent = 'كلمات المرور غير متطابقة.';
        isValid = false;
      }

      if (isValid) {
        // حفظ بيانات المستخدم (في تطبيق حقيقي، سيتم إرسالها للخادم)
        const userData = {
          name: name,
          email: email,
          createdAt: new Date().toISOString()
        };
        
        localStorage.setItem('user', JSON.stringify(userData));
        alert('تم إنشاء الحساب بنجاح! يمكنك تسجيل الدخول الآن.');
        if (showLogin) showLogin.click();
      }
    });
  }

  // ========================================================================
  // 7. التعامل مع زر تسجيل الخروج
  // ========================================================================
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
      const confirmLogout = confirm('هل أنت متأكد أنك تريد تسجيل الخروج؟');
      if (confirmLogout) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        
        // تحديث واجهة المستخدم وتوجيه لصفحة تسجيل الدخول
        updateAuthUI();
        window.location.href = 'login.html';
      }
    });
  }

  // ========================================================================
  // 8. تفعيل الرابط النشط في شريط التنقل
  // ========================================================================
  const allNavLinks = document.querySelectorAll('.nav-links a');
  const currentPath = window.location.pathname.split('/').pop();
  allNavLinks.forEach(link => {
    // إزالة أي فئة 'active' موجودة مسبقًا
    link.classList.remove('active');
    if (link.getAttribute('href') === currentPath) {
      link.classList.add('active');
    }
  });

  // ========================================================================
  // 9. منطق نافذة حجز المواعيد المنبثقة (Modal)
  // ========================================================================
  const modal = document.getElementById("bookingModal");
  const bookingBtns = document.querySelectorAll(".book-doctor-btn");
  const closeModalBtn = document.querySelector(".close-modal-btn");
  const doctorNameInput = document.getElementById("doctorNameInput");

  if (modal) {
    // استعادة البيانات المحفوظة عند تحميل الصفحة
    if (restoreFormData('bookingForm')) {
        console.log('تم استعادة بيانات نموذج الحجز');
    }

    // فتح النافذة عند الضغط على أي زر حجز
    bookingBtns.forEach(btn => {
      btn.onclick = function() {
        const doctorName = this.getAttribute("data-doctor-name");
        if (doctorNameInput) {
            doctorNameInput.value = doctorName;
        }
        
        // التحقق من تسجيل الدخول (بدون حفظ بيانات لأن النموذج فارغ)
        if (!requireLogin()) {
            return;
        }
        
        modal.style.display = "block";
      }
    });

    // إغلاق النافذة عند الضغط على (x)
    if(closeModalBtn) {
      closeModalBtn.onclick = () => {
        modal.style.display = "none";
        // مسح البيانات المحفوظة عند إغلاق النافذة يدوياً
        clearFormData('bookingForm');
      }
    }
    
    // إغلاق النافذة عند الضغط خارجها
    window.onclick = (event) => {
      if (event.target == modal) {
        modal.style.display = "none";
        // مسح البيانات المحفوظة عند إغلاق النافذة يدوياً
        clearFormData('bookingForm');
      }
    }
  }

  // ========================================================================
  // 10. ربط نماذج الإرسال مع EmailJS
  // ========================================================================

  // ربط نموذج حجز المواعيد
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", function(event) {
        event.preventDefault();
        
        const formData = new FormData(this);
        
        // التحقق من تسجيل الدخول مع حفظ بيانات النموذج
        if (!requireLoginWithFormSave('bookingForm', formData)) {
            return;
        }
        
        // إذا وصلنا إلى هنا، يعني أن المستخدم مسجل الدخول
        // مسح البيانات المحفوظة
        clearFormData('bookingForm');
        
        // التحقق من البيانات قبل الإرسال
        if (!validateFormData(formData)) {
            alert('يرجى ملء جميع الحقول المطلوبة!');
            return;
        }
        
        // استخدام القالب المخصص لحجز المواعيد
        sendEmail(this, "template_w46x1oj", 'تم إرسال طلب الحجز بنجاح!');
    });
  }

  // ربط نموذج "اتصل بنا"
  const mainContactForm = document.getElementById("mainContactForm");
  if (mainContactForm) {
    mainContactForm.addEventListener("submit", function(event) {
        event.preventDefault();
        
        const formData = new FormData(this);
        
        // التحقق من تسجيل الدخول مع حفظ بيانات النموذج
        if (!requireLoginWithFormSave('mainContactForm', formData)) {
            return;
        }
        
        // إذا وصلنا إلى هنا، يعني أن المستخدم مسجل الدخول
        // مسح البيانات المحفوظة منذ أن أصبح المستخدم مسجلاً الآن
        clearFormData('mainContactForm');
        
        // التحقق من البيانات قبل الإرسال
        if (!validateFormData(formData)) {
            alert('يرجى ملء جميع الحقول المطلوبة!');
            return;
        }
        
        // استخدام القالب المخصص للاتصال
        sendEmail(this, "template_9f6q3ti", 'تم إرسال الرسالة بنجاح! سنتواصل معك قريباً.');
    });
  }

  // ========================================================================
  // 11. إضافة منطق إعادة التوجيه لجميع أزرار الحجز والاستفسار
  // ========================================================================
  
  // إعادة التوجيه عند الضغط على أي زر حجز طبيب
  const allBookingButtons = document.querySelectorAll('.book-doctor-btn, .btn-book, .appointment-btn');
  allBookingButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      if (!requireLogin()) {
        e.preventDefault();
        return false;
      }
    });
  });

  // ========================================================================
  // 12. تهيئة أزرار إظهار/إخفاء كلمة المرور
  // ========================================================================
  initPasswordToggles();

  // ========================================================================
  // 13. تحديث واجهة المستخدم عند أي تغيير في حالة المصادقة
  // ========================================================================
  window.addEventListener('storage', function(e) {
    if (e.key === 'isLoggedIn') {
      updateAuthUI();
    }
  });

  // تحديث واجهة المستخدم أيضاً عند العودة للصفحة
  window.addEventListener('pageshow', function() {
    updateAuthUI();
  });

  // إغلاق قائمة الهاتف المحمول عند النقر على رابط
  const mobileNavLinks = document.querySelectorAll('.nav-links a');
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (hamburger && navLinks) {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      }
    });
  });
});

// ========================================================================
// دوال مساعدة إضافية
// ========================================================================

// دالة لعرض رسائل التنبيه بشكل أفضل
function showNotification(message, type = 'info') {
  // إنشاء عنصر الإشعار إذا لم يكن موجوداً
  let notification = document.querySelector('.notification');
  if (!notification) {
    notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    document.body.appendChild(notification);
  }

  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
    color: white;
    border-radius: 8px;
    z-index: 10000;
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
    animation: slideIn 0.3s ease;
    font-family: 'Tajawal', sans-serif;
    font-weight: 500;
  `;

  // إضافة أنيميشن إذا لم تكن موجودة
  if (!document.querySelector('#notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  // إخفاء الإشعار بعد 3 ثوانٍ
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}