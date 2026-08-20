window.CirtecAI = (function () {
    var STORAGE_KEY = 'cirtec_demo_openai_key';

    function getKey() {
        try {
            return sessionStorage.getItem(STORAGE_KEY) || '';
        } catch (e) {
            return '';
        }
    }

    function setKey(value) {
        try {
            if (value) sessionStorage.setItem(STORAGE_KEY, value.trim());
            else sessionStorage.removeItem(STORAGE_KEY);
        } catch (e) { /* ignore */ }
    }

    function hasKey() {
        return !!getKey();
    }

    function masked() {
        var key = getKey();
        if (!key) return '';
        if (key.length < 10) return '••••';
        return key.slice(0, 3) + '••••' + key.slice(-4);
    }

    function systemPrompt() {
        return [
            'You are a Cirtec Medical order-entry copilot for the Brooklyn Park site.',
            'Use ONLY the JSON context provided. Do not invent prices, quotes, or ERP writes.',
            'Never claim a sales order was created in M2M.',
            'Be concise and professional. Flag mismatches clearly.',
            'If asked to write email, produce a ready-to-edit draft only — do not say it was sent.'
        ].join(' ');
    }

    function complete(userText, contextObj) {
        var key = getKey();
        if (!key) {
            return Promise.reject(new Error('NO_KEY'));
        }

        var messages = [
            { role: 'system', content: systemPrompt() },
            {
                role: 'user',
                content: 'Context JSON:\n' + JSON.stringify(contextObj || {}, null, 2) + '\n\nRequest:\n' + userText
            }
        ];

        return fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + key
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                temperature: 0.3,
                messages: messages
            })
        }).then(function (res) {
            if (!res.ok) {
                return res.json().catch(function () { return {}; }).then(function (body) {
                    var msg = (body.error && body.error.message) || ('OpenAI request failed (' + res.status + ')');
                    throw new Error(msg);
                });
            }
            return res.json();
        }).then(function (data) {
            var text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
            if (!text) throw new Error('Empty response from OpenAI');
            return text.trim();
        });
    }

    return {
        getKey: getKey,
        setKey: setKey,
        hasKey: hasKey,
        masked: masked,
        complete: complete
    };
})();
