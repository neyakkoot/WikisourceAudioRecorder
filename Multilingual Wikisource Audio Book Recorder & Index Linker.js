// ============================================================
// Multilingual Wikisource Audio Book Recorder & Index Linker
// அனைத்து மொழி விக்கிமூல நூல்களையும் வாசித்துப் பதிவு செய்து விக்கிப்
// பொதுவகத்தில் பதிவேற்றி, உரிய அட்டவணைப் (Index) பக்கத்துடன் இணைக்கும் கருவி
// Author: Dr. Sathiyaraj Thangasamy (Neyakkoo)
// ============================================================

(function () {
    'use strict';

    const ns = mw.config.get('wgNamespaceNumber');
    // முதன்மை (0), பக்கம் (104), அட்டவணை (106) ஆகிய பெயர்வெளிகளில் மட்டும் இயங்கும்
    if (![0, 104, 106].includes(ns)) return;

    const fullTitle = mw.config.get('wgPageName');
    const cleanTitle = mw.config.get('wgTitle');
    const contentLang = mw.config.get('wgContentLanguage') || 'en';
    const userLang = mw.config.get('wgUserLanguage') || contentLang;

    // அந்தந்த விக்கிமூலத்தின் உள்ளூர் 'Index' (106) பெயர்வெளிப் பெயரைப் பெறுதல்
    const namespaces = mw.config.get('wgFormattedNamespaces') || {};
    const indexNsName = namespaces['106'] || 'Index';

    // பன்மொழி இடைமுகச் சொற்கள் (i18n Messages)
    const i18n = {
        en: {
            btnLabel: '🎙️ <b>Record Audio Book & Link to Index</b>',
            btnTitle: 'Read and record this book/page and link to the Index page',
            modalTitle: '🎙️ Wikisource Audio Book Recorder',
            indexLabel: 'Target Index Page:',
            fileLabel: 'Commons Filename:',
            startBtn: '▶️ Start Recording',
            reRecordBtn: '🔄 Re-record',
            stopBtn: '⏹️ Stop Recording',
            readyStatus: 'Ready to record',
            recordingStatus: '🔴 Recording in progress... Please read clearly.',
            recordedStatus: 'Recording complete. Listen to verify.',
            cancelBtn: 'Close',
            uploadBtn: '☁️ Upload to Commons & Link Index',
            uploadingBtn: 'Uploading...',
            retryBtn: '☁️ Retry',
            micError: 'Please allow microphone access in your browser.',
            validationError: 'Please verify the Index page title and filename.',
            step1: '1/2: Uploading audio file to Wikimedia Commons...',
            step1Err: '❌ Error uploading to Wikimedia Commons.',
            step2: '2/2: Linking audio file to the Index page...',
            successMsg: '✅ Success! File uploaded and linked to',
            linkErr: '❌ Error linking to Index page: ',
            missingIndex: 'The specified Index page does not exist on this Wikisource.',
            audioSection: 'Audio Book',
            audioCaption: 'Audio Book Reading',
            editSummary: 'Linked audio book file from Wikimedia Commons:'
        },
        ta: {
            btnLabel: '🎙️ <b>நூல் ஒலிப்பதிவு செய் & அட்டவணையில் இணை</b>',
            btnTitle: 'இந்நூல் / பக்கத்தை வாசித்து ஒலிப்பதிவு செய்து அட்டவணையில் இணை',
            modalTitle: '🎙️ விக்கிமூல ஒலிநூல் பதிவுக் கருவி',
            indexLabel: 'இணைக்க வேண்டிய அட்டவணைப் பக்கம் (Index Page):',
            fileLabel: 'பொதுவகக் கோப்புப் பெயர் (Commons Filename):',
            startBtn: '▶️ வாசிப்பைப் பதிவு செய்',
            reRecordBtn: '🔄 மீண்டும் பதிவு செய்',
            stopBtn: '⏹️ பதிவை நிறுத்து',
            readyStatus: 'தயார் நிலையில் உள்ளது',
            recordingStatus: '🔴 ஒலிப்பதிவு நடைபெறுகிறது... தெளிவாக வாசிக்கவும்.',
            recordedStatus: 'ஒலிப்பதிவு நிறைவடைந்தது. கேட்டுச் சரிபார்க்கவும்.',
            cancelBtn: 'மூடு',
            uploadBtn: '☁️ பொதுவகத்தில் பதிவேற்றி அட்டவணையில் இணை',
            uploadingBtn: 'பதிவேற்றப்படுகிறது...',
            retryBtn: '☁️ மீண்டும் முயற்சி செய்',
            micError: 'ஒலிவாங்கி (Microphone) அனுமதியை உலாவியில் வழங்கவும்.',
            validationError: 'அட்டவணைப் பக்கம் மற்றும் கோப்புப் பெயரைச் சரிபார்க்கவும்.',
            step1: '1/2: விக்கிப் பொதுவகத்தில் ஒலிப்புக் கோப்பு பதிவேற்றப்படுகிறது...',
            step1Err: '❌ விக்கிப் பொதுவகப் பதிவேற்றத்தில் பிழை ஏற்பட்டது.',
            step2: '2/2: அட்டவணைப் பக்கத்தில் ஒலிப்புக் கோப்பு இணைக்கப்படுகிறது...',
            successMsg: '✅ வெற்றி! கோப்பு பதிவேற்றப்பட்டு இணைக்கப்பட்ட பக்கம்:',
            linkErr: '❌ அட்டவணை இணைப்பில் பிழை: ',
            missingIndex: 'குறிப்பிட்ட அட்டவணைப் பக்கம் விக்கிமூலத்தில் இல்லை.',
            audioSection: 'ஒலிநூல்',
            audioCaption: 'ஒலிநூல் வாசிப்பு',
            editSummary: 'விக்கிப் பொதுவகத்திலிருந்து ஒலிநூல் கோப்பு இணைக்கப்பட்டது:'
        },
        hi: {
            btnLabel: '🎙️ <b>ऑडियोबुक रिकॉर्ड करें और अनुक्रमणिका से जोड़ें</b>',
            btnTitle: 'इस पुस्तक/पृष्ठ को पढ़कर रिकॉर्ड करें और अनुक्रमणिका पृष्ठ से जोड़ें',
            modalTitle: '🎙️ विकिस्रोत ऑडियोबुक रिकॉर्डर',
            indexLabel: 'लक्ष्य अनुक्रमणिका पृष्ठ (Index Page):',
            fileLabel: 'कॉमन्स फ़ाइल नाम (Commons Filename):',
            startBtn: '▶️ रिकॉर्डिंग शुरू करें',
            reRecordBtn: '🔄 पुनः रिकॉर्ड करें',
            stopBtn: '⏹️ रिकॉर्डिंग रोकें',
            readyStatus: 'रिकॉर्डिंग के लिए तैयार',
            recordingStatus: '🔴 रिकॉर्डिंग जारी है... कृपया स्पष्ट रूप से पढ़ें।',
            recordedStatus: 'रिकॉर्डिंग पूर्ण हुई। सुनकर जाँच लें।',
            cancelBtn: 'बंद करें',
            uploadBtn: '☁️ कॉमन्स पर अपलोड करें और जोड़ें',
            uploadingBtn: 'अपलोड हो रहा है...',
            retryBtn: '☁️ पुनः प्रयास करें',
            micError: 'कृपया अपने ब्राउज़र में माइक्रोफ़ोन की अनुमति दें।',
            validationError: 'कृपया अनुक्रमणिका पृष्ठ और फ़ाइल नाम की जाँच करें।',
            step1: '1/2: विकिमीडिया कॉमन्स पर ऑडियो फ़ाइल अपलोड हो रही है...',
            step1Err: '❌ विकिमीडिया कॉमन्स अपलोड में त्रुटि हुई।',
            step2: '2/2: अनुक्रमणिका पृष्ठ से ऑडियो फ़ाइल जोड़ी जा रही है...',
            successMsg: '✅ सफलता! फ़ाइल अपलोड की गई और इस पृष्ठ से जोड़ी गई:',
            linkErr: '❌ अनुक्रमणिका जोड़ने में त्रुटि: ',
            missingIndex: 'निर्दिष्ट अनुक्रमणिका पृष्ठ इस विकिस्रोत पर मौजूद नहीं है।',
            audioSection: 'ऑडियोबुक',
            audioCaption: 'ऑडियोबुक वाचन',
            editSummary: 'विकिमीडिया कॉमन्स से ऑडियोबुक फ़ाइल जोड़ी गई:'
        },
        fr: {
            btnLabel: '🎙️ <b>Enregistrer le livre audio & lier à l’index</b>',
            btnTitle: 'Lire et enregistrer cette page et la lier à la page Livre/Index',
            modalTitle: '🎙️ Enregistreur de livre audio Wikisource',
            indexLabel: 'Page Livre / Index cible :',
            fileLabel: 'Nom du fichier Commons :',
            startBtn: '▶️ Démarrer l’enregistrement',
            reRecordBtn: '🔄 Réenregistrer',
            stopBtn: '⏹️ Arrêter l’enregistrement',
            readyStatus: 'Prêt à enregistrer',
            recordingStatus: '🔴 Enregistrement en cours... Veuillez lire clairement.',
            recordedStatus: 'Enregistrement terminé. Écoutez pour vérifier.',
            cancelBtn: 'Fermer',
            uploadBtn: '☁️ Téléverser sur Commons & lier',
            uploadingBtn: 'Téléversement...',
            retryBtn: '☁️ Réessayer',
            micError: 'Veuillez autoriser l’accès au microphone dans votre navigateur.',
            validationError: 'Veuillez vérifier la page Index et le nom du fichier.',
            step1: '1/2 : Téléversement du fichier audio sur Wikimedia Commons...',
            step1Err: '❌ Erreur lors du téléversement sur Wikimedia Commons.',
            step2: '2/2 : Liaison du fichier audio à la page Index...',
            successMsg: '✅ Succès ! Fichier téléversé et lié à :',
            linkErr: '❌ Erreur de liaison à la page Index : ',
            missingIndex: 'La page Index spécifiée n’existe pas sur ce Wikisource.',
            audioSection: 'Livre audio',
            audioCaption: 'Lecture audio',
            editSummary: 'Fichier livre audio lié depuis Wikimedia Commons :'
        }
    };

    const msg = i18n[userLang] || i18n[contentLang] || i18n.en;
    const contentMsg = i18n[contentLang] || i18n.en;

    let mediaRecorder = null;
    let audioChunks = [];
    let recordedBlob = null;
    let streamRef = null;

    // 1. தலைப்பிற்கு அருகில் ஒலிப்பதிவு பொத்தானைச் சேர்த்தல்
    function addRecordButton() {
        if ($('#ws-audio-record-btn').length > 0) return;

        const btn = $('<button>', {
            id: 'ws-audio-record-btn',
            type: 'button',
            title: msg.btnTitle
        })
        .html(msg.btnLabel)
        .css({
            'margin-inline-start': '12px',
            'padding': '5px 12px',
            'background-color': '#006699',
            'color': '#ffffff',
            'border': 'none',
            'border-radius': '6px',
            'cursor': 'pointer',
            'font-size': '13px',
            'box-shadow': '0 2px 5px rgba(0,0,0,0.2)',
            'vertical-align': 'middle'
        })
        .on('click', openRecorderModal);

        const $target = $('#firstHeading').length ? $('#firstHeading') : $('#bodyContent');
        $target.first().append(btn);
    }

    // 2. தொடர்புடைய அட்டவணைப் (Index) பக்கத்தை அந்தந்த மொழியில் கண்டறிதல்
    async function detectIndexPage(wsApi) {
        if (ns === 106) {
            return fullTitle; // ஏற்கனவே அட்டவணைப் பக்கத்தில் உள்ளோம்
        }

        // 'Page:Book.pdf/12' என்பதிலிருந்து 'Index:Book.pdf' என்பதைப் பிரித்தல்
        if (ns === 104 && cleanTitle.includes('/')) {
            const baseFile = cleanTitle.split('/')[0];
            return `${indexNsName}:${baseFile}`;
        }

        // முதன்மைப் பெயர்வெளிப் பக்கத்தில் இருந்தால், இணைக்கப்பட்டுள்ள Index (106) பக்கத்தைத் தேடுதல்
        try {
            const res = await wsApi.get({
                action: 'query',
                prop: 'links',
                titles: fullTitle,
                plnamespace: 106,
                pllimit: 5,
                formatversion: 2
            });
            const page = res && res.query && res.query.pages && res.query.pages[0];
            if (page && page.links && page.links.length > 0) {
                return page.links[0].title;
            }
        } catch (e) {
            console.warn('Index page detection error:', e);
        }

        return `${indexNsName}:${cleanTitle}`;
    }

    // 3. ஒலிப்பதிவு முகப்புப் பெட்டி (Modal UI)
    async function openRecorderModal() {
        $('#ws-recorder-modal').remove();

        const wsApi = new mw.Api();
        const detectedIndex = await detectIndexPage(wsApi);
        const langPrefix = contentLang.charAt(0).toUpperCase() + contentLang.slice(1);
        const sanitizedTitle = cleanTitle.replace(/[\/\\:*?"<>|#\[\]{}]/g, '_');
        const defaultFileName = `${langPrefix}-Wikisource-${sanitizedTitle}.ogg`;

        const modalHtml = `
            <div id="ws-recorder-modal" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.65); z-index:10000; display:flex; align-items:center; justify-content:center; font-family:sans-serif;">
                <div style="background:#fff; padding:22px; border-radius:10px; width:470px; max-width:94%; box-shadow:0 6px 20px rgba(0,0,0,0.35);">
                    <h3 style="margin-top:0; color:#006699; border-bottom:1px solid #ddd; padding-bottom:8px;">
                        ${msg.modalTitle}
                    </h3>
                    
                    <div style="margin-bottom:10px; text-align:start; font-size:13px;">
                        <label style="font-weight:bold; display:block; margin-bottom:4px;">${msg.indexLabel}</label>
                        <input type="text" id="ws-target-index" value="${mw.html.escape(detectedIndex)}" style="width:100%; padding:6px 8px; border:1px solid #ccc; border-radius:4px; box-sizing:border-box;">
                    </div>

                    <div style="margin-bottom:12px; text-align:start; font-size:13px;">
                        <label style="font-weight:bold; display:block; margin-bottom:4px;">${msg.fileLabel}</label>
                        <input type="text" id="ws-target-filename" value="${mw.html.escape(defaultFileName)}" style="width:100%; padding:6px 8px; border:1px solid #ccc; border-radius:4px; box-sizing:border-box;">
                    </div>

                    <div style="background:#f8f9fa; padding:12px; border-radius:6px; text-align:center; margin-bottom:12px;">
                        <button id="ws-btn-start" style="padding:8px 16px; background:#28a745; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">${msg.startBtn}</button>
                        <button id="ws-btn-stop" style="padding:8px 16px; background:#dc3545; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:bold; display:none;">${msg.stopBtn}</button>
                        <div id="ws-rec-timer" style="margin-top:6px; font-size:12px; color:#555;">${msg.readyStatus}</div>
                        <audio id="ws-rec-preview" controls style="display:none; width:100%; margin-top:10px;"></audio>
                    </div>

                    <div id="ws-rec-status" style="margin-bottom:12px; font-size:12.5px; font-weight:bold; text-align:center;"></div>

                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <button id="ws-btn-cancel" style="padding:7px 14px; background:#6c757d; color:#fff; border:none; border-radius:5px; cursor:pointer;">${msg.cancelBtn}</button>
                        <button id="ws-btn-upload" style="padding:7px 16px; background:#006699; color:#fff; border:none; border-radius:5px; cursor:pointer; font-weight:bold; display:none;">${msg.uploadBtn}</button>
                    </div>
                </div>
            </div>`;

        $('body').append(modalHtml);

        $('#ws-btn-start').on('click', async function () {
            try {
                streamRef = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorder = new MediaRecorder(streamRef);
                audioChunks = [];

                mediaRecorder.ondataavailable = e => {
                    if (e.data.size > 0) audioChunks.push(e.data);
                };

                mediaRecorder.onstop = () => {
                    recordedBlob = new Blob(audioChunks, { type: 'audio/ogg; codecs=opus' });
                    const url = URL.createObjectURL(recordedBlob);
                    $('#ws-rec-preview').attr('src', url).show();
                    $('#ws-btn-upload').show();
                    $('#ws-rec-timer').text(msg.recordedStatus).css('color', 'green');
                    if (streamRef) {
                        streamRef.getTracks().forEach(track => track.stop());
                    }
                };

                mediaRecorder.start();
                $(this).hide();
                $('#ws-btn-stop').show();
                $('#ws-rec-timer').text(msg.recordingStatus).css('color', '#d9534f');
            } catch (err) {
                alert(msg.micError);
            }
        });

        $('#ws-btn-stop').on('click', function () {
            if (mediaRecorder && mediaRecorder.state !== 'inactive') {
                mediaRecorder.stop();
            }
            $(this).hide();
            $('#ws-btn-start').show().text(msg.reRecordBtn);
        });

        $('#ws-btn-cancel').on('click', function () {
            if (streamRef) {
                streamRef.getTracks().forEach(track => track.stop());
            }
            $('#ws-recorder-modal').remove();
        });

        $('#ws-btn-upload').on('click', async function () {
            const indexPageTitle = $('#ws-target-index').val().trim();
            const fileName = $('#ws-target-filename').val().trim();

            if (!recordedBlob || !fileName || !indexPageTitle) {
                alert(msg.validationError);
                return;
            }

            const $btn = $(this);
            $btn.prop('disabled', true).text(msg.uploadingBtn);
            $('#ws-rec-status').text(msg.step1).css('color', '#006699');

            const uploadOk = await uploadAudioToCommons(fileName, recordedBlob, indexPageTitle);
            if (!uploadOk) {
                $('#ws-rec-status').text(msg.step1Err).css('color', 'red');
                $btn.prop('disabled', false).text(msg.retryBtn);
                return;
            }

            $('#ws-rec-status').text(msg.step2).css('color', '#006699');
            const linkOk = await linkAudioToIndexPage(wsApi, indexPageTitle, fileName);

            if (linkOk.success) {
                $('#ws-rec-status').html(`${msg.successMsg} <b>${mw.html.escape(indexPageTitle)}</b>`).css('color', 'green');
                setTimeout(() => {
                    $('#ws-recorder-modal').remove();
                    if (fullTitle === indexPageTitle) location.reload();
                }, 1500);
            } else {
                $('#ws-rec-status').text(msg.linkErr + linkOk.reason).css('color', 'red');
                $btn.prop('disabled', false).text(msg.retryBtn);
            }
        });
    }

    // 4. விக்கிப் பொதுவகத்தில் (Wikimedia Commons) பதிவேற்றுதல்
    async function uploadAudioToCommons(fileName, fileBlob, indexPageTitle) {
        const userName = mw.config.get('wgUserName') || 'WikisourceUser';
        const today = new Date().toISOString().split('T')[0];
        // பன்மொழி விக்கிமூலத்திற்கான (mul.wikisource.org) இணைப்பு வடிவம்
        const interwikiPrefix = (contentLang === 'mul') ? ':s:' : `:s:${contentLang}:`;

        const descriptionText =
            `== {{int:filedesc}} ==\n` +
            `{{Information\n` +
            `|description={{${contentLang}|1=Wikisource audio book reading: [[${interwikiPrefix}${indexPageTitle}|${cleanTitle}]]}}\n` +
            `|date=${today}\n` +
            `|source={{own}}\n` +
            `|author=[[User:${userName}|${userName}]]\n` +
            `}}\n\n` +
            `== {{int:license-header}} ==\n` +
            `{{CC-BY-SA-4.0}}\n\n` +
            `[[Category:Wikisource audio books]]\n` +
            `[[Category:Spoken Wikisource (${contentLang})]]`;

        try {
            const commonsApi = new mw.ForeignApi('https://commons.wikimedia.org/w/api.php');
            const res = await commonsApi.postWithEditToken({
                action: 'upload',
                filename: fileName,
                file: fileBlob,
                comment: `Wikisource audio book upload (${contentLang}): [[${interwikiPrefix}${indexPageTitle}]]`,
                text: descriptionText,
                ignorewarnings: 1,
                format: 'json'
            });

            return res && res.upload && res.upload.result === 'Success';
        } catch (e) {
            console.error('Commons Upload Error:', e);
            return false;
        }
    }

    // 5. அட்டவணைப் (Index) பக்கத்தில் ஒலிப்புக் கோப்பை இணைத்தல்
    async function linkAudioToIndexPage(wsApi, indexPageTitle, fileName) {
        try {
            const data = await wsApi.get({
                action: 'query',
                prop: 'revisions',
                rvprop: 'content',
                titles: indexPageTitle,
                formatversion: 2
            });

            const page = data && data.query && data.query.pages && data.query.pages[0];
            if (!page || page.missing) {
                return { success: false, reason: msg.missingIndex };
            }

            let content = page.revisions[0].content;

            if (content.includes(fileName)) {
                return { success: true };
            }

            const audioEntry = `\n* [[File:${fileName}|${contentMsg.audioCaption} (${cleanTitle})]]`;

            // அனைத்து மொழி Index வார்ப்புருக்களிலும் உள்ள பொதுவான அளவுருக்கள் (Remarks / Notes / குறிப்புகள் / टिप्पणी / Remarques / Notas)
            const remarksRegex = /(\|\s*(?:Remarks|Notes|குறிப்புகள்|टिप्पणी|Remarques|Notas|Примечания|Anmerkungen)\s*=)/i;
            const sectionHeader = `== ${contentMsg.audioSection} ==`;

            if (remarksRegex.test(content)) {
                content = content.replace(remarksRegex, `$1${audioEntry}`);
            } else if (content.includes(sectionHeader)) {
                content = content.replace(sectionHeader, `${sectionHeader}${audioEntry}`);
            } else {
                content = content.trim() + `\n\n${sectionHeader}${audioEntry}\n`;
            }

            await wsApi.postWithToken('csrf', {
                action: 'edit',
                title: indexPageTitle,
                text: content,
                summary: `${contentMsg.editSummary} [[File:${fileName}]]`
            });

            return { success: true };
        } catch (err) {
            return { success: false, reason: err.message || err };
        }
    }

    mw.loader.using(['mediawiki.api', 'mediawiki.ForeignApi', 'jquery'], function () {
        $(document).ready(addRecordButton);
    });
})();
