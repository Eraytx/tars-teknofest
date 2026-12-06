/**
 * TARS UGV // TAKIM PORTALI v3
 * Tüm veriler bu tarayıcının localStorage'ında tutulur.
 * Ekip, departmanlar ve takvim aşağıdaki sabitlerden gelir; değişiklik gerekirse burayı düzenle.
 */
'use strict';

// ---------------------------------------------------------------------------
// EKİP
// ---------------------------------------------------------------------------
const DEPARTMENTS = [
    { key: 'Mekanik', label: 'Mekanik', icon: 'fa-gears', cls: 'mek' },
    { key: 'Elektrik-Elektronik', label: 'Elektrik-Elektronik', icon: 'fa-bolt', cls: 'ee' },
    { key: 'Yazılım', label: 'Yazılım', icon: 'fa-laptop-code', cls: 'yaz' },
    { key: 'Genel', label: 'Genel / Raporlama', icon: 'fa-flag', cls: 'gen' }
];

const TEAM = [
    { id: 'eray',     name: 'Eray',     dept: 'Elektrik-Elektronik', role: 'Takım Kaptanı • E-E Sorumlusu', lead: true, captain: true },
    { id: 'asburce',  name: 'Asburçe',  dept: 'Elektrik-Elektronik', role: 'Haberleşme ve Kontrol Sistemi' },
    { id: 'alper',    name: 'Alper',    dept: 'Elektrik-Elektronik', role: 'Güç ve Tahrik Sistemi' },
    { id: 'alperen',  name: 'Alperen',  dept: 'Mekanik',             role: 'Mekanik Sorumlusu', lead: true },
    { id: 'alp',      name: 'Alp',      dept: 'Mekanik',             role: 'Mekanik Üye' },
    { id: 'azra',     name: 'Azra',     dept: 'Mekanik',             role: 'Mekanik Üye' },
    { id: 'berkay',   name: 'Berkay',   dept: 'Yazılım',             role: 'Gömülü Yazılım ve Güvenlik' },
    { id: 'ertugrul', name: 'Ertuğrul', dept: 'Yazılım',             role: 'Otonomi ve Algılama' },
    { id: 'aytug',    name: 'Aytuğ',    dept: 'Yazılım',             role: 'Yer İstasyonu ve Entegrasyon' }
];

// ---------------------------------------------------------------------------
// TAKVİM (tahmini; resmi TEKNOFEST 2027 takvimi açıklanınca güncelle)
// ---------------------------------------------------------------------------
const PHASES = [
    { id: 1, title: 'Takım Kurulumu & Şartname Analizi', start: '2026-09-01', end: '2026-10-31', icon: 'fa-users-gear',
      desc: 'Departmanların kurulması, İKA şartnamesinin incelenmesi, ilk mimari kararlar.' },
    { id: 2, title: 'Kavramsal Tasarım', start: '2026-11-01', end: '2027-01-15', icon: 'fa-compass-drafting',
      desc: 'Şasi ve tahrik konsepti, güç ve haberleşme mimarisi, sensör seçimi, otonomi yazılım mimarisi.',
      milestone: { date: '2027-01-15', label: 'Kavramsal Tasarım Raporu teslimi (tahmini)' } },
    { id: 3, title: 'Detaylı Tasarım & Tedarik', start: '2027-01-16', end: '2027-02-28', icon: 'fa-cart-flatbed',
      desc: 'CAD detaylandırma, PCB tasarımları, malzeme ve sensör siparişleri, simülasyon.' },
    { id: 4, title: 'İmalat & Montaj', start: '2027-03-01', end: '2027-04-30', icon: 'fa-screwdriver-wrench',
      desc: 'Şasi imalatı, tahrik montajı, kablolama, gömülü yazılımın donanımda çalıştırılması.',
      milestone: { date: '2027-04-30', label: 'Detaylı Tasarım Raporu teslimi (tahmini)' } },
    { id: 5, title: 'Entegrasyon & Saha Testleri', start: '2027-05-01', end: '2027-08-15', icon: 'fa-road',
      desc: 'Otonom sürüş, yer istasyonu ve haberleşme testleri, arazi sürüşleri, yeterlilik videosu.' },
    { id: 6, title: 'TEKNOFEST 2027 Final', start: '2027-08-16', end: '2027-08-31', icon: 'fa-flag-checkered',
      desc: 'Final yarışması.', milestone: { date: '2027-08-25', label: 'TEKNOFEST 2027 finali (tahmini)' } }
];

const STATUSES = [
    { key: 'todo', label: 'YAPILACAK', dot: 'dot-todo' },
    { key: 'in_progress', label: 'DEVAM EDİYOR', dot: 'dot-progress' },
    { key: 'review', label: 'İNCELEME & TEST', dot: 'dot-review' },
    { key: 'done', label: 'TAMAMLANDI', dot: 'dot-done' }
];

const DOC_CATEGORIES = [
    { key: 'Rapor', label: 'Rapor & Şartname' },
    { key: 'CAD', label: 'CAD & 3D' },
    { key: 'Elektronik', label: 'PCB & Şematik' },
    { key: 'Yazılım', label: 'Yazılım & Konfigürasyon' },
    { key: 'Diğer', label: 'Diğer' }
];

const STORE_KEY = 'tars_portal_v3';
const USER_KEY = 'tars_portal_v3_user';

// ---------------------------------------------------------------------------
// YARDIMCILAR
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const memberById = (id) => TEAM.find((m) => m.id === id);
const deptOf = (key) => DEPARTMENTS.find((d) => d.key === key) || DEPARTMENTS[3];
const todayStr = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const parseDay = (s) => new Date(s + 'T00:00:00');
const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 86400000);
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const fmtDate = (s) => { if (!s) return ''; const d = new Date(s.length === 10 ? s + 'T00:00:00' : s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const fmtDateTime = (s) => { const d = new Date(s); return `${fmtDate(s)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const safeUrl = (u) => { try { const x = new URL(u); return ['http:', 'https:'].includes(x.protocol) ? x.href : ''; } catch { return ''; } };
function timeAgo(iso) {
    const s = Math.floor((Date.now() - new Date(iso)) / 1000);
    if (s < 60) return 'az önce';
    if (s < 3600) return `${Math.floor(s / 60)} dk önce`;
    if (s < 86400) return `${Math.floor(s / 3600)} saat önce`;
    if (s < 86400 * 7) return `${Math.floor(s / 86400)} gün önce`;
    return fmtDate(iso);
}
function assigneeLabel(a) {
    if (!a) return '—';
    if (a === 'all') return 'Tüm Ekip';
    if (a.startsWith('dept:')) return deptOf(a.slice(5)).label + ' Ekibi';
    const m = memberById(a);
    return m ? m.name : a; // eski kayıtlardan gelen serbest metin
}
function isAssignedTo(task, memberId) {
    const m = memberById(memberId);
    if (!m) return false;
    return task.assignee === memberId || task.assignee === 'all' || task.assignee === 'dept:' + m.dept;
}
const isOverdue = (t) => t.status !== 'done' && t.dueDate && t.dueDate < todayStr();

// ---------------------------------------------------------------------------
// VERİ
// ---------------------------------------------------------------------------
let db = { tasks: [], documents: [], announcements: [], activities: [] };
let me = null;

function load() {
    try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) { db = Object.assign(db, JSON.parse(raw)); return; }
    } catch (e) { console.warn('Veri okunamadı', e); }
    migrateOldData();
}

function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); }
    catch (e) { toast('Kaydedilemedi: tarayıcı depolaması dolu olabilir.', true); }
}

// Eski portal (v2) verisi varsa yeni yapıya taşı
function migrateOldData() {
    const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
    const oldTasks = read('tars_tasks_v2');
    const oldDocs = read('tars_docs_v2');
    const oldAnns = read('tars_ann_v2');
    const deptMap = { 'Elektronik': 'Elektrik-Elektronik', 'Yönetim': 'Genel' };
    const now = new Date().toISOString();
    if (Array.isArray(oldTasks)) {
        db.tasks = oldTasks.map((t) => ({
            id: uid(), title: t.title || 'Başlıksız', desc: t.desc || '',
            dept: deptMap[t.dept] || t.dept || 'Genel', priority: t.priority || 'Normal',
            assignee: t.assignee || '', dueDate: t.dueDate || '', status: t.status || 'todo',
            createdBy: null, createdAt: now, updatedAt: now
        }));
    }
    if (Array.isArray(oldDocs)) {
        db.documents = oldDocs.map((d) => ({ id: uid(), title: d.title, category: d.category || 'Diğer', notes: d.notes || '', url: '', authorName: d.author || '', size: d.size || '', createdAt: now }));
    }
    if (Array.isArray(oldAnns)) {
        db.announcements = oldAnns.map((a) => ({ id: uid(), title: a.title, tag: a.tag || 'GENEL', content: a.content || '', authorName: a.author || '', meetingAt: '', location: '', createdAt: now }));
    }
    if (oldTasks || oldDocs || oldAnns) {
        db.activities = [{ text: 'Eski portaldaki kayıtlar yeni sürüme taşındı', icon: 'fa-database', at: now }];
    }
    save();
}

function log(text, icon) {
    db.activities.unshift({ text, icon, at: new Date().toISOString(), by: me?.id });
    db.activities = db.activities.slice(0, 40);
}

// ---------------------------------------------------------------------------
// GİRİŞ (kimlik seçimi)
// ---------------------------------------------------------------------------
function initAuth() {
    const sel = $('localMemberSelect');
    sel.innerHTML = DEPARTMENTS.filter((d) => TEAM.some((m) => m.dept === d.key)).map((d) =>
        `<optgroup label="${esc(d.label)}">${TEAM.filter((m) => m.dept === d.key).map((m) => `<option value="${m.id}">${esc(m.name)} — ${esc(m.role)}</option>`).join('')}</optgroup>`
    ).join('');
    $('localLoginBtn').addEventListener('click', () => {
        me = memberById(sel.value);
        localStorage.setItem(USER_KEY, me.id);
        enterApp();
    });
    $('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem(USER_KEY);
        me = null;
        $('portalMainApp').hidden = true;
        $('authScreen').classList.remove('hidden');
    });
    me = memberById(localStorage.getItem(USER_KEY));
    if (me) enterApp();
}

function enterApp() {
    $('authScreen').classList.add('hidden');
    $('portalMainApp').hidden = false;
    $('currentUserAvatar').textContent = me.name.charAt(0);
    $('currentUserName').textContent = me.name;
    $('currentUserRole').textContent = me.role;
    $('welcomeUserName').textContent = me.name.toLocaleUpperCase('tr-TR');
    renderAll();
}

// ---------------------------------------------------------------------------
// SEKMELER
// ---------------------------------------------------------------------------
function switchTab(tab) {
    document.querySelectorAll('.portal-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.portal-tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + tab));
    $('tabsNav').classList.remove('open');
    history.replaceState(null, '', '#' + tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------------------------------------------------------------------------
// GENEL BAKIŞ
// ---------------------------------------------------------------------------
function currentPhase() {
    const t = todayStr();
    return PHASES.find((p) => t >= p.start && t <= p.end) || (t < PHASES[0].start ? PHASES[0] : PHASES[PHASES.length - 1]);
}

function renderDashboard() {
    const t = todayStr();
    // Sıradaki milat
    const next = PHASES.filter((p) => p.milestone && p.milestone.date >= t).map((p) => p.milestone)[0];
    if (next) {
        $('nextMilestoneLabel').textContent = next.label.toLocaleUpperCase('tr-TR');
        $('nextMilestoneDays').textContent = daysBetween(t, next.date);
        $('nextMilestoneDate').textContent = fmtDate(next.date);
    } else {
        $('nextMilestoneLabel').textContent = 'SIRADAKİ MİLAT';
        $('nextMilestoneDays').textContent = '0';
        $('nextMilestoneDate').textContent = 'Takvim tamamlandı';
    }

    const total = db.tasks.length;
    const done = db.tasks.filter((x) => x.status === 'done').length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('donePct').textContent = `%${pct}`;
    $('donePctBar').style.width = pct + '%';
    $('donePct').title = `${done} / ${total} görev`;

    const mine = db.tasks.filter((x) => x.status !== 'done' && isAssignedTo(x, me.id))
        .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
    $('myOpenCount').textContent = mine.length;
    $('overdueCount').textContent = db.tasks.filter(isOverdue).length;
    $('openTasksBadge').textContent = db.tasks.filter((x) => x.status !== 'done').length;

    // Mevcut faz
    const ph = currentPhase();
    const span = Math.max(1, daysBetween(ph.start, ph.end));
    const elapsed = Math.min(span, Math.max(0, daysBetween(ph.start, t)));
    const phPct = Math.round((elapsed / span) * 100);
    const phaseTasks = db.tasks.filter((x) => x.dueDate && x.dueDate >= ph.start && x.dueDate <= ph.end);
    const phaseDone = phaseTasks.filter((x) => x.status === 'done').length;
    $('currentPhaseCard').innerHTML = `
        <div class="phase-card-header">
            <div class="phase-indicator">
                <span class="phase-tag">MEVCUT FAZ ${ph.id} • ${fmtDate(ph.start)} – ${fmtDate(ph.end)}</span>
                <h3>${esc(ph.title)}</h3>
            </div>
            <span class="phase-pct">Sürenin %${phPct}'i geçti</span>
        </div>
        <div class="phase-progress-track"><div class="phase-progress-fill" style="width:${phPct}%"></div></div>
        <p class="phase-desc">${esc(ph.desc)}</p>
        <p class="phase-desc dim">Bu faz içinde bitiş tarihi olan görevler: <b>${phaseDone} / ${phaseTasks.length}</b> tamamlandı.</p>`;

    // Benim görevlerim
    $('myTasksList').innerHTML = mine.length ? mine.slice(0, 8).map((x) => `
        <button type="button" class="mini-task ${isOverdue(x) ? 'overdue' : ''}" data-task="${x.id}">
            <span class="priority-dot p-${esc(x.priority)}"></span>
            <span class="mini-task-title">${esc(x.title)}</span>
            <span class="mini-task-meta">${STATUSES.find((s) => s.key === x.status)?.label || ''}${x.dueDate ? ' • ' + fmtDate(x.dueDate) : ''}</span>
        </button>`).join('') : '<p class="empty-state">Sana atanmış açık görev yok.</p>';

    // Yaklaşan toplantı
    const nowIso = new Date().toISOString();
    const meeting = db.announcements.filter((a) => a.meetingAt && new Date(a.meetingAt).toISOString() >= nowIso)
        .sort((a, b) => new Date(a.meetingAt) - new Date(b.meetingAt))[0];
    if (meeting) {
        const d = new Date(meeting.meetingAt);
        $('nextMeetingBox').innerHTML = `
            <div class="featured-meeting-card">
                <div class="meeting-date-badge"><span class="m-day">${d.getDate()}</span><span class="m-month">${MONTHS[d.getMonth()].toLocaleUpperCase('tr-TR')}</span></div>
                <div class="meeting-details">
                    <h4>${esc(meeting.title)}</h4>
                    <p><i class="fa-regular fa-clock"></i> ${fmtDateTime(meeting.meetingAt)}</p>
                    ${meeting.location ? `<p><i class="fa-solid fa-location-dot"></i> ${linkify(meeting.location)}</p>` : ''}
                </div>
            </div>`;
    } else {
        $('nextMeetingBox').innerHTML = '<p class="empty-state">Planlanmış toplantı yok. Duyurular sekmesinden tarihli bir toplantı ekleyebilirsin.</p>';
    }

    // Hareketler
    $('activityFeedList').innerHTML = db.activities.length ? db.activities.slice(0, 8).map((a) => `
        <div class="activity-item">
            <div class="activity-icon"><i class="fa-solid ${esc(a.icon || 'fa-clock-rotate-left')}"></i></div>
            <div class="activity-text">
                <div class="activity-title">${esc(a.text)}</div>
                <span class="activity-time">${a.by ? esc(memberById(a.by)?.name || '') + ' • ' : ''}${timeAgo(a.at)}</span>
            </div>
        </div>`).join('') : '<p class="empty-state">Henüz hareket yok.</p>';
}

function linkify(text) {
    const u = safeUrl(text.trim());
    return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);
}

// ---------------------------------------------------------------------------
// GÖREVLER
// ---------------------------------------------------------------------------
function fillSelects() {
    const deptOpts = DEPARTMENTS.map((d) => `<option value="${esc(d.key)}">${esc(d.label)}</option>`).join('');
    $('taskDeptFilter').innerHTML = '<option value="all">Tüm departmanlar</option>' + deptOpts;
    $('taskDept').innerHTML = deptOpts;
    const people = TEAM.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('');
    $('taskPersonFilter').innerHTML = '<option value="all">Herkes</option>' + people;
    $('taskAssignee').innerHTML =
        `<optgroup label="Kişi">${people}</optgroup>` +
        `<optgroup label="Ekip">${DEPARTMENTS.slice(0, 3).map((d) => `<option value="dept:${esc(d.key)}">${esc(d.label)} Ekibi</option>`).join('')}<option value="all">Tüm Ekip</option></optgroup>`;
    $('taskStatus').innerHTML = STATUSES.map((s) => `<option value="${s.key}">${s.label}</option>`).join('');
    $('docCategory').innerHTML = DOC_CATEGORIES.map((c) => `<option value="${c.key}">${esc(c.label)}</option>`).join('');
}

function filteredTasks() {
    const q = $('taskSearch').value.trim().toLocaleLowerCase('tr-TR');
    const dept = $('taskDeptFilter').value;
    const person = $('taskPersonFilter').value;
    const prio = $('taskPriorityFilter').value;
    const mine = $('taskMineOnly').checked;
    return db.tasks.filter((t) =>
        (dept === 'all' || t.dept === dept) &&
        (person === 'all' || isAssignedTo(t, person)) &&
        (prio === 'all' || t.priority === prio) &&
        (!mine || isAssignedTo(t, me.id)) &&
        (!q || (t.title + ' ' + (t.desc || '') + ' ' + assigneeLabel(t.assignee)).toLocaleLowerCase('tr-TR').includes(q))
    );
}

const PRIO_ORDER = { Kritik: 0, 'Yüksek': 1, Normal: 2 };

function renderTasks() {
    const list = filteredTasks();
    $('kanbanBoard').innerHTML = STATUSES.map((s, i) => {
        const items = list.filter((t) => t.status === s.key)
            .sort((a, b) => (PRIO_ORDER[a.priority] ?? 3) - (PRIO_ORDER[b.priority] ?? 3) || (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
        return `
        <div class="kanban-column" data-status="${s.key}">
            <div class="column-header">
                <div class="col-title"><span class="col-dot ${s.dot}"></span> ${s.label}</div>
                <span class="col-count">${items.length}</span>
            </div>
            <div class="kanban-cards-container" data-status="${s.key}">
                ${items.map((t) => taskCard(t, i)).join('') || '<p class="empty-state small">Boş</p>'}
            </div>
        </div>`;
    }).join('');
}

function taskCard(t, idx) {
    const d = deptOf(t.dept);
    const prev = STATUSES[idx - 1], next = STATUSES[idx + 1];
    return `
    <div class="task-card ${isOverdue(t) ? 'overdue' : ''}" draggable="true" data-task="${t.id}">
        <div class="task-card-meta">
            <span class="dept-badge dept-${d.cls}">${esc(d.label)}</span>
            <span class="priority-badge p-${esc(t.priority)}">${esc(t.priority)}</span>
        </div>
        <h4 class="task-title">${esc(t.title)}</h4>
        ${t.desc ? `<p class="task-desc">${esc(t.desc)}</p>` : ''}
        <div class="task-card-footer">
            <span><i class="fa-solid fa-user"></i> ${esc(assigneeLabel(t.assignee))}</span>
            ${t.dueDate ? `<span class="due ${isOverdue(t) ? 'late' : ''}"><i class="fa-regular fa-calendar"></i> ${fmtDate(t.dueDate)}</span>` : ''}
        </div>
        <div class="task-actions-bar">
            ${prev ? `<button type="button" class="task-move-btn" data-move="${prev.key}" title="${prev.label}"><i class="fa-solid fa-arrow-left"></i></button>` : '<span></span>'}
            ${next ? `<button type="button" class="task-move-btn primary" data-move="${next.key}">${next.key === 'done' ? 'Tamamla' : next.key === 'in_progress' ? 'Başla' : 'İncelemeye al'} <i class="fa-solid fa-arrow-right"></i></button>` : ''}
        </div>
    </div>`;
}

function moveTask(id, status) {
    const t = db.tasks.find((x) => x.id === id);
    if (!t || t.status === status) return;
    t.status = status;
    t.updatedAt = new Date().toISOString();
    const label = STATUSES.find((s) => s.key === status).label.toLocaleLowerCase('tr-TR');
    log(`"${t.title}" → ${label}`, status === 'done' ? 'fa-circle-check' : 'fa-arrows-left-right');
    save(); renderAll();
}

function openTaskModal(task) {
    const f = $('taskForm');
    f.reset();
    $('taskId').value = task?.id || '';
    $('taskModalTitle').innerHTML = task ? '<i class="fa-solid fa-pen"></i> GÖREVİ DÜZENLE' : '<i class="fa-solid fa-thumbtack"></i> YENİ GÖREV';
    $('taskDeleteBtn').hidden = !task;
    if (task) {
        $('taskTitle').value = task.title;
        $('taskDept').value = task.dept;
        if (![...$('taskAssignee').options].some((o) => o.value === task.assignee)) {
            $('taskAssignee').insertAdjacentHTML('beforeend', `<option value="${esc(task.assignee)}" data-legacy>${esc(task.assignee || '—')} (eski kayıt)</option>`);
        }
        $('taskAssignee').value = task.assignee;
        $('taskPriority').value = task.priority;
        $('taskStatus').value = task.status;
        $('taskDueDate').value = task.dueDate || '';
        $('taskDesc').value = task.desc || '';
    } else {
        $('taskDept').value = me.dept;
        $('taskAssignee').value = me.id;
        $('taskStatus').value = 'todo';
    }
    openModal('taskModal');
    setTimeout(() => $('taskTitle').focus(), 50);
}

function onTaskSubmit(e) {
    e.preventDefault();
    const id = $('taskId').value;
    const data = {
        title: $('taskTitle').value.trim(),
        dept: $('taskDept').value,
        assignee: $('taskAssignee').value,
        priority: $('taskPriority').value,
        status: $('taskStatus').value,
        dueDate: $('taskDueDate').value,
        desc: $('taskDesc').value.trim(),
        updatedAt: new Date().toISOString()
    };
    if (!data.title) return;
    if (id) {
        Object.assign(db.tasks.find((t) => t.id === id), data);
        log(`Görev güncellendi: "${data.title}"`, 'fa-pen');
        toast('Görev güncellendi.');
    } else {
        db.tasks.push({ id: uid(), createdBy: me.id, createdAt: data.updatedAt, ...data });
        log(`Yeni görev: "${data.title}" → ${assigneeLabel(data.assignee)}`, 'fa-plus');
        toast('Görev eklendi.');
    }
    save(); closeModals(); renderAll();
}

function deleteTask() {
    const id = $('taskId').value;
    const t = db.tasks.find((x) => x.id === id);
    if (!t || !confirm(`"${t.title}" silinsin mi?`)) return;
    db.tasks = db.tasks.filter((x) => x.id !== id);
    log(`Görev silindi: "${t.title}"`, 'fa-trash-can');
    save(); closeModals(); renderAll();
    toast('Görev silindi.');
}

// ---------------------------------------------------------------------------
// EKİP
// ---------------------------------------------------------------------------
function renderTeam() {
    $('teamGrid').innerHTML = DEPARTMENTS.filter((d) => TEAM.some((m) => m.dept === d.key)).map((d) => `
        <div class="team-dept dept-border-${d.cls}">
            <h3><i class="fa-solid ${d.icon}"></i> ${esc(d.label)}</h3>
            ${TEAM.filter((m) => m.dept === d.key).sort((a, b) => (b.lead ? 1 : 0) - (a.lead ? 1 : 0)).map((m) => {
                const open = db.tasks.filter((t) => t.status !== 'done' && t.assignee === m.id);
                const late = open.filter(isOverdue).length;
                return `
                <button type="button" class="member-card" data-person="${m.id}" title="Görevlerini göster">
                    <span class="member-avatar ${m.lead ? 'lead' : ''}">${esc(m.name.charAt(0))}</span>
                    <span class="member-info">
                        <span class="member-name">${esc(m.name)} ${m.captain ? '<i class="fa-solid fa-crown" title="Kaptan"></i>' : ''}</span>
                        <span class="member-role">${esc(m.role)}</span>
                    </span>
                    <span class="member-stats">
                        <b>${open.length}</b> açık${late ? ` <span class="late">• ${late} geciken</span>` : ''}
                    </span>
                </button>`;
            }).join('')}
        </div>`).join('');
}

// ---------------------------------------------------------------------------
// DOKÜMANLAR
// ---------------------------------------------------------------------------
let docFilter = 'all';

function renderDocuments() {
    const counts = Object.fromEntries(DOC_CATEGORIES.map((c) => [c.key, db.documents.filter((d) => d.category === c.key).length]));
    $('docCategoriesBar').innerHTML =
        `<button type="button" class="doc-cat-btn ${docFilter === 'all' ? 'active' : ''}" data-cat="all">Tümü (${db.documents.length})</button>` +
        DOC_CATEGORIES.map((c) => `<button type="button" class="doc-cat-btn ${docFilter === c.key ? 'active' : ''}" data-cat="${c.key}">${esc(c.label)} (${counts[c.key]})</button>`).join('');
    const list = db.documents.filter((d) => docFilter === 'all' || d.category === docFilter)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    $('documentsTableBody').innerHTML = list.length ? list.map((d) => {
        const url = safeUrl(d.url || '');
        const author = d.authorId ? memberById(d.authorId)?.name : d.authorName;
        return `
        <tr>
            <td><div class="doc-title">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(d.title)}</a>` : esc(d.title)}</div>${d.notes ? `<div class="doc-notes">${esc(d.notes)}</div>` : ''}</td>
            <td><span class="doc-cat-pill">${esc(DOC_CATEGORIES.find((c) => c.key === d.category)?.label || d.category)}</span></td>
            <td>${esc(author || '—')}</td>
            <td>${esc(d.size || '—')}</td>
            <td>${fmtDate(d.createdAt)}</td>
            <td class="r">
                ${url ? `<a class="icon-btn" href="${esc(url)}" target="_blank" rel="noopener" title="Aç"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : '<span class="dim" title="Bağlantı yok">—</span>'}
                <button type="button" class="icon-btn danger" data-del-doc="${d.id}" title="Sil"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        </tr>`;
    }).join('') : `<tr><td colspan="6" class="empty-state">Bu kategoride doküman yok.</td></tr>`;
}

function onDocSubmit(e) {
    e.preventDefault();
    const url = safeUrl($('docLink').value.trim());
    if (!url) { toast('Geçerli bir http(s) bağlantısı gir.', true); return; }
    const doc = {
        id: uid(), title: $('docTitle').value.trim(), category: $('docCategory').value,
        notes: $('docNotes').value.trim(), url, authorId: me.id, size: '', createdAt: new Date().toISOString()
    };
    db.documents.push(doc);
    log(`Doküman eklendi: ${doc.title}`, 'fa-file-circle-plus');
    save(); closeModals(); renderAll();
    toast('Doküman eklendi.');
}

// ---------------------------------------------------------------------------
// DUYURULAR
// ---------------------------------------------------------------------------
function renderAnnouncements() {
    const list = [...db.announcements].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    $('announcementsList').innerHTML = list.length ? list.map((a) => {
        const author = a.authorId ? memberById(a.authorId)?.name : a.authorName;
        const tagCls = { 'ACİL': 'tag-urgent', 'TOPLANTI': 'tag-meeting', 'ATÖLYE': 'tag-workshop' }[a.tag] || 'tag-general';
        return `
        <article class="announcement-card ${tagCls}">
            <div class="ann-header">
                <span class="ann-tag ${tagCls}">${esc(a.tag)}</span>
                <button type="button" class="icon-btn danger" data-del-ann="${a.id}" title="Sil"><i class="fa-solid fa-trash-can"></i></button>
            </div>
            <h3 class="ann-title">${esc(a.title)}</h3>
            ${a.meetingAt ? `<p class="ann-meeting"><i class="fa-regular fa-clock"></i> ${fmtDateTime(a.meetingAt)}${a.location ? ` • <i class="fa-solid fa-location-dot"></i> ${linkify(a.location)}` : ''}</p>` : (a.location ? `<p class="ann-meeting"><i class="fa-solid fa-location-dot"></i> ${linkify(a.location)}</p>` : '')}
            <p class="ann-content">${esc(a.content)}</p>
            <div class="ann-footer"><span><i class="fa-solid fa-user"></i> ${esc(author || '—')}</span><span>${fmtDate(a.createdAt)}</span></div>
        </article>`;
    }).join('') : '<p class="empty-state">Henüz duyuru yok.</p>';
}

function onAnnSubmit(e) {
    e.preventDefault();
    const a = {
        id: uid(), title: $('annTitle').value.trim(), tag: $('annTag').value, content: $('annContent').value.trim(),
        meetingAt: $('annMeetingAt').value, location: $('annLocation').value.trim(), authorId: me.id, createdAt: new Date().toISOString()
    };
    db.announcements.push(a);
    log(`Duyuru: ${a.title}`, 'fa-bullhorn');
    save(); closeModals(); renderAll();
    toast('Duyuru yayınlandı.');
}

// ---------------------------------------------------------------------------
// TAKVİM
// ---------------------------------------------------------------------------
function renderTimeline() {
    const t = todayStr();
    $('timelineContainer').innerHTML = PHASES.map((p) => {
        const state = t > p.end ? 'completed' : (t >= p.start ? 'active' : 'upcoming');
        const badge = { completed: ['badge-done', 'TAMAMLANDI'], active: ['badge-active', 'ŞU ANKİ AŞAMA'], upcoming: ['badge-pending', 'YAKLAŞAN'] }[state];
        const icon = state === 'completed' ? 'fa-check' : p.icon;
        return `
        <div class="timeline-node ${state}">
            <div class="timeline-marker"><i class="fa-solid ${icon}"></i></div>
            <div class="timeline-content">
                <div class="node-meta">
                    <span class="node-phase">FAZ ${p.id}</span>
                    <span class="node-status-badge ${badge[0]}">${badge[1]}</span>
                    <span class="node-date">${fmtDate(p.start)} – ${fmtDate(p.end)}</span>
                </div>
                <h3 class="node-title">${esc(p.title)}</h3>
                <p class="node-desc">${esc(p.desc)}</p>
                ${p.milestone ? `<p class="node-milestone"><i class="fa-solid fa-flag"></i> ${fmtDate(p.milestone.date)}: ${esc(p.milestone.label)}${p.milestone.date >= t ? ` <b>(${daysBetween(t, p.milestone.date)} gün)</b>` : ''}</p>` : ''}
            </div>
        </div>`;
    }).join('');
}

// ---------------------------------------------------------------------------
// YEDEKLE / GERİ YÜKLE
// ---------------------------------------------------------------------------
function exportData() {
    const blob = new Blob([JSON.stringify({ app: 'tars-portal', version: 3, exportedAt: new Date().toISOString(), data: db }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tars-portal-yedek-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Yedek indirildi.');
}

function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(reader.result);
            const data = parsed.data || parsed;
            if (!Array.isArray(data.tasks)) throw new Error('format');
            if (!confirm(`Yedekte ${data.tasks.length} görev, ${(data.documents || []).length} doküman, ${(data.announcements || []).length} duyuru var. Bu tarayıcıdaki mevcut verilerin yerine geçsin mi?`)) return;
            db = { tasks: data.tasks, documents: data.documents || [], announcements: data.announcements || [], activities: data.activities || [] };
            log('Yedekten geri yüklendi', 'fa-upload');
            save(); renderAll();
            toast('Yedek yüklendi.');
        } catch { toast('Dosya okunamadı: geçerli bir portal yedeği değil.', true); }
    };
    reader.readAsText(file);
}

// ---------------------------------------------------------------------------
// MODAL & TOAST
// ---------------------------------------------------------------------------
function openModal(id) { $(id).classList.add('active'); }
function closeModals() {
    document.querySelectorAll('.modal-overlay.active').forEach((m) => m.classList.remove('active'));
    document.querySelectorAll('#taskAssignee option[data-legacy]').forEach((o) => o.remove());
}
let toastTimer;
function toast(msg, isError) {
    const el = $('toastNotification');
    $('toastMsg').textContent = msg;
    el.classList.toggle('error', !!isError);
    el.classList.add('active');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('active'), 3200);
}

// ---------------------------------------------------------------------------
// OLAYLAR
// ---------------------------------------------------------------------------
function renderAll() {
    if (!me) return;
    renderDashboard(); renderTasks(); renderTeam(); renderDocuments(); renderAnnouncements(); renderTimeline();
}

function bindEvents() {
    document.querySelectorAll('.portal-tab-btn').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    $('navToggle').addEventListener('click', () => $('tabsNav').classList.toggle('open'));

    document.addEventListener('click', (e) => {
        const el = e.target.closest('[data-open],[data-goto],[data-close],[data-move],[data-task],[data-person],[data-cat],[data-del-doc],[data-del-ann]');
        if (!el) { if (e.target.classList.contains('modal-overlay')) closeModals(); return; }
        if (el.dataset.open) {
            if (el.dataset.open === 'task') openTaskModal(null);
            if (el.dataset.open === 'doc') { $('docForm').reset(); openModal('docModal'); }
            if (el.dataset.open === 'ann') { $('annForm').reset(); openModal('annModal'); }
        } else if (el.dataset.goto) switchTab(el.dataset.goto);
        else if (el.hasAttribute('data-close')) closeModals();
        else if (el.dataset.move) { e.stopPropagation(); moveTask(el.closest('[data-task]').dataset.task, el.dataset.move); }
        else if (el.dataset.task) openTaskModal(db.tasks.find((t) => t.id === el.dataset.task));
        else if (el.dataset.person) { clearFilters(); $('taskPersonFilter').value = el.dataset.person; renderTasks(); switchTab('tasks'); }
        else if (el.dataset.cat) { docFilter = el.dataset.cat; renderDocuments(); }
        else if (el.dataset.delDoc) {
            const d = db.documents.find((x) => x.id === el.dataset.delDoc);
            if (d && confirm(`"${d.title}" listeden kaldırılsın mı?`)) { db.documents = db.documents.filter((x) => x !== d); log(`Doküman kaldırıldı: ${d.title}`, 'fa-trash-can'); save(); renderAll(); }
        } else if (el.dataset.delAnn) {
            const a = db.announcements.find((x) => x.id === el.dataset.delAnn);
            if (a && confirm(`"${a.title}" duyurusu silinsin mi?`)) { db.announcements = db.announcements.filter((x) => x !== a); save(); renderAll(); }
        }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModals(); });

    // Sürükle-bırak
    let dragId = null;
    $('kanbanBoard').addEventListener('dragstart', (e) => { const c = e.target.closest('.task-card'); if (c) { dragId = c.dataset.task; c.classList.add('dragging'); } });
    $('kanbanBoard').addEventListener('dragend', (e) => { e.target.closest?.('.task-card')?.classList.remove('dragging'); document.querySelectorAll('.kanban-column.drop').forEach((c) => c.classList.remove('drop')); });
    $('kanbanBoard').addEventListener('dragover', (e) => { const col = e.target.closest('.kanban-column'); if (col && dragId) { e.preventDefault(); document.querySelectorAll('.kanban-column.drop').forEach((c) => c !== col && c.classList.remove('drop')); col.classList.add('drop'); } });
    $('kanbanBoard').addEventListener('drop', (e) => { const col = e.target.closest('.kanban-column'); if (col && dragId) { e.preventDefault(); moveTask(dragId, col.dataset.status); dragId = null; } });

    ['taskSearch', 'taskDeptFilter', 'taskPersonFilter', 'taskPriorityFilter', 'taskMineOnly'].forEach((id) =>
        $(id).addEventListener(id === 'taskSearch' ? 'input' : 'change', renderTasks));
    $('clearTaskFilters').addEventListener('click', () => { clearFilters(); renderTasks(); });
    $('gotoMyTasks').addEventListener('click', () => { clearFilters(); $('taskMineOnly').checked = true; renderTasks(); switchTab('tasks'); });

    $('taskForm').addEventListener('submit', onTaskSubmit);
    $('taskDeleteBtn').addEventListener('click', deleteTask);
    $('taskAssignee').addEventListener('change', () => { const m = memberById($('taskAssignee').value); if (m) $('taskDept').value = m.dept; });
    $('docForm').addEventListener('submit', onDocSubmit);
    $('annForm').addEventListener('submit', onAnnSubmit);

    $('exportBtn').addEventListener('click', exportData);
    $('importBtn').addEventListener('click', () => $('importFileInput').click());
    $('importFileInput').addEventListener('change', (e) => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ''; });

    // Başka sekmede yapılan değişiklikleri yansıt
    window.addEventListener('storage', (e) => { if (e.key === STORE_KEY) { load(); renderAll(); } });
}

function clearFilters() {
    $('taskSearch').value = '';
    ['taskDeptFilter', 'taskPersonFilter', 'taskPriorityFilter'].forEach((id) => { $(id).value = 'all'; });
    $('taskMineOnly').checked = false;
}

document.addEventListener('DOMContentLoaded', () => {
    load();
    fillSelects();
    bindEvents();
    initAuth();
    const hash = location.hash.slice(1);
    if (hash && $('tab-' + hash)) switchTab(hash);
});
