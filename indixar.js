// 1. الأقسام التي سيتم إخفائها بالكامل
const SECTIONS_TO_HIDE_IN_ARRIVAL = [
    'المسافرين الزيارة',
    'المسافرين المقيمين',
    'المواطنين',
    'اشعار عن رحلات'
];

// 2. الكروت الفردية التي سيتم إخفائها (من قسم أخرى)
const CARDS_TO_HIDE_IN_ARRIVAL = [
    'ارتباط بصمة',
    'عدم قبول بصمة',
    'إشعار',
    'إشعار قبض/منع'
];

// دالة تغيير الوضع
function setFlightMode(mode) {
    localStorage.setItem('saved_flight_mode', mode);
    
    const btnDep = document.getElementById('btn-departure');
    const btnArr = document.getElementById('btn-arrival');
    
    if (mode === 'arrival') {
        if(btnArr) btnArr.classList.add('active');
        if(btnDep) btnDep.classList.remove('active');
    } else {
        if(btnDep) btnDep.classList.add('active');
        if(btnArr) btnArr.classList.remove('active');
    }

    document.documentElement.classList.toggle('flight-arrival', mode === 'arrival');
    applyVisibilityLogic(mode);
}

// دالة تطبيق منطق الإخفاء والإظهار
function applyVisibilityLogic(mode) {
    const sectionBlocks = document.querySelectorAll('.section-block');
    const searchInput = document.getElementById('menuSearch');
    const isSearching = searchInput && searchInput.value.trim() !== '';
    
    sectionBlocks.forEach(block => {
        const titleEl = block.querySelector('.section-title');
        const gridMenu = block.querySelector('.grid-menu');
        
        if (!titleEl || !gridMenu) return;

        const titleText = titleEl.textContent.trim();
        const cards = gridMenu.querySelectorAll('.card');
        const countBadge = titleEl.querySelector('.sec-count');
        
        const isTargetSection = SECTIONS_TO_HIDE_IN_ARRIVAL.some(target => titleText.includes(target));
        let placeholder = gridMenu.querySelector('.arrival-placeholder');
        
        let visibleCount = 0;

        if (mode === 'arrival') {
            if (isTargetSection) {
                // إخفاء القسم بالكامل
                let keep = 0;
                cards.forEach(card => {
                    if (card.classList.contains('arrival-only-card')) { card.style.display = ''; keep++; }
                    else card.style.display = 'none';
                });
                if (countBadge) countBadge.style.display = 'none';

                if (!placeholder) {
                    gridMenu.insertAdjacentHTML('beforeend', 
                        '<div class="arrival-placeholder"><i class="fas fa-tools" style="color:var(--gold); margin-left:5px; font-size:1.2rem;"></i> سيتم إضافة كروت القدوم مستقبلاً</div>'
                    );
                    placeholder = gridMenu.querySelector('.arrival-placeholder');
                }
                placeholder.style.display = keep ? 'none' : 'block';
            } else {
                // للأقسام غير المخفية بالكامل (مثل "أخرى")، يتم إخفاء الكروت المحددة فقط
                cards.forEach(card => {
                    const cardSpan = card.querySelector('span');
                    const cardText = cardSpan ? cardSpan.textContent.trim() : '';
                    const isTargetCard = CARDS_TO_HIDE_IN_ARRIVAL.includes(cardText);

                    if (isTargetCard) {
                        card.style.display = 'none';
                    } else {
                        if (!isSearching) card.style.display = '';
                        if (card.style.display !== 'none') visibleCount++;
                    }
                });
                
                if (countBadge) {
                    countBadge.style.display = '';
                    countBadge.textContent = visibleCount;
                }
                if (placeholder) placeholder.style.display = 'none';
            }
        } else {
            // وضع المغادرة الطبيعي (استعادة جميع الكروت والعدادات)
            cards.forEach(card => {
                if (!isSearching) {
                    card.style.display = '';
                }
                if (card.style.display !== 'none') visibleCount++;
            });
            
            if (countBadge) {
                countBadge.style.display = '';
                countBadge.textContent = visibleCount;
            }
            
            if (placeholder) placeholder.style.display = 'none';
        }
    });
    fixQuickSection(mode);
}

// الوصول السريع: يخفي كروت الوضع الآخر (قدوم/مغادرة) ولا يعرض إلا ما يناسب الوضع المختار
function fixQuickSection(mode) {
    const quick = document.getElementById('quickSection');
    if (!quick) return;
    const searchInput = document.getElementById('menuSearch');
    if (searchInput && searchInput.value.trim() !== '') return;
    const hiddenKeys = new Set();
    document.querySelectorAll('#mainMenu .section-block').forEach(block => {
        if (block.id === 'quickSection') return;
        const t = (block.querySelector('.section-title') || {}).textContent || '';
        const hideAll = mode === 'arrival'
            ? SECTIONS_TO_HIDE_IN_ARRIVAL.some(x => t.includes(x))
            : block.classList.contains('returnees-block');
        block.querySelectorAll('.card').forEach(c => {
            const k = c.getAttribute('data-key') || ((c.querySelector('span') || {}).textContent || '').trim();
            const only = c.classList.contains('arrival-only-card');
            if (only) { if (mode !== 'arrival') hiddenKeys.add(k); return; }
            if (hideAll || (mode === 'arrival' && CARDS_TO_HIDE_IN_ARRIVAL.includes(k))) hiddenKeys.add(k);
        });
    });
    quick.querySelectorAll('.card').forEach(c => {
        c.style.display = hiddenKeys.has(c.getAttribute('data-key')) ? 'none' : '';
    });
}

// التهيئة الأولية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    const savedMode = localStorage.getItem('saved_flight_mode') || 'departure';
    
    setTimeout(() => {
        setFlightMode(savedMode);
    }, 100);

    // مراقبة شريط البحث
    const searchInput = document.getElementById('menuSearch');
    const searchClear = document.getElementById('searchClear');
    
    if(searchInput) {
        searchInput.addEventListener('input', () => {
            const currentMode = localStorage.getItem('saved_flight_mode') || 'departure';
            setTimeout(() => applyVisibilityLogic(currentMode), 50);
        });
    }
    if(searchClear) {
        searchClear.addEventListener('click', () => {
            const currentMode = localStorage.getItem('saved_flight_mode') || 'departure';
            setTimeout(() => applyVisibilityLogic(currentMode), 50);
        });
    }
});

/* ======================================================
   قسم المعادين (يظهر في القدوم فقط)
   كل بياناته ومنطقه هنا، ولا يعدل سكربت الصفحة الأساسي.
   ====================================================== */
const N_PREV   = 'ســـــوابـــق - مـــنــع دخــــول .';
const N_PREV2  = 'ســـــوابـــق - مـــنــع دخــــول';
const N_DEPORT = 'مـــرحـل - مــنــع دخـــول';
const SIGN_OFF = 'بـأمــل إطــلاع سـعـادتـكـم والتـوجـيه';

// الحقول: [مفتاح, عنوان, قيمة افتراضية]  أو {h:'عنوان فرعي'}
const DEPORT_FIELDS = (nat, viol) => [
    ['name', 'الاسم', ''], ['nat', 'الجنسية في الترحيل', nat], ['date', 'تاريخ الترحيل', ''],
    ['dept', 'الإدارة', ''], ['viol', 'المخالفة', viol]
];

const RETURNEES_CARDS = {
    arrivalHousing: {
        label: 'اشعار ايواء', icon: 'fa-bed', title: 'إشعار إيواء قدوم', hall: true,
        header: 'اشـــعــــار إيــــــواء قـــــدوم', footer: 'ولــســعــادتــكــم تــحــــيـــاتـــــي', footerBlank: false,
        noteBtns: [
            N_PREV, '- لاتحمل تـأشيـرة دخــول .', '- تجاوز مدة الاقامة المحددة في التاشيرة .',
            '- تاريخ الترحيل:', '( لم يكـمـل المـدة النـظامـية )'
        ],
        defNotes: [], groups: []
    },
    multiDeport: {
        label: 'مسافر اكثر من ترحيل', icon: 'fa-people-arrows', title: 'مسافر اكثر من ترحيل',
        footer: SIGN_OFF, footerBlank: true,
        defVisa: 'عمرة',
        noteBtns: ['لــديه اكثر من ترحيل', N_DEPORT],
        defNotes: ['لــديه اكثر من ترحيل', N_DEPORT],
        groups: [
            { ui: 'بيانات الترحيل الأول', msg: 'بيانات الترحيل الاول :- ', id: 'd1',
              fields: DEPORT_FIELDS('', '') },
            { ui: 'بيانات الترحيل الثاني', msg: 'بيانات الترحيل الثاني :-', id: 'd2',
              fields: DEPORT_FIELDS('', '') }
        ]
    },
    hasPrevious: {
        label: 'مسافر لديه سوابق', icon: 'fa-gavel', title: 'مسافر لديه سوابق',
        footer: SIGN_OFF, footerBlank: true,
        noteBtns: [N_PREV2], defNotes: [N_PREV2],
        groups: [
            { ui: 'بيانات السابقة', msg: 'بيانات السابقة:-', id: 'p1', fields: [
                ['name', 'الاسم', ''], ['nat', 'الجنسية', ''], { h: 'الحكم على النحو الآتي:-' },
                ['date', 'تاريخ الحكم', ''], ['desc', 'وصف الحكم', ''],
                ['crime', 'نوع الجريمة', ''], ['court', 'جهة اصدار الحكم', '']
            ] }
        ]
    },
    visaGrant: {
        label: 'توجيه بشأن منح تأشيرة', icon: 'fa-passport', title: 'توجيه بشأن منح تأشيرة',
        section: 'الزيارة', custom: true, noVisa: true,
        footer: '*بـإمـل إطـلاع سعادتكم والتـوجيه حيـال منـحهم من عـدمـه*', footerBlank: true,
        noteBtns: [],
        defNotes: ['قدم الموضح بياناته أعلاه ويرغب بالحصول على تأشيـرة سياحية عند الوصول وعند التحقق من استيفاء الشروط اتضح انه ................'],
        groups: []
    },
    arrivalFlight: {
        label: 'اشعار قدوم رحلة', icon: 'fa-plane-arrival', title: 'إشعار قدوم رحلة', section: 'اشعار عن رحلات',
        fields: [
            { k: 'day', label: 'اليوم', auto: 'day' }, { k: 'date', label: 'التاريخ', auto: 'date', cls: 'en-num' },
            { k: 'time', label: 'وقت الوصول', ph: '11:00 ص' },
            { k: 'hall', label: 'الصالة', opts: ['1', '2', '5'] },
            { k: 'air', label: 'الخطوط', airline: true }, { k: 'flight', label: 'رقم الرحلة', cls: 'en-num', ltr: true },
            { k: 'origin', label: 'جهة القدوم' },
            { k: 'pax', label: 'عدد الركاب', num: true }, { k: 'crew', label: 'الملاحين', num: true },
            { k: 'total', label: 'المجموع', num: true, total: true }
        ],
        msg: v => ['إشعار قدوم', '', `اليوم: ${v('day')}`, `التاريخ: ${v('date')}`, `وقت الوصول : ${v('time')}`, '———',
            `الصالة: ${v('hall')}`, `الخطوط: ${v('air')}`, `رقم الرحلة: ${v('flight').toUpperCase()}`, `جهة القدوم : ${v('origin')}`,
            `عدد الركاب: ${v('pax')}`, `الملاحين : ${v('crew')}`, `المجموع : ${v('total')}`, 'لإطلاع سعادتكم والإحاطة.'].join('\n')
    },
    arrivalDone: {
        label: 'قدوم بعد انتهاء الإجراءات', icon: 'fa-plane-circle-check', title: 'إشعار قدوم بعد انتهاء إجراءات الدخول', section: 'اشعار عن رحلات',
        fields: [
            { k: 'day', label: 'اليوم', auto: 'day' }, { k: 'date', label: 'التاريخ', auto: 'date', cls: 'en-num' },
            { k: 'air', label: 'الخطوط', airline: true }, { k: 'flight', label: 'رقم الرحلة', cls: 'en-num', ltr: true },
            { k: 'origin', label: 'جهة القدوم' },
            { k: 'pax', label: 'عدد الركاب', num: true }, { k: 'crew', label: 'عدد الملاحين', num: true }
        ],
        msg: v => [`أحيط سعادتكم أنه لهذا اليوم ${v('day')} الموافق ${v('date')} قدمت رحلة طيران ${v('air')} رقم ${v('flight').toUpperCase()} والقادمة  من ${v('origin')} وعلى متنها عدد ${v('pax')} راكب وعدد ${v('crew')} ملاحين`,
            'تم إنهاء إجراءات دخولهم بدون ملاحظات', '', '', '*بأمل اطلاع سعادتكم و الإحاطة*'].join('\n')
    },
    departureFlight: {
        label: 'اشعار مغادرة رحلة', icon: 'fa-plane-departure', title: 'إشعار مغادرة رحلة', section: 'اشعار عن رحلات', departureOnly: true,
        fields: [
            { k: 'day', label: 'اليوم', auto: 'day' }, { k: 'date', label: 'التاريخ', auto: 'date', cls: 'en-num' },
            { k: 'air', label: 'الخطوط', airline: true }, { k: 'flight', label: 'رقم الرحلة', cls: 'en-num', ltr: true },
            { k: 'dest', label: 'المتجهة إلى' },
            { k: 'pax', label: 'عدد الركاب', num: true }, { k: 'crew', label: 'عدد الملاحين', num: true },
            { k: 'time', label: 'عند الساعة', ph: '11:00 ص' }
        ],
        msg: v => [`أحيط سعادتكم أنه لهذا اليوم ${v('day')} الموافق ${v('date')} غادرت رحلة الخطوط ${v('air')} رقم ${v('flight').toUpperCase()}  والمتجهة إلى ${v('dest')} وعلى متنها عدد ${v('pax')} راكب و ${v('crew')} ملاح`,
            `عند الساعة: ${v('time')}`, '', '', '*بأمل اطلاع سعادتكم و الإحاطة*'].join('\n')
    },
    deportAndPrevious: {
        label: 'مسافر لديه ترحيل وسوابق', icon: 'fa-user-lock', title: 'مسافر لديه ترحيل وسوابق',
        footer: SIGN_OFF, footerBlank: true,
        noteBtns: [N_DEPORT, N_PREV2], defNotes: [N_DEPORT, N_PREV2],
        groups: [
            { ui: 'بيانات الترحيل', msg: '', id: 'd1',
              fields: DEPORT_FIELDS('', '') },
            { ui: 'بيانات السابقة', msg: 'بيانات السابقة:-', id: 'p1', fields: [
                ['name', 'الاسم', ''], ['nat', 'الجنسية', ''], { h: 'الحكم على النحو الآتي:-' },
                ['date', 'تاريخ الحكم', ''], ['stop', 'تاريخ الايقاف', ''], ['desc', 'وصف الحكم', ''],
                ['case', 'نوع القضية', ''], ['crime', 'نوع الجريمة', ''], ['court', 'جهة اصدار الحكم', '']
            ] }
        ]
    }
};

(function () {
    const style = document.createElement('style');
    style.textContent = `
        html:not(.flight-arrival) .returnees-block { display: none !important; }
        .rt-notes-btns { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; }
        .rt-notes-btns button {
            font-family: inherit; font-size: .85rem; padding: 8px 12px; cursor: pointer;
            border: 1px solid var(--line, #ccc); border-radius: 10px;
            background: var(--surface, #fff); color: var(--text, #222); text-align: right;
        }
        .rt-notes-btns button.active { background: var(--primary, #146c43); color: #fff; border-color: var(--primary, #146c43); }
        .rt-group-title { margin: 18px 0 8px; padding-top: 12px; border-top: 1px dashed var(--line, #ccc); font-weight: bold; color: var(--primary, #146c43); }
        html.flight-arrival .departure-only-card { display: none !important; }
        html:not(.flight-arrival) .arrival-only-card { display: none !important; }
        .rt-sub { margin: 10px 0 4px; font-weight: bold; font-size: .9rem; }
    `;
    document.head.appendChild(style);

    const fid = (card, gid, key) => `rt_${card}_${gid}_${key}`;
    const lines = ta => ta.value.split('\n').map(l => l.trim()).filter(Boolean);

    const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    function autoValue(kind) {
        if (kind === 'day') return DAYS[new Date().getDay()];
        try {
            const h = getTodayHijriParts(), p = n => String(n).padStart(2, '0');
            return `${h.year}/${p(h.month)}/${p(h.day)}`;
        } catch (e) { return ''; }
    }

    // نموذج بسيط من قائمة حقول (إشعارات الرحلات)
    function buildSimple(key, c) {
        const form = document.createElement('div');
        form.id = 'form-' + key;
        form.className = 'form-section';
        let h = `<div class="form-title">${c.title}</div>`;
        c.fields.forEach(f => {
            const id = fid(key, 'm', f.k);
            if (f.opts) {
                h += `<div class="input-group"><label>${f.label}</label><select id="${id}"><option value="" selected></option>${f.opts.map(o => `<option value="${o}">${o}</option>`).join('')}</select></div>`;
            } else {
                h += `<div class="input-group"><label>${f.label}</label><input type="${f.num ? 'number' : 'text'}" id="${id}"` +
                     `${f.auto ? ` data-auto="${f.auto}"` : ''}${f.cls ? ` class="${f.cls}"` : ''}${f.ph ? ` placeholder="${f.ph}"` : ''}${f.ltr ? ' dir="ltr" style="text-align:right"' : ''}${f.num ? ' min="0" inputmode="numeric"' : ''}>`;
                if (f.airline) h += `<div class="rt-notes-btns">${['السعودية', 'ناس', 'اديل', 'الرياض'].map(a => `<button type="button" data-air="${a}" data-for="${id}">${a}</button>`).join('')}</div>`;
                h += `</div>`;
            }
        });
        form.innerHTML = h;
        form.querySelectorAll('button[data-air]').forEach(b => b.addEventListener('click', () => {
            document.getElementById(b.dataset.for).value = b.dataset.air;
        }));
        const total = c.fields.find(f => f.total);
        if (total) {
            const sum = () => {
                const g = k => parseInt(form.querySelector('#' + fid(key, 'm', k)).value) || 0;
                form.querySelector('#' + fid(key, 'm', total.k)).value = g('pax') + g('crew');
            };
            ['pax', 'crew'].forEach(k => form.querySelector('#' + fid(key, 'm', k)).addEventListener('input', sum));
        }
        return form;
    }

    function buildForm(key, c) {
        if (c.fields) return buildSimple(key, c);
        const form = document.createElement('div');
        form.id = 'form-' + key;
        form.className = 'form-section';
        let h = `<div class="form-title">${c.title}</div>`;
        if (c.hall) h += `<div class="input-group"><label>رقم الصالة</label><select id="${fid(key,'m','hall')}"><option value="" selected></option><option value="1">1</option><option value="2">2</option><option value="5">5</option></select></div>`;
        h += `<div class="input-group"><label>الاسم</label><input type="text" id="${fid(key,'m','name')}" dir="ltr" style="text-align:right"></div>`;
        h += `<div class="input-group"><label>الجنسية</label><input type="text" id="${fid(key,'m','nat')}" data-default="${c.defNat || ''}"></div>`;
        if (!c.noVisa) h += `<div class="input-group"><label>نوع التأشيرة</label><input type="text" id="${fid(key,'m','visa')}" data-default="${c.defVisa || ''}"></div>`;
        h += `<div class="input-group"><label>الخطوط الناقلة</label><div class="row">` +
             `<input type="text" id="${fid(key,'m','flight')}" class="en-num" placeholder="رقم الرحلة (PF766)" dir="ltr">` +
             `<input type="text" id="${fid(key,'m','origin')}" placeholder="وجهة القدوم (لاهور)"></div></div>`;
        h += `<div class="input-group"><label>الملاحظة</label><textarea id="${fid(key,'m','note')}" rows="5" placeholder="اكتب الملاحظة أو اختر من الأزرار..."></textarea><div class="rt-notes-btns" id="${fid(key,'m','btns')}"></div></div>`;
        c.groups.forEach(g => {
            h += `<div class="rt-group-title">${g.ui}</div>`;
            g.fields.forEach(f => {
                if (f.h) h += `<div class="rt-sub">${f.h}</div>`;
                else h += `<div class="input-group"><label>${f[1]}</label><input type="text" id="${fid(key,g.id,f[0])}" data-default="${f[2]}"${/date|stop/.test(f[0]) ? ' class="en-num" placeholder="1433/03/16"' : ''}></div>`;
            });
        });
        form.innerHTML = h;

        const ta = form.querySelector('#' + fid(key,'m','note'));
        const btns = form.querySelector('#' + fid(key,'m','btns'));
        const refresh = () => {
            const cur = lines(ta);
            btns.querySelectorAll('button').forEach(b => b.classList.toggle('active', cur.includes(b.dataset.note)));
        };
        c.noteBtns.forEach(note => {
            const b = document.createElement('button');
            b.type = 'button';
            b.dataset.note = note;
            b.textContent = note.replace(/^- /, '');
            b.addEventListener('click', () => {
                const cur = lines(ta), i = cur.indexOf(note);
                if (i > -1) cur.splice(i, 1); else cur.push(note); // نقرة ثانية تلغي الملاحظة
                ta.value = cur.join('\n');
                refresh();
            });
            btns.appendChild(b);
        });
        ta.addEventListener('input', refresh);
        form.addEventListener('rt-refresh', refresh);
        return form;
    }

    function buildReturnees() {
        const menu = document.getElementById('mainMenu');
        if (!menu || document.getElementById('returneesBlock')) return;
        const resTitle = Array.from(menu.children).find(el =>
            el.classList.contains('section-title') && el.textContent.includes('المقيمين'));

        const block = document.createElement('section');
        block.id = 'returneesBlock';
        block.className = 'section-block returnees-block';
        block.setAttribute('data-accent', 'rose');
        block.innerHTML = '<div class="section-title"><i class="fas fa-user-slash"></i> المعادين</div><div class="grid-menu">' +
            Object.keys(RETURNEES_CARDS).filter(k => !RETURNEES_CARDS[k].section).map(k => {
                const c = RETURNEES_CARDS[k];
                return `<div class="card" onclick="openForm('${k}')"><i class="fas ${c.icon}"></i><span>${c.label}</span></div>`;
            }).join('') + '</div>';
        if (resTitle) menu.insertBefore(block, resTitle); else menu.appendChild(block);

        // كروت تتبع قسمًا موجودًا (تظهر في القدوم فقط)
        Object.keys(RETURNEES_CARDS).forEach(k => {
            const c = RETURNEES_CARDS[k];
            if (!c.section) return;
            const t = Array.from(menu.children).find(el => el.classList.contains('section-title') && el.textContent.includes(c.section));
            const grid = t && t.nextElementSibling;
            if (!grid) return;
            const card = document.createElement('div');
            card.className = c.departureOnly ? 'card departure-only-card' : 'card arrival-only-card';
            card.setAttribute('onclick', `openForm('${k}')`);
            card.innerHTML = `<i class="fas ${c.icon}"></i><span>${c.label}</span>`;
            grid.appendChild(card);
        });

        let anchor = document.getElementById('form-stragglers') || document.querySelector('.form-section:last-of-type');
        Object.keys(RETURNEES_CARDS).forEach(k => {
            const f = buildForm(k, RETURNEES_CARDS[k]);
            if (anchor) { anchor.insertAdjacentElement('afterend', f); anchor = f; }
            else menu.parentElement.appendChild(f);
        });
    }

    // تعبئة القيم الافتراضية للحقول الفارغة (closeForm يفرغها)
    function applyDefaults(key) {
        const c = RETURNEES_CARDS[key], form = document.getElementById('form-' + key);
        if (!c || !form) return;
        form.querySelectorAll('input[data-auto]').forEach(i => { if (!i.value) i.value = autoValue(i.dataset.auto); });
        form.querySelectorAll('input[data-default]').forEach(i => { if (!i.value && i.dataset.default) i.value = i.dataset.default; });
        const ta = form.querySelector('textarea');
        if (ta && c.defNotes && !ta.value.trim()) ta.value = c.defNotes.join('\n');
        form.dispatchEvent(new Event('rt-refresh'));
    }

    function buildMessage(key) {
        const c = RETURNEES_CARDS[key];
        if (c.msg) return c.msg(k => ((document.getElementById(fid(key, 'm', k)) || {}).value || '').trim());
        const v = (g, k) => ((document.getElementById(fid(key, g, k)) || {}).value || '').trim();
        const airline = [v('m','flight').toUpperCase(), v('m','origin')].filter(Boolean).join(' - ');
        const note = lines(document.getElementById(fid(key,'m','note')));
        const out = [];
        if (c.custom) {
            return [`الإسـم / *${v('m','name')}*`, `الجنسية / *${v('m','nat')}*`,
                `الخطوط الناقلة /*${[v('m','flight').toUpperCase(), v('m','origin')].filter(Boolean).join('- ')}*`, '',
                'الـمــلاحـظـة / ', ...note, '', c.footer].join('\n');
        }
        if (c.header) { out.push(`${c.header} ${v('m','hall')}`.trim(), ''); }
        out.push(`الإسـم :${v('m','name')}`, `الجنـسيه : ${v('m','nat')}`,
                 `نـوع التأشيرة : ${v('m','visa')}`, `الخطوط الناقلة : ${airline}`, '',
                 'المـلاحظة /', ...note);
        c.groups.forEach(g => {
            out.push('');
            if (g.msg) out.push(g.msg, '');
            g.fields.forEach(f => out.push(f.h ? f.h : `${f[1]} : ${v(g.id, f[0])}`));
        });
        if (c.footerBlank) out.push('');
        out.push(c.footer);
        return out.join('\n');
    }

    document.addEventListener('DOMContentLoaded', () => {
        buildReturnees();

        const origSend = window.sendWhatsApp;
        window.sendWhatsApp = function () {
            if (typeof currentForm !== 'undefined' && RETURNEES_CARDS[currentForm]) {
                const text = buildMessage(currentForm);
                if (window.__captureMessage) { window.__captureMessage.text = text; return; }
                window.location.href = 'https://wa.me/?text=' + encodeURIComponent(text);
                return;
            }
            return origSend.apply(this, arguments);
        };

        const origOpen = window.openForm;
        window.openForm = function (id) {
            const r = origOpen.apply(this, arguments);
            applyDefaults(id);
            return r;
        };

        const origClose = window.closeForm;
        window.closeForm = function () {
            const r = origClose.apply(this, arguments);
            Object.keys(RETURNEES_CARDS).forEach(k => {
                const f = document.getElementById('form-' + k);
                if (f) f.dispatchEvent(new Event('rt-refresh'));
            });
            return r;
        };
    });
})();

// الرجوع للقائمة الرئيسية (بعد إرسال/نسخ/عودة) يجب أن يحافظ على الوضع المختار (مغادرة/قدوم)
window.addEventListener('load', () => {
    const reapply = () => setFlightMode(localStorage.getItem('saved_flight_mode') || 'departure');
    const origClose = window.closeForm;
    window.closeForm = function () {
        const r = origClose.apply(this, arguments);
        reapply();
        return r;
    };
    // تحديث الوصول السريع (إضافة/إزالة مفضلة) يعيد بناء القسم، فنعيد تطبيق الوضع
    const menu = document.getElementById('mainMenu');
    if (menu) new MutationObserver(reapply).observe(menu, { childList: true });
});
