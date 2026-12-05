import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';

function readBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',', 2)[1]);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

async function shareFile(blob, name) {
    const safeName = name.replace(/[\\/\u0000-\u001f]/g, '_').replace(/^\.+/, '_');
    const suffix = Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, '0')).join('');
    const folder = 'workplan-' + suffix;
    const path = folder + '/' + safeName;
    const { uri } = await Filesystem.writeFile({
        path,
        data: await readBase64(blob),
        directory: Directory.Cache,
        recursive: true
    });
    try {
        await Share.share({ title: safeName, files: [uri] });
    } catch (error) {
        if (!/cancel/i.test(error?.message ?? '')) throw error;
    } finally {
        await Filesystem.rmdir({ path: folder, directory: Directory.Cache, recursive: true }).catch(() => {});
    }
}

class NativeSpeech {
    stopRequested = false;
    listening = false;

    async start() {
        let listener;
        try {
            const { available } = await SpeechRecognition.available();
            if (!available) throw new Error('Speech recognition unavailable');
            let permission = await SpeechRecognition.checkPermissions();
            if (permission.speechRecognition === 'prompt' || permission.speechRecognition === 'prompt-with-rationale') {
                permission = await SpeechRecognition.requestPermissions();
            }
            if (permission.speechRecognition !== 'granted') {
                this.onerror?.({ error: 'not-allowed' });
                return;
            }
            if (this.stopRequested) return;
            listener = await SpeechRecognition.addListener('listeningState', ({ status }) => {
                this.listening = status === 'started';
                if (this.listening && this.stopRequested) this.stop();
            });
            if (this.stopRequested) return;
            const { matches } = await SpeechRecognition.start({
                language: this.lang || 'zh-CN',
                maxResults: 1,
                partialResults: false
            });
            if (matches?.length) {
                const result = [{ transcript: matches[0] }];
                result.isFinal = true;
                this.onresult?.({ resultIndex: 0, results: [result] });
            }
        } catch (error) {
            this.onerror?.({ error: /permission|denied/i.test(error?.message ?? '') ? 'not-allowed' : 'audio-capture' });
        } finally {
            if (listener) await listener.remove().catch(() => {});
            this.onend?.();
        }
    }

    stop() {
        this.stopRequested = true;
        if (this.listening) SpeechRecognition.stop().catch(() => {});
    }
}

if (Capacitor.getPlatform() === 'ios') {
    window.workPlanShareFile = shareFile;
    window.WorkPlanNativeSpeech = NativeSpeech;
}
