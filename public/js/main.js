/* ─── TreeShop Main JavaScript ─────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {

  // ══════════════════════════════════════════════════════════
  // 1. ACTIVE NAV LINK — highlight current page link
  // ══════════════════════════════════════════════════════════
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('#mainNavbar .nav-link');
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '/' && href === '/')) {
      link.classList.add('active');
    }
    if (href === '/about' && currentPath === '/about') {
      link.classList.add('active');
    }
  });

  // ══════════════════════════════════════════════════════════
  // 2. IMAGE UPLOAD PREVIEW
  // ══════════════════════════════════════════════════════════
  const imageInput   = document.getElementById('image');
  const previewWrap  = document.getElementById('imagePreview');
  const previewImg   = document.getElementById('previewImg');
  const previewName  = document.getElementById('previewName');
  const uploadIcon   = document.getElementById('uploadIcon');
  const uploadText   = document.getElementById('uploadText');
  const uploadSub    = document.getElementById('uploadSub');
  const uploadArea   = document.getElementById('uploadArea');

  if (imageInput) {
    imageInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        if (previewImg)  previewImg.src = ev.target.result;
        if (previewName) previewName.textContent = file.name;
        if (previewWrap) previewWrap.classList.remove('d-none');
        if (uploadIcon)  { uploadIcon.classList.remove('bi-cloud-arrow-up-fill'); uploadIcon.classList.add('bi-check-circle-fill', 'text-success'); }
        if (uploadText)  uploadText.textContent = 'Image selected!';
        if (uploadSub)   uploadSub.textContent = `${(file.size / 1024).toFixed(1)} KB — click to change`;
      };
      reader.readAsDataURL(file);
    });

    // Drag & drop support
    if (uploadArea) {
      uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
      });
      uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
      uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        if (e.dataTransfer.files.length > 0) {
          imageInput.files = e.dataTransfer.files;
          imageInput.dispatchEvent(new Event('change'));
        }
      });
    }
  }

  // ══════════════════════════════════════════════════════════
  // 3. RESET BUTTON — clear all form fields
  // ══════════════════════════════════════════════════════════
  const resetBtn = document.getElementById('resetBtn');
  const addForm  = document.getElementById('addTreeForm');

  if (resetBtn && addForm) {
    resetBtn.addEventListener('click', () => {
      // Reset native form fields (text, textarea, file)
      addForm.reset();

      // Reset image preview UI
      if (previewWrap)  previewWrap.classList.add('d-none');
      if (previewImg)   previewImg.src = '#';
      if (previewName)  previewName.textContent = '';
      if (uploadIcon)   { uploadIcon.classList.add('bi-cloud-arrow-up-fill'); uploadIcon.classList.remove('bi-check-circle-fill'); }
      if (uploadText)   uploadText.textContent = 'Click to upload image';
      if (uploadSub)    uploadSub.textContent  = 'JPG, PNG, GIF, WEBP (max 5MB)';

      // Remove Bootstrap validation classes
      addForm.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
      addForm.querySelectorAll('.is-valid').forEach(el => el.classList.remove('is-valid'));

      // Dismiss any visible alerts
      const alerts = addForm.closest('.card')?.querySelectorAll('.alert');
      alerts && alerts.forEach(a => a.remove());

      // Scroll back to top of form smoothly
      addForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // ══════════════════════════════════════════════════════════
  // 4. CLIENT-SIDE FORM VALIDATION (HTML5 + custom feedback)
  // ══════════════════════════════════════════════════════════
  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      const treenameInput   = document.getElementById('treename');
      const descriptionInput = document.getElementById('description');
      let valid = true;

      // Clear previous
      [treenameInput, descriptionInput].forEach(el => {
        el.classList.remove('is-invalid', 'is-valid');
      });

      if (!treenameInput.value.trim()) {
        treenameInput.classList.add('is-invalid');
        valid = false;
      } else {
        treenameInput.classList.add('is-valid');
      }

      if (!descriptionInput.value.trim()) {
        descriptionInput.classList.add('is-invalid');
        valid = false;
      } else {
        descriptionInput.classList.add('is-valid');
      }

      if (!valid) {
        e.preventDefault();
        // Scroll to first invalid field
        const firstInvalid = addForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
      } else {
        // Show loading state on submit button
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Adding...
          `;
        }
      }
    });
  }

  // ══════════════════════════════════════════════════════════
  // 5. AUTO-DISMISS success flash (if any)
  // ══════════════════════════════════════════════════════════
  const flashAlert = document.getElementById('flashAlert');
  if (flashAlert) {
    setTimeout(() => {
      const bsAlert = bootstrap.Alert.getOrCreateInstance(flashAlert);
      bsAlert && bsAlert.close();
    }, 4000);
  }

});
