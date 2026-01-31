
import StreamingAvatar, { AvatarQuality, TaskType, StreamingEvents } from "@heygen/streaming-avatar";

export class HeyGenService {
    private avatar: StreamingAvatar | null = null;
    private sessionData: any = null;
    private readonly defaultAvatarId = "josh_lite3_20230714"; // "Anna_public_3_20240108"

    constructor() {
        this.avatar = null;
    }

    async initializeAvatar(videoElement: HTMLVideoElement) {
        try {
            // 1. Get Access Token from our backend
            const response = await fetch('/api/heygen-token', {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to get HeyGen token');
            }

            const data = await response.json();
            const token = data.data.token;

            // 2. Initialize SDK
            this.avatar = new StreamingAvatar({
                token: token,
            });

            // 3. Setup interaction - LISTENERS FIRST
            this.avatar.on(StreamingEvents.STREAM_READY, (event) => {
                console.log(">> STREAM_READY event received!", event.detail);
                if (event.detail && videoElement) {
                    videoElement.srcObject = event.detail;
                    videoElement.onloadedmetadata = () => {
                        console.log(">> Video metadata loaded, playing...");
                        videoElement.play().catch(e => console.error("Play error:", e));
                    };
                } else {
                    console.error(">> STREAM_READY but missing detail or videoElement");
                }
            });

            this.avatar.on(StreamingEvents.STREAM_DISCONNECTED, () => {
                console.log('>> Avatar stream disconnected');
            });

            // 4. Connect to Avatar Session
            this.sessionData = await this.avatar.createStartAvatar({
                avatarName: this.defaultAvatarId,
                quality: AvatarQuality.High, // Trial accounts often require High/Standard
            });



            console.log('Avatar session initialized:', this.sessionData);
            return this.sessionData;

        } catch (error: any) {
            console.error('Failed to initialize avatar:', error);
            alert("Avatar Error: " + (error?.message || JSON.stringify(error)));
            throw error;
        }
    }
    async speak(text: string) {
        if (!this.sessionData || !this.sessionData.session_id) {
            console.warn('Avatar session not initialized');
            return;
        }

        try {
            await fetch('/api/heygen-speak', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: text,
                    session_id: this.sessionData.session_id,
                }),
            });
        } catch (error) {
            console.error('Failed to send speak command:', error);
        }
    }

    async stop() {
        if (this.avatar) {
            try {
                await this.avatar.stopAvatar();
            } catch (e) {
                console.error(e);
            }
            this.avatar = null;
            this.sessionData = null;
        }
    }

    async interrupt() {
        if (this.avatar) {
            try {
                await this.avatar.interrupt();
            } catch (e) {
                console.error("Failed to interrupt:", e);
            }
        }
    }
}

export const heyGenService = new HeyGenService();
