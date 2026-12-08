const EXACT_HREF_ICONS = {
    '#version-check': 'system_update',
    '#appearance': 'palette',
    '#report-bug': 'bug_report',
    '#settings': 'settings',
    '#profile': 'account_circle',
    '#guide': 'auto_stories',
    '#diary': 'menu_book',
};

const SUBSTR_HREF_ICONS = [
    ['pure_demo', 'account_box'], ['tpr', 'menu_book'], ['theme', 'menu_book'],
    ['fcl_choice', 'interests'], ['ebl_choice', 'how_to_vote'], ['teach_plan', 'school'],
    ['timetable', 'calendar_month'], ['schedule_detail', 'event_note'], ['signs', 'bar_chart_4_bars'],
    ['absence', 'auto_stories_off'], ['stu_phs.show_slots', 'steps'], ['orders', 'assignment'],
    ['library', 'book_2'], ['teachers', 'people'], ['dis_stat', 'insights'],
    ['teacher_stats', 'insights'], ['est_pkg.show_list', 'forum'], ['group_tt', 'playlist_add_check'],
    ['tt_pair', 'playlist_add_check'], ['announces', 'record_voice_over'], ['teacher_notes', 'mail'],
    ['ses', 'account_balance'], ['advice', 'lightbulb'], ['electr', 'public'],
    ['cert_pkg', 'description'], ['contract_list', 'receipt'], ['blank_forms', 'insert_drive_file'],
    ['portfolio', 'folder_shared'], ['about', 'info'], ['term_test', 'rate_review'],
    ['estimate_', 'rate_review'], ['special_est_list', 'poll'], ['change_pass', 'vpn_key'],
    ['change_email', 'alternate_email'], ['change_pr_page', 'account_box'], ['logout', 'exit_to_app'],
];

// Возвращает имя иконки Material Icons по URL-адресу пункта меню
export const getIconForHref = (href) =>
    EXACT_HREF_ICONS[href] || SUBSTR_HREF_ICONS.find(([p]) => href.includes(p))?.[1] || 'widgets';

// Инициализирует нижний мобильный док и выдвижную боковую шторку
export function initMobileMenu() {
    if (document.querySelector('.mobile-nav-dock') || document.querySelector('.login')) return;

    const sidebar = document.querySelector('.span3');
    if (!sidebar) return;

    const isDemoActive = sessionStorage.getItem('etis_demo_mode') === 'true';
    const demoPage = sessionStorage.getItem('etis_demo_page') || 'timetable';

    let currentPath = window.location.pathname.split('/').pop() || '';
    let currentFullUrl = currentPath + window.location.search;

    let isTimetable = false;
    let isSigns = false;

    if (isDemoActive) {
        isTimetable = (demoPage === 'timetable');
        isSigns = (demoPage === 'signs');

        // Определяем виртуальный путь для демо-страниц
        if (demoPage === 'signs') { currentPath = 'stu.signs'; currentFullUrl = 'stu.signs'; }
        else if (demoPage === 'announces') { currentPath = 'stu_ann.announces'; currentFullUrl = 'stu_ann.announces'; }
        else if (demoPage === 'notes') { currentPath = 'stu.teacher_notes'; currentFullUrl = 'stu.teacher_notes'; }
        else if (demoPage === 'teach_plan_advanced') { currentPath = 'stu.teach_plan'; currentFullUrl = 'stu.teach_plan?p_mode=advanced'; }
        else if (demoPage === 'teach_plan' || demoPage === 'teach_plan_short') { currentPath = 'stu.teach_plan'; currentFullUrl = 'stu.teach_plan?p_mode=short'; }
        else { currentPath = 'stu.timetable'; currentFullUrl = 'stu.timetable'; }
    } else {
        isTimetable = currentPath.includes('stu.timetable') || currentPath.includes('schedule_detail');
        isSigns = currentPath.includes('stu.signs');
    }
    const isOther = !isTimetable && !isSigns;

    let dynamicOtherItemHtml = '';
    if (isOther) {
        const iconName = getIconForHref(currentFullUrl || currentPath);
        dynamicOtherItemHtml = `
                    <a href="${currentFullUrl || currentPath}" class="mobile-dock-item active" title="Текущий раздел">
                        <span class="material-icons">${iconName}</span>
                    </a>
                `;
    }

    const dock = document.createElement('div');
    dock.className = 'mobile-nav-dock';
    dock.innerHTML = `
                <a href="stu.timetable" class="mobile-dock-item ${isTimetable ? 'active' : ''}" title="Расписание">
                    <span class="material-icons">calendar_month</span>
                </a>
                <a href="stu.signs" class="mobile-dock-item ${isSigns ? 'active' : ''}" title="Оценки">
                    <span class="material-icons">bar_chart_4_bars</span>
                </a>
                ${dynamicOtherItemHtml}
                <button class="mobile-dock-item mobile-dock-drawer-btn" title="Все разделы">
                    <span class="material-icons">widgets</span>
                    <span class="mobile-notify-dot"></span>
                </button>
            `;
    document.body.appendChild(dock);

    const overlay = document.createElement('div');
    overlay.className = 'mobile-overlay';
    sidebar.parentNode.insertBefore(overlay, sidebar);

    requestAnimationFrame(() => {
        setTimeout(() => {
            sidebar.classList.add('ready-to-animate');
            overlay.classList.add('ready-to-animate');
        }, 50);
    });

    const drawerBtn = dock.querySelector('.mobile-dock-drawer-btn');

    // Открывает или закрывает мобильную боковую панель навигации
    function toggleMenu(show) {
        if (show) {
            // Возвращаем мобильную шторку в главное меню
            const mainView = sidebar.querySelector('.sidebar-mobile-main-view');
            const subView = sidebar.querySelector('.sidebar-mobile-subview');
            if (mainView && subView) {
                mainView.style.display = '';
                subView.style.display = 'none';
            }
            sidebar.scrollTop = 0;
            sidebar.classList.add('mobile-active');
            overlay.classList.add('active');
            dock.classList.add('dock-hidden');
            document.body.classList.add('modal-open-body');
        } else {
            sidebar.classList.remove('mobile-active');
            overlay.classList.remove('active');
            dock.classList.remove('dock-hidden');
            document.body.classList.remove('modal-open-body');
        }
    }

    drawerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = sidebar.classList.contains('mobile-active');
        toggleMenu(!isOpen);
    });

    overlay.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMenu(false);
    });

    sidebar.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            toggleMenu(false);
        });
    });
}
