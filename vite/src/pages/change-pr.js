import { pageCtx } from '../app/context.js';
import { escapeHTML } from '../utils/security.ts';

// Оформляет страницу смены личной записи (адаптивная прокручиваемая таблица и статусы)
export function renderChangePrPage() {
    const span9 = pageCtx.span9 || document.querySelector('.span9');
    if (!span9) return;

    span9.querySelector('h3')?.remove();

    const table = span9.querySelector('table.common');
    if (!table) return;

    table.classList.add('change-pr-table');

    if (!table.parentElement?.classList.contains('wide-table-wrapper')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'wide-table-wrapper change-pr-table-wrap';
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
    }

    const rows = Array.from(table.querySelectorAll('tr'));
    rows.forEach((row, idx) => {
        if (idx === 0) return;
        const cells = row.querySelectorAll('td');
        if (cells.length < 6) return;

        // Год зачисления — бейдж
        const yearText = cells[0].textContent.trim();
        if (yearText) {
            cells[0].innerHTML = `<span class="change-pr-year">${escapeHTML(yearText)}</span>`;
        }

        // Специальность — выделяем жирным
        cells[1].classList.add('change-pr-specialty');
        cells[2].classList.add('change-pr-faculty');

        // Статус (студент / выпускник / ...)
        const statusCell = cells[4];
        const statusText = statusCell.textContent.trim();
        if (statusText) {
            const isStudent = statusText.toLowerCase().includes('студент');
            statusCell.innerHTML = `<span class="change-pr-status ${isStudent ? 'is-active' : 'is-archived'}">${escapeHTML(statusText)}</span>`;
        }

        // Действие: кнопка «Выбрать» или бейдж «Выбрана»
        const actionCell = cells[5];
        const selectLink = actionCell.querySelector('a[href]');
        if (selectLink) {
            selectLink.className = 'answer-btn-custom change-pr-select-btn';
            selectLink.innerHTML = '<span class="material-icons">swap_horiz</span><span>Выбрать</span>';
        } else {
            actionCell.innerHTML = '<span class="change-pr-selected-badge"><span class="material-icons">check_circle</span><span>Выбрана</span></span>';
        }
    });
}
