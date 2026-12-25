import React, { useState, useRef, useEffect } from "react";
import { Smile, RotateCcw, Plus, Sparkles, Check, ChefHat, Shuffle, Download, Copy, ArrowLeftRight, ChevronUp, ChevronDown, Send, Lock, Settings, X, Keyboard, Trash2, XCircle } from "lucide-react";
import DrawingCanvas, { DrawingStroke, DrawingCanvasRef } from "./DrawingCanvas";

// Massive comprehensive emoji set categorized by themes
export const EMOJI_CATEGORIES = {
  emoji_people: [
  "😀",
  "😃",
  "😄",
  "😁",
  "😆",
  "🥹",
  "😅",
  "😂",
  "🤣",
  "🥲",
  "☺️",
  "😊",
  "😇",
  "🙂",
  "🙃",
  "😉",
  "😌",
  "😍",
  "🥰",
  "😘",
  "😗",
  "😙",
  "😚",
  "😋",
  "😛",
  "😝",
  "😜",
  "🤪",
  "🤨",
  "🧐",
  "🤓",
  "😎",
  "🥸",
  "🤩",
  "🥳",
  "🙂",
  "↕️",
  "😏",
  "😒",
  "🙂",
  "↔️",
  "😞",
  "😔",
  "😟",
  "😕",
  "🙁",
  "☹️",
  "😣",
  "😖",
  "😫",
  "😩",
  "🥺",
  "😢",
  "😭",
  "😤",
  "😠",
  "😡",
  "🤬",
  "🤯",
  "😳",
  "🥵",
  "🥶",
  "😶",
  "🌫",
  "😱",
  "😨",
  "😰",
  "😥",
  "😓",
  "🤗",
  "🤔",
  "🫣",
  "🤭",
  "🫢",
  "🫡",
  "🤫",
  "🫠",
  "🤥",
  "😶",
  "🫥",
  "😐",
  "🫤",
  "😑",
  "🫨",
  "😬",
  "🙄",
  "😯",
  "😦",
  "😧",
  "😮",
  "😲",
  "🥱",
  "🫩",
  "🫪",
  "😴",
  "🤤",
  "😪",
  "😮",
  "💨",
  "😵",
  "😵",
  "💫",
  "🤐",
  "🥴",
  "🤢",
  "🤮",
  "🤧",
  "😷",
  "🤒",
  "🤕",
  "🤑",
  "🤠",
  "😈",
  "👿",
  "👹",
  "👺",
  "🤡",
  "👻",
  "💀",
  "☠",
  "👽",
  "👾",
  "🤖",
  "🎃",
  "😺",
  "😸",
  "😹",
  "😻",
  "😼",
  "😽",
  "🙀",
  "😿",
  "😾",
  "🫶🏻",
  "🤲",
  "👐",
  "🙌",
  "👏🏻",
  "🫱🏻",
  "🫲🏻",
  "👍🏻",
  "👎",
  "👊",
  "✊",
  "🤛",
  "🤜",
  "🫷🏻",
  "🫸",
  "🤞",
  "✌️",
  "🫰",
  "🤟",
  "🤘🏻",
  "👌",
  "🤌",
  "🤏🏻",
  "🫳",
  "🫴",
  "👈🏻",
  "👉🏻",
  "👆",
  "👇",
  "☝️",
  "✋",
  "🤚",
  "🖐🏻",
  "🖖",
  "👋🏻",
  "🤙",
  "🫲",
  "🫱",
  "💪🏻",
  "🦾",
  "🖕",
  "✍",
  "🙏🏻",
  "🫵",
  "🦶",
  "🦵",
  "🦿",
  "💄",
  "💋",
  "👄",
  "🫦",
  "🦷",
  "👅",
  "👂",
  "🦻",
  "👃",
  "🫆",
  "👣",
  "👁",
  "👀",
  "🫀",
  "🫁",
  "🧠",
  "🗣",
  "👤",
  "👥",
  "🫂",
  "👶",
  "👧",
  "🧒",
  "👦",
  "👩",
  "🧑",
  "👨",
  "👩",
  "🦱",
  "🧑",
  "🦱",
  "👨",
  "🦱",
  "👩",
  "🦰",
  "🧑",
  "🦰",
  "👨",
  "🦰",
  "👱",
  "♀",
  "👱",
  "👱",
  "♂",
  "👩",
  "🦳",
  "🧑",
  "🦳",
  "👨",
  "🦳",
  "👩",
  "🦲",
  "🧑",
  "🦲",
  "👨",
  "🦲",
  "🧔",
  "♀",
  "🧔",
  "🧔",
  "♂",
  "👵",
  "🧓",
  "👴",
  "👲",
  "👳",
  "♀",
  "👳",
  "👳",
  "♂",
  "🧕",
  "👮",
  "♀",
  "👮",
  "👮",
  "♂",
  "👷",
  "♀",
  "👷",
  "👷",
  "♂",
  "💂",
  "♀",
  "💂",
  "💂",
  "♂",
  "🕵",
  "♀",
  "🕵",
  "🕵",
  "♂",
  "👩",
  "⚕",
  "🧑",
  "⚕",
  "👨",
  "⚕",
  "👩",
  "🌾",
  "🧑",
  "🌾",
  "👨",
  "🌾",
  "👩",
  "🎓",
  "🧑",
  "🎓",
  "👨",
  "🎓",
  "👩",
  "🎤",
  "🧑",
  "🎤",
  "👨",
  "🎤",
  "👩",
  "🏫",
  "🧑",
  "🏫",
  "👨",
  "🏫",
  "👩",
  "🏭",
  "🧑",
  "🏭",
  "👨",
  "🏭",
  "👩",
  "💻",
  "🧑",
  "💻",
  "👨",
  "💻",
  "👩",
  "💼",
  "🧑",
  "💼",
  "👨",
  "💼",
  "👩",
  "🔧",
  "🧑",
  "🔧",
  "👨",
  "🔧",
  "👩",
  "🔬",
  "🧑",
  "🔬",
  "👨",
  "🔬",
  "👩",
  "🎨",
  "🧑",
  "🎨",
  "👨",
  "🎨",
  "👩",
  "🚒",
  "🧑",
  "🚒",
  "👨",
  "🚒",
  "👩",
  "✈️",
  "🧑",
  "✈️",
  "👨",
  "✈️",
  "👩",
  "🚀",
  "🧑",
  "🚀",
  "👨",
  "🚀",
  "👩",
  "⚖",
  "🧑",
  "⚖",
  "👨",
  "⚖",
  "👰",
  "♀",
  "👰",
  "👰",
  "♂",
  "🤵",
  "♀",
  "🤵",
  "🤵",
  "♂",
  "👸",
  "🫅",
  "🤴",
  "🥷",
  "🦸",
  "♀",
  "🦸",
  "🦸",
  "♂",
  "🦹",
  "♀",
  "🦹",
  "🦹",
  "♂",
  "🤶",
  "🧑",
  "🎄",
  "🎅",
  "🧙",
  "♀",
  "🧙",
  "🧙",
  "♂",
  "🧝",
  "♀",
  "🧝",
  "🧝",
  "♂",
  "🧌",
  "🧛",
  "♀",
  "🧛",
  "🧛",
  "♂",
  "🧞",
  "♀",
  "🧞",
  "🧞",
  "♂",
  "🧜",
  "♀",
  "🧜",
  "🧜",
  "♂",
  "🧚",
  "♀",
  "🧚",
  "🧚",
  "♂",
  "👼",
  "🤰",
  "🫄",
  "🫃",
  "🤱",
  "👩",
  "🍼",
  "🧑",
  "🍼",
  "👨",
  "🍼",
  "🙇",
  "♀",
  "🙇",
  "🙇",
  "♂",
  "💁",
  "♀",
  "💁",
  "💁",
  "♂",
  "🙅",
  "♀",
  "🙅",
  "🙅",
  "♂",
  "🙆",
  "♀",
  "🙆",
  "🙆",
  "♂",
  "🙋",
  "♀",
  "🙋",
  "🙋",
  "♂",
  "🧏",
  "♀",
  "🧏",
  "🧏",
  "♂",
  "🤦",
  "♀",
  "🤦",
  "🤦",
  "♂",
  "🤷",
  "♀",
  "🤷",
  "🤷",
  "♂",
  "🙎",
  "♀",
  "🙎",
  "🙎",
  "♂",
  "🙍",
  "♀",
  "🙍",
  "🙍",
  "♂",
  "💇",
  "♀",
  "💇",
  "💇",
  "♂",
  "💆",
  "♀",
  "💆",
  "💆",
  "♂",
  "🧖",
  "♀",
  "🧖",
  "🧖",
  "♂",
  "💅",
  "🤳",
  "💃",
  "🕺",
  "🧑",
  "🩰",
  "👯",
  "♀",
  "👯",
  "👯",
  "♂",
  "🕴",
  "👩",
  "🦽",
  "🧑",
  "🦽",
  "👨",
  "🦽",
  "👩",
  "🦽",
  "➡️",
  "🧑",
  "🦽",
  "➡️",
  "👨",
  "🦽",
  "➡️",
  "👩",
  "🦼",
  "🧑",
  "🦼",
  "👨",
  "🦼",
  "👩",
  "🦼",
  "➡️",
  "🧑",
  "🦼",
  "➡️",
  "👨",
  "🦼",
  "➡️",
  "🚶",
  "♀",
  "🚶",
  "🚶",
  "♂",
  "🚶",
  "♀",
  "➡️",
  "🚶",
  "➡️",
  "🚶",
  "♂",
  "➡️",
  "👩",
  "🦯",
  "🧑",
  "🦯",
  "👨",
  "🦯",
  "👩",
  "🦯",
  "➡️",
  "🧑",
  "🦯",
  "➡️",
  "👨",
  "🦯",
  "➡️",
  "🏃",
  "♀",
  "🏃",
  "🏃",
  "♂",
  "🏃",
  "♀",
  "➡️",
  "🏃",
  "➡️",
  "🏃",
  "♂",
  "➡️",
  "🧍",
  "♀",
  "🧍",
  "🧍",
  "♂",
  "👫",
  "👭",
  "👬",
  "👬",
  "🪢",
  "🧶",
  "🧵",
  "🪡",
  "🧥",
  "🥼",
  "🦺",
  "👚",
  "👕",
  "👖",
  "🩲",
  "🩳",
  "👔",
  "👗",
  "👙",
  "🩱",
  "👘",
  "🥿",
  "👠",
  "👡",
  "👢",
  "👞",
  "👟",
  "🥾",
  "🧦",
  "🧤",
  "🧣",
  "🎩",
  "🧢",
  "👒",
  "🎓",
  "⛑",
  "🪖",
  "👑",
  "💍",
  "👝",
  "👛",
  "👜",
  "💼",
  "🎒",
  "🧳",
  "👓",
  "🕶",
  "🥽",
  "🌂"
],
  animals: [
  "🐶",
  "🐱",
  "🐭",
  "🐹",
  "🐰",
  "🦊",
  "🐻",
  "🐼",
  "🐻",
  "❄️",
  "🐨",
  "🐯",
  "🦁",
  "🐮",
  "🐷",
  "🐽",
  "🐸",
  "🐵",
  "🙈",
  "🙉",
  "🙊",
  "🐒",
  "🐔",
  "🐧",
  "🐦",
  "🐤",
  "🐣",
  "🐥",
  "🪿",
  "🦆",
  "🐦",
  "⬛️",
  "🦅",
  "🦉",
  "🦇",
  "🐺",
  "🐗",
  "🐴",
  "🦄",
  "🫎",
  "🐝",
  "🪱",
  "🐛",
  "🦋",
  "🐌",
  "🐞",
  "🐜",
  "🪰",
  "🪲",
  "🪳",
  "🦟",
  "🦗",
  "🕷",
  "🕸",
  "🦂",
  "🐢",
  "🐍",
  "🦎",
  "🦖",
  "🦕",
  "🐙",
  "🦑",
  "🪼",
  "🦐",
  "🦞",
  "🦀",
  "🐡",
  "🐠",
  "🐟",
  "🐬",
  "🐳",
  "🐋",
  "🫍",
  "🦈",
  "🦭",
  "🐊",
  "🐅",
  "🐆",
  "🦓",
  "🦍",
  "🦧",
  "🫈",
  "🦣",
  "🐘",
  "🦛",
  "🦏",
  "🐪",
  "🐫",
  "🦒",
  "🦘",
  "🦬",
  "🐃",
  "🐂",
  "🐄",
  "🫏",
  "🐎",
  "🐖",
  "🐏",
  "🐑",
  "🦙",
  "🐐",
  "🦌",
  "🐕",
  "🐩",
  "🦮",
  "🐕",
  "🦺",
  "🐈",
  "🐈",
  "⬛️",
  "🪶",
  "🪽",
  "🐓",
  "🦃",
  "🦤",
  "🦚",
  "🦜",
  "🦢",
  "🦩",
  "🕊",
  "🐇",
  "🦝",
  "🦨",
  "🦡",
  "🦫",
  "🦦",
  "🦥",
  "🐁",
  "🐀",
  "🐿",
  "🦔",
  "🐾",
  "🐉",
  "🐲",
  "🐦",
  "🔥"
],
  nature: [
  "🌵",
  "🎄",
  "🌲",
  "🌳",
  "🌴",
  "🪾",
  "🪵",
  "🌱",
  "🌿",
  "☘",
  "🍀",
  "🎍",
  "🪴",
  "🎋",
  "🍃",
  "🍂",
  "🍁",
  "🪺",
  "🪹",
  "🍄",
  "🍄",
  "🟫",
  "🐚",
  "🪸",
  "🪨",
  "🛘",
  "🌾",
  "💐",
  "🌷",
  "🌹",
  "🥀",
  "🪻",
  "🪷",
  "🌸",
  "🌼",
  "🌻",
  "🌞",
  "🌝",
  "🌛",
  "🌜",
  "🌚",
  "🌕",
  "🌖",
  "🌗",
  "🌘",
  "🌑",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🌓",
  "🌔",
  "🌙",
  "🌎",
  "🌍",
  "🌏",
  "☂",
  "🪐",
  "💫",
  "⭐️",
  "🌟",
  "✨",
  "⚡️",
  "☄",
  "💥",
  "🔥",
  "🫯",
  "🌪",
  "🌈",
  "☀️",
  "🌤",
  "⛅️",
  "🌥",
  "☁️",
  "🌦",
  "🌧",
  "⛈",
  "🌩",
  "🌨",
  "❄️",
  "☃️",
  "⛄️",
  "🌬",
  "💨",
  "💧",
  "💦",
  "🫧",
  "☔️",
  "☂",
  "🌊",
  "🌫"
],
  food_drink: [
  "🍏",
  "🍎",
  "🍐",
  "🍊",
  "🍋",
  "🍋",
  "🟩",
  "🍉",
  "🍇",
  "🍓",
  "🫐",
  "🍈",
  "🍒",
  "🍑",
  "🥭",
  "🍍",
  "🥥",
  "🥝",
  "🍅",
  "🥑",
  "🫛",
  "🥦",
  "🥬",
  "🥒",
  "🌶",
  "🫑",
  "🌽",
  "🥕",
  "🫒",
  "🧄",
  "🧅",
  "🥔",
  "🫜",
  "🍠",
  "🫚",
  "🥐",
  "🥯",
  "🍞",
  "🥖",
  "🥨",
  "🧀",
  "🧈",
  "🥞",
  "🧇",
  "🍔",
  "🍟",
  "🍕",
  "🫓",
  "🥪",
  "🥙",
  "🧆",
  "🌮",
  "🌯",
  "🫔",
  "🥗",
  "🫕",
  "🥫",
  "🫙",
  "🍝",
  "🍲",
  "🍛",
  "🥟",
  "🍙",
  "🍚",
  "🍘",
  "🍥",
  "🥠",
  "🥮",
  "🍢",
  "🍡",
  "🍧",
  "🍨",
  "🍦",
  "🥧",
  "🧁",
  "🍰",
  "🎂",
  "🍮",
  "🍭",
  "🍬",
  "🍫",
  "🍿",
  "🍩",
  "🍪",
  "🌰",
  "🥜",
  "🫘",
  "🍯",
  "🥛",
  "🫗",
  "🍼",
  "🫖",
  "☕️",
  "🍵",
  "🧃",
  "🥤",
  "🧋",
  "🍶",
  "🧉",
  "🧊",
  "🥄",
  "🍴",
  "🍽",
  "🥣",
  "🥡",
  "🥢",
  "🧂"
],
  activity: [
  "⚽️",
  "🏀",
  "🏈",
  "⚾️",
  "🥎",
  "🎾",
  "🏐",
  "🏉",
  "🥏",
  "🎱",
  "🪀",
  "🏓",
  "🏸",
  "🏒",
  "🏑",
  "🥍",
  "🏏",
  "🪃",
  "🥅",
  "⛳️",
  "🪁",
  "🛝",
  "🏹",
  "🎣",
  "🤿",
  "🥊",
  "🥋",
  "🎽",
  "🛹",
  "🛼",
  "🛷",
  "⛸",
  "🥌",
  "🎿",
  "⛷",
  "🏂",
  "🪂",
  "🏋",
  "♀",
  "🏋",
  "🏋",
  "♂",
  "🤼",
  "♀",
  "🤼",
  "🤼",
  "♂",
  "🤸",
  "♀",
  "🤸",
  "🤸",
  "♂",
  "⛹",
  "♀",
  "⛹",
  "⛹",
  "♂",
  "🤺",
  "🤾",
  "♀",
  "🤾",
  "🤾",
  "♂",
  "🏌",
  "♀",
  "🏌",
  "🏌",
  "♂",
  "🏇",
  "🧘",
  "♀",
  "🧘",
  "🧘",
  "♂",
  "🏄",
  "♀",
  "🏄",
  "🏄",
  "♂",
  "🏊",
  "♀",
  "🏊",
  "🏊",
  "♂",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "♀",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "♂",
  "🚣",
  "♀",
  "🚣",
  "🚣",
  "♂",
  "🧗",
  "♀",
  "🧗",
  "🧗",
  "♂",
  "🚵",
  "♀",
  "🚵",
  "🚵",
  "♂",
  "🚴",
  "♀",
  "🚴",
  "🚴",
  "♂",
  "🏆",
  "🥇",
  "🥈",
  "🥉",
  "🏅",
  "🎖",
  "🏵",
  "🎗",
  "🎫",
  "🎟",
  "🎪",
  "🤹",
  "♀",
  "🤹",
  "🤹",
  "♂",
  "🎭",
  "🩰",
  "🎨",
  "🫟",
  "🎬",
  "🎤",
  "🎧",
  "🎼",
  "🎹",
  "🪇",
  "🥁",
  "🪘",
  "🎷",
  "🎺",
  "🪊",
  "🪗",
  "🎸",
  "🪕",
  "🪉",
  "🎻",
  "🪈",
  "🎲",
  "♟",
  "🎯",
  "🎳",
  "🎮",
  "🎰",
  "🧩"
],
  travel_place: [
  "🚗",
  "🚕",
  "🚙",
  "🚌",
  "🚎",
  "🏎",
  "🚓",
  "🚑",
  "🚒",
  "🚐",
  "🛻",
  "🚚",
  "🚛",
  "🚜",
  "🦯",
  "🦽",
  "🦼",
  "🩼",
  "🛴",
  "🚲",
  "🛵",
  "🏍",
  "🛺",
  "🛞",
  "🚨",
  "🚔",
  "🚍",
  "🚘",
  "🚖",
  "🚡",
  "🚠",
  "🚟",
  "🚃",
  "🚋",
  "🚞",
  "🚝",
  "🚈",
  "🚅",
  "🚄",
  "🚂",
  "🚆",
  "🚇",
  "🚊",
  "✈️",
  "🛫",
  "🛬",
  "🛩",
  "𒒺",
  "🛰",
  "🚀",
  "🛸",
  "🚁",
  "🛶",
  "⛵️",
  "🚤",
  "🛥",
  "🛳",
  "⛴",
  "🚢",
  "🛟",
  "⚓️",
  "🪝",
  "⛽️",
  "🚧",
  "🚦",
  "🚥",
  "🚏",
  "🗺",
  "🗿",
  "🗽",
  "🗼",
  "🏰",
  "🏯",
  "🏟",
  "🎡",
  "🎢",
  "🎠",
  "⛲️",
  "⛱",
  "🏖",
  "🏝",
  "🏜",
  "🌋",
  "⛰",
  "🏔",
  "🗻",
  "🏕",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🛖",
  "🏠",
  "🏡",
  "🏘",
  "🏚",
  "🏗",
  "🏭",
  "🏢",
  "🏬",
  "🏣",
  "🏤",
  "🏥",
  "🏦",
  "🏨",
  "🏪",
  "🏫",
  "🏩",
  "💒",
  "🏛",
  "⛪️",
  "🕌",
  "🕍",
  "🛕",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🛤",
  "🛣",
  "🗾",
  "🎑",
  "🏞",
  "🌅",
  "🌄",
  "🌠",
  "🎇",
  "🎆",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🏙",
  "🌃",
  "🌌",
  "🌉",
  "🌁"
],
  object: [
  "⌚️",
  "📱",
  "📲",
  "💻",
  "⌨",
  "🖥",
  "🖨",
  "🖱",
  "🖲",
  "🕹",
  "🗜",
  "💽",
  "💾",
  "💿",
  "📀",
  "📼",
  "📷",
  "📸",
  "📹",
  "🎥",
  "📽",
  "🎞",
  "📞",
  "☎️",
  "📟",
  "📠",
  "📺",
  "📻",
  "🎙",
  "🎚",
  "🎛",
  "🧭",
  "⏱",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "⏰",
  "🕰",
  "⌛️",
  "⏳",
  "📡",
  "🔋",
  "🪫",
  "🔌",
  "💡",
  "🔦",
  "🕯",
  "🪔",
  "🧯",
  "🛢",
  "💸",
  "💵",
  "💴",
  "💶",
  "💷",
  "🪙",
  "💰",
  "💳",
  "🪪",
  "💎",
  "🪎",
  "⚖",
  "🪜",
  "🧰",
  "🪛",
  "🔧",
  "🔨",
  "⚒",
  "🛠",
  "⛏",
  "🪏",
  "🪚",
  "🔩",
  "⚙",
  "🪤",
  "🧱",
  "⛓",
  "⛓",
  "💥",
  "🧲",
  "🔫",
  "💣",
  "🧨",
  "🪓",
  "🔪",
  "🗡",
  "⚔",
  "🛡",
  "⚰",
  "🪦",
  "⚱",
  "🏺",
  "🔮",
  "📿",
  "🧿",
  "🪬",
  "💈",
  "⚗",
  "🔭",
  "🔬",
  "🕳",
  "🩻",
  "🩹",
  "🩺",
  "💊",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🩸",
  "🧬",
  "🦠",
  "🧫",
  "🧪",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🧹",
  "🪠",
  "🧺",
  "🧻",
  "🚽",
  "🚰",
  "🚿",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🧼",
  "🪥",
  "🪒",
  "🪮",
  "🧽",
  "🪣",
  "🧴",
  "🛎",
  "🔑",
  "🗝",
  "🚪",
  "🪑",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🛏",
  "🖼",
  "🪞",
  "🪟",
  "🛍",
  "🛒",
  "🎁",
  "🎈",
  "🎏",
  "🎀",
  "🪄",
  "🪅",
  "🎊",
  "🎉",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🪭",
  "🏮",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🪩",
  "🧧",
  "✉️",
  "📩",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📧",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📥",
  "📤",
  "📦",
  "🏷",
  "🪧",
  "📪",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📯",
  "📜",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📄",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📈",
  "📉",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🗓",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🗑",
  "📇",
  "🗃",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🗄",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📁",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🗂",
  "🗞",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📕",
  "📗",
  "📘",
  "📙",
  "📚",
  "📖",
  "🔖",
  "🧷",
  "🔗",
  "📎",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📐",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🧮",
  "📌",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "✂️",
  "🖊",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "📐",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🧮",
  "📌",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🖊",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "✒️",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🖍",
  "📝",
  "✏️",
  "🔍",
  "🔎",
  "🔏",
  "🔐",
  "🔒",
  "🔓"
],
  symbol: [
  "🩷",
  "❤️",
  "🧡",
  "💛",
  "💚",
  "🩵",
  "💙",
  "💜",
  "🖤",
  "🩶",
  "🤍",
  "🤎",
  "❤️",
  "🔥",
  "❤️",
  "🩹",
  "❣",
  "💕",
  "💞",
  "💓",
  "💗",
  "💖",
  "💝",
  "💟",
  "☮",
  "✝",
  "☪",
  "🕉",
  "☸",
  "🪯",
  "✡",
  "🔯",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "☯",
  "☦",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "♈️",
  "♉️",
  "♊️",
  "♋️",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🆔",
  "⚛",
  "🉑",
  "☢",
  "☣",
  "📴",
  "📳",
  "🈶",
  "🈚️",
  "🈺",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "✴️",
  "🆚",
  "💮",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🅰",
  "🅱",
  "🆎",
  "🆑",
  "🅾",
  "🆘",
  "❌",
  "⭕️",
  "🛑",
  "⛔️",
  "📛",
  "🚫",
  "💯",
  "💢",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🚷",
  "🚯",
  "🚳",
  "🚱",
  "🔞",
  "📵",
  "🚭",
  "❗️",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "❓",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "‼️",
  "⁉️",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "⚠️",
  "🚸",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "♻️",
  "✅",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "❇️",
  "✳️",
  "❎",
  "🌐",
  "💠",
  "Ⓜ️",
  "🌀",
  "💤",
  "🏧",
  "🚾",
  "♿️",
  "🅿️",
  "🛗",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🛂",
  "🛃",
  "🛄",
  "🛅",
  "🛜",
  "🚹",
  "🚺",
  "🚼",
  "👨",
  "👩",
  "👦",
  "👨",
  "👩",
  "👧",
  "👦",
  "👩",
  "👦",
  "👩",
  "👧",
  "👦",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "🎦",
  "📶",
  "🈁",
  "🔣",
  "ℹ️",
  "🔤",
  "🔡",
  "🔠",
  "🆖",
  "🆗",
  "🆙",
  "🆒",
  "🆕",
  "🆓",
  "0⃣",
  "1⃣",
  "2⃣",
  "3⃣",
  "4⃣",
  "5⃣",
  "6⃣",
  "7⃣",
  "8⃣",
  "9⃣",
  "🔟",
  "🔢",
  "#⃣",
  "*⃣",
  "⏏️",
  "▶️",
  "⏸",
  "⏯",
  "⏹",
  "⏺",
  "⏭",
  "⏮",
  "⏩",
  "⏪",
  "⏫",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "▶️",
  "⏩",
  "⏭",
  "⏯",
  "◀️",
  "⏪",
  "⏮",
  "🔽",
  "🔺",
  "🔻",
  "🔸",
  "🔹",
  "🔶",
  "🔷",
  "🔳",
  "🔲",
  "▪️",
  "▫️",
  "◾️",
  "◽️",
  "◼️",
  "◻️",
  "🟥",
  "🟧",
  "🟨",
  "🟩",
  "🟦",
  "🟪",
  "⬛️",
  "⬜️",
  "🟫",
  "🔈",
  "🔇",
  "🔉",
  "🔊",
  "🔔",
  "🔕",
  "📣",
  "📢",
  "💬",
  "💭",
  "🗯",
  "♠️",
  "♣️",
  "♥️",
  "♦️",
  "🃏",
  "🎴",
  "🀄️",
  "🕐",
  "🕑",
  "🕒",
  "🕓",
  "🕔",
  "🕕",
  "🕖",
  "🕗",
  "🕘",
  "🕙",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">",
  "<",
  "c",
  "t",
  "r",
  "l",
  "4",
  "2",
  ">"
],
  flag: [
  "🏳",
  "🏴",
  "🏴",
  "☠",
  "🏁",
  "🚩",
  "🏳",
  "🌈",
  "🏳",
  "⚧",
  "🇺🇳",
  "🇦🇫",
  "🇦🇽",
  "🇦🇱",
  "🇩🇿",
  "🇦🇸",
  "🇦🇩",
  "🇦🇴",
  "🇦🇮",
  "🇦🇶",
  "🇦🇬",
  "🇦🇷",
  "🇦🇲",
  "🇦🇼",
  "🇦🇺",
  "🇦🇹",
  "🇦🇿",
  "🇧🇸",
  "🇧🇭",
  "🇧🇩",
  "🇧🇧",
  "🇧🇾",
  "🇧🇪",
  "🇧🇿",
  "🇧🇯",
  "🇧🇲",
  "🇧🇹",
  "🇧🇴",
  "🇧🇦",
  "🇧🇼",
  "🇧🇷",
  "🇻🇬",
  "🇧🇳",
  "🇧🇬",
  "🇧🇫",
  "🇧🇮",
  "🇰🇭",
  "🇨🇲",
  "🇨🇦",
  "🇮🇨",
  "🇨🇻",
  "🇧🇶",
  "🇰🇾",
  "🇨🇫",
  "🇹🇩",
  "🇮🇴",
  "🇨🇱",
  "🇨🇳",
  "🇨🇽",
  "🇨🇨",
  "🇨🇴",
  "🇰🇲",
  "🇨🇬",
  "🇨🇩",
  "🇨🇰",
  "🇨🇷",
  "🇨🇮",
  "🇭🇷",
  "🇨🇺",
  "🇨🇼",
  "🇨🇾",
  "🇨🇿",
  "🇩🇰",
  "🇩🇯",
  "🇩🇲",
  "🇩🇴",
  "🇪🇨",
  "🇪🇬",
  "🇸🇻",
  "🇬🇶",
  "🇪🇷",
  "🇪🇪",
  "🇸🇿",
  "🇪🇹",
  "🇪🇺",
  "🇫🇰",
  "🇫🇴",
  "🇫🇯",
  "🇫🇮",
  "🇫🇷",
  "🇬🇫",
  "🇵🇫",
  "🇹🇫",
  "🇬🇦",
  "🇬🇲",
  "🇬🇪",
  "🇩🇪",
  "🇬🇭",
  "🇬🇮",
  "🇬🇷",
  "🇬🇱",
  "🇬🇩",
  "🇬🇵",
  "🇬🇺",
  "🇬🇹",
  "🇬🇬",
  "🇬🇳",
  "🇬🇼",
  "🇬🇾",
  "🇭🇹",
  "🇭🇳",
  "🇭🇰",
  "🇭🇺",
  "🇮🇸",
  "🇮🇳",
  "🇮🇩",
  "🇮🇷",
  "🇮🇶",
  "🇮🇲",
  "🇮🇱",
  "🇮🇹",
  "🇯🇲",
  "🇯🇵",
  "🎌",
  "🇯🇪",
  "🇯🇴",
  "🇰🇿",
  "🇰🇪",
  "🇰🇮",
  "🇽🇰",
  "🇰🇼",
  "🇰🇬",
  "🇱🇦",
  "🇱🇻",
  "🇱🇧",
  "🇱🇸",
  "🇱🇷",
  "🇱🇾",
  "🇱🇮",
  "🇱🇹",
  "🇱🇺",
  "🇲🇴",
  "🇲🇬",
  "🇲🇼",
  "🇲🇾",
  "🇲🇻",
  "🇲🇱",
  "🇲🇹",
  "🇲🇭",
  "🇲🇶",
  "🇲🇷",
  "🇲🇺",
  "🇾🇹",
  "🇲🇽",
  "🇫🇲",
  "🇲🇩",
  "🇲🇨",
  "🇲🇳",
  "🇲🇪",
  "🇲🇸",
  "🇲🇦",
  "🇲",
  "ℤ",
  "🇲🇲",
  "🇳🇦",
  "🇳🇷",
  "🇳🇵",
  "🇳🇱",
  "🇳🇨",
  "🇳🇿",
  "🇳🇮",
  "🇳🇪",
  "🇳🇬",
  "🇳🇺",
  "🇳🇫",
  "🇰🇵",
  "🇲🇰",
  "🇲🇵",
  "🇳🇴",
  "🇴🇲",
  "🇵🇰",
  "🇵🇼",
  "🇵🇸",
  "🇵🇦",
  "🇵🇬",
  "🇵🇾",
  "🇵🇪",
  "🇵🇭",
  "🇵🇳",
  "🇵🇱",
  "🇵🇹",
  "🇵🇷",
  "🇶🇦",
  "🇷🇪",
  "🇷🇴",
  "🇷🇺",
  "🇷🇼",
  "🇼🇸",
  "🇸🇲",
  "🇸🇹",
  "🇨🇶",
  "🇸🇦",
  "🇸🇳",
  "🇷🇸",
  "🇸🇨",
  "🇸🇱",
  "🇸🇬",
  "🇸🇽",
  "🇸🇰",
  "🇸🇮",
  "🇬🇸",
  "🇸🇧",
  "🇸🇴",
  "🇿🇦",
  "🇰🇷",
  "🇸🇸",
  "🇪🇸",
  "🇱🇰",
  "🇧🇱",
  "🇸🇭",
  "🇰🇳",
  "🇱🇨",
  "🇵🇲",
  "🇻🇨",
  "🇸🇩",
  "🇸🇷",
  "🇸🇪",
  "🇨🇭",
  "🇸🇾",
  "🇹🇼",
  "🇹🇯",
  "🇹",
  "ℤ",
  "🇹🇭",
  "🇹🇱",
  "🇹🇬",
  "🇹🇰",
  "🇹🇴",
  "🇹🇹",
  "🇹🇳",
  "🇹🇷",
  "🇹🇲",
  "🇹🇨",
  "🇹🇻",
  "🇺🇬",
  "🇺🇦",
  "🇦🇪",
  "🇬🇧",
  "🏴",
  "🏴",
  "🏴",
  "🇺🇸",
  "🇺🇾",
  "🇻🇮",
  "🇺🇿",
  "🇻🇺",
  "🇻🇦",
  "🇻🇪",
  "🇻🇳",
  "🇼🇫",
  "🇪🇭",
  "🇾🇪",
  "🇿🇲",
  "🇿🇼"
],
};

export type EmojiCategory =
  | "recent"
  | "emoji_people"
  | "animals"
  | "nature"
  | "food_drink"
  | "activity"
  | "travel_place"
  | "object"
  | "symbol"
  | "flag";

interface EmojiSelectorProps {
  onSelectEmoji: (emoji: string, isSticker?: boolean) => void;
  onSendDrawing?: (dataUrl: string, strokes: DrawingStroke[], drawnWidth?: number, drawnHeight?: number, initialStrokeCount?: number) => void;
  initialEditingStrokes?: DrawingStroke[];
  onCancelEdit?: () => void;
  onClose: () => void;
  onBackspace?: () => void;
  onModeChange?: (mode: "emoji" | "draw") => void;
  drawingCanvasRef?: React.RefObject<DrawingCanvasRef | null>;
  onDrawingCanvasUpdate?: (state: any) => void;
  isExpanded?: boolean;
  layout?: "bottom" | "sidebar";
}

interface EmojiGridButtonProps {
  key?: any;
  emoji: string;
  isRecent: boolean;
  isSelected?: boolean;
  isKitchenActive?: boolean;
  isSlotA?: boolean;
  isSlotB?: boolean;
  onTap: (emoji: string) => void;
  onLongPressRecent: (emoji: string, rect: DOMRect) => void;
}

function EmojiGridButton({
  emoji,
  isRecent,
  isSelected,
  isKitchenActive,
  isSlotA,
  isSlotB,
  onTap,
  onLongPressRecent
}: EmojiGridButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [timerId, setTimerId] = useState<any>(null);
  const pressStartTime = useRef<number>(0);
  const wasLongPressed = useRef<boolean>(false);

  const startPress = (e: React.MouseEvent | React.TouchEvent) => {
    wasLongPressed.current = false;
    pressStartTime.current = Date.now();
    
    if (isRecent) {
      if (timerId) clearTimeout(timerId);
      const id = setTimeout(() => {
        wasLongPressed.current = true;
        if (buttonRef.current) {
          const rect = buttonRef.current.getBoundingClientRect();
          onLongPressRecent(emoji, rect);
        }
        if (navigator.vibrate) {
          try {
            navigator.vibrate(40);
          } catch (err) {}
        }
      }, 450);
      setTimerId(id);
    }
  };

  const cancelPress = () => {
    if (timerId) {
      clearTimeout(timerId);
      setTimerId(null);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    cancelPress();
    if (wasLongPressed.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const duration = Date.now() - pressStartTime.current;
    if (isRecent && duration > 450) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onTap(emoji);
  };

  return (
    <button
      ref={buttonRef}
      onMouseDown={startPress}
      onMouseUp={cancelPress}
      onMouseLeave={cancelPress}
      onTouchStart={startPress}
      onTouchEnd={cancelPress}
      onClick={handleClick}
      className={`text-2xl w-10 h-10 flex items-center justify-center rounded-lg transition-all transform hover:scale-115 active:scale-95 duration-100 cursor-pointer select-none relative group ${
        isKitchenActive && (isSlotA || isSlotB)
          ? "bg-amber-500/25 border-2 border-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.4)] scale-110 z-10 animate-scale-up"
          : "hover:bg-zinc-800/70 border border-transparent"
      }`}
      title={isRecent ? "Long press for options" : undefined}
    >
      {emoji}
      {isKitchenActive && isSlotA && (
        <span className="absolute -bottom-1 -right-1 text-[7px] w-3 h-3 bg-amber-500 text-black font-bold font-sans rounded-full flex items-center justify-center border border-zinc-950 shadow-inner select-none pointer-events-none">
          A
        </span>
      )}
      {isKitchenActive && isSlotB && (
        <span className="absolute -bottom-1 -left-1 text-[7px] w-3 h-3 bg-amber-500 text-black font-bold font-sans rounded-full flex items-center justify-center border border-zinc-950 shadow-inner select-none pointer-events-none">
          B
        </span>
      )}
    </button>
  );
}

export default function EmojiSelector({
  onSelectEmoji,
  onSendDrawing,
  initialEditingStrokes,
  onCancelEdit,
  onClose,
  onBackspace,
  onModeChange,
  drawingCanvasRef,
  onDrawingCanvasUpdate,
  isExpanded = false,
  layout = "bottom"
}: EmojiSelectorProps) {
  const isSidebar = layout === "sidebar";
  const [activeMode, setActiveMode] = useState<"emoji" | "draw">(
    initialEditingStrokes && initialEditingStrokes.length > 0 ? "draw" : "emoji"
  );

  const onModeChangeRef = useRef(onModeChange);
  useEffect(() => {
    onModeChangeRef.current = onModeChange;
  });

  const prevInitialEditingStrokesRef = useRef<DrawingStroke[] | undefined>(initialEditingStrokes);
  useEffect(() => {
    if (prevInitialEditingStrokesRef.current === initialEditingStrokes) return;
    prevInitialEditingStrokesRef.current = initialEditingStrokes;
    if (initialEditingStrokes && initialEditingStrokes.length > 0) {
      setActiveMode("draw");
    }
  }, [initialEditingStrokes]);

  useEffect(() => {
    onModeChangeRef.current?.(activeMode);
  }, [activeMode]);
  const [isDrawingInCanvas, setIsDrawingInCanvas] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<EmojiCategory>("recent");

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const emojiGridRef = useRef<HTMLDivElement | null>(null);
  const scrollIntervalRef = useRef<any>(null);

  const scrollGrid = (direction: "up" | "down") => {
    if (emojiGridRef.current) {
      const scrollAmount = 120;
      const currentScroll = emojiGridRef.current.scrollTop;
      emojiGridRef.current.scrollTo({
        top: direction === "up" ? currentScroll - scrollAmount : currentScroll + scrollAmount,
        behavior: "smooth"
      });
    }
  };

  const startScrolling = (direction: "up" | "down") => {
    if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
    scrollGrid(direction);
    scrollIntervalRef.current = setInterval(() => {
      if (emojiGridRef.current) {
        emojiGridRef.current.scrollTop += direction === "up" ? -10 : 10;
      }
    }, 40);
  };

  const stopScrolling = () => {
    if (scrollIntervalRef.current) {
      clearInterval(scrollIntervalRef.current);
      scrollIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
      }
    };
  }, []);

  const [recentActionMenu, setRecentActionMenu] = useState<{
    emoji: string;
    rect: DOMRect;
  } | null>(null);
  const [copiedRecentToast, setCopiedRecentToast] = useState<string | null>(null);

  // Load persistent recent emojis from localStorage so they remain intact permanently, sorted by maximum usage
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => {
    let list = ["😀", "🔥", "👍", "❤️", "✨", "🎉", "👀", "😂", "🚀", "🌟"];
    try {
      const saved = localStorage.getItem("persistent_recent_emojis_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) list = parsed.filter((e) => e !== "🍳" && e !== "🍜");
      }
    } catch (e) {}

    try {
      const usageSaved = localStorage.getItem("recent_emojis_usage_v3");
      let usageObj: Record<string, number> = {};
      if (usageSaved) {
        try { usageObj = JSON.parse(usageSaved); } catch (e) {}
      }
      if (typeof usageObj === "object" && usageObj !== null) {
        const pool = Array.from(new Set(list)).filter((e) => e !== "🍳" && e !== "🍜");
        return pool.sort((a, b) => {
          const countA = usageObj[a] || 0;
          const countB = usageObj[b] || 0;
          if (countA !== countB) return countB - countA;
          return pool.indexOf(a) - pool.indexOf(b);
        }).slice(0, 70);
      }
    } catch (e) {}

    return list.filter((e) => e !== "🍳" && e !== "🍜").slice(0, 70);
  });

  // Emoji Kitchen state variables
  const [isKitchenActive, setIsKitchenActive] = useState<boolean>(false);
  const [kitchenSlotA, setKitchenSlotA] = useState<string | null>(null);
  const [kitchenSlotB, setKitchenSlotB] = useState<string | null>(null);
  const [kitchenFocusedSlot, setKitchenFocusedSlot] = useState<"A" | "B">("A");
  const [kitchenCandidates, setKitchenCandidates] = useState<string[]>([]);
  const [kitchenCandidateIndex, setKitchenCandidateIndex] = useState<number>(0);
  const [kitchenCombinedUrl, setKitchenCombinedUrl] = useState<string | null>(null);
  const [useLocalFallback, setUseLocalFallback] = useState<boolean>(false);
  const [copiedKitchen, setCopiedKitchen] = useState<boolean>(false);

  // Advanced Custom Fusion Lab States (Support for EVERY emoji blend)
  const [labModeActive, setLabModeActive] = useState<boolean>(false);
  const [blendStyle, setBlendStyle] = useState<"sticker" | "chimera" | "bubble" | "overlay" | "vortex">("sticker");
  const [slotAScale, setSlotAScale] = useState<number>(100);
  const [slotBScale, setSlotBScale] = useState<number>(100);
  const [slotARotation, setSlotARotation] = useState<number>(0);
  const [slotBRotation, setSlotBRotation] = useState<number>(0);
  const [slotARotationX, setSlotARotationX] = useState<number>(0);
  const [slotARotationY, setSlotARotationY] = useState<number>(0);
  const [slotBRotationX, setSlotBRotationX] = useState<number>(0);
  const [slotBRotationY, setSlotBRotationY] = useState<number>(0);
  const [slotAOffsetX, setSlotAOffsetX] = useState<number>(0);
  const [slotAOffsetY, setSlotAOffsetY] = useState<number>(0);
  const [slotBOffsetX, setSlotBOffsetX] = useState<number>(0);
  const [slotBOffsetY, setSlotBOffsetY] = useState<number>(0);
  const [primaryLayer, setPrimaryLayer] = useState<"A" | "B">("B");
  const [isOutlineActive, setIsOutlineActive] = useState<boolean>(true);
  const [outlineColor, setOutlineColor] = useState<string>("#ffffff");
  const [blendOpacity, setBlendOpacity] = useState<number>(100);
  const [ambientDecoration, setAmbientDecoration] = useState<"sparkles" | "hearts" | "fire" | "ghost" | "none">("sparkles");

  // Scroll hide/show & locked toast states
  const [isScrollingDown, setIsScrollingDown] = useState(false);
  const [lastScrollTop, setLastScrollTop] = useState(0);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);

  useEffect(() => {
    if (lockedToast) {
      const timer = setTimeout(() => {
        setLockedToast(null);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [lockedToast]);


  // Always show all emoji categories
  const showAllCategories = true;

  useEffect(() => {
    const handleSync = () => {
      try {
        const saved = localStorage.getItem("persistent_recent_emojis_v2");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setRecentEmojis((prev) => {
              const updated = [...prev];
              for (const em of parsed) {
                if (em !== "🍳" && em !== "🍜" && !updated.includes(em)) {
                  updated.push(em);
                }
              }
              return updated.filter((e) => e !== "🍳" && e !== "🍜").slice(0, 70);
            });
          }
        }
      } catch (e) {}
    };

    window.addEventListener("sync-recent-emojis", handleSync);
    return () => {
      window.removeEventListener("sync-recent-emojis", handleSync);
    };
  }, []);

  // Rearrange recent emojis based on maximum lifetime usage specifically when the Typing Emoji section hides (unmounts)
  useEffect(() => {
    return () => {
      try {
        const saved = localStorage.getItem("persistent_recent_emojis_v2");
        if (!saved) return;
        const recentList = JSON.parse(saved);
        if (!Array.isArray(recentList) || recentList.length === 0) return;

        const usageSaved = localStorage.getItem("recent_emojis_usage_v3");
        let usageObj: Record<string, number> = {};
        if (usageSaved) {
          try {
            usageObj = JSON.parse(usageSaved);
          } catch (e) {}
        }
        if (typeof usageObj !== "object" || usageObj === null) {
          usageObj = {};
        }

        // Build a unique stable pool
        const pool = Array.from(new Set(recentList)).filter((e) => e !== "🍳" && e !== "🍜");

        // Sort descending based on maximum lifetime usage frequency
        const sorted = [...pool].sort((a: string, b: string) => {
          const countA = usageObj[a] || 0;
          const countB = usageObj[b] || 0;
          if (countA !== countB) {
            return countB - countA;
          }
          return pool.indexOf(a) - pool.indexOf(b);
        });

        const updated = sorted.slice(0, 70);
        localStorage.setItem("persistent_recent_emojis_v2", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to sort recent emojis upon unmount:", e);
      }
    };
  }, []);

  const getEmojiCodepointString = (emoji: string): string => {
    try {
      return Array.from(emoji)
        .map(char => char.codePointAt(0)!.toString(16))
        .filter(hex => hex !== "fe0f" && hex !== "fe0e" && hex !== "1f3fb" && hex !== "1f3fc" && hex !== "1f3fd" && hex !== "1f3fe" && hex !== "1f3ff")
        .join("-");
    } catch (e) {
      return "";
    }
  };

  const toggleKitchenActive = () => {
    setIsKitchenActive((prev) => {
      const next = !prev;
      if (!next) {
        setKitchenSlotA(null);
        setKitchenSlotB(null);
        setKitchenFocusedSlot("A");
        setKitchenCombinedUrl(null);
        setKitchenCandidates([]);
        setKitchenCandidateIndex(0);
        setUseLocalFallback(false);
      }
      return next;
    });
  };

  const getAllAvailableEmojis = () => {
    const allEmojis: string[] = [];
    Object.values(EMOJI_CATEGORIES).forEach((catEmojis) => {
      catEmojis.forEach((emoji) => {
        if (!allEmojis.includes(emoji)) {
          allEmojis.push(emoji);
        }
      });
    });
    return allEmojis;
  };

  const randomizeKitchenIngredients = () => {
    const allEmojis = getAllAvailableEmojis();
    if (allEmojis.length < 2) return;

    const idxA = Math.floor(Math.random() * allEmojis.length);
    let idxB = Math.floor(Math.random() * allEmojis.length);
    while (idxB === idxA) {
      idxB = Math.floor(Math.random() * allEmojis.length);
    }

    setKitchenSlotA(allEmojis[idxA]);
    setKitchenSlotB(allEmojis[idxB]);
    setKitchenFocusedSlot("B");
    setKitchenCombinedUrl(null);
    setKitchenCandidateIndex(0);
    setUseLocalFallback(false);
  };

  const randomizeSlotA = () => {
    const allEmojis = getAllAvailableEmojis();
    if (allEmojis.length === 0) return;
    const randomEmoji = allEmojis[Math.floor(Math.random() * allEmojis.length)];
    setKitchenSlotA(randomEmoji);
    setKitchenCombinedUrl(null);
    setKitchenCandidateIndex(0);
    setUseLocalFallback(false);
    if (!kitchenSlotB) {
      setKitchenFocusedSlot("B");
    }
  };

  const randomizeSlotB = () => {
    const allEmojis = getAllAvailableEmojis();
    if (allEmojis.length === 0) return;
    const randomEmoji = allEmojis[Math.floor(Math.random() * allEmojis.length)];
    setKitchenSlotB(randomEmoji);
    setKitchenCombinedUrl(null);
    setKitchenCandidateIndex(0);
    setUseLocalFallback(false);
  };

  const clearBothSlots = () => {
    setKitchenSlotA(null);
    setKitchenSlotB(null);
    setKitchenFocusedSlot("A");
    setKitchenCombinedUrl(null);
    setKitchenCandidateIndex(0);
    setUseLocalFallback(false);
  };

  const swapKitchenSlots = () => {
    const temp = kitchenSlotA;
    setKitchenSlotA(kitchenSlotB);
    setKitchenSlotB(temp);
    setKitchenCombinedUrl(null);
    setKitchenCandidateIndex(0);
    setUseLocalFallback(false);
  };

  const handleDownloadKitchenImage = async () => {
    if (!kitchenCombinedUrl) return;
    try {
      const a = document.createElement("a");
      a.href = kitchenCombinedUrl;
      a.download = `emoji_mashup_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopyKitchenImage = async () => {
    if (!kitchenCombinedUrl) return;
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = kitchenCombinedUrl;
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (canvas && ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(async (blob) => {
            if (blob) {
              try {
                await navigator.clipboard.write([
                  new ClipboardItem({ [blob.type]: blob })
                ]);
                setCopiedKitchen(true);
                setTimeout(() => setCopiedKitchen(false), 2000);
              } catch (e) {
                try {
                  await navigator.clipboard.writeText(kitchenCombinedUrl);
                  setCopiedKitchen(true);
                  setTimeout(() => setCopiedKitchen(false), 2000);
                } catch (err) {}
              }
            }
          }, "image/png");
        } else {
          try {
            navigator.clipboard.writeText(kitchenCombinedUrl).then(() => {
              setCopiedKitchen(true);
              setTimeout(() => setCopiedKitchen(false), 2000);
            });
          } catch (err) {}
        }
      };
      img.onerror = () => {
        try {
          navigator.clipboard.writeText(kitchenCombinedUrl).then(() => {
            setCopiedKitchen(true);
            setTimeout(() => setCopiedKitchen(false), 2000);
          });
        } catch (err) {}
      };
    } catch (err) {
      try {
        await navigator.clipboard.writeText(kitchenCombinedUrl);
        setCopiedKitchen(true);
        setTimeout(() => setCopiedKitchen(false), 2000);
      } catch (e) {}
    }
  };

  const handleComposeKitchenFallback = (a: string, b: string): string => {
    const canvas = canvasRef.current;
    if (!canvas) return "";
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 1. Render Background Deco
    if (blendStyle === "vortex") {
      ctx.save();
      const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 150);
      grad.addColorStop(0, "rgba(245, 158, 11, 0.2)");
      grad.addColorStop(0.5, "rgba(139, 92, 246, 0.15)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(128, 128, 120, 0, Math.PI * 2);
      ctx.fill();
      
      // Swirly background lines
      ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 360; i += 15) {
        const rad = (i * Math.PI) / 180;
        ctx.moveTo(128, 128);
        const externalX = 128 + Math.cos(rad) * 115;
        const externalY = 128 + Math.sin(rad) * 115;
        ctx.lineTo(externalX, externalY);
      }
      ctx.stroke();
      ctx.restore();
    } else if (blendStyle === "bubble") {
      ctx.save();
      const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 110);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.3)");
      grad.addColorStop(0.7, "rgba(59, 130, 246, 0.15)");
      grad.addColorStop(1, "rgba(59, 130, 246, 0.45)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(128, 128, 105, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Resolve layouts based on style formula
    let defAX = 90, defAY = 110, defAScale = 100, defARot = 0;
    let defBX = 166, defBY = 146, defBScale = 100, defBRot = 0;

    if (blendStyle === "chimera") {
      defAX = 128; defAY = 128; defAScale = 140;
      defBX = 128; defBY = 128; defBScale = 90;
    } else if (blendStyle === "bubble") {
      defAX = 128; defAY = 128; defAScale = 85;
      defBX = 128; defBY = 128; defBScale = 145; // Bubble frame represents B
    } else if (blendStyle === "overlay") {
      defBX = 128; defBY = 142; defBScale = 130;
      defAX = 128; defAY = 65; defAScale = 75;
    } else if (blendStyle === "vortex") {
      defAX = 75; defAY = 128; defAScale = 105;
      defBX = 181; defBY = 128; defBScale = 105;
    }

    // Blend user slider modifications
    const finalAX = defAX + slotAOffsetX;
    const finalAY = defAY + slotAOffsetY;
    const finalAScale = defAScale * (slotAScale / 100);
    const finalARot = defARot + slotARotation;

    const finalBX = defBX + slotBOffsetX;
    const finalBY = defBY + slotBOffsetY;
    const finalBScale = defBScale * (slotBScale / 100);
    const finalBRot = defBRot + slotBRotation;

    const drawSlot = (slot: "A" | "B") => {
      const emoji = slot === "A" ? a : b;
      const x = slot === "A" ? finalAX : finalBX;
      const y = slot === "A" ? finalAY : finalBY;
      const scale = slot === "A" ? finalAScale : finalBScale;
      const rotZ = slot === "A" ? finalARot : finalBRot;
      const rotX = slot === "A" ? slotARotationX : slotBRotationX;
      const rotY = slot === "A" ? slotARotationY : slotBRotationY;

      ctx.save();
      
      // Mimic solid sticker backing/drop-shadow or gentle ambient shadows
      if (isOutlineActive) {
        ctx.shadowColor = outlineColor;
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      } else {
        ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 2;
      }

      ctx.globalAlpha = blendOpacity / 100;
      ctx.translate(x, y);
      ctx.rotate((rotZ * Math.PI) / 180);

      const cosX = Math.cos((rotX * Math.PI) / 180);
      const cosY = Math.cos((rotY * Math.PI) / 180);
      ctx.scale(
        Math.abs(cosY) < 0.05 ? 0.05 * Math.sign(cosY || 1) : cosY,
        Math.abs(cosX) < 0.05 ? 0.05 * Math.sign(cosX || 1) : cosX
      );
      
      // We set font-family compatibility so fonts load smoothly on iOS/Android/Windows
      ctx.font = `${Math.round(112 * (scale / 100))}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Segoe UI Symbol", "Android Emoji", emoji, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // If outline enabled, we draw under-glow multiplier passes to build opacity
      if (isOutlineActive) {
        ctx.fillText(emoji, 0, 0);
        ctx.fillText(emoji, 0, 0);
      }
      ctx.fillText(emoji, 0, 0);
      ctx.restore();
    };

    // Render layering sorted by selection
    if (primaryLayer === "A") {
      drawSlot("B");
      drawSlot("A");
    } else {
      drawSlot("A");
      drawSlot("B");
    }

    // 3. Render Custom Ambient decorations
    if (ambientDecoration !== "none") {
      const decs: { char: string; x: number; y: number; sz: number }[] = [];
      if (ambientDecoration === "sparkles") {
        decs.push({ char: "✨", x: 45, y: 55, sz: 28 });
        decs.push({ char: "✨", x: 215, y: 75, sz: 24 });
        decs.push({ char: "⭐", x: 60, y: 200, sz: 18 });
        decs.push({ char: "🌟", x: 205, y: 195, sz: 22 });
      } else if (ambientDecoration === "hearts") {
        decs.push({ char: "❤️", x: 50, y: 70, sz: 24 });
        decs.push({ char: "💖", x: 210, y: 80, sz: 28 });
        decs.push({ char: "💕", x: 128, y: 40, sz: 26 });
      } else if (ambientDecoration === "fire") {
        decs.push({ char: "🔥", x: 75, y: 220, sz: 26 });
        decs.push({ char: "💥", x: 128, y: 232, sz: 30 });
        decs.push({ char: "🔥", x: 181, y: 220, sz: 26 });
      } else if (ambientDecoration === "ghost") {
        decs.push({ char: "👻", x: 50, y: 65, sz: 24 });
        decs.push({ char: "💀", x: 215, y: 185, sz: 24 });
        decs.push({ char: "💨", x: 128, y: 220, sz: 21 });
      }

      ctx.save();
      decs.forEach((d) => {
        ctx.font = `${d.sz}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.fillText(d.char, d.x, d.y);
      });
      ctx.restore();
    }

    // Glass refraction overlay for bubble mode
    if (blendStyle === "bubble") {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(128, 128, 90, Math.PI * 1.15, Math.PI * 1.55);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.beginPath();
      ctx.arc(75, 75, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    return canvas.toDataURL("image/png");
  };

  useEffect(() => {
    if (!kitchenSlotA || !kitchenSlotB) {
      setKitchenCombinedUrl(null);
      setKitchenCandidates([]);
      setKitchenCandidateIndex(0);
      setUseLocalFallback(false);
      return;
    }

    const cpA = getEmojiCodepointString(kitchenSlotA);
    const cpB = getEmojiCodepointString(kitchenSlotB);

    if (!cpA || !cpB) return;

    const sorted = [cpA, cpB].sort();
    const cands: string[] = [];

    const KITCHEN_DATES = [
      "20201001",
      "20230301",
      "20210531",
      "20210831",
      "20211115",
      "20220203",
      "20220502",
      "20221101",
      "20230715"
    ];

    KITCHEN_DATES.forEach(date => {
      cands.push(`https://www.gstatic.com/android/keyboard/emojikitchen/${date}/u${sorted[0]}/u${sorted[0]}_u${sorted[1]}.png`);
    });

    KITCHEN_DATES.forEach(date => {
      cands.push(`https://www.gstatic.com/android/keyboard/emojikitchen/${date}/u${sorted[1]}/u${sorted[1]}_u${sorted[0]}.png`);
    });

    setKitchenCandidates(cands);
    setKitchenCandidateIndex(0);
    setUseLocalFallback(false);
  }, [kitchenSlotA, kitchenSlotB]);

  // Handle auto-reset of Sliders/Tinker values when a different pairing is picked
  useEffect(() => {
    setSlotAScale(100);
    setSlotBScale(100);
    setSlotARotation(0);
    setSlotBRotation(0);
    setSlotARotationX(0);
    setSlotARotationY(0);
    setSlotBRotationX(0);
    setSlotBRotationY(0);
    setSlotAOffsetX(0);
    setSlotAOffsetY(0);
    setSlotBOffsetX(0);
    setSlotBOffsetY(0);
    setPrimaryLayer("B");
    setBlendOpacity(100);
  }, [kitchenSlotA, kitchenSlotB]);

  // Hook up reactive canvas pipeline to recalculate local fallback URL whenever tinker states vary
  useEffect(() => {
    if (kitchenSlotA && kitchenSlotB) {
      if (useLocalFallback || labModeActive) {
        const localResult = handleComposeKitchenFallback(kitchenSlotA, kitchenSlotB);
        setKitchenCombinedUrl(localResult);
      } else {
        if (kitchenCandidates[kitchenCandidateIndex]) {
          setKitchenCombinedUrl(kitchenCandidates[kitchenCandidateIndex]);
        } else {
          setKitchenCombinedUrl(null);
        }
      }
    }
  }, [
    useLocalFallback,
    labModeActive,
    kitchenSlotA,
    kitchenSlotB,
    blendStyle,
    slotAScale,
    slotBScale,
    slotARotation,
    slotBRotation,
    slotARotationX,
    slotARotationY,
    slotBRotationX,
    slotBRotationY,
    slotAOffsetX,
    slotAOffsetY,
    slotBOffsetX,
    slotBOffsetY,
    primaryLayer,
    isOutlineActive,
    outlineColor,
    blendOpacity,
    ambientDecoration,
    kitchenCandidates,
    kitchenCandidateIndex,
  ]);

  const addToRecent = (emoji: string) => {
    // Increment usage frequency directly
    let usageObj: Record<string, number> = {};
    try {
      const saved = localStorage.getItem("recent_emojis_usage_v3");
      if (saved) {
        try {
          usageObj = JSON.parse(saved);
        } catch (e) {}
      }
      if (typeof usageObj !== "object" || usageObj === null) {
        usageObj = {};
      }
      usageObj[emoji] = (usageObj[emoji] || 0) + 1;
      localStorage.setItem("recent_emojis_usage_v3", JSON.stringify(usageObj));
    } catch (e) {
      console.error("Error saving recent emoji usage:", e);
    }

    setRecentEmojis((prev) => {
      let nextPool = [...prev];
      if (!nextPool.includes(emoji)) {
        nextPool.push(emoji);
      }
      try {
        localStorage.setItem("persistent_recent_emojis_v2", JSON.stringify(nextPool.slice(0, 70)));
      } catch (e) {}
      return nextPool.slice(0, 70);
    });
  };

  const handleDeleteRecent = (emojiToDelete: string) => {
    setRecentEmojis((prev) => {
      const updated = prev.filter((e) => e !== emojiToDelete);
      try {
        localStorage.setItem("persistent_recent_emojis_v2", JSON.stringify(updated));
      } catch (e) {}
      return updated.slice(0, 70);
    });
  };

  const handleCopyRecentEmoji = (emoji: string) => {
    try {
      navigator.clipboard.writeText(emoji);
      setCopiedRecentToast(emoji);
      setTimeout(() => {
        setCopiedRecentToast(null);
        setRecentActionMenu(null);
      }, 500);
    } catch (e) {
      setRecentActionMenu(null);
    }
  };

  const handleRemoveFromRecent = (emoji: string) => {
    handleDeleteRecent(emoji);
    setRecentActionMenu(null);
  };

  const handleEmojiTap = (emoji: string) => {
    addToRecent(emoji);
    if (isKitchenActive) {
      if (kitchenFocusedSlot === "A") {
        setKitchenSlotA(emoji);
        setKitchenFocusedSlot("B");
      } else {
        setKitchenSlotB(emoji);
      }
    } else {
      onSelectEmoji(emoji, false);
    }
  };

  const emojisToRender = activeCategory === "recent" 
    ? recentEmojis 
    : Array.from(new Set(EMOJI_CATEGORIES[activeCategory as keyof typeof EMOJI_CATEGORIES] || []));

  const CATEGORIES: { id: EmojiCategory; label: string }[] = [
    { id: "recent", label: "Recent" },
    { id: "emoji_people", label: "Emoji & People" },
    { id: "animals", label: "Animals" },
    { id: "nature", label: "Nature" },
    { id: "food_drink", label: "Food & Drink" },
    { id: "activity", label: "Activity" },
    { id: "travel_place", label: "Travel & Place" },
    { id: "object", label: "Object" },
    { id: "symbol", label: "Symbol" },
    { id: "flag", label: "Flag" }
  ];

  const containerHeightClass = isSidebar
    ? "h-full flex-1 min-h-0"
    : isExpanded
    ? "h-[580px] sm:h-[680px] max-h-[90vh]"
    : activeMode === "emoji" && isKitchenActive
    ? (labModeActive || useLocalFallback ? "h-[580px] sm:h-[660px] max-h-[85vh]" : "h-[500px] sm:h-[580px] max-h-[80vh]")
    : "h-[340px] sm:h-[380px]";

  const renderModeSwitcher = () => (
    <div className="flex items-center bg-[#09101a]/95 backdrop-blur-md border border-slate-700/70 rounded-full p-1 shadow-xl gap-0.5 select-none">
      {/* Emoji Button */}
      <button
        onClick={() => {
          setActiveMode("emoji");
          onCancelEdit?.();
        }}
        className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
          activeMode === "emoji"
            ? "bg-amber-500 text-black font-extrabold shadow-sm"
            : "text-zinc-300 hover:text-white"
        }`}
      >
        Emoji
      </button>

      {/* Draw Button */}
      <button
        onClick={() => setActiveMode("draw")}
        className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
          activeMode === "draw"
            ? "bg-amber-500 text-black font-extrabold shadow-sm"
            : "text-zinc-300 hover:text-white"
        }`}
      >
        Draw
      </button>

      {/* Animated Emoji Button (Locked) */}
      <button
        onClick={() => setLockedToast("Animated Emoji is locked - Coming in future updates!")}
        className="px-2.5 py-1 rounded-full text-[11px] font-bold text-zinc-400 hover:text-zinc-200 flex items-center gap-1 transition-all cursor-pointer hover:bg-slate-800/60 whitespace-nowrap"
      >
        <Lock className="w-3 h-3 text-amber-500/80 shrink-0" />
        <span>Animated Emoji</span>
      </button>
    </div>
  );

  return (
    <div ref={containerRef} id="emoji-keyboard-container" className={`modal-content w-full ${isSidebar ? "bg-[#0e1622] p-2.5 overflow-hidden" : "bg-[#0B0E14] p-3 overflow-y-auto"} text-white flex flex-col relative transition-all duration-300 overflow-x-hidden scrollbar-thin scrollbar-thumb-zinc-800 select-none ${containerHeightClass}`}>
      {isSidebar && (
        <div className="shrink-0 pb-2.5 mb-2 border-b border-slate-800/80 flex items-center justify-center overflow-x-auto scrollbar-none">
          {renderModeSwitcher()}
        </div>
      )}


      {activeMode === "emoji" && isKitchenActive && (
        <div className="mb-4 bg-zinc-950 rounded-2xl p-4 border border-zinc-800 shrink-0 flex flex-col gap-3.5 animate-scale-up font-sans shadow-2xl relative">
          {/* Subtle decorative background gradient */}
          <div className="absolute -right-20 -top-20 w-40 h-40 rounded-full bg-amber-500/5 blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between z-10">
            <span className="text-[11px] text-zinc-300 tracking-wider uppercase font-extrabold flex items-center gap-1.5 font-mono">
              <ChefHat className="w-4 h-4 text-amber-500 animate-bounce" />
              <span>Google Emoji Kitchen</span>
              <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 lowercase font-sans ml-1">pro v2</span>
            </span>
            <div className="flex gap-1">
              <button
                onClick={randomizeKitchenIngredients}
                className="text-[9px] font-bold bg-zinc-900 hover:bg-zinc-850 border border-zinc-800/80 hover:border-amber-500/40 hover:text-amber-400 px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 text-zinc-400"
                title="Randomize both slots"
              >
                <Shuffle className="w-2.5 h-2.5" /> Random All
              </button>
              <button
                onClick={swapKitchenSlots}
                className="text-[9px] font-bold bg-zinc-900 hover:bg-zinc-850 border border-zinc-800/80 hover:border-amber-500/40 hover:text-amber-400 px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 text-zinc-400"
                title="Swap ingredients"
              >
                <ArrowLeftRight className="w-2.5 h-2.5" /> Swap
              </button>
              <button
                onClick={clearBothSlots}
                className="text-[9px] font-bold bg-zinc-900 hover:bg-zinc-850 border border-zinc-800/80 hover:border-red-500/40 hover:text-red-400 px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 text-zinc-400"
                title="Clear and reset kitchen"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Reset
              </button>
            </div>
          </div>

          {/* Slots & Result Row */}
          <div className="grid grid-cols-5 gap-1.5 items-center justify-items-center bg-zinc-900/30 p-3 rounded-2xl border border-zinc-900/60 z-10 shadow-inner">
            
            {/* Slot A Card */}
            <div className="relative aspect-square w-12 sm:w-14 group">
              <button
                onClick={() => setKitchenFocusedSlot("A")}
                className={`w-full h-full flex flex-col items-center justify-center rounded-xl transition-all cursor-pointer border relative select-none ${
                  kitchenFocusedSlot === "A"
                    ? "border-amber-500 bg-amber-500/5 text-white shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                    : kitchenSlotA
                    ? "border-zinc-800 bg-zinc-950 hover:bg-zinc-900 hover:border-zinc-700 text-white"
                    : "border-dashed border-zinc-800/80 bg-zinc-950/40 hover:bg-zinc-900/30 text-zinc-600"
                }`}
              >
                {kitchenSlotA ? (
                  <span className="text-2.5xl transform scale-110 select-none duration-150 group-hover:scale-120 animate-scale-up">
                    {kitchenSlotA}
                  </span>
                ) : (
                  <Plus className="w-4 h-4 opacity-35 text-zinc-500" />
                )}
                <span className="text-[6px] mt-1 text-zinc-500 uppercase tracking-widest font-mono select-none">Slot A</span>
                
                {kitchenFocusedSlot === "A" && (
                  <span className="absolute -top-1 left-1/2 transform -translate-x-1/2 bg-amber-500 text-[5px] text-black font-extrabold px-1 rounded-full uppercase tracking-wider scale-90 select-none shadow">
                    Active
                  </span>
                )}
              </button>

              {/* Slot A Tools: Clear button and Custom Dice randomizer */}
              <div className="absolute -top-2 -right-2 flex gap-1 z-20">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    randomizeSlotA();
                  }}
                  className="w-4.5 h-4.5 bg-zinc-800 hover:bg-amber-500 hover:text-black text-zinc-300 rounded-full flex items-center justify-center border border-zinc-700 text-[8px] shadow-md transition-all cursor-pointer active:scale-90"
                  title="Randomize Slot A ingredient"
                >
                  🎲
                </button>
                {kitchenSlotA && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setKitchenSlotA(null);
                      setKitchenFocusedSlot("A");
                      setKitchenCombinedUrl(null);
                    }}
                    className="w-4.5 h-4.5 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center border border-red-400/50 text-[11px] font-black shadow-md transition-all cursor-pointer active:scale-90"
                    title="Delete Slot A emoji"
                  >
                    &times;
                  </button>
                )}
              </div>
              
              {/* Quick Dice fallback in empty state */}
              {!kitchenSlotA && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    randomizeSlotA();
                  }}
                  className="absolute bottom-1 right-1 w-4.5 h-4.5 bg-zinc-900/90 hover:bg-zinc-800 hover:text-amber-400 text-zinc-500 rounded-lg flex items-center justify-center border border-zinc-800/80 text-[8px] shadow cursor-pointer transition-all active:scale-90"
                  title="Roll random ingredient"
                >
                  🎲
                </button>
              )}
            </div>

            {/* Operator Plus */}
            <div className="text-zinc-700 font-extrabold select-none text-base font-mono">+</div>

            {/* Slot B Card */}
            <div className="relative aspect-square w-12 sm:w-14 group">
              <button
                onClick={() => setKitchenFocusedSlot("B")}
                className={`w-full h-full flex flex-col items-center justify-center rounded-xl transition-all cursor-pointer border relative select-none ${
                  kitchenFocusedSlot === "B"
                    ? "border-amber-500 bg-amber-500/5 text-white shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                    : kitchenSlotB
                    ? "border-zinc-800 bg-zinc-950 hover:bg-zinc-900 hover:border-zinc-700 text-white"
                    : "border-dashed border-zinc-800/80 bg-zinc-950/40 hover:bg-zinc-900/30 text-zinc-600"
                }`}
              >
                {kitchenSlotB ? (
                  <span className="text-2.5xl transform scale-110 select-none duration-150 group-hover:scale-120 animate-scale-up">
                    {kitchenSlotB}
                  </span>
                ) : (
                  <Plus className="w-4 h-4 opacity-35 text-zinc-500" />
                )}
                <span className="text-[6px] mt-1 text-zinc-500 uppercase tracking-widest font-mono select-none">Slot B</span>

                {kitchenFocusedSlot === "B" && (
                  <span className="absolute -top-1 left-1/2 transform -translate-x-1/2 bg-amber-500 text-[5px] text-black font-extrabold px-1 rounded-full uppercase tracking-wider scale-90 select-none shadow">
                    Active
                  </span>
                )}
              </button>

              {/* Slot B Tools: Clear button and Custom Dice randomizer */}
              <div className="absolute -top-2 -right-2 flex gap-1 z-20">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    randomizeSlotB();
                  }}
                  className="w-4.5 h-4.5 bg-zinc-800 hover:bg-amber-500 hover:text-black text-zinc-300 rounded-full flex items-center justify-center border border-zinc-700 text-[8px] shadow-md transition-all cursor-pointer active:scale-90"
                  title="Randomize Slot B ingredient"
                >
                  🎲
                </button>
                {kitchenSlotB && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setKitchenSlotB(null);
                      setKitchenFocusedSlot("B");
                      setKitchenCombinedUrl(null);
                    }}
                    className="w-4.5 h-4.5 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center border border-red-400/50 text-[11px] font-black shadow-md transition-all cursor-pointer active:scale-90"
                    title="Delete Slot B emoji"
                  >
                    &times;
                  </button>
                )}
              </div>
              
              {/* Quick Dice fallback in empty state */}
              {!kitchenSlotB && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    randomizeSlotB();
                  }}
                  className="absolute bottom-1 right-1 w-4.5 h-4.5 bg-zinc-900/90 hover:bg-zinc-800 hover:text-amber-400 text-zinc-500 rounded-lg flex items-center justify-center border border-zinc-800/80 text-[8px] shadow cursor-pointer transition-all active:scale-90"
                  title="Roll random ingredient"
                >
                  🎲
                </button>
              )}
            </div>

            {/* Operator Equals */}
            <div className="text-zinc-700 font-extrabold select-none text-base font-mono">=</div>

            {/* Result Display Slot */}
            <div className="aspect-square w-12 sm:w-14 rounded-xl bg-zinc-950 flex items-center justify-center border border-zinc-800/60 overflow-hidden relative shadow-lg">
              {kitchenSlotA && kitchenSlotB ? (
                (useLocalFallback || labModeActive) ? (
                  kitchenCombinedUrl ? (
                    <img
                      src={kitchenCombinedUrl}
                      alt="Mashup result"
                      className="w-10 h-10 object-contain drop-shadow-md animate-scale-up z-10"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-3 w-3 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                  )
                ) : (
                  <>
                    <img
                      src={kitchenCandidates[kitchenCandidateIndex]}
                      alt="Candidate Mashup"
                      onLoad={() => {
                        if (kitchenCandidates[kitchenCandidateIndex]) {
                          setKitchenCombinedUrl(kitchenCandidates[kitchenCandidateIndex]);
                        }
                      }}
                      onError={() => {
                        if (kitchenCandidateIndex < kitchenCandidates.length - 1) {
                          setKitchenCandidateIndex((prev) => prev + 1);
                        } else {
                          setUseLocalFallback(true);
                        }
                      }}
                      className="w-10 h-10 object-contain drop-shadow-md animate-scale-up z-10"
                      referrerPolicy="no-referrer"
                    />
                    {!kitchenCombinedUrl && (
                      <div className="absolute inset-0 bg-zinc-950/90 flex items-center justify-center">
                        <div className="w-3.5 h-3.5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </>
                )
              ) : (
                <span className="text-zinc-700 font-extrabold text-sm select-none">?</span>
              )}
            </div>
          </div>

          {/* Advanced lab mode toggler button */}
          {kitchenSlotA && kitchenSlotB && (
            <div className="z-10 flex items-center justify-between bg-zinc-900/60 hover:bg-zinc-900/80 border border-zinc-800/80 rounded-xl p-2.5 transition-all select-none">
              <div className="flex items-center gap-1.5">
                <span className="flex h-2 w-2 relative">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${(labModeActive || useLocalFallback) ? 'bg-amber-400' : 'bg-zinc-650'}`} />
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${(labModeActive || useLocalFallback) ? 'bg-amber-500' : 'bg-zinc-500'}`} />
                </span>
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-extrabold text-zinc-100 font-mono flex items-center gap-1">
                    🧪 CHIMERA LAB MODE {useLocalFallback && "(FALLBACK ENGAGED)"}
                  </span>
                  <span className="text-[8.5px] text-zinc-400 font-medium font-sans">Fine-tune scales, orbits, positions &amp; sticker borders on any emoji.</span>
                </div>
              </div>
              <button
                onClick={() => setLabModeActive(prev => !prev)}
                className={`px-3 py-1 text-[9.5px] font-extrabold rounded-lg font-mono tracking-wider transition-all cursor-pointer ${
                  (labModeActive || useLocalFallback)
                    ? "bg-amber-500 text-black shadow-md hover:bg-amber-400 font-extrabold"
                    : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60 font-semibold"
                }`}
              >
                {(labModeActive || useLocalFallback) ? "TINKERING" : "TINKER"}
              </button>
            </div>
          )}

          {/* Expanded Chimera Custom Fusion controls */}
          {((labModeActive || useLocalFallback) && kitchenSlotA && kitchenSlotB) && (
            <div className="z-10 flex flex-col gap-3 bg-zinc-900/40 p-3 rounded-2xl border border-zinc-800/50 animate-scale-up select-none">
              
              {/* Presets Grid */}
              <div className="flex flex-col gap-1">
                <span className="text-[8px] text-zinc-500 font-mono tracking-widest uppercase font-bold">Blending Formula Preset</span>
                <div className="grid grid-cols-5 gap-1">
                  {(["sticker", "chimera", "bubble", "overlay", "vortex"] as const).map((sty) => (
                    <button
                      key={sty}
                      onClick={() => setBlendStyle(sty)}
                      className={`py-1 rounded-lg text-[9px] font-extrabold uppercase font-mono transition-all cursor-pointer border ${
                        blendStyle === sty
                          ? "bg-amber-500/10 text-amber-500 border-amber-500/50 shadow"
                          : "bg-zinc-950 border-zinc-850 hover:bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {sty}
                    </button>
                  ))}
                </div>
              </div>

              {/* Explicit Send Modified Sticker Button */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (kitchenCombinedUrl) {
                      onSelectEmoji(kitchenCombinedUrl, true);
                      setKitchenSlotA(null);
                      setKitchenSlotB(null);
                      setKitchenFocusedSlot("A");
                      setKitchenCombinedUrl(null);
                      onClose();
                    }
                  }}
                  disabled={!kitchenCombinedUrl}
                  className={`w-full py-2 px-3 rounded-lg font-bold text-[10px] uppercase font-mono tracking-wider flex items-center justify-center gap-1.5 transition-all text-black cursor-pointer shadow-md active:scale-95 ${
                    kitchenCombinedUrl
                      ? "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-350 hover:to-amber-450 text-black border-transparent shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                      : "bg-zinc-950 text-zinc-650 cursor-not-allowed border border-zinc-900 opacity-40"
                  }`}
                  title="Send the modified sticker"
                >
                  <Send className="w-3.5 h-3.5 text-black stroke-[3]" />
                  <span>Send Modified Sticker</span>
                </button>
              </div>

              {/* Slider grid columns */}
              <div className="grid grid-cols-2 gap-3 border-t border-zinc-900 pt-3">
                
                {/* Slot A Controls Card */}
                <div className="flex flex-col gap-2 bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-850">
                  <div className="flex items-center justify-between text-[9px] text-zinc-300 font-extrabold uppercase font-mono tracking-wider">
                    <span>Slot A ({kitchenSlotA})</span>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => { setSlotAScale(100); setSlotARotation(0); setSlotARotationX(0); setSlotARotationY(0); setSlotAOffsetX(0); setSlotAOffsetY(0); }}
                        className="text-[7.5px] text-zinc-500 hover:text-amber-400 transition cursor-pointer"
                        title="Reset Slot A"
                      >
                        Reset
                      </button>
                      <button 
                        onClick={() => { setKitchenSlotA(null); setKitchenFocusedSlot("A"); setKitchenCombinedUrl(null); }}
                        className="text-[7.5px] bg-red-600/80 hover:bg-red-500 text-white px-1.5 py-0.5 rounded transition cursor-pointer flex items-center gap-0.5 font-bold"
                        title="Delete Slot A emoji"
                      >
                        <Trash2 className="w-2.5 h-2.5" /> Delete
                      </button>
                    </div>
                  </div>
                  
                  {/* Scale slider */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>Scale</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotAScale}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="40" 
                      max="180" 
                      value={slotAScale}
                      onChange={(e) => setSlotAScale(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* 3D Rotation X slider (Tilt) */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>3D Pitch (Rot X)</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotARotationX}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="-180" 
                      max="180" 
                      value={slotARotationX}
                      onChange={(e) => setSlotARotationX(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* 3D Rotation Y slider (Yaw) */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>3D Yaw (Rot Y)</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotARotationY}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="-180" 
                      max="180" 
                      value={slotARotationY}
                      onChange={(e) => setSlotARotationY(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* 3D Rotation Z slider (Roll) */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>3D Roll (Rot Z)</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotARotation}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="-180" 
                      max="180" 
                      value={slotARotation}
                      onChange={(e) => setSlotARotation(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* Offset X slider */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>Horizontal</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotAOffsetX > 0 ? `+${slotAOffsetX}` : slotAOffsetX}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-85" 
                      max="85" 
                      value={slotAOffsetX}
                      onChange={(e) => setSlotAOffsetX(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* Offset Y slider */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>Vertical</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotAOffsetY > 0 ? `+${slotAOffsetY}` : slotAOffsetY}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-85" 
                      max="85" 
                      value={slotAOffsetY}
                      onChange={(e) => setSlotAOffsetY(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>
                </div>

                {/* Slot B Controls Card */}
                <div className="flex flex-col gap-2 bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-850">
                  <div className="flex items-center justify-between text-[9px] text-zinc-300 font-extrabold uppercase font-mono tracking-wider">
                    <span>Slot B ({kitchenSlotB})</span>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => { setSlotBScale(100); setSlotBRotation(0); setSlotBRotationX(0); setSlotBRotationY(0); setSlotBOffsetX(0); setSlotBOffsetY(0); }}
                        className="text-[7.5px] text-zinc-500 hover:text-amber-400 transition cursor-pointer"
                        title="Reset Slot B"
                      >
                        Reset
                      </button>
                      <button 
                        onClick={() => { setKitchenSlotB(null); setKitchenFocusedSlot("B"); setKitchenCombinedUrl(null); }}
                        className="text-[7.5px] bg-red-600/80 hover:bg-red-500 text-white px-1.5 py-0.5 rounded transition cursor-pointer flex items-center gap-0.5 font-bold"
                        title="Delete Slot B emoji"
                      >
                        <Trash2 className="w-2.5 h-2.5" /> Delete
                      </button>
                    </div>
                  </div>

                  {/* Scale slider */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>Scale</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotBScale}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="40" 
                      max="180" 
                      value={slotBScale}
                      onChange={(e) => setSlotBScale(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* 3D Rotation X slider (Tilt) */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>3D Pitch (Rot X)</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotBRotationX}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="-180" 
                      max="180" 
                      value={slotBRotationX}
                      onChange={(e) => setSlotBRotationX(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* 3D Rotation Y slider (Yaw) */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>3D Yaw (Rot Y)</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotBRotationY}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="-180" 
                      max="180" 
                      value={slotBRotationY}
                      onChange={(e) => setSlotBRotationY(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* 3D Rotation Z slider (Roll) */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>3D Roll (Rot Z)</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotBRotation}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="-180" 
                      max="180" 
                      value={slotBRotation}
                      onChange={(e) => setSlotBRotation(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* Offset X slider */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>Horizontal</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotBOffsetX > 0 ? `+${slotBOffsetX}` : slotBOffsetX}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-85" 
                      max="85" 
                      value={slotBOffsetX}
                      onChange={(e) => setSlotBOffsetX(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>

                  {/* Offset Y slider */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>Vertical</span>
                      <span className="text-zinc-400 font-sans font-bold">{slotBOffsetY > 0 ? `+${slotBOffsetY}` : slotBOffsetY}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-85" 
                      max="85" 
                      value={slotBOffsetY}
                      onChange={(e) => setSlotBOffsetY(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>
                </div>

              </div>

              {/* Layer priorities, outlines, decorations */}
              <div className="grid grid-cols-2 gap-3 border-t border-zinc-900 pt-3">
                
                {/* Left Side priority and opacity */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] text-zinc-500 font-mono tracking-wider uppercase font-bold">Layer Sequence</span>
                  </div>
                  <div className="flex gap-1.5 font-mono">
                    <button
                      onClick={() => setPrimaryLayer("A")}
                      className={`flex-1 py-1 rounded-lg bg-zinc-950 border text-[9px] font-extrabold uppercase font-mono transition cursor-pointer select-none ${
                        primaryLayer === "A" ? "border-amber-500 text-amber-500 bg-amber-500/10" : "border-zinc-800 text-zinc-500 hover:border-zinc-750"
                      }`}
                    >
                      A on Top
                    </button>
                    <button
                      onClick={() => setPrimaryLayer("B")}
                      className={`flex-1 py-1 rounded-lg bg-zinc-950 border text-[9px] font-extrabold uppercase font-mono transition cursor-pointer select-none ${
                        primaryLayer === "B" ? "border-amber-500 text-amber-500 bg-amber-500/10" : "border-zinc-800 text-zinc-500 hover:border-zinc-750"
                      }`}
                    >
                      B on Top
                    </button>
                  </div>

                  <div className="flex flex-col gap-0.5 mt-0.5">
                    <div className="flex justify-between text-[8px] text-zinc-500 font-mono">
                      <span>Total Opacity</span>
                      <span className="text-zinc-400 font-sans font-bold">{blendOpacity}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="20" 
                      max="100" 
                      value={blendOpacity}
                      onChange={(e) => setBlendOpacity(parseInt(e.target.value))}
                      className="w-full h-0.5 bg-zinc-850 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                    />
                  </div>
                </div>

                {/* Right Side outline color and particles */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-[8px] text-zinc-500 font-mono tracking-wider uppercase font-bold">
                    <span>Diecut Glow Outline</span>
                    <button
                      onClick={() => setIsOutlineActive(prev => !prev)}
                      className={`text-[8px] px-1.5 py-0.5 font-extrabold font-mono rounded inline-block cursor-pointer select-none border transition ${
                        isOutlineActive 
                          ? "bg-emerald-950 text-emerald-400 border-emerald-500/40" 
                          : "bg-zinc-950 text-zinc-500 border-zinc-850"
                      }`}
                    >
                      {isOutlineActive ? "ACTIVE" : "DISABLED"}
                    </button>
                  </div>
                  
                  {/* Preset Colors toolbar */}
                  <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-none select-none">
                    {[
                      { hex: "#ffffff", name: "White" },
                      { hex: "#fbbf24", name: "Gold" },
                      { hex: "#f472b6", name: "Candy" },
                      { hex: "#a78bfa", name: "Cosmo" },
                      { hex: "#22d3ee", name: "Neon" }
                    ].map((c) => (
                      <button
                        key={c.hex}
                        onClick={() => {
                          setOutlineColor(c.hex);
                          setIsOutlineActive(true);
                        }}
                        className={`text-[8.5px] font-bold px-1.5 py-1 rounded-md transition border cursor-pointer select-none flex items-center gap-1 ${
                          outlineColor === c.hex && isOutlineActive
                            ? "bg-zinc-950 border-amber-500 text-amber-500"
                            : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:border-zinc-700"
                        }`}
                        title={c.name}
                      >
                        <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: c.hex }} />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>

                  {/* Ambient Decoration */}
                  <div className="flex flex-col gap-0.5 mt-0.5">
                    <span className="text-[8px] text-zinc-500 font-mono tracking-wider font-bold uppercase font-mono">Sticker Orbits Decor</span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {([
                        { key: "none", val: "🚫" },
                        { key: "sparkles", val: "✨" },
                        { key: "hearts", val: "💖" },
                        { key: "fire", val: "🔥" },
                        { key: "ghost", val: "💀" }
                      ] as const).map((dec) => (
                        <button
                          key={dec.key}
                          onClick={() => setAmbientDecoration(dec.key)}
                          className={`py-0.5 rounded-lg text-xs transition cursor-pointer border select-none ${
                            ambientDecoration === dec.key
                              ? "bg-amber-500/10 border-amber-500/40 text-amber-400"
                              : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:border-zinc-800"
                          }`}
                          title={`Style: ${dec.key}`}
                        >
                          {dec.val}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Explicit Send Tinkering Sticker Button inside Lab Mode Panel */}
              <div className="border-t border-zinc-900 pt-3 mt-1 flex gap-2">
                <button
                  onClick={() => {
                    if (kitchenCombinedUrl) {
                      onSelectEmoji(kitchenCombinedUrl, true);
                      setKitchenSlotA(null);
                      setKitchenSlotB(null);
                      setKitchenFocusedSlot("A");
                      setKitchenCombinedUrl(null);
                      onClose();
                    }
                  }}
                  disabled={!kitchenCombinedUrl}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-black cursor-pointer shadow-lg active:scale-95 ${
                    kitchenCombinedUrl
                      ? "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-350 hover:to-amber-450 text-black border-transparent"
                      : "bg-zinc-950 text-zinc-650 cursor-not-allowed border border-zinc-850 opacity-40"
                  }`}
                >
                  <Send className="w-3.5 h-3.5 text-black stroke-[3]" />
                  <span>SEND TINKERING STICKER</span>
                </button>
              </div>

            </div>
          )}

          {/* Quick-select Chef Ingredients suggested row */}
          <div className="flex flex-col gap-1 z-10">
            <div className="flex justify-between items-center text-[8.5px] text-zinc-500 font-mono tracking-wider uppercase select-none">
              <span>Chef's Compatible Starters</span>
              <span className="animate-pulse">Swipe Row ➔</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none select-none">
              {["🙏🏻", "🫠", "🤠", "🤡", "😈", "👽", "🤖", "👻", "💀", "💩", "😭", "😍", "😡", "🥶", "🐱", "🐶", "🎈", "❤️", "🎂", "🍕", "🍍", "☕", "🍺", "🕷️", "👑", "🥑", "🐸", "🐷", "🪰"].map((el, index) => (
                <button
                  key={index}
                  onClick={() => {
                    if (kitchenFocusedSlot === "A") {
                      setKitchenSlotA(el);
                      setKitchenFocusedSlot("B");
                    } else {
                      setKitchenSlotB(el);
                    }
                  }}
                  className={`text-base shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 hover:bg-zinc-850 active:scale-95 cursor-pointer select-none ${
                    kitchenSlotA === el || kitchenSlotB === el ? "border-amber-500 bg-amber-500/10 scale-105" : ""
                  }`}
                >
                  {el}
                </button>
              ))}
            </div>
            <div className="text-[8.5px] text-zinc-500 text-center font-mono mt-1 select-none">
              💡 <span className="text-zinc-400 font-sans">You can tap <b>ANY</b> emoji in the categories below to load &amp; combine them!</span>
            </div>
          </div>

          {/* Action Row */}
          {kitchenSlotA && kitchenSlotB ? (
            <div className="flex gap-1.5 z-10 mt-1">
              <button
                onClick={() => {
                  if (kitchenCombinedUrl) {
                    onSelectEmoji(kitchenCombinedUrl, true);
                    setKitchenSlotA(null);
                    setKitchenSlotB(null);
                    setKitchenFocusedSlot("A");
                    setKitchenCombinedUrl(null);
                    onClose();
                  }
                }}
                disabled={!kitchenCombinedUrl}
                className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-black cursor-pointer shadow-lg ${
                  kitchenCombinedUrl
                    ? "bg-amber-500 hover:bg-amber-400 active:scale-98 font-bold"
                    : "bg-zinc-850 text-zinc-500 cursor-not-allowed opacity-50"
                }`}
              >
                {kitchenCombinedUrl ? (
                  (labModeActive || useLocalFallback) ? (
                    <>
                      <Send className="w-4 h-4 text-black stroke-[3]" /> SEND TINKER STICKER
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-black stroke-[3]" /> STAMP STICKER
                    </>
                  )
                ) : (
                  "MIXING STICKER..."
                )}
              </button>

              <button
                onClick={handleCopyKitchenImage}
                disabled={!kitchenCombinedUrl}
                className={`px-3.5 py-2 rounded-xl text-zinc-350 hover:text-white bg-zinc-900 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer select-none transition-all ${
                  !kitchenCombinedUrl ? "opacity-50 cursor-not-allowed" : "active:scale-95"
                }`}
                title="Copy high-res image to clipboard"
              >
                {copiedKitchen ? (
                  <span className="text-amber-500 font-bold font-mono text-[10px]">COPIED!</span>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-zinc-400" /> Copy
                  </>
                )}
              </button>

              <button
                onClick={handleDownloadKitchenImage}
                disabled={!kitchenCombinedUrl}
                className={`px-3 py-2 rounded-xl text-zinc-350 hover:text-white bg-zinc-900 border border-zinc-800 hover:border-zinc-700 flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer select-none transition-all ${
                  !kitchenCombinedUrl ? "opacity-50 cursor-not-allowed" : "active:scale-95"
                }`}
                title="Download PNG to device"
              >
                <Download className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            </div>
          ) : (
            <div className="text-zinc-[550] text-[10px] text-center font-mono py-1.5 select-none flex items-center justify-center gap-1 bg-zinc-900/10 rounded-xl border border-dashed border-zinc-900 z-10">
              <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
              Tap slot boxes or emoji grid below to cook combinations!
            </div>
          )}
        </div>
      )}

      {/* Top Header Category Logos Bar & ★Emoji★ Label (ONLY visible in Emoji mode) */}
      {activeMode === "emoji" && (
        <div className="flex items-center justify-between gap-1 mb-2 pb-2 border-b border-zinc-800/80 shrink-0 select-none">
          {/* Horizontal Category Logos */}
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5 flex-1 min-w-0 pr-1">
            {[
              { id: "recent", label: "Recent", logo: "🕒" },
              { id: "emoji_people", label: "Emoji & People", logo: "😊" },
              { id: "animals", label: "Animals", logo: "🐱" },
              { id: "nature", label: "Nature", logo: "🌵" },
              { id: "food_drink", label: "Food & Drink", logo: "🍎" },
              { id: "activity", label: "Activity", logo: "⚽" },
              { id: "travel_place", label: "Travel & Place", logo: "🚗" },
              { id: "object", label: "Object", logo: "💡" },
              { id: "symbol", label: "Symbol", logo: "🔣" },
              { id: "flag", label: "Flag", logo: "🏳️" }
            ].map((cat) => {
              const isAct = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id as EmojiCategory);
                    const el = document.getElementById(`sec-${cat.id}`);
                    if (el && emojiGridRef.current) {
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-base transition-all shrink-0 cursor-pointer ${
                    isAct
                      ? "bg-zinc-800 text-white scale-110 ring-1 ring-amber-500/60 shadow-md"
                      : "opacity-60 hover:opacity-100 hover:bg-zinc-850 text-zinc-300"
                  }`}
                  title={cat.label}
                >
                  {cat.logo}
                </button>
              );
            })}
          </div>

          {/* Right Label & Settings Button */}
          <div className="flex items-center gap-2 shrink-0 pl-1.5 border-l border-zinc-800/80">
            <span className="italic font-serif text-amber-400 font-bold text-xs tracking-wider select-none">
              ★Emoji★
            </span>
            <button
              onClick={() => setShowAdvancedSettings((prev) => !prev)}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                showAdvancedSettings ? "bg-amber-500 text-black font-bold shadow-md ring-2 ring-amber-400/50" : "hover:bg-zinc-800 text-zinc-400 hover:text-white"
              }`}
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Emoji Kitchen Toggle Button Drawer - appears when Settings button is tapped in Emoji mode! */}
      {activeMode === "emoji" && showAdvancedSettings && (
        <div className="flex items-center justify-between bg-zinc-950 px-3.5 py-2.5 rounded-xl border border-amber-500/30 mb-2.5 animate-scale-up font-sans shrink-0 shadow-xl relative overflow-hidden">
          <div className="flex items-center gap-2.5 z-10">
            <ChefHat className={`w-4.5 h-4.5 ${isKitchenActive ? "text-amber-500 animate-bounce" : "text-zinc-400"}`} />
            <div className="flex flex-col text-left">
              <span className="text-xs font-extrabold text-zinc-100 flex items-center gap-1">
                Emoji Kitchen
                <span className="text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 rounded font-mono font-normal uppercase">Pro</span>
              </span>
              <span className="text-[8.5px] text-zinc-400 font-mono">Gboard Style Mix & Fusion Lab</span>
            </div>
          </div>
          <button
            onClick={toggleKitchenActive}
            className={`px-3.5 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer shadow-md z-10 font-mono uppercase tracking-wider ${
              isKitchenActive
                ? "bg-amber-500 text-black hover:bg-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700 hover:text-white border border-zinc-700/60"
            }`}
          >
            {isKitchenActive ? "KITCHEN ON" : "EMOJI KITCHEN"}
          </button>
        </div>
      )}

      {/* Toast Notification Banner for locked features */}
      {lockedToast && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-black font-bold text-xs px-4 py-1.5 rounded-full shadow-2xl flex items-center gap-2 animate-bounce select-none pointer-events-none border border-amber-400">
          <Lock className="w-3.5 h-3.5" />
          <span>{lockedToast}</span>
        </div>
      )}

      {/* Emojis Grid / Draw Canvas view based on activeMode */}
      <div className="flex-1 relative min-h-0 flex flex-col">
        {activeMode === "draw" ? (
          <div className={`w-full flex-1 animate-fade-in flex flex-col h-full min-h-0 overflow-hidden ${isSidebar ? "border-2 border-amber-500 rounded-xl bg-[#0b111b] p-0.5 my-2 shadow-[0_0_20px_rgba(245,158,11,0.12)]" : "p-0"}`}>
            <DrawingCanvas
              ref={drawingCanvasRef}
              initialStrokes={initialEditingStrokes}
              onSendDrawing={(dataUrl, strokes, drawnWidth, drawnHeight, initialStrokeCount) => {
                if (onSendDrawing) {
                  onSendDrawing(dataUrl, strokes, drawnWidth, drawnHeight, initialStrokeCount);
                }
              }}
              onDrawingStateChange={(isDrawing) => setIsDrawingInCanvas(isDrawing)}
              onCanvasUpdate={onDrawingCanvasUpdate}
            />
          </div>
        ) : (
          <>
            <div
              ref={emojiGridRef}
              onScroll={(e) => {
                const scrollTop = e.currentTarget.scrollTop;
                const delta = scrollTop - lastScrollTop;
                if (delta > 8 && scrollTop > 25) {
                  setIsScrollingDown(true);
                } else if (delta < -8 || scrollTop <= 10) {
                  setIsScrollingDown(false);
                }
                setLastScrollTop(scrollTop);

                const catList: { id: EmojiCategory; label: string; logo: string }[] = [
                  { id: "recent", label: "Recent", logo: "🕒" },
                  { id: "emoji_people", label: "Emoji & People", logo: "😊" },
                  { id: "animals", label: "Animals", logo: "🐱" },
                  { id: "nature", label: "Nature", logo: "🌵" },
                  { id: "food_drink", label: "Food & Drink", logo: "🍎" },
                  { id: "activity", label: "Activity", logo: "⚽" },
                  { id: "travel_place", label: "Travel & Place", logo: "🚗" },
                  { id: "object", label: "Object", logo: "💡" },
                  { id: "symbol", label: "Symbol", logo: "🔣" },
                  { id: "flag", label: "Flag", logo: "🏳️" }
                ];

                for (const cat of catList) {
                  const el = document.getElementById(`sec-${cat.id}`);
                  if (el) {
                    const rect = el.getBoundingClientRect();
                    const parentRect = e.currentTarget.getBoundingClientRect();
                    if (rect.top <= parentRect.top + 80 && rect.bottom >= parentRect.top) {
                      setActiveCategory(cat.id);
                      break;
                    }
                  }
                }
              }}
              className="flex-1 overflow-y-auto pr-1 pb-16 space-y-4 scrollbar-thin"
            >
              {[
                { id: "recent", label: "Recent", logo: "🕒" },
                { id: "emoji_people", label: "Emoji & People", logo: "😊" },
                { id: "animals", label: "Animals", logo: "🐱" },
                { id: "nature", label: "Nature", logo: "🌵" },
                { id: "food_drink", label: "Food & Drink", logo: "🍎" },
                { id: "activity", label: "Activity", logo: "⚽" },
                { id: "travel_place", label: "Travel & Place", logo: "🚗" },
                { id: "object", label: "Object", logo: "💡" },
                { id: "symbol", label: "Symbol", logo: "🔣" },
                { id: "flag", label: "Flag", logo: "🏳️" }
              ].map((cat) => {
                const rawCategoryEmojis = cat.id === "recent"
                  ? recentEmojis
                  : Array.from(new Set(EMOJI_CATEGORIES[cat.id as keyof typeof EMOJI_CATEGORIES] || []));
                const categoryEmojis = rawCategoryEmojis.filter(
                  (em) =>
                    em &&
                    !/^[a-zA-Z0-9\s,.!?;:'"()#\-+*=<>_@$%^&~`[\]{}|\\/]+$/.test(em) &&
                    !em.includes("ctrl")
                );

                if (cat.id === "recent" && categoryEmojis.length === 0) return null;

                return (
                  <div key={cat.id} id={`sec-${cat.id}`} className="scroll-mt-2">
                    {/* Category Section Header */}
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2 px-1 sticky top-0 bg-zinc-900/95 backdrop-blur-sm py-1.5 z-10 border-b border-zinc-800/40">
                      <span className="text-sm">{cat.logo}</span>
                      <span>{cat.label}</span>
                    </div>

                    {/* Emojis Grid */}
                    <div className="grid grid-cols-7 sm:grid-cols-8 gap-1.5">
                      {categoryEmojis.map((emoji, idx) => (
                        <EmojiGridButton
                          key={`${cat.id}-${idx}-${emoji}`}
                          emoji={emoji}
                          isRecent={cat.id === "recent"}
                          isKitchenActive={isKitchenActive}
                          isSlotA={kitchenSlotA === emoji}
                          isSlotB={kitchenSlotB === emoji}
                          onTap={handleEmojiTap}
                          onLongPressRecent={(em, rect) => {
                            setRecentActionMenu({ emoji: em, rect });
                          }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Floating Scroll Up/Down System Buttons */}
            <div className="absolute right-0.5 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-40 select-none">
              <button
                onMouseDown={() => startScrolling("up")}
                onMouseUp={stopScrolling}
                onMouseLeave={stopScrolling}
                onTouchStart={(e) => { e.preventDefault(); startScrolling("up"); }}
                onTouchEnd={(e) => { e.preventDefault(); stopScrolling(); }}
                onClick={(e) => { e.preventDefault(); scrollGrid("up"); }}
                className="w-7 h-7 rounded-full bg-zinc-950/95 hover:bg-amber-500 hover:text-black text-amber-500 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] border border-zinc-800 hover:border-amber-400/50 transition-all duration-150 cursor-pointer active:scale-90"
                title="Scroll Up"
              >
                <ChevronUp className="w-4.5 h-4.5 stroke-[2.5]" />
              </button>
              <button
                onMouseDown={() => startScrolling("down")}
                onMouseUp={stopScrolling}
                onMouseLeave={stopScrolling}
                onTouchStart={(e) => { e.preventDefault(); startScrolling("down"); }}
                onTouchEnd={(e) => { e.preventDefault(); stopScrolling(); }}
                onClick={(e) => { e.preventDefault(); scrollGrid("down"); }}
                className="w-7 h-7 rounded-full bg-zinc-950/95 hover:bg-amber-500 hover:text-black text-amber-500 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.5)] border border-zinc-800 hover:border-amber-400/50 transition-all duration-150 cursor-pointer active:scale-90"
                title="Scroll Down"
              >
                <ChevronDown className="w-4.5 h-4.5 stroke-[2.5]" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Floating Bottom Mode Switcher Bar: [ Emoji ] [ Draw ] [ 🔒 Animated Emoji ] (Mobile / Bottom layout only) */}
      {!isSidebar && (
        <div className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 transform ${
          isScrollingDown || isDrawingInCanvas ? "translate-y-16 opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
        }`}>
          {renderModeSwitcher()}
        </div>
      )}

      {/* Floating Backspace Logo Button (ONLY in Emoji mode) */}
      {onBackspace && activeMode === "emoji" && (
        <button
          onClick={onBackspace}
          className={`absolute bottom-3 right-3 z-40 bg-zinc-950/90 hover:bg-zinc-850 active:scale-90 text-zinc-200 border border-zinc-800 hover:border-amber-500/50 rounded-xl w-10 h-9 flex items-center justify-center shadow-xl transition-all duration-300 cursor-pointer ${
            isScrollingDown ? "translate-y-16 opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
          }`}
          title="Backspace text"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
            <line x1="18" y1="9" x2="12" y2="15" />
            <line x1="12" y1="9" x2="18" y2="15" />
          </svg>
        </button>
      )}

      {/* Floating Action Popover / Slide when Long-Pressing Recent Emoji */}
      {recentActionMenu && (() => {
        const containerRect = containerRef.current?.getBoundingClientRect();
        const targetRect = recentActionMenu.rect;

        const containerLeft = containerRect ? containerRect.left : 0;
        const containerTop = containerRect ? containerRect.top : 0;
        const containerWidth = containerRect ? containerRect.width : 360;

        const targetCenterX = targetRect.left - containerLeft + targetRect.width / 2;
        const menuWidth = 200;
        const clampedLeft = Math.max(menuWidth / 2 + 10, Math.min(containerWidth - menuWidth / 2 - 10, targetCenterX));

        const spaceAbove = targetRect.top - containerTop;
        const showBelow = spaceAbove < 135;
        const top = showBelow
          ? targetRect.bottom - containerTop + 8
          : targetRect.top - containerTop - 8;

        const arrowOffset = Math.max(-menuWidth / 2 + 16, Math.min(menuWidth / 2 - 16, targetCenterX - clampedLeft));

        return (
          <>
            {/* Backdrop to dismiss on tapping outside */}
            <div
              className="absolute inset-0 z-50 bg-black/30 backdrop-blur-[1px] transition-opacity cursor-pointer"
              onClick={() => setRecentActionMenu(null)}
            />

            {/* Slide / Popover Above Emoji */}
            <div
              style={{
                left: `${clampedLeft}px`,
                top: `${top}px`,
                transform: showBelow ? "translateX(-50%)" : "translateX(-50%) translateY(-100%)",
              }}
              className="absolute z-50 w-[200px] bg-[#1a1e26] border border-zinc-700/70 rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.9)] p-1.5 flex flex-col gap-0.5 animate-scale-up select-none"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Option 1: Copy Emoji */}
              <button
                onClick={() => handleCopyRecentEmoji(recentActionMenu.emoji)}
                className="flex items-center gap-3 w-full px-3 py-2 text-left rounded-xl hover:bg-zinc-800/90 active:bg-zinc-700/90 transition-colors cursor-pointer group"
              >
                {copiedRecentToast ? (
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 stroke-[2.5]" />
                ) : (
                  <Copy className="w-4 h-4 text-zinc-300 group-hover:text-amber-400 shrink-0" />
                )}
                <span className="text-xs text-zinc-200 group-hover:text-white font-medium">
                  {copiedRecentToast ? "Copied!" : "Copy emoji"}
                </span>
              </button>

              {/* Option 2: Remove from Recent */}
              <button
                onClick={() => handleRemoveFromRecent(recentActionMenu.emoji)}
                className="flex items-center gap-3 w-full px-3 py-2 text-left rounded-xl hover:bg-zinc-800/90 active:bg-zinc-700/90 transition-colors cursor-pointer group"
              >
                <XCircle className="w-4 h-4 text-zinc-300 group-hover:text-red-400 shrink-0" />
                <span className="text-xs text-zinc-200 group-hover:text-white font-medium">
                  Remove from Recent
                </span>
              </button>

              {/* Subtle Divider */}
              <div className="border-t border-zinc-800/90 my-0.5" />

              {/* Bottom Target Emoji Prompt */}
              <div className="px-3 py-1.5 text-center text-xs text-zinc-300 font-medium flex items-center justify-center gap-1.5">
                <span>Emoji</span>
                <span className="text-base leading-none inline-block transform hover:scale-125 transition-transform">
                  '{recentActionMenu.emoji}'
                </span>
                <span>from recents?</span>
              </div>

              {/* Arrow Indicator Tail */}
              <div
                style={{ left: `calc(50% + ${arrowOffset}px)` }}
                className={`absolute w-3 h-3 bg-[#1a1e26] border-zinc-700/70 transform -translate-x-1/2 rotate-45 pointer-events-none ${
                  showBelow
                    ? "-top-1.5 border-l border-t"
                    : "-bottom-1.5 border-r border-b"
                }`}
              />
            </div>
          </>
        );
      })()}

      {/* Invisible Canvas used to assemble custom fused emoji sticker */}
      <canvas
        ref={canvasRef}
        width={256}
        height={256}
        className="hidden"
      />
    </div>
  );
}
