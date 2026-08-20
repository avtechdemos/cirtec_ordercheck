window.DEMO = {
    location: 'Brooklyn Park',
    userName: 'Jordan Hale',
    userRole: 'Order Entry',
    shipTo: {
        name: 'Cirtec Medical — Brooklyn Park',
        lines: ['Brooklyn Park Facility', 'Brooklyn Park, MN 55445']
    },
    stories: [
        {
            id: 'neurovista',
            type: 'match',
            customer: 'NeuroVista Medical',
            shortName: 'NeuroVista',
            poNumber: 'NV-PO-4821',
            quoteNumber: 'Q-18421',
            soNumber: 'SO-250184',
            accent: '#0b6e7a',
            email: {
                fromName: 'Priya Shah',
                from: 'p.shah@neurovista.example',
                to: 'Brooklyn Park Order Entry',
                subject: 'PO NV-PO-4821 against quote Q-18421',
                time: '8:14 AM',
                preview: 'Please enter the attached PO for the DBS lead kits. Pricing should match Q-18421.',
                body: [
                    'Hi Brooklyn Park team,',
                    'Please enter the attached purchase order NV-PO-4821 for the DBS lead kits on our Q3 blanket. Pricing and Net 30 terms should match Cirtec quote Q-18421.',
                    'Ship to the Brooklyn Park facility as quoted.',
                    'Thank you,',
                    'Priya Shah  ·  Purchasing, NeuroVista Medical'
                ],
                attachment: 'NV-PO-4821.pdf'
            },
            pdf: {
                company: 'NeuroVista Medical',
                tagline: 'Neuromodulation Systems',
                address: '4400 Horizon Drive  ·  Austin, TX 78746',
                date: '20 August 2026',
                billTo: 'NeuroVista Medical  ·  Accounts Payable',
                terms: 'Net 30',
                shipVia: 'Cirtec dock — Brooklyn Park',
                ref: 'Quote Q-18421',
                lines: [
                    { part: 'NV-DBS-LEAD-04', desc: 'DBS lead kit, 4-contact, sterile', qty: 40, price: 1285.00 },
                    { part: 'NV-DBS-EXT-30', desc: 'Extension set, 30 cm', qty: 40, price: 214.50 }
                ]
            },
            extracted: {
                customer: 'NeuroVista Medical',
                poNumber: 'NV-PO-4821',
                quoteNumber: 'Q-18421',
                terms: 'Net 30',
                lines: [
                    { part: 'NV-DBS-LEAD-04', desc: 'DBS lead kit, 4-contact, sterile', qty: 40, price: 1285.00, badge: 'Extracted' },
                    { part: 'NV-DBS-EXT-30', desc: 'Extension set, 30 cm', qty: 40, price: 214.50, badge: 'Extracted' }
                ]
            },
            m2m: {
                found: true,
                quote: 'Q-18421',
                customer: 'NeuroVista Medical',
                status: 'Open — approved',
                terms: 'Net 30',
                lines: [
                    { part: 'NV-DBS-LEAD-04', qty: 40, price: 1285.00 },
                    { part: 'NV-DBS-EXT-30', qty: 40, price: 214.50 }
                ]
            },
            compare: [
                { field: 'Quote number', po: 'Q-18421', quote: 'Q-18421', status: 'match' },
                { field: 'Payment terms', po: 'Net 30', quote: 'Net 30', status: 'match' },
                { field: 'NV-DBS-LEAD-04 price', po: '$1,285.00', quote: '$1,285.00', status: 'match' },
                { field: 'NV-DBS-EXT-30 price', po: '$214.50', quote: '$214.50', status: 'match' },
                { field: 'Quantities', po: '40 / 40', quote: '40 / 40', status: 'match' }
            ],
            canned: {
                explain: 'PO NV-PO-4821 matches M2M quote Q-18421 on both line prices and Net 30 terms. No discrepancies to escalate. A sales order can be created after you review the extracted fields.',
                escalate: 'Quoting team — please review PO NV-PO-4821 from NeuroVista Medical. Extracted prices and Net 30 terms match quote Q-18421. No discrepancy found; sending only if you need a second look before SO creation.',
                bd: 'BD team — NeuroVista Medical sent PO NV-PO-4821 referencing Q-18421. Quote was found in M2M and matches. No BD action required unless you want visibility on this release.'
            }
        },
        {
            id: 'apex',
            type: 'mismatch',
            customer: 'Apex Cardiac Systems',
            shortName: 'Apex Cardiac',
            poNumber: 'ACS-PO-1094',
            quoteNumber: 'Q-17602',
            soNumber: 'SO-250191',
            accent: '#8b2e3a',
            email: {
                fromName: 'Marcus Ellison',
                from: 'm.ellison@apexcardiac.example',
                to: 'Brooklyn Park Order Entry',
                subject: 'New PO ACS-PO-1094 / header quote Q-17602',
                time: '8:41 AM',
                preview: 'PO attached for the implant housings. We need Net 45 on this release.',
                body: [
                    'Good morning,',
                    'Attached is ACS-PO-1094 for the titanium implant housings. Header references Cirtec quote Q-17602.',
                    'Please note we need Net 45 on this release, and unit price on the housing is $412.00 as shown on our PO.',
                    'Marcus Ellison  ·  Supply Chain, Apex Cardiac Systems'
                ],
                attachment: 'ACS-PO-1094.pdf'
            },
            pdf: {
                company: 'Apex Cardiac Systems',
                tagline: 'Implantable Cardiac Components',
                address: '18 Commerce Way  ·  Minneapolis, MN 55401',
                date: '19 August 2026',
                billTo: 'Apex Cardiac Systems  ·  AP Desk',
                terms: 'Net 45',
                shipVia: 'Cirtec dock — Brooklyn Park',
                ref: 'Quote Q-17602',
                lines: [
                    { part: 'ACS-HSG-TI-09', desc: 'Implant housing, Ti-6Al-4V, machined', qty: 120, price: 412.00 },
                    { part: 'ACS-HSG-LID-09', desc: 'Laser-weld lid, matching lot', qty: 120, price: 86.25 }
                ]
            },
            extracted: {
                customer: 'Apex Cardiac Systems',
                poNumber: 'ACS-PO-1094',
                quoteNumber: 'Q-17602',
                terms: 'Net 45',
                lines: [
                    { part: 'ACS-HSG-TI-09', desc: 'Implant housing, Ti-6Al-4V, machined', qty: 120, price: 412.00, badge: 'Needs review' },
                    { part: 'ACS-HSG-LID-09', desc: 'Laser-weld lid, matching lot', qty: 120, price: 86.25, badge: 'Extracted' }
                ]
            },
            m2m: {
                found: true,
                quote: 'Q-17602',
                customer: 'Apex Cardiac Systems',
                status: 'Open — approved',
                terms: 'Net 30',
                lines: [
                    { part: 'ACS-HSG-TI-09', qty: 120, price: 388.00 },
                    { part: 'ACS-HSG-LID-09', qty: 120, price: 86.25 }
                ]
            },
            compare: [
                { field: 'Quote number', po: 'Q-17602', quote: 'Q-17602', status: 'match' },
                { field: 'Payment terms', po: 'Net 45', quote: 'Net 30', status: 'mismatch' },
                { field: 'ACS-HSG-TI-09 price', po: '$412.00', quote: '$388.00', status: 'mismatch' },
                { field: 'ACS-HSG-LID-09 price', po: '$86.25', quote: '$86.25', status: 'match' },
                { field: 'Quantities', po: '120 / 120', quote: '120 / 120', status: 'match' }
            ],
            canned: {
                explain: 'Two discrepancies versus M2M quote Q-17602: (1) payment terms are Net 45 on the PO and Net 30 on the quote; (2) housing ACS-HSG-TI-09 is $412.00 on the PO versus $388.00 quoted — a $24.00 unit variance ($2,880 extended). Lid price and quantities match. Create SO stays locked until quoting reviews or you enter an override reason.',
                escalate: 'Quoting team — please review Apex Cardiac Systems PO ACS-PO-1094 against M2M quote Q-17602.\n\nDiscrepancies:\n• Payment terms: PO Net 45 vs quote Net 30\n• ACS-HSG-TI-09: PO $412.00 vs quote $388.00 ($24.00 / unit, $2,880 extended)\n\nLid price and quantities match. Holding SO creation until you confirm the correct price and terms.',
                bd: 'BD team — Apex Cardiac Systems issued PO ACS-PO-1094 against Q-17602 with a housing price and terms change (Net 45 / $412 vs quoted Net 30 / $388). Quoting is being asked to confirm before SO entry. Flagging in case this is a negotiated exception.'
            }
        },
        {
            id: 'helix',
            type: 'noquote',
            customer: 'Helix Neuromodulation',
            shortName: 'Helix',
            poNumber: 'HX-PO-3308',
            quoteNumber: '',
            soNumber: 'SO-250198',
            accent: '#5b4b8a',
            email: {
                fromName: 'Elena Voss',
                from: 'e.voss@helixneuro.example',
                to: 'Brooklyn Park Order Entry',
                subject: 'Rush PO HX-PO-3308 — trial cuff electrodes',
                time: '9:06 AM',
                preview: 'Need these cuff electrodes for a feasibility build. No quote number on our side.',
                body: [
                    'Team,',
                    'Please process the attached rush PO HX-PO-3308 for trial cuff electrodes. This is for a feasibility build next month.',
                    'I do not have a Cirtec quote number — our engineer said pricing was discussed with BD last week. Can someone confirm before you enter the order?',
                    'Elena Voss  ·  Operations, Helix Neuromodulation'
                ],
                attachment: 'HX-PO-3308.pdf'
            },
            pdf: {
                company: 'Helix Neuromodulation',
                tagline: 'Peripheral Nerve Interfaces',
                address: '900 Pacific Avenue  ·  San Francisco, CA 94133',
                date: '20 August 2026',
                billTo: 'Helix Neuromodulation  ·  Finance',
                terms: 'Net 30',
                shipVia: 'Cirtec dock — Brooklyn Park',
                ref: 'Verbal — BD discussion',
                lines: [
                    { part: 'HX-CUFF-PN-2.0', desc: 'Cuff electrode, 2.0 mm, trial pack', qty: 25, price: 640.00 },
                    { part: 'HX-CUFF-LEAD-15', desc: 'Percutaneous lead, 15 cm', qty: 25, price: 155.00 }
                ]
            },
            extracted: {
                customer: 'Helix Neuromodulation',
                poNumber: 'HX-PO-3308',
                quoteNumber: '',
                terms: 'Net 30',
                lines: [
                    { part: 'HX-CUFF-PN-2.0', desc: 'Cuff electrode, 2.0 mm, trial pack', qty: 25, price: 640.00, badge: 'Needs review' },
                    { part: 'HX-CUFF-LEAD-15', desc: 'Percutaneous lead, 15 cm', qty: 25, price: 155.00, badge: 'Needs review' }
                ]
            },
            m2m: {
                found: false,
                quote: '—',
                customer: 'Helix Neuromodulation',
                status: 'No quote',
                terms: '—',
                lines: []
            },
            compare: [
                { field: 'Quote number', po: 'Not on PO', quote: 'Not in M2M', status: 'mismatch' },
                { field: 'Payment terms', po: 'Net 30', quote: '—', status: 'check' },
                { field: 'HX-CUFF-PN-2.0 price', po: '$640.00', quote: 'No quote', status: 'check' },
                { field: 'HX-CUFF-LEAD-15 price', po: '$155.00', quote: 'No quote', status: 'check' },
                { field: 'Quantities', po: '25 / 25', quote: '—', status: 'check' }
            ],
            canned: {
                explain: 'No Cirtec quote number appears on the PO or in the email, and M2M returned no open quote for Helix Neuromodulation on these cuff parts. Prices and Net 30 terms cannot be verified. Create SO stays locked. Request BD review so quoting/BD can attach or create a quote before order entry.',
                escalate: 'Quoting team — Helix Neuromodulation PO HX-PO-3308 has no quote number and no M2M match for HX-CUFF-PN-2.0 / HX-CUFF-LEAD-15. Customer says pricing was discussed with BD last week. Please confirm whether a quote exists or should be created before we enter an SO.',
                bd: 'BD team — Helix Neuromodulation sent rush PO HX-PO-3308 (trial cuff electrodes, 25 + 25) with no quote number. M2M lookup returned no quote. Elena Voss says pricing was discussed with BD last week. Please confirm the valid quote or issue one so Brooklyn Park can enter the sales order. Holding SO creation.'
            }
        }
    ],
    help: {
        key: {
            title: 'Welcome',
            overview: 'This is the demo gate for Cirtec Management System — Order Entry at Brooklyn Park. You can start the scripted walkthrough immediately, or save an OpenAI key if you want live drafts and Ask AI later.',
            functions: [
                'Paste an OpenAI key (optional) and click Continue.',
                'Click Continue without AI to run the full PO → quote → SO story with scripted extract only.',
                'You can add a key later in Settings if someone asks a question in the room.'
            ],
            ai: [
                'No process AI on this screen.',
                'The optional key only unlocks live Ask AI and drafted Escalation / BD text. Extract and compare stay scripted either way.'
            ]
        },
        queue: {
            title: 'Work Queue',
            overview: 'Incoming customer purchase orders land here as email — the same trigger as today’s inbox process. Select a message, review the thread, then open the PO to extract and match it.',
            functions: [
                'Select an email in the left inbox.',
                'Read the message and attachment chip on the right.',
                'Use the queue strip to see New / Matching / Ready / Escalated / BD requested.',
                'Click Open PO to start extract and quote match.'
            ],
            ai: [
                'No extraction yet. AI has not read the PO until you open it.',
                'This screen replaces “it arrived in someone’s inbox.”'
            ]
        },
        workspace_match: {
            title: 'PO — NeuroVista Medical',
            overview: 'The PO is read, fields are drafted, and M2M quote Q-18421 is compared for price and payment terms. This is the happy path: everything matches, so a sales order can be created.',
            functions: [
                'Watch the scripted extract highlight the PDF and fill the field card.',
                'Edit any drafted field — you remain in charge of the data.',
                'Review the M2M stub and the green compare rows.',
                'Click Create sales order to preview the SO. Escalate / Request BD stay available but are not required.',
                'Re-run extract if you want to replay the animation.'
            ],
            ai: [
                'Scripted: reads the PO, fills fields, matches the M2M quote.',
                'Live (if a key is saved): Ask AI, optional explain.',
                'AI does not create the sales order. You click Create sales order.'
            ]
        },
        workspace_mismatch: {
            title: 'PO — Apex Cardiac Systems',
            overview: 'The PO was found in M2M, but price and payment terms do not match the quote. Create sales order stays locked unless you type an override reason.',
            functions: [
                'Review red / amber compare rows (housing price and Net 45 vs Net 30).',
                'Edit extracted fields if you are walking through a correction.',
                'Use Explain mismatch or Draft escalation (live if a key is saved).',
                'Click Escalate discrepancy to preview the message, or enter an override reason to unlock Create sales order.'
            ],
            ai: [
                'Scripted: extract plus red / amber compare.',
                'Live (if a key is saved): Explain mismatch, Draft escalation, Ask AI.',
                'AI does not send email or post an SO. You send or override.'
            ]
        },
        workspace_noquote: {
            title: 'PO — Helix Neuromodulation',
            overview: 'No quote number on the PO and no M2M hit. Pricing cannot be verified, so the path is Request BD review — the same “reach out to BD” step as today, without hunting through email.',
            functions: [
                'Confirm the empty M2M panel and “needs review” badges.',
                'Use Draft BD request (live if a key is saved).',
                'Click Request BD review to preview the message.',
                'Create sales order stays locked unless you type an override reason.'
            ],
            ai: [
                'Scripted: extract and empty M2M lookup.',
                'Live (if a key is saved): Draft BD request, Ask AI.',
                'AI does not email BD. You click Send on the message preview.'
            ]
        },
        so: {
            title: 'Sales order preview',
            overview: 'This is the sales order that would be posted to M2M. Review header, lines, and terms. Nothing is written to the ERP until you submit.',
            functions: [
                'Review customer, PO, quote, terms, and lines.',
                'Click Submit to M2M to assign a demo SO number.',
                'Click Back to return to the PO without posting.'
            ],
            ai: [
                'AI does not post to M2M.',
                'Submitting the sales order is always a person.'
            ]
        },
        message: {
            title: 'Message preview',
            overview: 'Escalation to quoting or a BD request is drafted here. Edit the text, then send. Nothing is emailed automatically.',
            functions: [
                'Review To, subject, and body.',
                'Edit the draft before sending.',
                'Click Send to update the work queue, or Back to keep working the PO.'
            ],
            ai: [
                'Live draft if a key is saved; otherwise a canned draft.',
                'You edit and click Send. Nothing is emailed automatically.'
            ]
        },
        completed: {
            title: 'Completed',
            overview: 'Decisions from this session — sales orders submitted, escalations sent, and BD requests sent. Useful close for the room.',
            functions: [
                'Scan the list of actions taken while presenting.',
                'Use Work Queue in Navigation to return to remaining POs.'
            ],
            ai: [
                'No AI on this screen.',
                'This is a history of decisions you made.'
            ]
        },
        settings: {
            title: 'Settings',
            overview: 'Save or replace the OpenAI key for this browser tab so live Ask AI and drafted messages turn on. The scripted extract never needs a key.',
            functions: [
                'Paste a key and click Save key.',
                'Clear key to disable live assist again.',
                'Return to the Work Queue to continue the demo.'
            ],
            ai: [
                'No process AI here.',
                'A saved key only unlocks live drafts and Ask AI on the PO and message screens.'
            ]
        }
    }
};

window.DEMO.storyById = function (id) {
    for (var i = 0; i < window.DEMO.stories.length; i++) {
        if (window.DEMO.stories[i].id === id) return window.DEMO.stories[i];
    }
    return null;
};
