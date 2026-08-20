(function () {
    var DEMO = window.DEMO;
    var AI = window.CirtecAI;

    var state = {
        entered: false,
        navOpen: true,
        view: 'key',
        selectedId: DEMO.stories[0].id,
        workspaceId: null,
        messageType: null,
        overrideReason: '',
        extracting: false,
        extracted: {},
        statuses: {},
        unread: {},
        completed: [],
        lastSoNumber: {},
        aiNote: '',
        chat: []
    };

    DEMO.stories.forEach(function (s) {
        state.statuses[s.id] = 'New';
        state.unread[s.id] = s.id !== state.selectedId;
        state.extracted[s.id] = false;
    });

    var els = {
        deckNav: document.getElementById('deckNav'),
        deckMain: document.getElementById('deckMain'),
        mastMenuBtn: document.getElementById('mastMenuBtn'),
        mastHelpBtn: document.getElementById('mastHelpBtn'),
        mastHelpPopup: document.getElementById('mastHelpPopup'),
        helpBody: document.getElementById('helpBody'),
        mastAiBtn: document.getElementById('mastAiBtn'),
        aiDrawer: document.getElementById('aiDrawer'),
        aiDrawerBody: document.getElementById('aiDrawerBody'),
        aiDrawerClose: document.getElementById('aiDrawerClose'),
        aiChatInput: document.getElementById('aiChatInput'),
        aiChatSend: document.getElementById('aiChatSend'),
        navQueue: document.getElementById('navQueue'),
        navCompleted: document.getElementById('navCompleted'),
        navSettings: document.getElementById('navSettings')
    };

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function money(n) {
        return '$' + Number(n).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function story() {
        return DEMO.storyById(state.workspaceId || state.selectedId);
    }

    function statusClass(status) {
        if (status === 'New') return 'is-new';
        if (status === 'Matching') return 'is-matching';
        if (status === 'Ready') return 'is-ready';
        if (status === 'Escalated') return 'is-escalated';
        if (status === 'BD requested') return 'is-bd';
        if (status === 'Completed') return 'is-completed';
        return '';
    }

    function helpKey() {
        if (state.view === 'key') return 'key';
        if (state.view === 'queue') return 'queue';
        if (state.view === 'completed') return 'completed';
        if (state.view === 'settings') return 'settings';
        if (state.view === 'so') return 'so';
        if (state.view === 'message') return 'message';
        if (state.view === 'workspace') {
            var s = story();
            if (s && s.type === 'mismatch') return 'workspace_mismatch';
            if (s && s.type === 'noquote') return 'workspace_noquote';
            return 'workspace_match';
        }
        return 'queue';
    }

    function renderHelp() {
        var h = DEMO.help[helpKey()] || DEMO.help.queue;
        var fn = (h.functions || []).map(function (t) {
            return '<li>' + escapeHtml(t) + '</li>';
        }).join('');
        var ai = (h.ai || []).map(function (t) {
            return '<li>' + escapeHtml(t) + '</li>';
        }).join('');
        els.helpBody.innerHTML =
            '<div class="help-title">' + escapeHtml(h.title) + '</div>' +
            '<div class="help-overview">' + escapeHtml(h.overview) + '</div>' +
            '<div class="help-label">On this screen</div>' +
            '<ul class="help-list">' + fn + '</ul>' +
            '<div class="help-ai">' +
            '<div class="help-label">Where AI assists</div>' +
            '<ul class="help-list">' + ai + '</ul>' +
            '</div>';
    }

    function closeHelp() {
        els.mastHelpPopup.classList.remove('open');
    }

    function toggleHelp() {
        var open = els.mastHelpPopup.classList.contains('open');
        closeHelp();
        if (!open) {
            renderHelp();
            els.mastHelpPopup.classList.add('open');
        }
    }

    function syncNav() {
        var map = { queue: els.navQueue, workspace: els.navQueue, so: els.navQueue, message: els.navQueue, completed: els.navCompleted, settings: els.navSettings };
        [els.navQueue, els.navCompleted, els.navSettings].forEach(function (btn) {
            btn.classList.toggle('active', map[state.view] === btn);
        });
        els.deckNav.classList.toggle('hidden', !state.entered);
        els.deckNav.classList.toggle('collapsed', state.entered && !state.navOpen);
        els.mastMenuBtn.style.visibility = state.entered ? 'visible' : 'hidden';
    }

    function setView(view) {
        state.view = view;
        closeHelp();
        if (view !== 'workspace' && view !== 'so' && view !== 'message') {
            closeDrawer();
        }
        render();
    }

    function contextPayload() {
        var s = story();
        if (!s) return { site: DEMO.location, note: 'No PO selected.' };
        return {
            site: DEMO.location,
            user: DEMO.userName,
            customer: s.customer,
            poNumber: s.poNumber,
            quoteNumber: s.quoteNumber || null,
            type: s.type,
            status: state.statuses[s.id],
            extracted: s.extracted,
            m2m: s.m2m,
            compare: s.compare
        };
    }

    function liveOrCanned(kind, prompt) {
        var s = story();
        var canned = s ? s.canned[kind] : '';
        if (!AI.hasKey()) {
            return Promise.resolve({ text: canned, source: 'canned' });
        }
        return AI.complete(prompt, contextPayload()).then(function (text) {
            return { text: text, source: 'live' };
        }).catch(function () {
            return { text: canned, source: 'canned-fallback' };
        });
    }

    function canCreateSO(s) {
        if (!s) return false;
        if (s.type === 'match') return true;
        return !!(state.overrideReason && state.overrideReason.trim());
    }

    /* ===== Views ===== */

    function renderKey() {
        var saved = AI.hasKey();
        els.deckMain.innerHTML =
            '<div class="screen">' +
            '<div class="screen-header">Welcome</div>' +
            '<div class="screen-body scroll">' +
            '<div class="card">' +
            '<div class="card-header">Welcome</div>' +
            '<div class="card-body center">' +
            '<img class="key-logo" src="CirtecLogo.jpg" alt="Cirtec Medical" onerror="this.style.display=\'none\'">' +
            '<div class="key-app-name">Cirtec Management System</div>' +
            '<div class="key-app-sub">Order Entry</div>' +
            '<div class="key-site">' + escapeHtml(DEMO.location) + '  ·  ' + escapeHtml(DEMO.userName) + '</div>' +
            '<hr class="key-divider">' +
            '<label class="key-label" for="apiKeyInput">OpenAI key (optional)</label>' +
            '<input class="key-input" id="apiKeyInput" type="password" autocomplete="off" placeholder="' +
            (saved ? escapeHtml(AI.masked()) + ' — saved this tab' : 'sk-…') + '">' +
            '<div class="key-hint">Used only in this browser tab for Ask AI and drafted Escalation / BD text. Extract and compare are scripted and do not need a key.</div>' +
            '<div class="btn-row">' +
            '<button type="button" class="btn btn-primary" id="btnContinueKey">Continue</button>' +
            '<button type="button" class="btn btn-secondary" id="btnContinueNoAi">Continue without AI</button>' +
            '</div>' +
            '</div></div></div></div>';
    }

    function enterApp(saveFromInput) {
        if (saveFromInput) {
            var input = document.getElementById('apiKeyInput');
            if (input && input.value.trim()) AI.setKey(input.value.trim());
        }
        state.entered = true;
        state.navOpen = true;
        setView('queue');
    }

    function renderInbox() {
        return DEMO.stories.map(function (s) {
            return (
                '<button type="button" class="inbox-item' +
                (state.selectedId === s.id ? ' selected' : '') +
                (state.unread[s.id] ? ' unread' : '') +
                '" data-select-po="' + s.id + '">' +
                '<div class="inbox-from-row"><span class="inbox-from">' + escapeHtml(s.email.fromName) + '</span>' +
                '<span class="inbox-time">' + escapeHtml(s.email.time) + '</span></div>' +
                '<div class="inbox-subject">' + escapeHtml(s.email.subject) + '</div>' +
                '<div class="inbox-preview">' + escapeHtml(s.email.preview) + '</div>' +
                '<span class="inbox-attach">' + escapeHtml(s.email.attachment) + '</span>' +
                '</button>'
            );
        }).join('');
    }

    function renderStrip() {
        return DEMO.stories.map(function (s) {
            var st = state.statuses[s.id];
            return (
                '<span class="status-pill ' + statusClass(st) + '">' +
                escapeHtml(s.shortName) + ': <strong>' + escapeHtml(st) + '</strong></span>'
            );
        }).join('');
    }

    function renderEmail(s) {
        var body = s.email.body.map(function (p) {
            return '<p>' + escapeHtml(p) + '</p>';
        }).join('');
        return (
            '<div class="email-pane">' +
            '<div class="email-meta">' +
            '<div class="email-subject">' + escapeHtml(s.email.subject) + '</div>' +
            '<div class="email-grid">' +
            '<strong>From</strong><span>' + escapeHtml(s.email.fromName) + ' &lt;' + escapeHtml(s.email.from) + '&gt;</span>' +
            '<strong>To</strong><span>' + escapeHtml(s.email.to) + '</span>' +
            '<strong>Time</strong><span>Today · ' + escapeHtml(s.email.time) + '</span>' +
            '<strong>Status</strong><span>' + escapeHtml(state.statuses[s.id]) + '</span>' +
            '</div></div>' +
            '<div class="email-body">' + body +
            '<div class="email-attach-row">' +
            '<span class="attach-chip">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>' +
            escapeHtml(s.email.attachment) +
            '</span>' +
            '<button type="button" class="btn btn-primary" data-open-po="' + s.id + '">Open PO</button>' +
            '</div></div></div>'
        );
    }

    function renderQueue() {
        var s = DEMO.storyById(state.selectedId);
        els.deckMain.innerHTML =
            '<div class="screen">' +
            '<div class="screen-header">Work Queue</div>' +
            '<div class="screen-body">' +
            '<div class="queue-layout">' +
            '<div class="inbox">' +
            '<div class="inbox-header">Inbox <span class="inbox-count">' + DEMO.stories.length + '</span></div>' +
            '<div class="inbox-list">' + renderInbox() + '</div>' +
            '</div>' +
            '<div class="queue-detail">' +
            '<div class="queue-strip">' + renderStrip() + '</div>' +
            renderEmail(s) +
            '</div></div></div></div>';
    }

    function pdfLines(s, filled) {
        return s.pdf.lines.map(function (line, i) {
            return (
                '<tr class="pdf-hl" data-hl="line' + i + '">' +
                '<td>' + escapeHtml(line.part) + '</td>' +
                '<td>' + escapeHtml(line.desc) + '</td>' +
                '<td class="num">' + (filled ? line.qty : '—') + '</td>' +
                '<td class="num">' + (filled ? money(line.price) : '—') + '</td>' +
                '</tr>'
            );
        }).join('');
    }

    function renderPdf(s, filled) {
        return (
            '<div class="fake-pdf" style="color:' + s.accent + '">' +
            '<div class="pdf-letterhead">' +
            '<div><div class="pdf-co">' + escapeHtml(s.pdf.company) + '</div>' +
            '<div class="pdf-tag">' + escapeHtml(s.pdf.tagline) + '</div></div>' +
            '<div class="pdf-addr">' + escapeHtml(s.pdf.address) + '<br>' + escapeHtml(s.pdf.date) + '</div>' +
            '</div>' +
            '<div class="pdf-title">PURCHASE ORDER</div>' +
            '<div class="pdf-meta">' +
            '<div class="pdf-hl" data-hl="po"><strong>PO No.</strong> ' + escapeHtml(s.poNumber) + '</div>' +
            '<div class="pdf-hl" data-hl="quote"><strong>Reference</strong> ' + escapeHtml(s.pdf.ref) + '</div>' +
            '<div><strong>Bill to</strong> ' + escapeHtml(s.pdf.billTo) + '</div>' +
            '<div class="pdf-hl" data-hl="terms"><strong>Terms</strong> ' + escapeHtml(s.pdf.terms) + '</div>' +
            '</div>' +
            '<table class="pdf-table"><thead><tr><th>Part</th><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th></tr></thead>' +
            '<tbody>' + pdfLines(s, filled) + '</tbody></table>' +
            '<div class="pdf-ship"><strong>Ship to</strong>' +
            escapeHtml(DEMO.shipTo.name) + '<br>' + DEMO.shipTo.lines.map(escapeHtml).join('<br>') +
            '<div style="margin-top:8px;color:#444">Ship via ' + escapeHtml(s.pdf.shipVia) + '</div>' +
            '</div></div>'
        );
    }

    function fieldVal(s, key, filled) {
        if (!filled) return '';
        return s.extracted[key] || '';
    }

    function renderLinesEditor(s, filled) {
        return s.extracted.lines.map(function (line, i) {
            var badgeClass = line.badge === 'Needs review' ? 'badge-review' : 'badge-extracted';
            return (
                '<tr>' +
                '<td><input data-line="' + i + '" data-k="part" value="' + escapeHtml(filled ? line.part : '') + '"></td>' +
                '<td><input data-line="' + i + '" data-k="qty" value="' + escapeHtml(filled ? String(line.qty) : '') + '"></td>' +
                '<td><input data-line="' + i + '" data-k="price" value="' + escapeHtml(filled ? money(line.price) : '') + '"></td>' +
                '<td><span class="badge ' + badgeClass + '">' + escapeHtml(filled ? line.badge : '…') + '</span></td>' +
                '</tr>'
            );
        }).join('');
    }

    function renderM2M(s, revealed) {
        if (!revealed) {
            return '<div class="panel-b"><div class="m2m-empty" style="background:#e8f1fa;color:#125DAA">Looking up quote in M2M…</div></div>';
        }
        if (!s.m2m.found) {
            return (
                '<div class="panel-b">' +
                '<div class="m2m-grid">' +
                '<strong>Customer</strong><span>' + escapeHtml(s.m2m.customer) + '</span>' +
                '<strong>Quote</strong><span>' + escapeHtml(s.m2m.quote) + '</span>' +
                '<strong>Status</strong><span>' + escapeHtml(s.m2m.status) + '</span>' +
                '</div>' +
                '<div class="m2m-empty">No open quote in M2M for this customer / part list.</div>' +
                '</div>'
            );
        }
        var lines = s.m2m.lines.map(function (l) {
            return escapeHtml(l.part) + ' · ' + l.qty + ' @ ' + money(l.price);
        }).join('<br>');
        return (
            '<div class="panel-b">' +
            '<div class="m2m-grid">' +
            '<strong>Quote</strong><span>' + escapeHtml(s.m2m.quote) + '</span>' +
            '<strong>Customer</strong><span>' + escapeHtml(s.m2m.customer) + '</span>' +
            '<strong>Status</strong><span>' + escapeHtml(s.m2m.status) + '</span>' +
            '<strong>Terms</strong><span>' + escapeHtml(s.m2m.terms) + '</span>' +
            '<strong>Lines</strong><span>' + lines + '</span>' +
            '</div></div>'
        );
    }

    function renderCompare(s, revealed) {
        if (!revealed) {
            return '<div class="panel-b"><div class="key-hint" style="margin:0">Compare appears after extract and M2M lookup.</div></div>';
        }
        var rows = s.compare.map(function (row) {
            var label = row.status === 'match' ? 'Match' : row.status === 'mismatch' ? 'Mismatch' : 'Check';
            return (
                '<tr class="' + row.status + '">' +
                '<td>' + escapeHtml(row.field) + '</td>' +
                '<td>' + escapeHtml(row.po) + '</td>' +
                '<td>' + escapeHtml(row.quote) + '</td>' +
                '<td><span class="cmp-status ' + row.status + '">' + label + '</span></td>' +
                '</tr>'
            );
        }).join('');
        return (
            '<div class="panel-b" style="padding:0">' +
            '<table class="compare-table"><thead><tr><th>Field</th><th>PO</th><th>Quote / M2M</th><th></th></tr></thead>' +
            '<tbody>' + rows + '</tbody></table></div>'
        );
    }

    function renderActions(s) {
        var createOn = canCreateSO(s) && !state.extracting;
        var primaryCreate = s.type === 'match';
        var busy = state.extracting;
        var createClass = 'btn ' + (primaryCreate ? 'btn-primary' : 'btn-secondary');
        var escClass = 'btn ' + (s.type === 'mismatch' ? 'btn-primary' : 'btn-secondary');
        var bdClass = 'btn ' + (s.type === 'noquote' ? 'btn-primary' : 'btn-secondary');
        var liveOff = !AI.hasKey();
        var liveHint = liveOff ? ' title="Add an OpenAI key in Settings to run this live"' : '';

        return (
            '<div class="panel"><div class="panel-h">Actions</div><div class="panel-b">' +
            '<div class="action-bar">' +
            '<button type="button" class="' + createClass + '" id="btnCreateSo"' + (createOn ? '' : ' disabled') + '>Create sales order</button>' +
            '<button type="button" class="' + escClass + '" id="btnEscalate"' + (busy ? ' disabled' : '') + '>Escalate discrepancy</button>' +
            '<button type="button" class="' + bdClass + '" id="btnRequestBd"' + (busy ? ' disabled' : '') + '>Request BD review</button>' +
            '</div>' +
            (s.type === 'match' ? '' :
                '<div class="override-box"><label for="overrideReason">Override reason (unlocks Create sales order)</label>' +
                '<input id="overrideReason" value="' + escapeHtml(state.overrideReason) + '" placeholder="Required for a human override on this PO"></div>') +
            '<div class="ai-actions">' +
            '<button type="button" class="btn btn-ghost" id="btnExplain"' + (liveOff && s.type === 'match' ? '' : '') + liveHint + '>Explain mismatch</button>' +
            '<button type="button" class="btn btn-ghost" id="btnDraftEsc"' + liveHint + '>Draft escalation</button>' +
            '<button type="button" class="btn btn-ghost" id="btnDraftBd"' + liveHint + '>Draft BD request</button>' +
            '<button type="button" class="btn btn-ghost" id="btnAskAi">Ask AI</button>' +
            '</div>' +
            '<div class="ai-output' + (state.aiNote ? ' show' : '') + '" id="aiNote">' + escapeHtml(state.aiNote) + '</div>' +
            '</div></div>'
        );
    }

    function renderWorkspace() {
        var s = DEMO.storyById(state.workspaceId);
        var filled = !!state.extracted[s.id] && !state.extracting;
        var revealed = filled;
        els.deckMain.innerHTML =
            '<div class="screen">' +
            '<div class="screen-header">' + escapeHtml(s.customer) + ' — ' + escapeHtml(s.poNumber) + '</div>' +
            '<div class="screen-body">' +
            '<div class="queue-layout">' +
            '<div class="inbox">' +
            '<div class="inbox-header">Inbox <span class="inbox-count">' + DEMO.stories.length + '</span></div>' +
            '<div class="inbox-list">' + renderInbox() + '</div>' +
            '</div>' +
            '<div class="workspace" id="workspace">' +
            '<div class="workspace-toolbar">' +
            '<div class="workspace-toolbar-title">' + escapeHtml(s.email.attachment) + ' · ' + escapeHtml(state.statuses[s.id]) + '</div>' +
            '<div class="workspace-toolbar-actions">' +
            '<button type="button" class="btn btn-ghost" id="btnRerun">Re-run extract</button>' +
            '<button type="button" class="btn btn-secondary" id="btnBackQueue">Back to email</button>' +
            '</div></div>' +
            '<div class="extract-overlay' + (state.extracting ? ' show' : '') + '" id="extractOverlay">' +
            '<div class="extract-card"><strong id="extractLabel">Reading PO…</strong><div class="dots"><span></span><span></span><span></span></div></div>' +
            '</div>' +
            '<div class="workspace-grid">' +
            '<div class="pdf-col">' + renderPdf(s, true) + '</div>' +
            '<div class="fields-col">' +
            '<div class="panel"><div class="panel-h">Extracted fields <span class="stub">Draft — editable</span></div><div class="panel-b">' +
            '<div class="field-grid">' +
            '<div class="field"><label>Customer</label><input id="fCustomer" value="' + escapeHtml(fieldVal(s, 'customer', filled)) + '"></div>' +
            '<div class="field"><label>PO number</label><input id="fPo" value="' + escapeHtml(fieldVal(s, 'poNumber', filled)) + '"></div>' +
            '<div class="field"><label>Quote number</label><input id="fQuote" value="' + escapeHtml(fieldVal(s, 'quoteNumber', filled)) + '"></div>' +
            '<div class="field"><label>Payment terms</label><input id="fTerms" value="' + escapeHtml(fieldVal(s, 'terms', filled)) + '"></div>' +
            '</div>' +
            '<table class="line-table"><thead><tr><th>Part</th><th>Qty</th><th>Price</th><th></th></tr></thead><tbody>' +
            renderLinesEditor(s, filled) +
            '</tbody></table></div></div>' +
            '<div class="panel"><div class="panel-h">M2M quote lookup <span class="stub">Demo lookup</span></div>' +
            renderM2M(s, revealed) +
            '</div>' +
            '<div class="panel"><div class="panel-h">Compare — price &amp; terms</div>' +
            renderCompare(s, revealed) +
            '</div>' +
            renderActions(s) +
            '</div></div></div></div></div></div>';
    }

    function highlightStep(name) {
        document.querySelectorAll('.pdf-hl').forEach(function (el) {
            el.classList.toggle('on', el.getAttribute('data-hl') === name);
        });
    }

    function fillField(id, value) {
        var el = document.getElementById(id);
        if (el) el.value = value;
    }

    function runExtract(replay) {
        var s = DEMO.storyById(state.workspaceId);
        if (!s) return;
        state.extracting = true;
        state.extracted[s.id] = false;
        state.aiNote = '';
        if (state.statuses[s.id] === 'New' || replay) {
            if (state.statuses[s.id] !== 'Completed' && state.statuses[s.id] !== 'Escalated' && state.statuses[s.id] !== 'BD requested') {
                state.statuses[s.id] = 'Matching';
            }
        }
        render();

        var steps = [
            { t: 350, label: 'Reading PO…', hl: 'po', fill: function () { fillField('fPo', s.extracted.poNumber); fillField('fCustomer', s.extracted.customer); } },
            { t: 850, label: 'Reading terms…', hl: 'terms', fill: function () { fillField('fTerms', s.extracted.terms); } },
            { t: 1300, label: 'Reading lines…', hl: 'line0', fill: function () {
                var inputs = document.querySelectorAll('.line-table tbody tr:nth-child(1) input');
                if (inputs[0]) inputs[0].value = s.extracted.lines[0].part;
                if (inputs[1]) inputs[1].value = String(s.extracted.lines[0].qty);
                if (inputs[2]) inputs[2].value = money(s.extracted.lines[0].price);
            } },
            { t: 1750, label: 'Reading lines…', hl: 'line1', fill: function () {
                var inputs = document.querySelectorAll('.line-table tbody tr:nth-child(2) input');
                if (s.extracted.lines[1] && inputs[0]) inputs[0].value = s.extracted.lines[1].part;
                if (s.extracted.lines[1] && inputs[1]) inputs[1].value = String(s.extracted.lines[1].qty);
                if (s.extracted.lines[1] && inputs[2]) inputs[2].value = money(s.extracted.lines[1].price);
            } },
            { t: 2200, label: 'Matching quote…', hl: 'quote', fill: function () { fillField('fQuote', s.extracted.quoteNumber || ''); } }
        ];

        steps.forEach(function (step) {
            setTimeout(function () {
                if (!state.extracting) return;
                var lab = document.getElementById('extractLabel');
                if (lab) lab.textContent = step.label;
                highlightStep(step.hl);
                step.fill();
            }, step.t);
        });

        setTimeout(function () {
            state.extracting = false;
            state.extracted[s.id] = true;
            if (state.statuses[s.id] === 'Matching') {
                state.statuses[s.id] = s.type === 'match' ? 'Ready' : 'Matching';
            }
            document.querySelectorAll('.pdf-hl').forEach(function (el) { el.classList.remove('on'); });
            render();
        }, 2700);
    }

    function openPo(id) {
        state.selectedId = id;
        state.workspaceId = id;
        state.unread[id] = false;
        state.overrideReason = '';
        state.aiNote = '';
        state.chat = [];
        var already = state.extracted[id];
        setView('workspace');
        if (!already) runExtract(false);
    }

    function upsertCompleted(entry) {
        var found = -1;
        state.completed.forEach(function (c, i) {
            if (c.poId === entry.poId) found = i;
        });
        if (found >= 0) state.completed[found] = entry;
        else state.completed.unshift(entry);
    }

    function renderSO() {
        var s = DEMO.storyById(state.workspaceId);
        var posted = state.lastSoNumber[s.id];
        var rows = s.extracted.lines.map(function (line) {
            return (
                '<tr><td>' + escapeHtml(line.part) + '</td><td>' + escapeHtml(line.desc) + '</td>' +
                '<td class="num">' + line.qty + '</td><td class="num">' + money(line.price) + '</td>' +
                '<td class="num">' + money(line.qty * line.price) + '</td></tr>'
            );
        }).join('');
        var total = s.extracted.lines.reduce(function (sum, line) { return sum + line.qty * line.price; }, 0);
        els.deckMain.innerHTML =
            '<div class="screen">' +
            '<div class="screen-header">Sales order preview</div>' +
            '<div class="screen-body scroll">' +
            (posted ? '<div class="banner banner-ok">Posted to M2M (demo) as ' + escapeHtml(posted) + '. Nothing was written to the live ERP.</div>' : '') +
            '<div class="preview-wrap"><div class="card">' +
            '<div class="card-header">Sales order — ' + escapeHtml(s.customer) + '</div>' +
            '<div class="card-body">' +
            '<div class="kv">' +
            '<strong>Site</strong><span>' + escapeHtml(DEMO.location) + '</span>' +
            '<strong>Customer</strong><span>' + escapeHtml(s.customer) + '</span>' +
            '<strong>Customer PO</strong><span>' + escapeHtml(s.poNumber) + '</span>' +
            '<strong>Quote</strong><span>' + escapeHtml(s.quoteNumber || '—') + '</span>' +
            '<strong>Terms</strong><span>' + escapeHtml(s.extracted.terms) + '</span>' +
            '<strong>Ship to</strong><span>' + escapeHtml(DEMO.shipTo.name) + '</span>' +
            '</div>' +
            '<table class="line-table"><thead><tr><th>Part</th><th>Description</th><th>Qty</th><th>Price</th><th>Extended</th></tr></thead>' +
            '<tbody>' + rows + '<tr><td colspan="4"><strong>Total</strong></td><td class="num"><strong>' + money(total) + '</strong></td></tr></tbody></table>' +
            '<div class="btn-row" style="margin-top:18px;flex-direction:row;flex-wrap:wrap">' +
            (posted
                ? '<button type="button" class="btn btn-primary" id="btnAfterSo">Back to Work Queue</button>'
                : '<button type="button" class="btn btn-primary" id="btnSubmitSo">Submit to M2M</button>' +
                  '<button type="button" class="btn btn-secondary" id="btnBackWs">Back</button>') +
            '</div>' +
            '<p class="key-hint" style="margin-top:12px;margin-bottom:0">AI does not post this order. Submit is a person.</p>' +
            '</div></div></div></div></div>';
    }

    function messageMeta(type, s) {
        if (type === 'escalate') {
            return {
                to: 'Quoting — Brooklyn Park',
                subject: 'Escalation: ' + s.poNumber + ' vs ' + (s.quoteNumber || 'quote'),
                canned: s.canned.escalate
            };
        }
        return {
            to: 'Business Development',
            subject: 'BD review requested: ' + s.poNumber + ' — ' + s.customer,
            canned: s.canned.bd
        };
    }

    function renderMessage() {
        var s = DEMO.storyById(state.workspaceId);
        var meta = messageMeta(state.messageType, s);
        var title = state.messageType === 'escalate' ? 'Escalation preview' : 'BD request preview';
        els.deckMain.innerHTML =
            '<div class="screen">' +
            '<div class="screen-header">' + escapeHtml(title) + '</div>' +
            '<div class="screen-body scroll">' +
            '<div class="preview-wrap"><div class="card">' +
            '<div class="card-header">' + escapeHtml(title) + '</div>' +
            '<div class="card-body">' +
            '<div class="msg-fields">' +
            '<label>To</label><input id="msgTo" value="' + escapeHtml(meta.to) + '">' +
            '<label>Subject</label><input id="msgSubject" value="' + escapeHtml(meta.subject) + '">' +
            '<label>Body</label><textarea id="msgBody">' + escapeHtml(state.aiNote || meta.canned) + '</textarea>' +
            '</div>' +
            '<div class="btn-row" style="margin-top:18px;flex-direction:row;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary" id="btnSendMsg">Send</button>' +
            '<button type="button" class="btn btn-secondary" id="btnBackWs2">Back</button>' +
            '</div>' +
            '<p class="key-hint" style="margin-top:12px;margin-bottom:0">Nothing is emailed. Send updates the demo queue only.</p>' +
            '</div></div></div></div></div>';
    }

    function openMessage(type) {
        var s = story();
        state.messageType = type;
        var prompt = type === 'escalate'
            ? 'Draft a short internal escalation email to the quoting team about the discrepancies. Do not say it was sent.'
            : 'Draft a short internal email to the BD team requesting a quote review. Do not say it was sent.';
        var kind = type === 'escalate' ? 'escalate' : 'bd';
        state.aiNote = AI.hasKey() ? 'Drafting with OpenAI…' : s.canned[kind];
        setView('message');
        liveOrCanned(kind, prompt).then(function (result) {
            if (state.view !== 'message') return;
            state.aiNote = result.text;
            var box = document.getElementById('msgBody');
            if (box && box.value === 'Drafting with OpenAI…') box.value = result.text;
            else if (!box) render();
        });
    }

    function renderCompleted() {
        var items = state.completed.length
            ? state.completed.map(function (c) {
                return (
                    '<div class="completed-item">' +
                    '<div><h3>' + escapeHtml(c.title) + '</h3><p>' + escapeHtml(c.detail) + '</p></div>' +
                    '<span class="status-pill ' + statusClass(c.status) + '">' + escapeHtml(c.status) + '</span>' +
                    '</div>'
                );
            }).join('')
            : '<div class="card"><div class="card-body center"><p class="empty-note">No decisions yet this session. Create an SO or send an escalation from the Work Queue.</p></div></div>';
        els.deckMain.innerHTML =
            '<div class="screen">' +
            '<div class="screen-header">Completed</div>' +
            '<div class="screen-body scroll">' +
            '<div class="completed-list">' + items + '</div>' +
            '</div></div>';
    }

    function renderSettings() {
        var saved = AI.hasKey();
        els.deckMain.innerHTML =
            '<div class="screen">' +
            '<div class="screen-header">Settings</div>' +
            '<div class="screen-body scroll">' +
            '<div class="card">' +
            '<div class="card-header">Live AI</div>' +
            '<div class="card-body">' +
            '<label class="key-label" for="settingsKey">OpenAI key</label>' +
            '<input class="key-input" id="settingsKey" type="password" autocomplete="off" placeholder="' +
            (saved ? escapeHtml(AI.masked()) + ' — saved this tab' : 'sk-…') + '">' +
            '<div class="key-hint">Stored in sessionStorage for this tab only. Never written to a file. Clears when the tab closes.</div>' +
            '<div class="btn-row" style="flex-direction:row;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary" id="btnSaveKey">Save key</button>' +
            '<button type="button" class="btn btn-danger" id="btnClearKey">Clear key</button>' +
            '</div>' +
            '<p class="key-hint" style="margin-top:16px;margin-bottom:0">' +
            (saved ? 'Live Ask AI and drafts are on.' : 'No key saved. Scripted extract still works; live drafts are off.') +
            '</p>' +
            '</div></div></div></div>';
    }

    function render() {
        syncNav();
        if (state.view === 'key') renderKey();
        else if (state.view === 'queue') renderQueue();
        else if (state.view === 'workspace') renderWorkspace();
        else if (state.view === 'so') renderSO();
        else if (state.view === 'message') renderMessage();
        else if (state.view === 'completed') renderCompleted();
        else if (state.view === 'settings') renderSettings();
        renderHelp();
    }

    /* ===== Ask AI ===== */

    function closeDrawer() {
        els.aiDrawer.classList.remove('open');
    }

    function renderDrawer() {
        var html = '';
        if (!AI.hasKey()) {
            html =
                '<div class="ai-msg bot">Live Ask AI is off. Continue without AI still runs the scripted demo. Add a key on the welcome screen or in Settings to ask questions about the current PO.</div>' +
                '<div class="ai-chip-row"><button type="button" class="ai-chip" data-go-settings="1">Open Settings</button></div>';
        } else {
            html =
                '<div class="ai-chip-row">' +
                '<button type="button" class="ai-chip" data-chip="What is different on this PO versus the quote?">What\'s different?</button>' +
                '<button type="button" class="ai-chip" data-chip="Can I create the sales order now? Why or why not?">Can I create the SO?</button>' +
                '<button type="button" class="ai-chip" data-chip="Write a short BD email draft about this PO. Do not say it was sent.">Write the BD email</button>' +
                '</div>';
            if (!state.chat.length) {
                html += '<div class="ai-msg bot">I only use the PO and compare data on screen. I will not post to M2M or send email.</div>';
            }
            state.chat.forEach(function (m) {
                html += '<div class="ai-msg ' + m.role + '">' + escapeHtml(m.text) + '</div>';
            });
        }
        els.aiDrawerBody.innerHTML = html;
        els.aiDrawerBody.scrollTop = els.aiDrawerBody.scrollHeight;
    }

    function openDrawer() {
        els.aiDrawer.classList.add('open');
        renderDrawer();
        if (AI.hasKey()) els.aiChatInput.focus();
    }

    function sendChat(text) {
        text = (text || '').trim();
        if (!text) return;
        if (!AI.hasKey()) {
            renderDrawer();
            return;
        }
        state.chat.push({ role: 'user', text: text });
        state.chat.push({ role: 'bot', text: 'Thinking…' });
        renderDrawer();
        AI.complete(text, contextPayload()).then(function (reply) {
            state.chat.pop();
            state.chat.push({ role: 'bot', text: reply });
            renderDrawer();
        }).catch(function (err) {
            state.chat.pop();
            state.chat.push({ role: 'bot', text: 'Could not reach OpenAI. ' + (err.message || 'Try again, or use the canned draft buttons.') });
            renderDrawer();
        });
    }

    /* ===== Events ===== */

    els.mastMenuBtn.addEventListener('click', function () {
        if (!state.entered) return;
        state.navOpen = !state.navOpen;
        els.deckNav.classList.toggle('collapsed', !state.navOpen);
    });

    els.mastHelpBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleHelp();
    });

    els.mastHelpPopup.addEventListener('click', function (e) {
        e.stopPropagation();
    });

    els.mastAiBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeHelp();
        if (els.aiDrawer.classList.contains('open')) closeDrawer();
        else openDrawer();
    });

    els.aiDrawerClose.addEventListener('click', closeDrawer);

    els.aiChatSend.addEventListener('click', function () {
        sendChat(els.aiChatInput.value);
        els.aiChatInput.value = '';
    });

    els.aiChatInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendChat(els.aiChatInput.value);
            els.aiChatInput.value = '';
        }
    });

    els.aiDrawerBody.addEventListener('click', function (e) {
        var settings = e.target.closest('[data-go-settings]');
        if (settings) {
            closeDrawer();
            if (!state.entered) enterApp(false);
            else setView('settings');
            return;
        }
        var chip = e.target.closest('[data-chip]');
        if (chip) sendChat(chip.getAttribute('data-chip'));
    });

    els.navQueue.addEventListener('click', function () { setView('queue'); });
    els.navCompleted.addEventListener('click', function () { setView('completed'); });
    els.navSettings.addEventListener('click', function () { setView('settings'); });

    els.deckMain.addEventListener('click', function (e) {
        var t = e.target;
        if (t.id === 'btnContinueKey') { enterApp(true); return; }
        if (t.id === 'btnContinueNoAi') { enterApp(false); return; }
        if (t.id === 'btnSaveKey') {
            var sk = document.getElementById('settingsKey');
            if (sk && sk.value.trim()) AI.setKey(sk.value.trim());
            render();
            return;
        }
        if (t.id === 'btnClearKey') { AI.setKey(''); render(); return; }

        var select = t.closest('[data-select-po]');
        if (select) {
            state.selectedId = select.getAttribute('data-select-po');
            state.unread[state.selectedId] = false;
            if (state.view === 'workspace' || state.view === 'so' || state.view === 'message') {
                openPo(state.selectedId);
            } else {
                render();
            }
            return;
        }

        var openBtn = t.closest('[data-open-po]');
        if (openBtn) { openPo(openBtn.getAttribute('data-open-po')); return; }

        if (t.id === 'btnBackQueue') { setView('queue'); return; }
        if (t.id === 'btnBackWs' || t.id === 'btnBackWs2') { setView('workspace'); return; }
        if (t.id === 'btnRerun') { runExtract(true); return; }
        if (t.id === 'btnCreateSo') { state.aiNote = ''; setView('so'); return; }
        if (t.id === 'btnEscalate') { openMessage('escalate'); return; }
        if (t.id === 'btnRequestBd') { openMessage('bd'); return; }
        if (t.id === 'btnAskAi') { openDrawer(); return; }

        if (t.id === 'btnExplain') {
            liveOrCanned('explain', 'Explain the mismatches (or confirm there are none) in a few sentences for order entry.').then(function (r) {
                state.aiNote = r.text;
                var note = document.getElementById('aiNote');
                if (note) {
                    note.textContent = r.text;
                    note.classList.add('show');
                } else render();
            });
            return;
        }
        if (t.id === 'btnDraftEsc') {
            liveOrCanned('escalate', 'Draft an internal escalation to quoting. Do not say it was sent.').then(function (r) {
                state.aiNote = r.text;
                var note = document.getElementById('aiNote');
                if (note) {
                    note.textContent = r.text;
                    note.classList.add('show');
                } else render();
            });
            return;
        }
        if (t.id === 'btnDraftBd') {
            liveOrCanned('bd', 'Draft an internal BD review request. Do not say it was sent.').then(function (r) {
                state.aiNote = r.text;
                var note = document.getElementById('aiNote');
                if (note) {
                    note.textContent = r.text;
                    note.classList.add('show');
                } else render();
            });
            return;
        }

        if (t.id === 'btnSubmitSo') {
            var s = story();
            state.lastSoNumber[s.id] = s.soNumber;
            state.statuses[s.id] = 'Completed';
            upsertCompleted({
                poId: s.id,
                title: 'Sales order ' + s.soNumber,
                detail: s.customer + ' · ' + s.poNumber + ' posted to M2M (demo) from Brooklyn Park.',
                status: 'Completed'
            });
            render();
            return;
        }
        if (t.id === 'btnAfterSo') { setView('queue'); return; }
        if (t.id === 'btnSendMsg') {
            var po = story();
            var isEsc = state.messageType === 'escalate';
            state.statuses[po.id] = isEsc ? 'Escalated' : 'BD requested';
            upsertCompleted({
                poId: po.id,
                title: isEsc ? 'Escalation sent (demo)' : 'BD request sent (demo)',
                detail: po.customer + ' · ' + po.poNumber + ' — ' + (isEsc ? 'quoting' : 'BD') + ' notified in the demo only.',
                status: state.statuses[po.id]
            });
            setView('queue');
        }
    });

    els.deckMain.addEventListener('input', function (e) {
        if (e.target.id === 'overrideReason') {
            state.overrideReason = e.target.value;
            var btn = document.getElementById('btnCreateSo');
            if (btn) btn.disabled = !canCreateSO(story());
        }
    });

    document.addEventListener('click', function (e) {
        if (!e.target.closest('.mast-help')) closeHelp();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (els.mastHelpPopup.classList.contains('open')) { closeHelp(); return; }
        if (els.aiDrawer.classList.contains('open')) closeDrawer();
    });

    render();
})();
