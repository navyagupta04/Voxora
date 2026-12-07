import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it, vi } from 'vitest'
import { applySpeechTuning, saveSpeechTuning, speechTuning, refinementSettings } from './speech'

it('resolves refinement settings in Online mode without a live local speech engine',()=>{
  const directory=mkdtempSync(join(tmpdir(),'voxora-refinement-config-'))
  try {
    saveSpeechTuning(directory,{twoStage:false,model:'base',language:'hinglish',hotwords:'Navya, Suvir',vadThreshold:.5,vadRelease:.35})
    expect(refinementSettings(directory)).toEqual({language:'en-hi',hotwords:'Navya, Suvir'})
    expect(refinementSettings(directory,{selectedLanguage:null,configuration:{hotwords:'Explicit'}})).toEqual({language:null,hotwords:'Explicit'})
  } finally {rmSync(directory,{recursive:true,force:true})}
})

it('loads old settings and applies saved hotwords at startup without overriding an explicit environment value', () => {
  const directory = mkdtempSync(join(tmpdir(), 'voxora-speech-settings-'))
  for (const key of ['VOXORA_SPEECH_MODEL', 'VOXORA_SPEECH_LANGUAGE', 'VOXORA_SPEECH_HOTWORDS', 'VOXORA_VAD_THRESHOLD', 'VOXORA_VAD_RELEASE']) {
    vi.stubEnv(key, undefined)
  }
  try {
    const original = { model: 'small' as const, language: 'hinglish' as const, vadThreshold: 0.5, vadRelease: 0.35 }
    writeFileSync(join(directory, 'phase5-speech.json'), JSON.stringify(original))
    expect(speechTuning(directory).hotwords).toBe('')
    expect(speechTuning(directory).twoStage).toBe(true)
    saveSpeechTuning(directory, { ...original, hotwords: 'Navya, Devansh, Aniket' })
    expect(JSON.parse(readFileSync(join(directory, 'phase5-speech.json'), 'utf8')).hotwords).toBe('Navya, Devansh, Aniket')
    applySpeechTuning(directory)
    expect(process.env.VOXORA_SPEECH_MODEL).toBe('small')
    expect(process.env.VOXORA_SPEECH_LANGUAGE).toBe('hinglish')
    expect(process.env.VOXORA_SPEECH_HOTWORDS).toBe('Navya, Devansh, Aniket')
    vi.stubEnv('VOXORA_SPEECH_HOTWORDS', 'Explicit override')
    applySpeechTuning(directory)
    expect(process.env.VOXORA_SPEECH_HOTWORDS).toBe('Explicit override')
    vi.stubEnv('VOXORA_SPEECH_HOTWORDS', '')
    applySpeechTuning(directory)
    expect(process.env.VOXORA_SPEECH_HOTWORDS).toBe('') // Explicitly disabled.
    expect(() => saveSpeechTuning(directory, { ...original, hotwords: 'x'.repeat(201) })).toThrow()
    expect(() => saveSpeechTuning(directory, { ...original, hotwords: 'name\0name' })).toThrow()
  } finally {
    vi.unstubAllEnvs()
    rmSync(directory, { recursive: true, force: true })
  }
})

it.each(['medium', 'large-v3'] as const)('saves %s as a single multilingual model for English and Hindi', model => {
  const directory = mkdtempSync(join(tmpdir(), 'voxora-large-speech-'))
  try {
    saveSpeechTuning(directory, { twoStage: false, model, language: 'hinglish',
      hotwords: 'Navya, Suvir, Aniket', vadThreshold: 0.5, vadRelease: 0.35 })
    expect(speechTuning(directory)).toMatchObject({ twoStage: false, model,
      language: 'hinglish', hotwords: 'Navya, Suvir, Aniket' })
  } finally { rmSync(directory, { recursive: true, force: true }) }
})
