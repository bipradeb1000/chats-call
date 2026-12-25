import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Group, Member, Message, CallState, CallParticipantState, WifiInfo } from "./src/types";

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const PORT = 3000;

// Health check endpoints for deployment checks and monitoring
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// In-memory data store for group state, synced across all connected clients
const groupsStore = new Map<string, Group>();
// Maps 6-digit active unlocked group IDs to their current unique session ID
const idToSessionIdMap: { [groupId: string]: string } = {};
// Tracking currently typing users per group session
const typingUsersStore = new Map<string, { [userId: string]: number }>();

// Clean up stale sessions or inactive calls
setInterval(() => {
  const now = Date.now();
  for (const [sessionId, group] of groupsStore.entries()) {
    // If a call has been active for more than 62 seconds (1m 2s), auto-reject pending users who didn't join to stop the ringing
    if (group.call && !group.call.ended) {
      if (now - group.call.createdAt >= 62000) {
        // Auto-reject any remaining pending users
        let updated = false;
        Object.keys(group.members).forEach((memberId) => {
          if (memberId !== group.call!.callerId && (!group.call!.answers[memberId] || group.call!.answers[memberId].status === "pending")) {
            group.call!.answers[memberId] = { status: "auto-rejected" };
            updated = true;
          }
        });
      }
    }
  }
}, 2000);

// Helper to generate a secure random name mix of symbols, letters, digits
function generateRandomName(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";
  let name = "#";
  for (let i = 0; i < 6; i++) {
    name += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return name;
}

// REST API Endpoints

// Create group
app.post("/api/group/create", (req, res) => {
  const { groupId, password, creatorId, deviceName, deviceModel, ipAddress, deviceType, avatarUrl } = req.body;

  if (!groupId || groupId.length !== 6 || !/^\d+$/.test(groupId)) {
    return res.status(400).json({ error: "Group ID must be exactly 6 digits." });
  }

  // Check if an UNLOCKED active group already occupies this ID
  const existingActiveSessionId = idToSessionIdMap[groupId];
  if (existingActiveSessionId) {
    const existingGroup = groupsStore.get(existingActiveSessionId);
    if (existingGroup && !existingGroup.isLocked) {
      return res.status(400).json({ error: "An active group with this ID already exists. Please join it instead." });
    }
  }

  const sessionID = `${groupId}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const creatorName = generateRandomName();

  const newGroup: Group = {
    id: groupId,
    password: password || "",
    creatorId,
    isLocked: false,
    members: {
      [creatorId]: {
        id: creatorId,
        name: creatorName,
        isAdmin: true,
        isCreator: true,
        lastActive: Date.now(),
        deviceName: deviceName || "Local Station Desk",
        deviceModel: deviceModel || "Computer Core Pro",
        ipAddress: ipAddress || "198.51.100.41",
        deviceType: deviceType || "computer",
        avatarUrl: avatarUrl || "default_chip",
      },
    },
    messages: [],
    call: null,
    wifis: [],
    createdAt: Date.now(),
  };

  groupsStore.set(sessionID, newGroup);
  // Map this ID as the ACTIVE joinable session
  idToSessionIdMap[groupId] = sessionID;

  res.json({
    success: true,
    groupSessionId: sessionID,
    member: newGroup.members[creatorId],
  });
});

// Join group
app.post("/api/group/join", (req, res) => {
  const { groupId, password, userId, deviceName, deviceModel, ipAddress, deviceType, avatarUrl } = req.body;

  if (!groupId || groupId.length !== 6 || !/^\d+$/.test(groupId)) {
    return res.status(400).json({ error: "Group ID must be exactly 6 digits." });
  }

  const activeSessionId = idToSessionIdMap[groupId];
  if (!activeSessionId) {
    return res.status(404).json({ error: "at 1st create the group" });
  }

  const group = groupsStore.get(activeSessionId);
  if (!group || group.isLocked) {
    return res.status(404).json({ error: "at 1st create the group" });
  }

  // Verify group password
  if (group.password && group.password !== password) {
    return res.status(401).json({ error: "Incorrect group password." });
  }

  // Add the user to group if not already present
  let member = group.members[userId];
  if (!member) {
    member = {
      id: userId,
      name: generateRandomName(),
      isAdmin: false,
      isCreator: false,
      lastActive: Date.now(),
      deviceName: deviceName || "Remote Port Node",
      deviceModel: deviceModel || "Mobile Handset Lite",
      ipAddress: ipAddress || (`192.168.1.${Math.floor(Math.random() * 254) + 1}`),
      deviceType: deviceType || "mobile",
      avatarUrl: avatarUrl || "default_chip",
    };
    group.members[userId] = member;

    // Send server event log for joining
    group.messages.push({
      id: `sys_${Date.now()}_${Math.random()}`,
      senderId: "system",
      senderName: "System",
      text: `A new member joined the group.`,
      timestamp: Date.now(),
    });
  } else {
    // Update avatarUrl if they rejoin with something else or if they have loaded an existing one
    if (avatarUrl) {
      member.avatarUrl = avatarUrl;
    }
  }

  res.json({
    success: true,
    groupSessionId: activeSessionId,
    member,
  });
});

// Update Member Profile (Avatar picture, device mode, etc.)
app.post("/api/group/update-member", (req, res) => {
  const { groupSessionId, userId, avatarUrl, cameraFeed, deviceType } = req.body;

  if (!groupSessionId || !userId) {
    return res.status(400).json({ error: "Missing required parameters." });
  }

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const member = group.members[userId];
  if (!member) {
    return res.status(404).json({ error: "Member not found in this group." });
  }

  if (avatarUrl !== undefined) {
    member.avatarUrl = avatarUrl;
  }

  if (cameraFeed !== undefined) {
    member.cameraFeed = cameraFeed;
  }

  if (deviceType === "laptop" || deviceType === "computer" || deviceType === "mobile" || deviceType === "tab") {
    member.deviceType = deviceType;
  }

  res.json({
    success: true,
    member,
  });
});

// Fetch current Group State
app.get("/api/group/state/:groupSessionId", (req, res) => {
  const { groupSessionId } = req.params;
  const { userId, markSeen, isSeeingMotion } = req.query;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.json({ group: null, notCreated: true });
  }

  // Check if member belongs in group
  if (userId) {
    const member = group.members[String(userId)];
    if (member) {
      member.lastActive = Date.now();

      if (isSeeingMotion && isSeeingMotion !== "false") {
        member.lastMotionSeenAt = Date.now();
        member.lastMotionEmoji = String(isSeeingMotion);
      } else if (isSeeingMotion === "false") {
        member.lastMotionSeenAt = 0;
        member.lastMotionEmoji = undefined;
      }
      
      // Only mark messages as seen if client explicitly allows it (e.g. not scrolled up, not in background, not on other slides)
      const shouldMarkSeen = markSeen !== "false";
      
      if (shouldMarkSeen) {
        // Mark all messages as seen by this participant
        group.messages.forEach((msg) => {
          if (!msg.seenBy) {
            msg.seenBy = [];
          }
          if (!msg.seenBy.includes(String(userId))) {
            msg.seenBy.push(String(userId));
          }
        });
      }
    } else {
      // User is not a registered member of this group (e.g. been booted or group locked)
      return res.json({ group: null, evicted: true });
    }
  }

  // Hide the plain password before wire transfer for security
  const cleanGroupObj = {
    id: group.id,
    creatorId: group.creatorId,
    isLocked: group.isLocked,
    members: group.members,
    messages: group.messages,
    call: group.call,
    wifis: group.wifis,
  };

  // Compile active group typing indicators
  const groupTypers = typingUsersStore.get(groupSessionId) || {};
  const activeTypingUsers: { id: string; name: string }[] = [];
  const limitTime = Date.now() - 2000; // 2 seconds typing timeout

  Object.entries(groupTypers).forEach(([typerId, typingTime]) => {
    if (typerId !== String(userId) && typingTime > limitTime) {
      const activeMember = group.members[typerId];
      if (activeMember) {
        activeTypingUsers.push({ id: typerId, name: activeMember.name });
      }
    }
  });

  res.json({ group: cleanGroupObj, activeTypingUsers, serverTime: Date.now() });
});

// Send Chat Message
app.post("/api/group/message", (req, res) => {
  const { groupSessionId, senderId, text, isEmojiSticker, isDrawing, drawingData, replyTo } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const sender = group.members[senderId];
  if (!sender) {
    return res.status(403).json({ error: "You are not a member of this group." });
  }

  const newMessage: Message = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    senderId,
    senderName: sender.name,
    text,
    timestamp: Date.now(),
    isEmojiSticker: !!isEmojiSticker,
    isDrawing: !!isDrawing,
    drawingData: drawingData || undefined,
    seenBy: [senderId],
    reactions: {},
    replyTo: replyTo || undefined,
  };

  group.messages.push(newMessage);
  res.json({ success: true, message: newMessage });
});

// Register/Update User Typing Pulse
app.post("/api/group/typing", (req, res) => {
  const { groupSessionId, userId } = req.body;
  if (!groupSessionId || !userId) {
    return res.status(400).json({ error: "Missing session or user key." });
  }

  if (!typingUsersStore.has(groupSessionId)) {
    typingUsersStore.set(groupSessionId, {});
  }
  const typers = typingUsersStore.get(groupSessionId)!;
  typers[userId] = Date.now();

  res.json({ success: true });
});

// Clear User Typing Status Instantly
app.post("/api/group/typing/clear", (req, res) => {
  const { groupSessionId, userId } = req.body;
  if (groupSessionId && userId) {
    const typers = typingUsersStore.get(groupSessionId);
    if (typers) {
      delete typers[userId];
    }
  }
  res.json({ success: true });
});

// Permanently Delete Chat Message (Sender, Admin or Creator)
app.post("/api/group/message/delete", (req, res) => {
  const { groupSessionId, messageId, userId } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group not found." });
  }

  const messageIndex = group.messages.findIndex((m) => m.id === messageId);
  if (messageIndex === -1) {
    return res.status(404).json({ error: "Message not found." });
  }

  const msg = group.messages[messageIndex];
  const actor = group.members[userId];
  const isSender = msg.senderId === userId;
  const isAdmin = actor?.isAdmin || group.creatorId === userId;

  if (!isSender && !isAdmin) {
    return res.status(403).json({ error: "You are not authorized to delete this message." });
  }

  // Remove the message permanently
  group.messages.splice(messageIndex, 1);
  res.json({ success: true });
});

// Edit Existing Message
app.post("/api/group/message/edit", (req, res) => {
  const { groupSessionId, messageId, userId, newText } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group not found." });
  }

  const msg = group.messages.find((m) => m.id === messageId);
  if (!msg) {
    return res.status(404).json({ error: "Message not found." });
  }

  if (msg.senderId !== userId) {
    return res.status(403).json({ error: "Only the sender of the message is authorized to edit it." });
  }

  msg.text = newText;
  msg.editedAt = Date.now();
  res.json({ success: true, message: msg });
});

// Edit Existing Drawing Message (In-place update allowed for ALL group members)
app.post("/api/group/message/edit-drawing", (req, res) => {
  const { groupSessionId, messageId, userId, newText, drawingData } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group not found." });
  }

  const msg = group.messages.find((m) => m.id === messageId);
  if (!msg) {
    return res.status(404).json({ error: "Message not found." });
  }

  const member = group.members[userId];
  if (!member) {
    return res.status(403).json({ error: "You are not a member of this group." });
  }

  // Any group member can edit drawing messages in-place
  msg.text = newText;
  if (drawingData) {
    msg.drawingData = drawingData;
  }
  msg.editedAt = Date.now();

  res.json({ success: true, message: msg });
});

// Toggle Emoji Reaction on Message
app.post("/api/group/message/react", (req, res) => {
  const { groupSessionId, messageId, userId, emoji } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group not found." });
  }

  const msg = group.messages.find((m) => m.id === messageId);
  if (!msg) {
    return res.status(404).json({ error: "Message not found." });
  }

  if (!msg.reactions) {
    msg.reactions = {};
  }

  const currentReactors = msg.reactions[emoji] || [];
  if (currentReactors.includes(userId)) {
    // Remove the user's reaction
    msg.reactions[emoji] = currentReactors.filter((id) => id !== userId);
    if (msg.reactions[emoji].length === 0) {
      delete msg.reactions[emoji];
    }
  } else {
    // Add the user's reaction
    msg.reactions[emoji] = [...currentReactors, userId];
  }

  res.json({ success: true, message: msg });
});

// Broadcast Emoji Tap / Motion Trigger
app.post("/api/group/message/tap", (req, res) => {
  const { groupSessionId, messageId, clientId } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group not found." });
  }

  const msg = group.messages.find((m) => m.id === messageId);
  if (!msg) {
    return res.status(404).json({ error: "Message not found." });
  }

  msg.lastTappedAt = Date.now();
  if (typeof clientId === "string" && clientId.length > 0) {
    msg.lastTappedByClientId = clientId;
  }
  res.json({ success: true, message: msg });
});

// Promote member to Admin
app.post("/api/group/change-role", (req, res) => {
  const { groupSessionId, actorId, targetId, isAdmin } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const actor = group.members[actorId];
  const isCreatorActor = group.creatorId === actorId;

  if (!isCreatorActor) {
    return res.status(403).json({ error: "Only the group creator can configure administrator privileges." });
  }

  if (targetId === group.creatorId) {
    return res.status(400).json({ error: "The group creator's role cannot be configured." });
  }

  const target = group.members[targetId];
  if (!target) {
    return res.status(404).json({ error: "Target member not found." });
  }

  // Enforce a maximum limit of 5 administrators (excluding the creator)
  if (isAdmin) {
    const currentAdmins = Object.values(group.members).filter(
      (m) => m.id !== group.creatorId && m.isAdmin
    );
    if (currentAdmins.length >= 5) {
      return res.status(400).json({ error: "Maximum limit of 5 administrators reached in this group." });
    }
  }

  target.isAdmin = !!isAdmin;

  const actorName = actor ? actor.name : (isCreatorActor ? "Creator" : "System");
  group.messages.push({
    id: `sys_${Date.now()}`,
    senderId: "system",
    senderName: "System",
    text: `${target.name} has been ${target.isAdmin ? "appointed as a Group Admin" : "removed from Admin status"} by ${actorName}.`,
    timestamp: Date.now(),
  });

  res.json({ success: true });
});

// Boot/Remove member from group
app.post("/api/group/remove-member", (req, res) => {
  const { groupSessionId, actorId, targetId } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const actor = group.members[actorId];
  if (!actor || (!actor.isAdmin && group.creatorId !== actorId)) {
    return res.status(403).json({ error: "Only creators or admins can remove members." });
  }

  if (targetId === group.creatorId) {
    return res.status(400).json({ error: "The group creator cannot be removed." });
  }

  const target = group.members[targetId];
  if (target) {
    const targetName = target.name;
    delete group.members[targetId];

    group.messages.push({
      id: `sys_${Date.now()}`,
      senderId: "system",
      senderName: "System",
      text: `${targetName} has been removed from the group by admin ${actor.name}.`,
      timestamp: Date.now(),
    });
  }

  res.json({ success: true });
});

// Exit Group (only allowed if group is NOT locked)
app.post("/api/group/exit", (req, res) => {
  const { groupSessionId, userId } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  if (group.isLocked) {
    return res.status(400).json({ error: "Group is locked! You cannot exit or leave." });
  }

  const target = group.members[userId];
  if (target) {
    const targetName = target.name;
    delete group.members[userId];

    group.messages.push({
      id: `sys_${Date.now()}`,
      senderId: "system",
      senderName: "System",
      text: `${targetName} left the group.`,
      timestamp: Date.now(),
    });
  }

  res.json({ success: true });
});

// Delete Group completely
app.post("/api/group/delete", (req, res) => {
  const { groupSessionId, actorId } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const actor = group.members[actorId];
  const isCreatorNode = group.creatorId === actorId;
  const isCurrentlyAdmin = actor && (actor.isAdmin || isCreatorNode);

  if (!isCurrentlyAdmin) {
    return res.status(403).json({ error: "Only the group creator and group admins can delete this group." });
  }

  // Clear mappings
  if (idToSessionIdMap[group.id] === groupSessionId) {
    delete idToSessionIdMap[group.id];
  }

  groupsStore.delete(groupSessionId);
  res.json({ success: true });
});

// Lock Group (Creator or Admin)
app.post("/api/group/lock", (req, res) => {
  const { groupSessionId, actorId, password } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const actor = group.members[actorId];
  const isCreatorNode = group.creatorId === actorId;
  const isCurrentlyAdmin = actor && (actor.isAdmin || isCreatorNode);

  if (!isCurrentlyAdmin) {
    return res.status(403).json({ error: "Only the group creator and group admins can lock this group." });
  }

  if (group.password && group.password !== password) {
    return res.status(401).json({ error: "Incorrect group lock password." });
  }

  group.isLocked = true;

  // Once locked, remove from the active unlocked maps so that group ID is "removed from everywhere" 
  // and newcomers get 'at 1st create the group' or can create a separate group with the SAME ID!
  if (idToSessionIdMap[group.id] === groupSessionId) {
    delete idToSessionIdMap[group.id];
  }

  group.messages.push({
    id: `sys_${Date.now()}`,
    senderId: "system",
    senderName: "System",
    text: `🚨 The group has been LOCKED. No one can join or leave.`,
    timestamp: Date.now(),
  });

  res.json({ success: true });
});

// Unlock Group (Creator or Admin only using password)
app.post("/api/group/unlock", (req, res) => {
  const { groupSessionId, actorId, password } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const actor = group.members[actorId];
  const isCreatorNode = group.creatorId === actorId;
  const isCurrentlyAdmin = actor && (actor.isAdmin || isCreatorNode);

  if (!isCurrentlyAdmin) {
    return res.status(403).json({ error: "Only group creator and group admins can unlock this group." });
  }

  if (group.password && group.password !== password) {
    return res.status(401).json({ error: "Incorrect group lock password." });
  }

  group.isLocked = false;

  // Re-link the group in active map so it is now joinable/searchable again
  idToSessionIdMap[group.id] = groupSessionId;

  group.messages.push({
    id: `sys_${Date.now()}`,
    senderId: "system",
    senderName: "System",
    text: `🔓 The group has been UNLOCKED. New members can join and existing members can exit.`,
    timestamp: Date.now(),
  });

  res.json({ success: true });
});

// Simulate Wifi Sharing Settings
app.post("/api/group/wifi", (req, res) => {
  const { groupSessionId, userId, ssid, password } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const member = group.members[userId];
  if (!member) {
    return res.status(403).json({ error: "You are not a member of this group." });
  }

  const newWifi: WifiInfo = {
    ssid,
    password: password || "",
    addedBy: userId,
    addedByName: member.name,
  };

  group.wifis.push(newWifi);

  group.messages.push({
    id: `sys_${Date.now()}`,
    senderId: "system",
    senderName: "System",
    text: `📡 ${member.name} shared Wi-Fi "${ssid}". Group members can now auto-tunnel through this shared internet connection!`,
    timestamp: Date.now(),
  });

  res.json({ success: true });
});

// Initiate Audio/Video Call (2 members = NORMAL, >2 members = shifts automatically to GROUP call)
app.post("/api/group/call/initiate", (req, res) => {
  const { groupSessionId, callerId } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  const caller = group.members[callerId];
  if (!caller) {
    return res.status(403).json({ error: "You are not in the group." });
  }

  // Prepare standard Call State answers dictionary
  const answersObj: { [memberId: string]: CallParticipantState } = {};
  const memberIds = Object.keys(group.members);
  
  memberIds.forEach((mId) => {
    if (mId !== callerId) {
      answersObj[mId] = { status: "pending" };
    }
  });

  const activeMembersInCall = memberIds.length;

  const newCall: CallState = {
    callerId,
    callerName: caller.name,
    createdAt: Date.now(),
    durationLimitMs: 62000, // 62 seconds (1 minute 2 seconds)
    answers: answersObj,
    isGroupCall: activeMembersInCall > 2,
    ended: false,
  };

  group.call = newCall;
  res.json({ success: true, call: newCall });
});

// Respond to Call Request (Answer / Reject)
app.post("/api/group/call/respond", (req, res) => {
  const { groupSessionId, userId, status } = req.body; // status = 'answered' | 'rejected'

  const group = groupsStore.get(groupSessionId);
  if (!group || !group.call || group.call.ended) {
    return res.status(404).json({ error: "No active calls detected." });
  }

  if (group.call.answers[userId]) {
    group.call.answers[userId] = {
      status,
      answeredAt: status === "answered" ? Date.now() : undefined,
    };
  }

  // Recalculate call format (shifted to Group Call if answered participants exceed 2)
  const answeredCount = Object.values(group.call.answers).filter(a => a.status === 'answered').length + 1; // including caller
  group.call.isGroupCall = answeredCount > 2;

  res.json({ success: true, call: group.call });
});

// Clear Call State ("Instant data deletion from everywhere")
app.post("/api/group/call/cleanup", (req, res) => {
  const { groupSessionId } = req.body;

  const group = groupsStore.get(groupSessionId);
  if (!group) {
    return res.status(404).json({ error: "Group session not found." });
  }

  group.call = null; // Instant completely deleted from server memory
  res.json({ success: true });
});

// Real-time WebRTC Signaling endpoints for multi-user audio/video feed coordination
interface WebRtcSignal {
  from: string;
  type: string;
  payload: any;
}
const pendingSignals = new Map<string, WebRtcSignal[]>();

app.post("/api/group/call/signal", (req, res) => {
  const { from, to, type, payload } = req.body;
  if (!to) {
    return res.status(400).json({ error: "Missing recipient 'to'" });
  }
  if (!pendingSignals.has(to)) {
    pendingSignals.set(to, []);
  }
  pendingSignals.get(to)!.push({ from, type, payload });
  res.json({ success: true });
});

app.get("/api/group/call/signals/:userId", (req, res) => {
  const { userId } = req.params;
  const signals = pendingSignals.get(userId) || [];
  pendingSignals.set(userId, []); // Clear after delivering to prevent infinite accumulation
  res.json({ success: true, signals });
});

// Clear user signals when call ends or on exit/cleanup
app.post("/api/group/call/signal/clear", (req, res) => {
  const { userId } = req.body;
  if (userId) {
    pendingSignals.delete(userId);
  }
  res.json({ success: true });
});

// Server-side integration with Vite development or static files production build
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = fs.existsSync(path.join(process.cwd(), "dist", "index.html"))
      ? path.join(process.cwd(), "dist")
      : path.resolve(__dirname);

    app.use(express.static(distPath, { index: false }));
    app.get("*", (req, res) => {
      const indexPath = path.join(distPath, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application index.html build file not found. Please run npm run build.");
      }
    });
  }

  // Global Error Handler for Express API routes
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err) {
      console.error("Express API error:", err);
      res.status(err.status || err.statusCode || 500).json({ error: err.message || "An error occurred on the server." });
    } else {
      next();
    }
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Express] Secure Group App running on port ${PORT}`);
  });
}

startServer();
