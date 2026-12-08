import { ICON_MAP } from './icon-map.js';

// Селектор целевых элементов и кэш предупреждений о неизвестных иконках
const SEL = '.material-icons, .material-symbols-rounded';
const warned = new Set();

// Преобразует имя Material Icons в имя иконки Phosphor
const toPh = (name) => {
    if (ICON_MAP[name]) return ICON_MAP[name];
    if (!warned.has(name)) {
        warned.add(name);
        console.warn('[icons] нет соответствия для:', name);
    }
    return name.replace(/_/g, '-');
};

// Заменяет текстовое имя иконки внутри элемента на тег <i class="ph">
function upgrade(el) {
    if (!el || el.nodeType !== 1) return;
    let textNode = null;
    for (let n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue.trim()) {
            textNode = n;
            break;
        }
    }
    if (!textNode && (el.classList.contains('ph-ready') || !el.dataset.icon)) return;
    const name = textNode ? textNode.nodeValue.trim() : el.dataset.icon;
    if (!name) return;

    el.dataset.icon = name;

    if (textNode) {
        textNode.nodeValue = '';
    }

    let i = el.querySelector(':scope > i.ph');
    if (!i) {
        i = document.createElement('i');
        el.appendChild(i);
    }
    const phClass = 'ph ph-' + toPh(name);
    if (i.className !== phClass) {
        i.className = phClass;
    }
    el.classList.add('ph-ready');
}

// Сканирует DOM-узел и преобразует все найденные иконки
function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === 'I' && node.classList.contains('ph')) return;
    if (node.matches(SEL)) upgrade(node);
    node.querySelectorAll(SEL).forEach(upgrade);
}

// Запускает замену иконок и отслеживает динамические изменения DOM
export function iconsBoot() {
    const mo = new MutationObserver(muts => {
        for (const m of muts) {
            if (m.type === 'characterData') {
                if (!m.target.nodeValue.trim()) continue;
                const el = m.target.parentElement?.closest(SEL);
                if (el) upgrade(el);
            } else if (m.type === 'childList') {
                if (m.addedNodes.length === 1) {
                    const only = m.addedNodes[0];
                    if (only.nodeType === 1 && only.tagName === 'I' && only.classList.contains('ph')) continue;
                }
                const parentEl = m.target.nodeType === 1 ? m.target.closest(SEL) : m.target.parentElement?.closest(SEL);
                if (parentEl) upgrade(parentEl);
                for (const node of m.addedNodes) {
                    if (node.nodeType === 1) scan(node);
                    else if (node.nodeType === 3 && node.nodeValue.trim()) {
                        const p = node.parentElement?.closest(SEL);
                        if (p) upgrade(p);
                    }
                }
            }
        }
    });

    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    scan(document.documentElement);
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => scan(document.documentElement));
    }
}