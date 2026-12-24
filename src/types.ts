export interface Member {
  id: string;
  name: string;
  isAdmin: boolean;
  isCreator: boolean;
  lastActive: number;
  deviceName?: string;
  deviceModel?: string;
  ipAddress?: string;
  deviceType?: string; // 'laptop' | 'computer' | 'mobile' | 'tab'
  avatarUrl?: string; // base64 representation or preset ID of the display picture (DP)
  lastMotionSeenAt?: number;
  lastMotionEmoji?: string;
  cameraFeed?: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  isEmojiSticker?: boolean; // If true, rendering a blended emoji composite
  isDrawing?: boolean; // If true, rendering a custom canvas drawing
  drawingData?: { 
    strokes: any[]; 
    width?: number; 
    height?: number; 
    isExpanded?: boolean;
    editStartStrokeIndex?: number; // Starting index of newly added/edited strokes
  }; // Vector stroke data for playback and editing
  seenBy?: string[]; // IDs of friends in group who saw this message
  reactions?: { [emoji: string]: string[] }; // Map of emoji -> list of senderIds who reacted
  replyTo?: { id: string; senderName: string; text: string; isEmojiSticker?: boolean }; // Reference to parent message being replied to
  editedAt?: number; // Timestamp when message was edited
  lastTappedAt?: number; // Timestamp when single emoji message was tapped (triggers interactive sync)
  lastTappedByClientId?: string; // Client tab ID that originated the last tap (prevents double-trigger)
}

export interface CallParticipantState {
  status: 'pending' | 'answered' | 'rejected' | 'auto-rejected';
  answeredAt?: number;
}

export interface CallState {
  callerId: string;
  callerName: string;
  createdAt: number;
  durationLimitMs: number; // 62000 ms (1 minute 2 seconds)
  answers: { [memberId: string]: CallParticipantState };
  isGroupCall: boolean; // Shifted automatically if contributors > 2
  ended: boolean;
}

export interface WifiInfo {
  ssid: string;
  password?: string;
  addedBy: string;
  addedByName: string;
}

export interface Group {
  id: string;
  password?: string; // Hashed or plain for simple compares
  creatorId: string;
  isLocked: boolean;
  members: { [id: string]: Member };
  messages: Message[];
  call: CallState | null;
  wifis: WifiInfo[];
  createdAt: number;
}

export interface GroupStateResponse {
  group: {
    id: string;
    creatorId: string;
    isLocked: boolean;
    members: { [id: string]: Member };
    messages: Message[];
    call: CallState | null;
    wifis: WifiInfo[];
  } | null;
  notCreated?: boolean;
}
