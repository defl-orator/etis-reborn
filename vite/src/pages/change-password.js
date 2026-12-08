import { pageCtx } from '../app/context.js';
import { escapeHTML } from '../utils/security.ts';

// Оформляет форму смены пароля в виде полноширинной карточки с современными полями и кнопкой
export function renderChangePasswordPage() {
    const passSpan9 = pageCtx.span9 || document.querySelector('.span9');
    if (!passSpan9) return;
    const passForm = passSpan9.querySelector('form.form');
    const passH3 = passSpan9.querySelector('h3');

    if (!passForm) return;

    passForm.classList.add('account-form-card');
    passForm.querySelectorAll('br').forEach(br => br.remove());

    if (passH3) {
        passH3.classList.add('account-form-title');
        passH3.innerHTML = `<span class="material-icons">vpn_key</span><span>${escapeHTML(passH3.textContent.trim())}</span>`;
        passForm.prepend(passH3);
    }

    const labels = Array.from(passForm.querySelectorAll('label'));
    labels.forEach(label => {
        const forId = label.getAttribute('for');
        const input = (forId && document.getElementById(forId)) || label.nextElementSibling;
        if (input && input.tagName === 'INPUT') {
            const labelText = label.textContent.trim();
            input.placeholder = labelText;
            if (input.type === 'password') input.value = '';

            const field = document.createElement('div');
            field.className = 'account-form-field';
            label.classList.add('account-form-label');
            input.classList.add('account-form-input');

            label.parentNode.insertBefore(field, label);
            field.appendChild(label);
            field.appendChild(input);
        }
    });

    const btnWrap = passForm.querySelector('.button_gray');
    const btn = passForm.querySelector('button');
    if (btnWrap) btnWrap.classList.add('account-form-submit-wrap');
    if (btn) {
        btn.classList.add('account-form-submit-btn');
        btn.innerHTML = `<span class="material-icons">lock</span><span>${escapeHTML(btn.textContent.trim())}</span>`;
    }
}
