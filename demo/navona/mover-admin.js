// Mover Admin — редактор за статичен HTML сайт (MOVER Studio).
// Клиентът редактира текстове, снимки, услуги, отзиви и галерии през
// модали. Съдържанието се пази в content/index.json на сървъра.
// Истината е само JSON файлът; localStorage е само резервно копие
// при неуспешен запис, никога източник за посетители.

window.moverAdminLoaded = true;

// База на сайта според адреса на този скрипт, за да работи и в подпапка.
const MOVER_BASE = (() => {
    const src = document.currentScript?.src || window.location.href;
    return new URL('.', src).pathname;
})();

let currentEditingElement = null;
let isAdmin = window.location.hash === '#admin';

// ---------- Зареждане на съдържанието ----------
// Всяка страница пази съдържанието си в свой JSON файл:
// / -> content/index.json, /nadejda.html -> content/nadejda.json
function moverPageName() {
    const file = window.location.pathname.split('/').pop() || 'index.html';
    const name = file.replace(/\.html?$/i, '').toLowerCase();
    return /^[a-z0-9_-]+$/.test(name) ? name : 'index';
}



async function loadContent() {
    try {
        const res = await fetch(MOVER_BASE + 'content/' + moverPageName() + '.json', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        renderHero(data.hero);
        renderFields(data.fields);
        renderSections(data.sections || []);
        renderFooter(data.footer);
    } catch (error) {
        // Статичният HTML остава видим, ако JSON липсва.
    }
}

function renderHero(hero) {
    if (!hero) return;
    const titleEl = document.querySelector('#hero-title') || document.querySelector('.hero h1') || document.querySelector('.hero-section h1');
    const subtitleEl = document.querySelector('#hero-subtitle') || document.querySelector('.hero p') || document.querySelector('.hero-section p');
    if (titleEl && hero.title) titleEl.innerHTML = hero.title;
    if (subtitleEl && hero.subtitle) subtitleEl.innerHTML = hero.subtitle;
}

// Маркирани полета: елементи с data-mover-field="ключ" в HTML-а.
// Клиентът ги редактира сам, стойността се пази в JSON под същия ключ.
function renderFields(fields) {
    if (!fields) return;
    document.querySelectorAll('[data-mover-field]').forEach(el => {
        const key = el.dataset.moverField;
        if (fields[key]) el.textContent = fields[key];
    });
}

function renderFooter(footer) {
    const footerEl = document.querySelector('footer p');
    if (footerEl && footer && footer.text) footerEl.textContent = footer.text;
}

// ---------- Секции ----------

const SECTION_TYPES = ['text', 'image', 'image-text', 'gallery', 'services', 'reviews', 'cta', 'divider'];

function renderSections(sections) {
    const container = document.getElementById('mover-container');
    if (!container) return;
    container.querySelectorAll('.mover-section').forEach(s => s.remove());
    sections.forEach(section => {
        const el = buildSection(section);
        if (el) container.appendChild(el);
    });
}

function buildSection(section) {
    const type = SECTION_TYPES.includes(section.type) ? section.type : 'text';
    const template = document.getElementById('tpl-' + type);
    if (!template) return null;
    const clone = template.content.cloneNode(true);
    const sectionEl = clone.querySelector('.mover-section');
    sectionEl.dataset.type = type;

    const h2 = sectionEl.querySelector('h2');
    if (h2 && section.title) h2.textContent = section.title;

    const contentEl = sectionEl.querySelector('.content-container');
    if (contentEl && section.content) contentEl.innerHTML = section.content;

    if (type === 'image' || type === 'image-text') {
        const img = sectionEl.querySelector('img');
        if (img && section.image) {
            img.src = section.image;
            sectionEl.querySelector('.img-upload')?.classList.add('has-image');
        }
    }

    if (type === 'gallery') {
        const grid = sectionEl.querySelector('.gallery-grid');
        grid.innerHTML = '';
        (section.images || []).forEach(src => grid.appendChild(galleryItem(src)));
        if (!grid.children.length) grid.appendChild(galleryItem(''));
    }

    if (type === 'services' || type === 'reviews') {
        const list = sectionEl.querySelector('.mover-items');
        list.innerHTML = '';
        (section.items || []).forEach(item => list.appendChild(repeaterItem(type, item)));
    }

    if (type === 'cta') {
        const btn = sectionEl.querySelector('.cta-button');
        if (btn && section.button) {
            btn.textContent = section.button.text || btn.textContent;
            if (section.button.href) btn.href = section.button.href;
        }
    }

    return sectionEl;
}

function galleryItem(src) {
    const div = document.createElement('div');
    div.className = 'img-upload' + (src ? ' has-image' : '');
    div.onclick = () => moverTriggerImageUpload(div);
    const img = document.createElement('img');
    img.src = src || '/assets/placeholder.webp';
    img.alt = src ? '' : 'Кликни за качване';
    img.loading = 'lazy';
    const input = document.createElement('input');
    input.type = 'file';
    input.hidden = true;
    input.accept = 'image/jpeg,image/png,image/webp,image/gif';
    input.onchange = () => moverHandleImageUpload(input);
    div.append(img, input);
    if (isAdmin) {
        const del = document.createElement('button');
        del.className = 'mover-item-delete';
        del.textContent = '✕';
        del.title = 'Премахни снимката';
        del.onclick = (e) => { e.stopPropagation(); div.remove(); };
        div.appendChild(del);
    }
    return div;
}

// Repeater елемент: услуга (име, цена, описание) или отзив (име, текст).
function repeaterItem(type, item = {}) {
    const wrap = document.createElement('div');
    wrap.className = 'mover-item';
    if (type === 'services') {
        wrap.innerHTML = `
            <h3 class="mover-item-title"></h3>
            <div class="mover-item-price"></div>
            <p class="mover-item-text"></p>`;
        wrap.querySelector('.mover-item-title').textContent = item.title || 'Услуга';
        wrap.querySelector('.mover-item-price').textContent = item.price || '';
        wrap.querySelector('.mover-item-text').textContent = item.text || '';
    } else {
        wrap.innerHTML = `
            <blockquote class="mover-item-text"></blockquote>
            <div class="mover-item-author"></div>`;
        wrap.querySelector('.mover-item-text').textContent = item.text || 'Отзив от клиент';
        wrap.querySelector('.mover-item-author').textContent = item.author || '';
    }
    if (isAdmin) {
        const controls = document.createElement('div');
        controls.className = 'mover-item-controls';
        controls.innerHTML = `
            <button onclick="editRepeaterItem(this)">✏️ Редактирай</button>
            <button onclick="this.closest('.mover-item').remove()">🗑️ Изтрий</button>`;
        wrap.appendChild(controls);
    }
    return wrap;
}

function editRepeaterItem(button) {
    const item = button.closest('.mover-item');
    const section = button.closest('.mover-section');
    const type = section.dataset.type;
    const fields = type === 'services'
        ? [['title', 'Име на услугата', item.querySelector('.mover-item-title').textContent],
           ['price', 'Цена', item.querySelector('.mover-item-price').textContent],
           ['text', 'Описание', item.querySelector('.mover-item-text').textContent]]
        : [['text', 'Отзив', item.querySelector('.mover-item-text').textContent],
           ['author', 'Име на клиента', item.querySelector('.mover-item-author').textContent]];

    const modal = document.createElement('div');
    modal.className = 'mover-modal';
    modal.onclick = closeModalOnOverlay;
    modal.innerHTML = `
        <div class="mover-modal-content">
            <h2>${type === 'services' ? 'Услуга' : 'Отзив'}</h2>
            ${fields.map(([key, label, value]) => `
                <label class="mover-field">${label}
                    <textarea data-field="${key}" rows="${key === 'text' ? 4 : 1}"></textarea>
                </label>`).join('')}
            <div class="mover-modal-buttons">
                <button class="mover-btn-save">Запази</button>
                <button class="mover-btn-cancel" onclick="closeModal()">Отказ</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    fields.forEach(([key, , value]) => {
        modal.querySelector(`[data-field="${key}"]`).value = value;
    });
    modal.querySelector('.mover-btn-save').onclick = () => {
        const data = {};
        modal.querySelectorAll('[data-field]').forEach(el => data[el.dataset.field] = el.value.trim());
        item.replaceWith(repeaterItem(type, data));
        closeModal();
        showToast('Готово. Натисни „Запази всичко“.', 'info');
    };
}

function moverAddItem(button) {
    const section = button.closest('.mover-section');
    const list = section.querySelector('.mover-items');
    const item = repeaterItem(section.dataset.type, {});
    list.appendChild(item);
    item.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function moverAddGalleryImage(button) {
    const grid = button.closest('.mover-section').querySelector('.gallery-grid');
    grid.appendChild(galleryItem(''));
}

// ---------- Калкулатор: тарифи ----------
// Тарифите живеят в content/calculator.json и се редактират от панела.
// Калкулаторът и текстовите цени на страницата четат от едно място,
// така че не могат да се разминат. Без JSON се ползват стойностите по-долу.

const MOVER_TARIFF_DEFAULTS = {
    lightPerKm: 1.00, lightMin: 50,
    midPerKm: 1.05, midMin: 55,
    heavyPerKm: 1.15, heavyMin: 60,
    servicePerKm: 0.80, serviceMin: 30,
    noHook: 5, tire: 20, delayHour: 15,
    heavyAccident: 75, ditch: 75, nightPercent: 30
};

const MOVER_TARIFF_FIELDS = [
    ['lightPerKm', 'До 1500 кг — цена на км (€)', 0, 10, 0.01],
    ['lightMin', 'До 1500 кг — минимум (€)', 0, 1000, 1],
    ['midPerKm', '1500–2000 кг — цена на км (€)', 0, 10, 0.01],
    ['midMin', '1500–2000 кг — минимум (€)', 0, 1000, 1],
    ['heavyPerKm', 'Над 2000 кг — цена на км (€)', 0, 10, 0.01],
    ['heavyMin', 'Над 2000 кг — минимум (€)', 0, 1000, 1],
    ['servicePerKm', 'Гориво / гума — цена на км (€)', 0, 10, 0.01],
    ['serviceMin', 'Гориво / гума — минимум (€)', 0, 1000, 1],
    ['noHook', 'Липса на кука (€)', 0, 1000, 1],
    ['tire', 'Блокирала/липсваща гума, на брой (€)', 0, 1000, 1],
    ['delayHour', 'Забавяне на място, на час (€)', 0, 1000, 1],
    ['heavyAccident', 'Тежка катастрофа (€)', 0, 5000, 1],
    ['ditch', 'Изваждане от канавка (€)', 0, 5000, 1],
    ['nightPercent', 'Нощна услуга 22:00–07:00 (+%)', 0, 200, 1]
];

let moverTariffs = { ...MOVER_TARIFF_DEFAULTS };

function moverSanitizeTariffs(input) {
    const clean = { ...MOVER_TARIFF_DEFAULTS };
    if (!input || typeof input !== 'object') return clean;
    MOVER_TARIFF_FIELDS.forEach(([key, , min, max, step]) => {
        const value = Number(input[key]);
        if (Number.isFinite(value) && value >= min && value <= max) {
            clean[key] = step < 1 ? Math.round(value * 100) / 100 : Math.round(value);
        }
    });
    return clean;
}

function moverFormatTariff(key, value) {
    if (key === 'nightPercent') return '+' + value + '%';
    if (key.endsWith('PerKm')) return value.toFixed(2) + ' €/км';
    return value + ' €';
}

function renderTariffs() {
    document.querySelectorAll('[data-tariff]').forEach(el => {
        const key = el.dataset.tariff;
        if (key in moverTariffs) el.textContent = moverFormatTariff(key, moverTariffs[key]);
    });
    document.dispatchEvent(new CustomEvent('mover:tariffs', { detail: { ...moverTariffs } }));
}

async function loadCalculatorTariffs() {
    try {
        const res = await fetch(MOVER_BASE + 'content/calculator.json', { cache: 'no-store' });
        if (res.ok) moverTariffs = moverSanitizeTariffs(await res.json());
    } catch (error) {
        // Без JSON калкулаторът работи със стойностите по подразбиране.
    }
    renderTariffs();
    return moverTariffs;
}

// Чиста сметка по текущите тарифи. Разстоянието е в едната посока,
// километрите се броят в двете посоки, както е прието в бранша.
function moverCalculatePrice(input = {}) {
    const t = moverTariffs;
    const distance = Math.max(0, Number(input.distanceKm) || 0);
    const totalKm = distance * 2;
    let base = 0;
    if (input.service === 'service') {
        base = Math.max(t.serviceMin, totalKm * t.servicePerKm);
    } else {
        const bands = {
            light: [t.lightPerKm, t.lightMin],
            mid: [t.midPerKm, t.midMin],
            heavy: [t.heavyPerKm, t.heavyMin]
        };
        const [perKm, min] = bands[input.weight] || bands.light;
        base = Math.max(min, totalKm * perKm);
    }
    const lines = [{ label: 'Базова цена (двете посоки)', amount: base }];
    let total = base;
    const add = (label, amount) => {
        if (amount > 0) { lines.push({ label, amount }); total += amount; }
    };
    if (input.noHook) add('Липса на кука', t.noHook);
    add('Блокирала/липсваща гума × ' + (input.tires || 0), (Number(input.tires) || 0) * t.tire);
    add('Забавяне × ' + (input.delayHours || 0) + ' ч', (Number(input.delayHours) || 0) * t.delayHour);
    if (input.heavyAccident) add('Тежка катастрофа', t.heavyAccident);
    if (input.ditch) add('Изваждане от канавка', t.ditch);
    if (input.night) add('Нощна услуга +' + t.nightPercent + '%', total * t.nightPercent / 100);
    return { base, total, lines, tariffs: { ...t } };
}

window.MoverCalculator = {
    get tariffs() { return { ...moverTariffs }; },
    ready: null,
    calculate: moverCalculatePrice
};

function openTariffsModal() {
    document.querySelector('.mover-modal')?.remove();
    const modal = document.createElement('div');
    modal.className = 'mover-modal';
    modal.onclick = closeModalOnOverlay;
    modal.innerHTML = `
        <form class="mover-modal-content mover-tariffs-form">
            <h2>Тарифи на калкулатора</h2>
            <p class="mover-tariffs-note">Промяната влиза в сила веднага — и в калкулатора, и в цените на страницата.</p>
            <div class="mover-tariffs-grid">
                ${MOVER_TARIFF_FIELDS.map(([key, label, min, max, step]) => `
                    <label class="mover-field">${label}
                        <input type="number" name="${key}" min="${min}" max="${max}" step="${step}" required class="mover-edit-input">
                    </label>`).join('')}
            </div>
            <p class="mover-form-error" style="display:none;color:#dc2626"></p>
            <div class="mover-modal-buttons">
                <button type="submit" class="mover-btn-save">Запази тарифите</button>
                <button type="button" class="mover-btn-cancel">Отказ</button>
            </div>
        </form>`;
    document.body.appendChild(modal);
    const form = modal.querySelector('form');
    MOVER_TARIFF_FIELDS.forEach(([key]) => { form.elements[key].value = moverTariffs[key]; });
    modal.querySelector('.mover-btn-cancel').onclick = () => modal.remove();
    form.onsubmit = async (event) => {
        event.preventDefault();
        const next = {};
        MOVER_TARIFF_FIELDS.forEach(([key]) => { next[key] = Number(form.elements[key].value); });
        const clean = moverSanitizeTariffs(next);
        const invalid = MOVER_TARIFF_FIELDS.some(([key]) => clean[key] !== next[key]);
        const error = modal.querySelector('.mover-form-error');
        if (invalid) {
            error.textContent = 'Провери стойностите — някоя е извън допустимите граници.';
            error.style.display = 'block';
            return;
        }
        try {
            const res = await fetch('mover-admin/save.php?page=calculator', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(clean)
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.ok) {
                moverTariffs = clean;
                renderTariffs();
                modal.remove();
                showToast('✅ Тарифите са запазени и вече важат.', 'success');
            } else if (res.status === 403) {
                error.textContent = 'Сесията е изтекла. Влез отново с #admin.';
                error.style.display = 'block';
            } else {
                error.textContent = 'Записът не мина. Опитай отново.';
                error.style.display = 'block';
            }
        } catch (e) {
            error.textContent = 'Няма връзка със сървъра. Опитай отново.';
            error.style.display = 'block';
        }
    };
}

// ---------- Вход и режим на редакция ----------

function adminLogin() {
    showLoginModal('Парола:');
}

function showLoginModal(message) {
    document.querySelector('.mover-modal')?.remove();
    const modal = document.createElement('div');
    modal.className = 'mover-modal';
    modal.innerHTML = `
        <form class="mover-modal-content mover-login-form">
            <h2>Вход в админ</h2>
            <label class="mover-field">${message}
                <input type="password" name="password" autocomplete="current-password" class="mover-edit-input">
            </label>
            <div class="mover-modal-buttons">
                <button type="submit" class="mover-btn-save">Влез</button>
                <button type="button" class="mover-btn-cancel">Отказ</button>
            </div>
        </form>`;
    document.body.appendChild(modal);
    const form = modal.querySelector('form');
    const input = form.querySelector('input[name="password"]');
    input.focus();
    modal.querySelector('.mover-btn-cancel').onclick = () => {
        modal.remove();
        adminStarted = false;
        window.location.hash = '';
    };
    form.onsubmit = async (event) => {
        event.preventDefault();
        const pass = input.value;
        if (!pass) return;
        try {
            const res = await fetch('mover-admin/auth.php', {
                method: 'POST',
                body: JSON.stringify({ pass }),
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();
            if (data.ok) {
                modal.remove();
                isAdmin = true;
                await loadContent();
                enableEditMode();
            } else if (res.status === 429) {
                modal.remove();
                adminStarted = false;
                alert('Твърде много грешни опити. Опитай отново след 15 минути.');
                window.location.hash = '';
            } else {
                showLoginModal('Грешна парола. Опитай отново:');
            }
        } catch (error) {
            modal.remove();
            adminStarted = false;
            alert('Админът не е достъпен в момента.');
            window.location.hash = '';
        }
    };
}

function enableEditMode() {
    document.body.classList.add('mover-edit-active');
    document.querySelectorAll('#cookie-consent, .cookie-consent, #cookie-banner, .cookie-banner, #cookieConsent, .cookieConsent').forEach(el => el.remove());
    injectGlobalSaveButton();

    const selectors = [
        '#hero-title', '#hero-subtitle',
        '.hero h1', '.hero p',
        '.hero-section h1', '.hero-section p',
        'footer p',
        '.mover-section h2',
        '.mover-section .content-container'
    ];
    const seen = new Set();
    selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            if (!seen.has(el)) { seen.add(el); wrapEditableElement(el); }
        });
    });

    document.querySelectorAll('[data-mover-field]').forEach(wrapFieldElement);
    document.querySelectorAll('.add-image-btn[onclick*="moverAddGalleryImage"]').forEach(btn => {
        if (btn.nextElementSibling?.classList.contains('mover-format-note')) return;
        const note = document.createElement('p');
        note.className = 'mover-format-note';
        note.textContent = 'Снимките се свиват автоматично за бърз сайт. Поддържат се WebP, JPEG, PNG и GIF (максимум 8 MB).';
        btn.after(note);
    });
    document.querySelectorAll('.mover-section').forEach(wrapSectionControls);
    injectAddSectionButtons();
    showToast('Режим на редакция. Промените се пазят с „Запази всичко“.', 'success');
}

function wrapEditableElement(element) {
    const wrapper = document.createElement('div');
    wrapper.className = 'mover-editable-wrapper';
    element.parentNode.insertBefore(wrapper, element);
    wrapper.appendChild(element);
    const controls = document.createElement('div');
    controls.className = 'mover-controls';
    controls.innerHTML = `<button class="mover-btn-edit" onclick="openEditModal(this)">✏️ Редактирай</button>`;
    wrapper.appendChild(controls);
}

function wrapFieldElement(element) {
    const wrapper = document.createElement('span');
    wrapper.className = 'mover-editable-wrapper mover-field-wrapper';
    element.parentNode.insertBefore(wrapper, element);
    wrapper.appendChild(element);
    const controls = document.createElement('span');
    controls.className = 'mover-controls';
    controls.innerHTML = `<button class="mover-btn-edit" onclick="openFieldModal(this)">✏️</button>`;
    wrapper.appendChild(controls);
}

function openFieldModal(button) {
    const wrapper = button.closest('.mover-field-wrapper');
    const element = wrapper.querySelector('[data-mover-field]');
    if (!element) return;
    currentEditingElement = element;
    const modal = document.createElement('div');
    modal.className = 'mover-modal';
    modal.onclick = closeModalOnOverlay;
    modal.innerHTML = `
        <div class="mover-modal-content">
            <h2>Редакция</h2>
            <input type="text" id="mover-edit-input" class="mover-edit-input">
            <div class="mover-modal-buttons">
                <button onclick="saveFieldEdit()" class="mover-btn-save">Запази</button>
                <button onclick="closeModal()" class="mover-btn-cancel">Отказ</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    const input = document.getElementById('mover-edit-input');
    input.value = element.textContent.trim();
    input.focus();
    input.select();
}

function saveFieldEdit() {
    const input = document.getElementById('mover-edit-input');
    if (currentEditingElement && input) {
        currentEditingElement.textContent = input.value.trim();
        showToast('Готово. Натисни „Запази всичко“.', 'info');
    }
    closeModal();
}

function wrapSectionControls(sectionEl) {
    if (sectionEl.querySelector(':scope > .mover-section-controls')) return;
    const controls = document.createElement('div');
    controls.className = 'mover-section-controls';
    controls.innerHTML = `
        <button onclick="moveSection(this, -1)" title="Нагоре">⬆️</button>
        <button onclick="moveSection(this, 1)" title="Надолу">⬇️</button>
        <button onclick="deleteSection(this)" title="Изтрий секцията">🗑️</button>`;
    sectionEl.appendChild(controls);
}

function moveSection(button, direction) {
    const section = button.closest('.mover-section');
    let sibling = direction < 0 ? section.previousElementSibling : section.nextElementSibling;
    while (sibling && !sibling.classList.contains('mover-section')) {
        sibling = direction < 0 ? sibling.previousElementSibling : sibling.nextElementSibling;
    }
    if (sibling) {
        if (direction < 0) section.parentNode.insertBefore(section, sibling);
        else section.parentNode.insertBefore(sibling, section);
        refreshAddSectionButtons();
    }
}

function moverConfirm(message, onYes) {
    document.querySelector('.mover-modal')?.remove();
    const modal = document.createElement('div');
    modal.className = 'mover-modal';
    modal.innerHTML = `
        <div class="mover-modal-content">
            <p class="mover-confirm-text"></p>
            <div class="mover-modal-buttons">
                <button class="mover-btn-save mover-confirm-yes">Да</button>
                <button class="mover-btn-cancel mover-confirm-no">Отказ</button>
            </div>
        </div>`;
    modal.querySelector('.mover-confirm-text').textContent = message;
    document.body.appendChild(modal);
    modal.querySelector('.mover-confirm-no').onclick = () => modal.remove();
    modal.querySelector('.mover-confirm-yes').onclick = () => { modal.remove(); onYes(); };
}

function deleteSection(button) {
    moverConfirm('Да изтрия ли тази секция?', () => {
        button.closest('.mover-section').remove();
        refreshAddSectionButtons();
        showToast('Секцията е изтрита. Натисни „Запази всичко“.', 'info');
    });
}

// ---------- Модал за текст ----------

function openEditModal(button) {
    const wrapper = button.closest('.mover-editable-wrapper');
    const element = wrapper.querySelector('h1, h2, p, .content-container');
    if (!element) return;
    currentEditingElement = element;

    const modal = document.createElement('div');
    modal.className = 'mover-modal';
    modal.onclick = closeModalOnOverlay;
    modal.innerHTML = `
        <div class="mover-modal-content">
            <h2>Редакция на текст</h2>
            <textarea id="mover-edit-textarea" rows="8"></textarea>
            <div class="mover-modal-buttons">
                <button onclick="saveModalEdit()" class="mover-btn-save">Запази</button>
                <button onclick="closeModal()" class="mover-btn-cancel">Отказ</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    const textarea = document.getElementById('mover-edit-textarea');
    textarea.value = element.innerHTML;
    textarea.focus();
}

function saveModalEdit() {
    const textarea = document.getElementById('mover-edit-textarea');
    if (currentEditingElement && textarea) {
        currentEditingElement.innerHTML = textarea.value;
        showToast('Текстът е обновен. Натисни „Запази всичко“.', 'info');
    }
    closeModal();
}

function closeModalOnOverlay(event) {
    if (event.target.className === 'mover-modal') closeModal();
}

function closeModal() {
    document.querySelector('.mover-modal')?.remove();
    currentEditingElement = null;
}

// ---------- Добавяне на секция ----------

let insertBeforeEl = null;

function makeAddSectionButton() {
    const btn = document.createElement('button');
    btn.className = 'mover-add-section-btn';
    btn.textContent = '➕ Добави секция тук';
    btn.onclick = () => {
        insertBeforeEl = btn.nextElementSibling;
        showAddSectionModal();
    };
    return btn;
}

function injectAddSectionButtons() {
    const container = document.getElementById('mover-container');
    if (!container) return;
    container.querySelectorAll('.mover-section').forEach(section => {
        container.insertBefore(makeAddSectionButton(), section);
    });
    container.appendChild(makeAddSectionButton());
}

function refreshAddSectionButtons() {
    document.querySelectorAll('.mover-add-section-btn').forEach(b => b.remove());
    injectAddSectionButtons();
}

function showAddSectionModal() {
    const modal = document.createElement('div');
    modal.className = 'mover-modal';
    modal.onclick = closeModalOnOverlay;
    modal.innerHTML = `
        <div class="mover-modal-content">
            <h2>Нова секция</h2>
            <div class="mover-section-choices">
                <button onclick="addSection('text')">📝 Текст</button>
                <button onclick="addSection('image')">🖼️ Снимка</button>
                <button onclick="addSection('image-text')">🖼️📝 Снимка и текст</button>
                <button onclick="addSection('gallery')">🎨 Галерия</button>
                <button onclick="addSection('services')">🧰 Услуги с цени</button>
                <button onclick="addSection('reviews')">⭐ Отзиви</button>
                <button onclick="addSection('cta')">📢 Призив за действие</button>
                <button onclick="addSection('divider')">➖ Разделител</button>
            </div>
            <div class="mover-modal-buttons">
                <button onclick="closeModal()" class="mover-btn-cancel">Отказ</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
}

function addSection(type) {
    const defaults = {
        text: { title: 'Заглавие', content: 'Текст...' },
        image: { title: 'Заглавие' },
        'image-text': { title: 'Заглавие', content: 'Текст до снимката...' },
        gallery: { title: 'Галерия', images: [] },
        services: { title: 'Услуги', items: [{ title: 'Услуга', price: '', text: '' }] },
        reviews: { title: 'Отзиви от клиенти', items: [{ text: 'Отзив от клиент', author: '' }] },
        cta: { title: 'Свържете се с нас', content: 'Описание...', button: { text: 'Обадете се', href: 'tel:' } },
        divider: {}
    };
    const sectionEl = buildSection({ type, ...(defaults[type] || {}) });
    if (sectionEl) {
        const container = document.getElementById('mover-container');
        if (insertBeforeEl && insertBeforeEl.parentNode === container) {
            container.insertBefore(sectionEl, insertBeforeEl);
        } else {
            container.appendChild(sectionEl);
        }
        insertBeforeEl = null;
        refreshAddSectionButtons();
        sectionEl.querySelectorAll('h2, .content-container').forEach(wrapEditableElement);
        wrapSectionControls(sectionEl);
        sectionEl.scrollIntoView({ behavior: 'smooth' });
        showToast('Секцията е добавена. Редактирай и натисни „Запази всичко“.', 'info');
    }
    closeModal();
}

// ---------- Запис ----------

function injectGlobalSaveButton() {
    const container = document.createElement('div');
    container.id = 'mover-admin-controls';
    const hasCalculator = document.querySelector('[data-mover-calculator]');
    container.innerHTML = `
        ${hasCalculator ? '<button id="mover-tariffs">🧮 Тарифи на калкулатора</button>' : ''}
        <button id="mover-restore">↩️ Върни предишната версия</button>
        <button id="mover-change-password">🔑 Смени парола</button>
        <button id="mover-global-save">💾 Запази всичко</button>`;
    document.body.appendChild(container);
    document.getElementById('mover-tariffs')?.addEventListener('click', openTariffsModal);
    document.getElementById('mover-global-save').addEventListener('click', saveAllContent);
    document.getElementById('mover-change-password').addEventListener('click', changePassword);
    document.getElementById('mover-restore').addEventListener('click', restorePrevious);
}

function collectAllContent() {
    const sections = Array.from(document.querySelectorAll('.mover-section')).map(section => {
        const type = section.dataset.type || 'text';
        const base = { type };
        const h2 = section.querySelector(':scope > h2, :scope .mover-editable-wrapper h2');
        if (h2) base.title = h2.textContent.trim();
        const contentEl = section.querySelector('.content-container');
        if (contentEl) base.content = contentEl.innerHTML.trim();

        if (type === 'image' || type === 'image-text') {
            const img = section.querySelector('img');
            if (img && img.src && !img.src.includes('placeholder') && !img.src.startsWith('data:')) {
                base.image = new URL(img.src).pathname;
            }
        }
        if (type === 'gallery') {
            base.images = Array.from(section.querySelectorAll('.gallery-grid img'))
                .map(img => img.src)
                .filter(src => src && !src.includes('placeholder') && !src.startsWith('data:'))
                .map(src => new URL(src).pathname);
        }
        if (type === 'services') {
            base.items = Array.from(section.querySelectorAll('.mover-item')).map(item => ({
                title: item.querySelector('.mover-item-title')?.textContent.trim() || '',
                price: item.querySelector('.mover-item-price')?.textContent.trim() || '',
                text: item.querySelector('.mover-item-text')?.textContent.trim() || ''
            }));
        }
        if (type === 'reviews') {
            base.items = Array.from(section.querySelectorAll('.mover-item')).map(item => ({
                text: item.querySelector('.mover-item-text')?.textContent.trim() || '',
                author: item.querySelector('.mover-item-author')?.textContent.trim() || ''
            }));
        }
        if (type === 'cta') {
            const btn = section.querySelector('.cta-button');
            if (btn) base.button = { text: btn.textContent.trim(), href: btn.getAttribute('href') || '#' };
        }
        return base;
    });

    const fields = {};
    document.querySelectorAll('[data-mover-field]').forEach(el => {
        fields[el.dataset.moverField] = el.textContent.trim();
    });

    return {
        fields,
        hero: {
            title: document.querySelector('#hero-title')?.innerHTML || document.querySelector('.hero h1')?.innerHTML || document.querySelector('.hero-section h1')?.innerHTML || '',
            subtitle: document.querySelector('#hero-subtitle')?.innerHTML || document.querySelector('.hero p')?.innerHTML || document.querySelector('.hero-section p')?.innerHTML || ''
        },
        sections,
        footer: { text: document.querySelector('footer p')?.textContent.trim() || '' }
    };
}

function changePassword() {
    document.querySelector('.mover-modal')?.remove();
    const modal = document.createElement('div');
    modal.className = 'mover-modal';
    modal.innerHTML = `
        <form class="mover-modal-content mover-login-form">
            <h2>Смяна на парола</h2>
            <label class="mover-field">Сегашна парола:
                <input type="password" name="current" autocomplete="current-password" class="mover-edit-input">
            </label>
            <label class="mover-field">Нова парола (поне 10 знака):
                <input type="password" name="next" autocomplete="new-password" class="mover-edit-input">
            </label>
            <label class="mover-field">Повтори новата парола:
                <input type="password" name="confirm" autocomplete="new-password" class="mover-edit-input">
            </label>
            <p class="mover-form-error" style="display:none;color:#dc2626"></p>
            <div class="mover-modal-buttons">
                <button type="submit" class="mover-btn-save">Смени паролата</button>
                <button type="button" class="mover-btn-cancel">Отказ</button>
            </div>
        </form>`;
    document.body.appendChild(modal);
    const form = modal.querySelector('form');
    const error = modal.querySelector('.mover-form-error');
    const showError = (text) => { error.textContent = text; error.style.display = 'block'; };
    modal.querySelector('.mover-btn-cancel').onclick = () => modal.remove();
    form.onsubmit = async (event) => {
        event.preventDefault();
        const current = form.current.value;
        const next = form.next.value;
        if (next.length < 10) { showError('Паролата трябва да е поне 10 знака.'); return; }
        if (form.confirm.value !== next) { showError('Паролите не съвпадат.'); return; }
        try {
            const res = await fetch('mover-admin/change-password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ current, next })
            });
            const data = await res.json();
            if (data.ok) { modal.remove(); showToast('Паролата е сменена.', 'success'); }
            else if (res.status === 401) showError('Сегашната парола е грешна.');
            else showError('Паролата не беше сменена. Опитай отново.');
        } catch (e) {
            showError('Смяната не е достъпна в момента.');
        }
    };
}

function restorePrevious() {
    moverConfirm('Да върна ли съдържанието отпреди последния запис? Ако сбъркаш, натисни бутона пак — връщането може да се отмени.', async () => {
        try {
            const res = await fetch('mover-admin/restore.php?page=' + moverPageName(), { method: 'POST' });
            const data = await res.json();
            if (data.ok) {
                showToast('Върната е предишната версия. Презареждам...', 'success');
                setTimeout(() => window.location.reload(), 800);
            } else if (res.status === 404) {
                showToast('Няма предишна версия за връщане.', 'error');
            } else {
                showToast('Връщането не мина. Опитай отново.', 'error');
            }
        } catch (error) {
            showToast('Връщането не е достъпно в момента.', 'error');
        }
    });
}

async function saveAllContent() {
    const saveBtn = document.getElementById('mover-global-save');
    const original = saveBtn.textContent;
    saveBtn.textContent = '⏳ Запазване...';
    saveBtn.disabled = true;
    try {
        const content = collectAllContent();
        const res = await fetch('mover-admin/save.php?page=' + moverPageName(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(content)
        });
        const result = await res.json().catch(() => ({}));
        if (res.ok && result.ok) {
            localStorage.removeItem('mover_content_backup');
            showToast('✅ Запазено. Промените са на живо.', 'success');
        } else if (res.status === 403) {
            localStorage.setItem('mover_content_backup', JSON.stringify(content));
            showToast('Сесията е изтекла. Влез отново с #admin — промените са пазени локално.', 'error');
        } else {
            localStorage.setItem('mover_content_backup', JSON.stringify(content));
            showToast('Записът не мина. Промените са пазени локално, опитай пак.', 'error');
        }
    } catch (error) {
        showToast('Няма връзка със сървъра. Опитай пак.', 'error');
    } finally {
        saveBtn.textContent = original;
        saveBtn.disabled = false;
    }
}

// ---------- Качване на снимки ----------

function moverTriggerImageUpload(el) {
    if (!isAdmin) return;
    el.querySelector('input')?.click();
}

async function moverHandleImageUpload(inputElement) {
    const file = inputElement.files[0];
    if (!file) return;
    const uploadDiv = inputElement.closest('.img-upload');
    const img = uploadDiv.querySelector('img');
    const reader = new FileReader();
    reader.onload = () => { img.src = reader.result; };
    reader.readAsDataURL(file);

    try {
        const formData = new FormData();
        formData.append('image', file);
        const response = await fetch('mover-admin/upload.php', { method: 'POST', body: formData });
        const data = await response.json().catch(() => ({}));
        if (response.ok && data.ok) {
            img.src = data.url;
            uploadDiv.classList.add('has-image');
            showToast('✅ Снимката е качена. Натисни „Запази всичко“.', 'success');
        } else {
            throw new Error(data.error || 'Upload failed');
        }
    } catch (error) {
        showToast('Качването не мина. Провери файла и опитай пак.', 'error');
    }
}

// ---------- Съобщения ----------

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `mover-toast mover-toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), type === 'error' ? 6000 : 3500);
}

// ---------- Старт ----------

let adminStarted = false;

document.addEventListener('DOMContentLoaded', () => {
    window.MoverCalculator.ready = loadCalculatorTariffs();
    if (isAdmin) { adminStarted = true; adminLogin(); }
    else loadContent();
});

// Ако #admin се добави след зареждането (без рефреш), пак искаме парола.
window.addEventListener('hashchange', () => {
    if (window.location.hash === '#admin' && !adminStarted) {
        adminStarted = true;
        adminLogin();
    }
});
