import { afterEach, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { saveSpeechTuning, applySpeechTuning } from './phase5/speech'
import { effectiveSpeechTuning } from './speech-runtime-config'
import { resolveSpeechLanguage } from './speech-language'

afterEach(() => vi.unstubAllEnvs())
it('resolves saved Hinglish and environment Hinglish to the same live decoder policy', () => {
  const root = mkdtempSync(join(tmpdir(), 'voxora-config-'))
  const keys = ['VOXORA_SPEECH_MODEL', 'VOXORA_SPEECH_LANGUAGE', 'VOXORA_SPEECH_HOTWORDS', 'VOXORA_VAD_THRESHOLD',
    'VOXORA_VAD_RELEASE', 'VOXORA_CPU_THREADS', 'VOXORA_BEAM_SIZE', 'VOXORA_STREAM_INTERVAL_SECONDS',
    'VOXORA_STREAM_WINDOW_SECONDS', 'VOXORA_ENCODER_CONTEXT_SECONDS']
  try {
    keys.forEach(key => vi.stubEnv(key, undefined))
    saveSpeechTuning(root, { twoStage: true, model: 'small', language: 'hinglish', hotwords: 'Navya, Aniket', vadThreshold: .5, vadRelease: .35 })
    applySpeechTuning(root)
    const fromUI = effectiveSpeechTuning(process.env, true)
    expect(resolveSpeechLanguage('base', process.env.VOXORA_SPEECH_LANGUAGE!)).toBe('en-hi')
    const fromShell = effectiveSpeechTuning({ VOXORA_SPEECH_MODEL: 'small', VOXORA_SPEECH_LANGUAGE: 'hinglish',
      VOXORA_SPEECH_HOTWORDS: 'Navya, Aniket', VOXORA_VAD_THRESHOLD: '0.5', VOXORA_VAD_RELEASE: '0.35' }, true)
    expect(fromUI).toEqual(fromShell)
    expect(fromUI).toMatchObject({ cpuThreads: '4', beamSize: '1', intervalSeconds: '1', windowSeconds: '4' })
  } finally { rmSync(root, { recursive: true, force: true }) }
})
