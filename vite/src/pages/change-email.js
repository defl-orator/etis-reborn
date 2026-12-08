import { pageCtx } from '../app/context.js';
import { escapeHTML } from '../utils/security.ts';

// Оформляет форму смены электронной почты и справочный блок на всю ширину
export function renderChangeEmailPage() {
    const emailSpan9 = pageCtx.span9 || document.querySelector('.span9');
    if (!emailSpan9) return;
    const emailForm = emailSpan9.querySelector('form.form');
    const emailH3 = emailSpan9.querySelector('h3');

    if (!emailForm) return;

    emailForm.classList.add('account-form-card');
    emailForm.querySelectorAll('br').forEach(br => br.remove());

    const footerBox = document.createElement('div');
    footerBox.className = 'account-info-card info-block-anim';

    const infoDivs = Array.from(emailSpan9.children).filter(
        el => el.tagName === 'DIV' && el.textContent.includes('Адрес электронной почты') && !el.contains(emailForm)
    );
    infoDivs.forEach(div => {
        div.querySelectorAll('br').forEach(br => br.remove());
        const ul = div.querySelector('ul');
        if (ul) ul.removeAttribute('style');
        footerBox.appendChild(div);
    });

    if (emailH3) {
        emailH3.classList.add('account-form-title');
        emailH3.innerHTML = `<span class="material-icons">alternate_email</span><span>${escapeHTML(emailH3.textContent.trim())}</span>`;
        emailForm.prepend(emailH3);
    }

    const label = emailForm.querySelector('label');
    const input = emailForm.querySelector('input:not([type="hidden"])');
    if (input) {
        input.removeAttribute('size');
        input.classList.add('account-form-input');
        input.placeholder = 'example@psu.ru';

        const field = document.createElement('div');
        field.className = 'account-form-field';
        input.parentNode.insertBefore(field, label || input);
        if (label) {
            label.setAttribute('for', input.id || 'email');
            label.classList.add('account-form-label');
            label.textContent = 'Адрес электронной почты';
            field.appendChild(label);
        }
        field.appendChild(input);
    }

    const btnWrap = emailForm.querySelector('.button_gray');
    const btn = emailForm.querySelector('button');
    if (btnWrap) btnWrap.classList.add('account-form-submit-wrap');
    if (btn) {
        btn.classList.add('account-form-submit-btn');
        btn.innerHTML = `<span class="material-icons">check</span><span>${escapeHTML(btn.textContent.trim())}</span>`;
    }

    if (footerBox.children.length > 0) {
        emailSpan9.appendChild(footerBox);
    }
}
