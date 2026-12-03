// Diagnostic: dump Gemini 4 transcript stream for the two cells that failed 10/10 in the full run.
import { resolve } from 'node:path';
import { GoogleGenAI } from '@google/genai';

import { loadAndValidateTtsAssetManifest } from '../../src/audio/tts-asset-manifest.js';
import { loadContextRuntimeDataset } from '../../src/context-dataset.js';
import { GeminiLiveTranslateClient, type LiveTransportFactory } from '../../src/gemini-live-translate.js';
import { isNormalizedClientError } from '../../src/llm-client.js';

const root = resolve(import.meta.dirname, '../..');
const datasetPath = resolve(root, 'data/datasets/gemba-mqm-context-v1/runtime.json');
const samples = loadContextRuntimeDataset(datasetPath);
const assets = loadAndValidateTtsAssetManifest({
  manifestPath: resolve(root, 'output/tts-assets/gemba-mqm-context-v1-two-voice/manifest.json'),
  datasetPath,
  samples,
});
const ids = ['ctx1-dyadic-use-register_carryover-002', 'ctx3-dyadic-use-pragmatic_intent_resolution-003'];
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY!, vertexai: false });

for (const sampleId of ids) {
  const sample = samples.find((candidate) => candidate.sampleId === sampleId)!;
  for (const model of ['gemini-4-live-translate', 'gemini-3.5-live-translate-preview']) {
    const t0 = Date.now();
    let voicedChunk = false;
    const factory: LiveTransportFactory = {
      async connect(input) {
        const session = await ai.live.connect({
          model: input.model,
          config: input.config,
          callbacks: {
            onmessage: (message) => {
              const content = message.serverContent;
              const parts = [
                content?.inputTranscription?.text !== undefined ? `IN ${JSON.stringify(content.inputTranscription.text)}` : '',
                content?.outputTranscription?.text !== undefined ? `OUT ${JSON.stringify(content.outputTranscription.text)}` : '',
                content?.turnComplete ? 'turnComplete' : '',
                content?.generationComplete ? 'generationComplete' : '',
                content?.interrupted ? 'interrupted' : '',
                message.goAway ? 'goAway' : '',
              ].filter(Boolean);
              if (parts.length) console.log(`  ${Date.now() - t0} ${parts.join(' ')}`);
              input.callbacks.onMessage(message);
            },
            onerror: (event) => { console.log(`  ${Date.now() - t0} ERROR ${String(event.error ?? event)}`); input.callbacks.onError(event.error ?? event); },
            onclose: (event) => { console.log(`  ${Date.now() - t0} CLOSE ${event.code} ${event.reason}`); input.callbacks.onClose(event); },
          },
        });
        return {
          sendAudio: (data, mimeType) => {
            const silent = Buffer.from(data, 'base64').every((byte) => byte === 0);
            if (!silent && !voicedChunk) console.log(`  ${Date.now() - t0} >> audio chunks start`);
            if (silent && voicedChunk) console.log(`  ${Date.now() - t0} >> trailing silence start`);
            voicedChunk = !silent;
            session.sendRealtimeInput({ audio: { data, mimeType } });
          },
          endAudioStream: () => { console.log(`  ${Date.now() - t0} >> audioStreamEnd`); session.sendRealtimeInput({ audioStreamEnd: true }); },
          close: () => session.close(),
        };
      },
    };
    console.log(`=== ${sampleId} ja ${model}`);
    const client = new GeminiLiveTranslateClient(factory, assets, { modelName: model });
    try {
      const result = await client.translate('', '', '', '', { stableKey: `probe::${sampleId}::ja::${model}`, sourceId: sampleId, targetLanguageCode: 'ja', contextSample: sample });
      console.log(`RESULT ok ${JSON.stringify(result.output)}`);
    } catch (error) {
      console.log(`RESULT FAILED ${isNormalizedClientError(error) ? error.rawMessage : String(error)}`);
    }
  }
}
