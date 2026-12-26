'use client'

import { JitsiMeeting } from '@jitsi/react-sdk'

export default function SessionRoom({ roomName, displayName }) {
    return (
        <div style={{ height: '75vh', borderRadius: 16, overflow: 'hidden' }}>
            <JitsiMeeting
                domain="meet.jit.si"
                roomName={roomName}
                userInfo={{ displayName }}
                configOverwrite={{
                    startWithAudioMuted: true,
                    disableModeratorIndicator: true,
                    prejoinPageEnabled: false,
                }}
                interfaceConfigOverwrite={{
                    DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
                    SHOW_JITSI_WATERMARK: false,
                }}
                getIFrameRef={(iframeRef) => {
                    iframeRef.style.height = '100%'
                    iframeRef.style.width = '100%'
                }}
            />
        </div>
    )
}