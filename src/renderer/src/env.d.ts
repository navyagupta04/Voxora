/// <reference types="vite/client" />

import type { DesktopApi } from '../../shared/contracts'
import type { Phase2Api } from '../../shared/phase2'
import type { MeetingsApi } from '../../shared/meetings'
import type { Phase5Api } from '../../shared/phase5'

declare global {
  interface Window { voxoraLocalTeam: import('../../shared/local-team').LocalTeamApi }
  interface Window { voxoraAudioImport: import('../../shared/audio-import').AudioImportApi; voxora: DesktopApi; voxoraPhase2: Phase2Api; voxoraMeetings: MeetingsApi; voxoraPhase5: Phase5Api }
}

