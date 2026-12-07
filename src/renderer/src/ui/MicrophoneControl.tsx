import type { Phase2Snapshot } from '../../../shared/phase2'
import { microphoneMuteDisclosure } from '../../../shared/microphone'
import type { CommandHandler } from './session'
import { Icon } from './Icon'

export function MicrophoneControl({ snapshot, command }: { snapshot: Phase2Snapshot; command: CommandHandler }) {
  const mic = snapshot.microphone
  if (!mic) return null
  const label = mic.micMuted || mic.blocked ? 'Unmute Voxora Microphone' : 'Mute Voxora Microphone'
  return <div className={`voxora-mic-control ${mic.micMuted || mic.blocked ? 'mic-is-muted' : ''}`}>
    <button type="button" aria-label={label} aria-pressed={mic.micMuted || mic.blocked}
      title={`${label} (Ctrl + Alt + M). This does not change your meeting app's microphone.`}
      onClick={() => void command({ type: 'toggle-microphone-mute' })}>
      <Icon name={mic.micMuted || mic.blocked ? 'micOff' : 'mic'} />{label}
    </button>
    <span role="status">{mic.micMuted || mic.blocked ? 'Voxora Microphone muted' : mic.recordingActive && mic.micCaptureAvailable
      ? 'Voxora Microphone live' : 'Voxora Microphone inactive'}{mic.recordingActive && !mic.micCaptureAvailable ? ' · unavailable' : ''}</span>
  </div>
}
export function MicrophoneDisclosure() {
  return <details className="mic-disclosure"><summary>About Voxora Microphone mute</summary><p>{microphoneMuteDisclosure}</p></details>
}
