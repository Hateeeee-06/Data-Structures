/* ==========================================================================
   CONTACT FORM & TOAST NOTIFICATION HANDLER (contact.js)
   Mock form only: there is no backend or database. On a valid submit it shows
   a success toast and resets the form to demonstrate the functionality.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    const nameInput = document.getElementById('name');
    const msgInput = document.getElementById('msg');

    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Stop the standard page reload

        const name = nameInput.value.trim();
        const message = msgInput.value.trim();

        if (!name) {
            showToast('⚠️ Please enter your name.', 'warning');
            nameInput.focus();
            return;
        }

        if (!message) {
            showToast('⚠️ Please enter a message or suggestion.', 'warning');
            msgInput.focus();
            return;
        }

        showToast(`✔️ Thanks ${name}! Your suggestion has been sent.`, 'success');
        contactForm.reset();
    });
});

/* Toast notification: types are 'success', 'warning' and 'danger' */
function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    // Remove the toast after 3 seconds
    setTimeout(() => toast.remove(), 3000);
}
