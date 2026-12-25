import React, { useState, useEffect, useRef } from "react";
import { isSingleEmoji } from "../utils/emoji";
import { AmbulanceSideAnimatedEmoji } from "./AmbulanceSideAnimatedEmoji";
import { FireEngineSideAnimatedEmoji } from "./FireEngineSideAnimatedEmoji";
import { AutomobileSideAnimatedEmoji } from "./AutomobileSideAnimatedEmoji";
import { TaxiSideAnimatedEmoji } from "./TaxiSideAnimatedEmoji";
import { SuvSideAnimatedEmoji } from "./SuvSideAnimatedEmoji";
import { BusSideAnimatedEmoji } from "./BusSideAnimatedEmoji";
import { RacingCarSideAnimatedEmoji } from "./RacingCarSideAnimatedEmoji";
import { MinibusSideAnimatedEmoji } from "./MinibusSideAnimatedEmoji";
import { PickupTruckSideAnimatedEmoji } from "./PickupTruckSideAnimatedEmoji";
import { DeliveryTruckSideAnimatedEmoji } from "./DeliveryTruckSideAnimatedEmoji";
import { ArticulatedLorrySideAnimatedEmoji } from "./ArticulatedLorrySideAnimatedEmoji";
import { TractorSideAnimatedEmoji } from "./TractorSideAnimatedEmoji";
import { SteamLocomotiveSideAnimatedEmoji } from "./SteamLocomotiveSideAnimatedEmoji";
import { TrainAnimatedEmoji } from "./TrainAnimatedEmoji";
import { MetroAnimatedEmoji } from "./MetroAnimatedEmoji";
import { TramAnimatedEmoji } from "./TramAnimatedEmoji";
import { TramCarSideAnimatedEmoji } from "./TramCarSideAnimatedEmoji";
import { RailwayCarSideAnimatedEmoji } from "./RailwayCarSideAnimatedEmoji";
import { MonorailSideAnimatedEmoji } from "./MonorailSideAnimatedEmoji";
import { BulletTrainSideAnimatedEmoji } from "./BulletTrainSideAnimatedEmoji";
import { LightRailSideAnimatedEmoji } from "./LightRailSideAnimatedEmoji";
import { VandeBharatSideAnimatedEmoji } from "./VandeBharatSideAnimatedEmoji";
import { TrolleybusSideAnimatedEmoji } from "./TrolleybusSideAnimatedEmoji";
import { OncomingBusAnimatedEmoji } from "./OncomingBusAnimatedEmoji";
import { OncomingAutomobileAnimatedEmoji } from "./OncomingAutomobileAnimatedEmoji";
import { OncomingTaxiAnimatedEmoji } from "./OncomingTaxiAnimatedEmoji";
import { PoliceCarSideAnimatedEmoji } from "./PoliceCarSideAnimatedEmoji";
import { OncomingPoliceCarAnimatedEmoji } from "./OncomingPoliceCarAnimatedEmoji";
import { EmergencyBeaconAnimatedEmoji } from "./EmergencyBeaconAnimatedEmoji";
import { StationAnimatedEmoji } from "./StationAnimatedEmoji";
import { ScooterSideAnimatedEmoji } from "./ScooterSideAnimatedEmoji";
import { AutoRickshawSideAnimatedEmoji } from "./AutoRickshawSideAnimatedEmoji";
import { MotorcycleSideAnimatedEmoji } from "./MotorcycleSideAnimatedEmoji";
import { BicycleSideAnimatedEmoji } from "./BicycleSideAnimatedEmoji";
import { KickScooterSideAnimatedEmoji } from "./KickScooterSideAnimatedEmoji";
import { AerialTramwaySideAnimatedEmoji } from "./AerialTramwaySideAnimatedEmoji";
import { MountainCablewaySideAnimatedEmoji } from "./MountainCablewaySideAnimatedEmoji";
import { SuspensionRailwaySideAnimatedEmoji } from "./SuspensionRailwaySideAnimatedEmoji";
import { RocketAnimatedEmoji } from "./RocketAnimatedEmoji";
import { AirplaneAnimatedEmoji } from "./AirplaneAnimatedEmoji";
import { AirplaneLandingAnimatedEmoji } from "./AirplaneLandingAnimatedEmoji";
import { AirplaneDepartureAnimatedEmoji } from "./AirplaneDepartureAnimatedEmoji";
import { SmallAirplaneAnimatedEmoji } from "./SmallAirplaneAnimatedEmoji";
import { HelicopterAnimatedEmoji } from "./HelicopterAnimatedEmoji";
import { SailboatAnimatedEmoji } from "./SailboatAnimatedEmoji";
import { SpeedboatAnimatedEmoji } from "./SpeedboatAnimatedEmoji";
import { MotorBoatAnimatedEmoji } from "./MotorBoatAnimatedEmoji";
import { PassengerShipAnimatedEmoji } from "./PassengerShipAnimatedEmoji";
import { ShipAnimatedEmoji } from "./ShipAnimatedEmoji";

export { isSingleEmoji };

interface TelegramAnimatedEmojiProps {
  emoji: string;
  messageId: string;
  groupSessionId?: string | null;
  lastTappedAt?: number;
  lastTappedByClientId?: string;
  autoPlay?: boolean;
  members?: { [id: string]: any };
  currentUserId?: string;
  groupStateServerTime?: number;
  customNames?: { [id: string]: string };
  onMotionStateChange?: (active: boolean) => void;
  onOpenContext?: () => void;
}

// Unique per-tab client identifier so the originating tab never double-triggers
// its own tap when the next poll returns the server's updated lastTappedAt.
const TAB_TAP_CLIENT_ID = (() => {
  if (typeof window === "undefined") return "server";
  const key = "pg_chat_tapClientId";
  try {
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = `tab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return `tab_${Math.random().toString(36).slice(2, 10)}`;
  }
})();

export default function TelegramAnimatedEmoji({
  emoji,
  messageId,
  groupSessionId,
  lastTappedAt,
  lastTappedByClientId,
  autoPlay = false,
  onMotionStateChange,
  onOpenContext,
}: TelegramAnimatedEmojiProps) {
  const [tapTrigger, setTapTrigger] = useState(0);
  const lastSeenRemoteTapRef = useRef<number>(lastTappedAt || 0);
  const lastLocalTapMsRef = useRef<number>(0);
  const autoPlayedRef = useRef<boolean>(false);
  const motionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onMotionStateChangeRef = useRef(onMotionStateChange);
  onMotionStateChangeRef.current = onMotionStateChange;

  const normalizedEmoji = emoji
    .replace(/[\uFE00-\uFE0F]/g, "")
    .replace(/\u200D/g, "")
    .trim();

  // Check if it's any of the animated vehicle or emergency emojis
  const isAmbulance = normalizedEmoji === "🚑" || emoji.includes("🚑");
  const isFireEngine = normalizedEmoji === "🚒" || emoji.includes("🚒");
  const isAutomobile = normalizedEmoji === "🚗" || emoji.includes("🚗");
  const isTaxi = normalizedEmoji === "🚕" || emoji.includes("🚕");
  const isSuv = normalizedEmoji === "🚙" || emoji.includes("🚙");
  const isBus = normalizedEmoji === "🚌" || emoji.includes("🚌");
  const isRacingCar = normalizedEmoji === "🏎" || emoji.includes("🏎") || emoji.includes("🏎️");
  const isMinibus = normalizedEmoji === "🚐" || emoji.includes("🚐");
  const isPickupTruck = normalizedEmoji === "🛻" || emoji.includes("🛻");
  const isDeliveryTruck = normalizedEmoji === "🚚" || emoji.includes("🚚");
  const isArticulatedLorry = normalizedEmoji === "🚛" || emoji.includes("🚛");
  const isTractor = normalizedEmoji === "🚜" || emoji.includes("🚜");
  const isSteamLocomotive = normalizedEmoji === "🚂" || emoji.includes("🚂");
  const isTrain = normalizedEmoji === "🚆" || emoji.includes("🚆");
  const isMetro = normalizedEmoji === "🚇" || emoji.includes("🚇");
  const isTram = normalizedEmoji === "🚊" || emoji.includes("🚊");
  const isTramCar = normalizedEmoji === "🚋" || emoji.includes("🚋");
  const isRailwayCar = normalizedEmoji === "🚃" || emoji.includes("🚃");
  const isMonorail = normalizedEmoji === "🚝" || emoji.includes("🚝");
  const isBulletTrain = normalizedEmoji === "🚅" || emoji.includes("🚅");
  const isLightRail = normalizedEmoji === "🚈" || emoji.includes("🚈");
  const isHighSpeedTrain = normalizedEmoji === "🚄" || emoji.includes("🚄");
  const isTrolleybus = normalizedEmoji === "🚎" || emoji.includes("🚎");
  const isOncomingBus = normalizedEmoji === "🚍" || emoji.includes("🚍");
  const isOncomingAutomobile = normalizedEmoji === "🚘" || emoji.includes("🚘");
  const isOncomingTaxi = normalizedEmoji === "🚖" || emoji.includes("🚖");
  const isPoliceCarSide = normalizedEmoji === "🚓" || emoji.includes("🚓");
  const isOncomingPoliceCar = normalizedEmoji === "🚔" || emoji.includes("🚔");
  const isEmergencyBeacon = normalizedEmoji === "🚨" || emoji.includes("🚨");
  const isStation = normalizedEmoji === "🚉" || emoji.includes("🚉");
  const isScooter = normalizedEmoji === "🛵" || emoji.includes("🛵");
  const isAutoRickshaw = normalizedEmoji === "🛺" || emoji.includes("🛺");
  const isMotorcycle = normalizedEmoji === "🏍" || emoji.includes("🏍");
  const isBicycle = normalizedEmoji === "🚲" || emoji.includes("🚲");
  const isKickScooter = normalizedEmoji === "🛴" || emoji.includes("🛴");
  const isAerialTramway = normalizedEmoji === "🚡" || emoji.includes("🚡");
  const isMountainCableway = normalizedEmoji === "🚠" || emoji.includes("🚠");
  const isSuspensionRailway = normalizedEmoji === "🚟" || emoji.includes("🚟");
  const isRocket = normalizedEmoji === "🚀" || emoji.includes("🚀");
  const isAirplane =
    normalizedEmoji === "✈️" ||
    normalizedEmoji === "✈" ||
    emoji.includes("✈️") ||
    emoji.includes("✈");
  const isAirplaneLanding = normalizedEmoji === "🛬" || emoji.includes("🛬");
  const isAirplaneDeparture = normalizedEmoji === "🛫" || emoji.includes("🛫");
  const isSmallAirplane =
    normalizedEmoji === "🛩" ||
    normalizedEmoji === "🛩️" ||
    emoji.includes("🛩") ||
    emoji.includes("🛩️");
  const isHelicopter =
    normalizedEmoji === "🚁" ||
    normalizedEmoji === "🚁️" ||
    emoji.includes("🚁");
  const isSailboat =
    normalizedEmoji === "⛵" ||
    normalizedEmoji === "⛵️" ||
    emoji.includes("⛵");
  const isSpeedboat =
    normalizedEmoji === "🚤" ||
    normalizedEmoji === "🚤️" ||
    emoji.includes("🚤");
  const isMotorBoat =
    normalizedEmoji === "🛥" ||
    normalizedEmoji === "🛥️" ||
    emoji.includes("🛥");
  const isPassengerShip =
    normalizedEmoji === "🛳" ||
    normalizedEmoji === "🛳️" ||
    emoji.includes("🛳");
  const isShip =
    normalizedEmoji === "🚢" ||
    normalizedEmoji === "🚢️" ||
    emoji.includes("🚢");

  const isVehicleAnimated =
    isAmbulance ||
    isFireEngine ||
    isAutomobile ||
    isTaxi ||
    isSuv ||
    isBus ||
    isRacingCar ||
    isMinibus ||
    isPickupTruck ||
    isDeliveryTruck ||
    isArticulatedLorry ||
    isTractor ||
    isSteamLocomotive ||
    isTrain ||
    isMetro ||
    isTram ||
    isTramCar ||
    isRailwayCar ||
    isMonorail ||
    isBulletTrain ||
    isLightRail ||
    isHighSpeedTrain ||
    isTrolleybus ||
    isOncomingBus ||
    isOncomingAutomobile ||
    isOncomingTaxi ||
    isPoliceCarSide ||
    isOncomingPoliceCar ||
    isEmergencyBeacon ||
    isStation ||
    isScooter ||
    isAutoRickshaw ||
    isMotorcycle ||
    isBicycle ||
    isKickScooter ||
    isAerialTramway ||
    isMountainCableway ||
    isSuspensionRailway ||
    isRocket ||
    isAirplane ||
    isAirplaneLanding ||
    isAirplaneDeparture ||
    isSmallAirplane ||
    isHelicopter ||
    isSailboat ||
    isSpeedboat ||
    isMotorBoat ||
    isPassengerShip ||
    isShip;

  // Map each emoji type to its complete animation duration (ms) to lock taps until completion
  const getAnimationDurationMs = (): number => {
    if (isAmbulance) return 4500;
    if (isFireEngine) return 4500;
    if (isAutomobile) return 5500;
    if (isTaxi) return 5500;
    if (isSuv) return 5500;
    if (isBus) return 5500;
    if (isRacingCar) return 5400;
    if (isMinibus) return 5500;
    if (isPickupTruck) return 5500;
    if (isDeliveryTruck) return 5500;
    if (isArticulatedLorry) return 5500;
    if (isTractor) return 5500;
    if (isSteamLocomotive) return 5500;
    if (isTrain) return 2500;
    if (isMetro) return 2500;
    if (isTram) return 2500;
    if (isTramCar) return 5700;
    if (isRailwayCar) return 5700;
    if (isMonorail) return 5700;
    if (isBulletTrain) return 5700;
    if (isLightRail) return 5700;
    if (isHighSpeedTrain) return 5700;
    if (isTrolleybus) return 5600;
    if (isOncomingBus) return 2400;
    if (isOncomingAutomobile) return 2400;
    if (isOncomingTaxi) return 2400;
    if (isPoliceCarSide) return 4500;
    if (isOncomingPoliceCar) return 4400;
    if (isEmergencyBeacon) return 4500;
    if (isStation) return 2800;
    if (isScooter) return 9400;
    if (isAutoRickshaw) return 9400;
    if (isMotorcycle) return 9400;
    if (isBicycle) return 9400;
    if (isKickScooter) return 9400;
    if (isAerialTramway) return 7500;
    if (isMountainCableway) return 7500;
    if (isSuspensionRailway) return 7500;
    if (isRocket) return 8800;
    if (isAirplane) return 8800;
    if (isAirplaneLanding) return 8200;
    if (isAirplaneDeparture) return 8200;
    if (isSmallAirplane) return 7600;
    if (isHelicopter) return 8000;
    if (isSailboat) return 8000;
    if (isSpeedboat) return 7800;
    if (isMotorBoat) return 8000;
    if (isPassengerShip) return 8200;
    if (isShip) return 8200;
    return 1000;
  };

  const animationDurationMs = getAnimationDurationMs();

  const triggerMotionLifecycle = () => {
    if (motionTimerRef.current) clearTimeout(motionTimerRef.current);
    onMotionStateChangeRef.current?.(true);
    motionTimerRef.current = setTimeout(() => {
      onMotionStateChangeRef.current?.(false);
    }, animationDurationMs);
  };

  useEffect(() => {
    return () => {
      if (motionTimerRef.current) clearTimeout(motionTimerRef.current);
      onMotionStateChangeRef.current?.(false);
    };
  }, []);

  // Auto-play once when a brand-new single animated emoji message arrives (never for old history)
  useEffect(() => {
    if (!isVehicleAnimated || !autoPlay || autoPlayedRef.current) return;
    autoPlayedRef.current = true;
    lastLocalTapMsRef.current = Date.now();
    setTapTrigger((prev) => prev + 1);
    triggerMotionLifecycle();
  }, [autoPlay, isVehicleAnimated]);

  // Sync animation when a remote peer (or another tab) taps the emoji
  useEffect(() => {
    if (!lastTappedAt) return;
    if (lastTappedAt > lastSeenRemoteTapRef.current) {
      lastSeenRemoteTapRef.current = lastTappedAt;
      // Ignore our own tap echoing back from the server poll to prevent mid-animation restarts
      if (lastTappedByClientId && lastTappedByClientId === TAB_TAP_CLIENT_ID) {
        return;
      }
      if (isVehicleAnimated) {
        lastLocalTapMsRef.current = Date.now();
        setTapTrigger((prev) => prev + 1);
        triggerMotionLifecycle();
      }
    }
  }, [lastTappedAt, lastTappedByClientId, isVehicleAnimated]);

  const handleSpecialEmojiTap = () => {
    const now = Date.now();
    // Ignore any subsequent taps while the animation is currently active/running (uses local clock)
    if (now - lastLocalTapMsRef.current < animationDurationMs) {
      return;
    }

    lastLocalTapMsRef.current = now;
    setTapTrigger((prev) => prev + 1);
    triggerMotionLifecycle();

    // Broadcast tap event to other peers in session
    if (groupSessionId) {
      fetch("/api/group/message/tap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupSessionId, messageId, clientId: TAB_TAP_CLIENT_ID }),
      })
        .then((res) => res.json())
        .then((data) => {
          const serverTapAt = data?.message?.lastTappedAt;
          if (typeof serverTapAt === "number" && serverTapAt > lastSeenRemoteTapRef.current) {
            lastSeenRemoteTapRef.current = serverTapAt;
          }
        })
        .catch((err) => console.error("Failed to sync tap status:", err));
    }

    if (navigator.vibrate) {
      navigator.vibrate([30, 40, 30]);
    }
  };

  // If Ambulance (🚑)
  if (isAmbulance) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`ambulance-${messageId}`} onDoubleClick={(e) => e.stopPropagation()}>
        <AmbulanceSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Fire Engine (🚒)
  if (isFireEngine) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`fireengine-${messageId}`}>
        <FireEngineSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Automobile / Car (🚗)
  if (isAutomobile) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`automobile-${messageId}`}>
        <AutomobileSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Taxi (🚕)
  if (isTaxi) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`taxi-${messageId}`}>
        <TaxiSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If SUV (🚙)
  if (isSuv) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`suv-${messageId}`}>
        <SuvSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Bus (🚌)
  if (isBus) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`bus-${messageId}`}>
        <BusSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Racing Car (🏎)
  if (isRacingCar) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`racing-car-${messageId}`}>
        <RacingCarSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Minibus / Van (🚐)
  if (isMinibus) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`minibus-${messageId}`}>
        <MinibusSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Pickup Truck (🛻)
  if (isPickupTruck) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`pickup-${messageId}`}>
        <PickupTruckSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Delivery Truck (🚚)
  if (isDeliveryTruck) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`delivery-${messageId}`}>
        <DeliveryTruckSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Articulated Lorry / 18-Wheeler (🚛)
  if (isArticulatedLorry) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`lorry-${messageId}`}>
        <ArticulatedLorrySideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Tractor (🚜)
  if (isTractor) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`tractor-${messageId}`}>
        <TractorSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Steam Locomotive (🚂)
  if (isSteamLocomotive) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`steam-train-${messageId}`}>
        <SteamLocomotiveSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Train (🚆), render high-speed rail locomotive with rail engine on, natural headlights, and end horn chime
  if (isTrain) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`train-${messageId}`}>
        <TrainAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Metro (🚇), render underground subway with traction motor on, natural headlights, and end arrival chime
  if (isMetro) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`metro-${messageId}`}>
        <MetroAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Tram (🚊), render streetcar with electric engine on, natural headlights, and end tram bell ding
  if (isTram) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`tram-${messageId}`}>
        <TramAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Tram Car (🚋), render 3-car consist (front engine, middle bogie, rear bogie), overhead electric wire, track rails, right-to-left drive, sounds & brake dust
  if (isTramCar) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`tram-car-${messageId}`}>
        <TramCarSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Railway Car (🚃), render Indian train engine on right, 2 bogies on left, full train line, natural head/middle/back lights, left-to-right journey & sounds (no braking system)
  if (isRailwayCar) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`railway-car-${messageId}`}>
        <RailwayCarSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Monorail (🚝), render magnetic elevated train line end-to-end, streamlined monorail attached on track, natural head/middle/back lights, engine on, right-to-left journey & sounds (no braking system)
  if (isMonorail) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`monorail-${messageId}`}>
        <MonorailSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Bullet Train (🚅), render high-speed rail track end-to-end, wheelsets attached on track, natural head/middle/back lights, engine on, right-to-left journey & sounds (no braking system)
  if (isBulletTrain) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`bullet-train-${messageId}`}>
        <BulletTrainSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Light Rail / Super Fast Train (🚈), render super train track & electric wire end-to-end, attached wheelsets & wire, 3 bogies + rear engine, natural lights, right-to-left loop (no braking system)
  if (isLightRail) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`light-rail-${messageId}`}>
        <LightRailSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If High-Speed Train (🚄), render Indian Vande Bharat Express super train: 3 bogies + rear engine, natural lights, chhuk-chhuk sound, right-to-left loop (no braking system, no attached line/truck)
  if (isHighSpeedTrain) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`highspeed-train-${messageId}`}>
        <VandeBharatSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Trolleybus (🚎), render electric overhead wire, dual roof poles, right-to-left drive, sounds & brake dust
  if (isTrolleybus) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`trolleybus-${messageId}`}>
        <TrolleybusSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Oncoming Bus (🚍), render front-facing bus with natural color headlights and pneumatic bus horn
  if (isOncomingBus) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`oncoming-bus-${messageId}`}>
        <OncomingBusAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Oncoming Automobile (🚘), render front-facing sleek car with natural color headlights and dual car horn
  if (isOncomingAutomobile) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`oncoming-automobile-${messageId}`}>
        <OncomingAutomobileAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Oncoming Taxi (🚖), render front-facing taxi cab with natural color headlights, TAXI roof sign, and NYC cab horn
  if (isOncomingTaxi) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`oncoming-taxi-${messageId}`}>
        <OncomingTaxiAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Police Car (🚓), render full vehicle speed run, rotating wheels, red-blue strobes, headlights & brake dust
  if (isPoliceCarSide) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`police-car-${messageId}`}>
        <PoliceCarSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Oncoming Police Car (🚔), render front-facing interceptor with natural headlights wig-wag & red/blue emergency strobes and pull-over siren
  if (isOncomingPoliceCar) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`oncoming-police-car-${messageId}`}>
        <OncomingPoliceCarAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Emergency Light (🚨), render rotating emergency siren beacon with full screen red blink
  if (isEmergencyBeacon) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`emergency-beacon-${messageId}`}>
        <EmergencyBeaconAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Railway Station (🚉), render rail vehicle engine on, natural color headlights, and 1-time end departure sound
  if (isStation) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`station-${messageId}`}>
        <StationAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Motor Scooter (🛵), render holographic human materialize, mount & sit, start engine, natural head/back lights, right-to-left drive, 80s engine sound, 2 horns, and return to origin with brake
  if (isScooter) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`scooter-${messageId}`}>
        <ScooterSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Auto Rickshaw (🛺), start 90s 2-stroke engine, turn on natural head/back lights, right-to-left drive, 90s auto sound, 2 horns, and return to origin with brake
  if (isAutoRickshaw) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`auto-rickshaw-${messageId}`}>
        <AutoRickshawSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Motorcycle (🏍), start sport engine, turn on natural head/back lights, right-to-left drive, sport engine sound, 2 horns, and return to origin with brake & tyre dust
  if (isMotorcycle) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`motorcycle-${messageId}`}>
        <MotorcycleSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Bicycle (🚲), start chain/gear mechanism, turn on natural head/back lights, right-to-left drive, chain cadence whir, 2 bicycle bells, and return to origin with brake & tyre dust
  if (isBicycle) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`bicycle-${messageId}`}>
        <BicycleSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Kick / Electric Scooter (🛴), start electric motor, turn on natural head/back lights, right-to-left drive, brushless motor whir, 2 warning chimes, and return to origin with brake & tyre dust
  if (isKickScooter) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`kick-scooter-${messageId}`}>
        <KickScooterSideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Aerial Tramway / Rope Vehicle (🚡), render overhead rope wire end-to-end, hanging vehicle attached to wire, natural headlights & cabin glow, smooth electric motor on, slow right-to-left journey, seamless screen crossing & return to origin (no breaking system)
  if (isAerialTramway) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`aerial-tramway-${messageId}`}>
        <AerialTramwaySideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Mountain Cableway / Rope Vehicle (🚠), render overhead rope wire end-to-end, hanging vehicle attached to wire, natural headlights & cabin glow, smooth electric motor on, slow left-to-right journey, seamless screen crossing & return to origin (no breaking system)
  if (isMountainCableway) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`mountain-cableway-${messageId}`}>
        <MountainCablewaySideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Suspension Railway / Hanging Monorail (🚟), render overhead railing end-to-end, hanging vehicle attached to railing, natural headlights & cabin glow, smooth electric traction engine on, slow left-to-right journey, seamless screen crossing & return to origin (no breaking system)
  if (isSuspensionRailway) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`suspension-railway-${messageId}`}>
        <SuspensionRailwaySideAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Rocket (🚀), fires booster thrust plume, visits whole screen randomly, crosses upside side screen, comes from downside screen, and reaches starting place smoothly (no breaking system)
  if (isRocket) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`rocket-${messageId}`}>
        <RocketAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Airplane (✈️ / ✈), spools up twin jet engines, visits whole screen randomly, crosses upside side screen, comes from downside screen, and reaches starting place smoothly (no breaking system)
  if (isAirplane) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`airplane-${messageId}`}>
        <AirplaneAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Airplane Landing (🛬), airport runway appears left-to-right end-to-end, passenger plane approaches from left, lands on runway, rolls across right screen, comes from left, and stops smoothly at same place (no breaking system)
  if (isAirplaneLanding) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`airplane-landing-${messageId}`}>
        <AirplaneLandingAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Airplane Departure (🛫), airport runway appears left-to-right end-to-end, passenger plane comes from left running on runway across right side screen, comes from left, takes off into the sky, and returns smoothly to same place
  if (isAirplaneDeparture) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`airplane-departure-${messageId}`}>
        <AirplaneDepartureAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Small Airplane / Executive Jet (🛩), jet goes left to right across screen, crosses right screen, comes from left side screen, and reaches starting place smoothly (fan rotating, lights on, no breaking system)
  if (isSmallAirplane) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`small-airplane-${messageId}`}>
        <SmallAirplaneAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Helicopter (🚁), engine on, natural color lights on, fans on, flying dust, horizontal takeoff, climbs to top of screen, horizontal landing, showing flying dusts, returns to same place (no breaking system)
  if (isHelicopter) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`helicopter-${messageId}`}>
        <HelicopterAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Sailboat (⛵️ / ⛵), ocean currents & water flow right to left end to end, floats on waves, natural color lights on, engine & sail wind on, sails across screen, wraps around and returns to start (no breaking system)
  if (isSailboat) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`sailboat-${messageId}`}>
        <SailboatAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Speedboat (🚤), ocean currents & water flow right to left end to end, high-RPM engine on, lights on, planes across waves, crosses right screen, comes from left, and reaches start (no breaking system)
  if (isSpeedboat) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`speedboat-${messageId}`}>
        <SpeedboatAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Motor Boat (🛥 / 🛥️), ocean currents & water flow right to left end to end, twin diesel engine on, lights on, cruises on waves, crosses right screen, comes from left, and reaches start (no breaking system)
  if (isMotorBoat) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`motorboat-${messageId}`}>
        <MotorBoatAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Passenger Ship / Cruise Ferry (🛳 / 🛳️), ocean currents & water flow right to left end to end, cruise engines on, lights on, horn blasts, sails across waves, wraps around and reaches start (no breaking system)
  if (isPassengerShip) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`passengership-${messageId}`}>
        <PassengerShipAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  // If Ship / Ocean Liner (🚢 / 🚢️), ocean currents & water flow right to left end to end, steam engines on, lights on, deep horn blasts, sails across waves, wraps around and reaches start (no breaking system)
  if (isShip) {
    return (
      <div className="relative inline-block select-none my-1" onDoubleClick={(e) => e.stopPropagation()} id={`ship-${messageId}`}>
        <ShipAnimatedEmoji
          tapTrigger={tapTrigger}
          onTap={handleSpecialEmojiTap}
        />
      </div>
    );
  }

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        if (onOpenContext) {
          onOpenContext();
        }
      }}
      className="text-6xl sm:text-7xl leading-normal py-2 px-1 select-none cursor-pointer hover:scale-105 active:scale-95 transition-all outline-none inline-block"
      title="Message Actions & Reactions"
      id={`static-emoji-${messageId}`}
    >
      {emoji}
    </div>
  );
}

