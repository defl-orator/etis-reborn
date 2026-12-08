// Склонение слова «день» в зависимости от числа
function declineDays(n) {
    const abs = Math.abs(n) % 100;
    const mod10 = abs % 10;
    if (abs > 10 && abs < 20) return 'дней';
    if (mod10 === 1) return 'день';
    if (mod10 >= 2 && mod10 <= 4) return 'дня';
    return 'дней';
}

// Возвращает количество дней с даты установки скрипта (или 0, если данных нет)
function getDaysUsingReborn() {
    try {
        const raw =
            (typeof GM_getValue === 'function' ? GM_getValue('etis_reborn_install_date') : null) ||
            localStorage.getItem('etis_reborn_install_date');
        if (!raw) return 0;
        const installDate = parseInt(raw, 10);
        if (isNaN(installDate) || installDate <= 0) return 0;
        return Math.max(0, Math.floor((Date.now() - installDate) / (1000 * 60 * 60 * 24)));
    } catch (e) {
        return 0;
    }
}

// Открывает модальное окно с анонсом релиза ЕТИС EVOLVED
export function openEvolvedModal() {
    let overlay = document.getElementById('etis-evolved-overlay');
    let modal = document.getElementById('etis-evolved-modal');

    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'etis-evolved-overlay';
        overlay.className = 'analytics-overlay';
        document.body.appendChild(overlay);
    }
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'etis-evolved-modal';
        modal.className = 'analytics-modal';
        modal.style.maxWidth = '540px';
        document.body.appendChild(modal);
    }

    const closeAll = () => {
        overlay.classList.remove('active');
        modal.classList.remove('active');
        document.body.classList.remove('modal-open-body');
        document.querySelector('.mobile-nav-dock')?.classList.remove('dock-hidden');
    };
    overlay.onclick = closeAll;

    const days = getDaysUsingReborn();
    const thankYouText =
        days >= 3
            ? `Спасибо, что пользуетесь ЕТИС REBORN уже ${days} ${declineDays(days)}!`
            : 'Спасибо, что пользуетесь ЕТИС REBORN!';

    modal.innerHTML = `
        <div class="ui-widget-header" style="display:flex; justify-content:space-between; align-items:center; padding: 1.6rem 2.4rem !important; border-bottom: 1px solid var(--color-table-border) !important;">
            <div style="display:flex; align-items:center; gap:10px;">
                <span class="material-icons" style="color:var(--color-accent); font-size:24px;">auto_awesome</span>
                <span style="font-size: 1.7rem; font-weight: 800; color: var(--color-text-primary);">ЕТИС EVOLVED</span>
            </div>
            <span class="material-icons close-evolved-btn" style="cursor:pointer; color:var(--color-text-secondary); font-size:24px;">close</span>
        </div>
        <div class="ui-dialog-content" style="padding: 2.4rem; text-align: left;">
            <div style="font-size: 1.45rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.45; margin-bottom: 1.2rem;">
                ${thankYouText}
            </div>

            <div style="font-size: 1.35rem; color: var(--color-text-primary); line-height: 1.6; display: flex; flex-direction: column; gap: 1.1rem; margin-bottom: 1.8rem;">
                <p style="margin: 0;">
                    Рад сообщить, что уже сейчас доступен более совершенный сервис на основе ЕТИС REBORN и ЕТИС Mobile — <b>ЕТИС EVOLVED</b>. Он собрал всё лучшее из обеих разработок и теперь доступен на всех устройствах — прямо в браузере или как PWA-приложение без расширений и менеджеров скриптов.
                </p>
                <p style="margin: 0;">
                    В ЕТИС REBORN больше не будет выходить новых обновлений и функций — вся дальнейшая разработка переехала в ЕТИС EVOLVED, поэтому имеет смысл перейти уже сейчас.
                </p>
            </div>

            <div style="background: var(--color-highlight); border: 1px solid var(--color-table-border); border-radius: var(--radius-medium); padding: 1.4rem 1.6rem; display: flex; align-items: flex-start; gap: 12px; margin-bottom: 2.2rem;">
                <span class="material-icons" style="color: var(--color-accent); font-size: 22px; flex-shrink: 0; margin-top: 2px;">cloud_sync</span>
                <div style="font-size: 1.3rem; color: var(--color-text-secondary); line-height: 1.5;">
                    Все заметки, настройки и пары легко переносятся через общий ключ облачной синхронизации.
                </div>
            </div>

            <a href="https://etisevolved.ru" target="_blank" rel="noopener noreferrer" class="answer-btn-custom" style="width: 100%; justify-content: center; background: var(--color-accent) !important; color: #fff !important; font-weight: 700; font-size: 1.45rem; padding: 1.3rem 1.8rem; gap: 8px; text-decoration: none; display: inline-flex; align-items: center; box-sizing: border-box;">
                <span class="material-icons" style="font-size: 20px;">open_in_new</span>
                Перейти на etisevolved.ru
            </a>
        </div>
    `;

    modal.querySelector('.close-evolved-btn').onclick = closeAll;

    requestAnimationFrame(() => {
        overlay.classList.add('active');
        modal.classList.add('active');
        document.body.classList.add('modal-open-body');
        document.querySelector('.mobile-nav-dock')?.classList.add('dock-hidden');
    });
}
