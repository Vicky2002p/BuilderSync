import React from "react";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProjectById, getFloors } from "../../utils/api";
import toast from "react-hot-toast";
import ModelViewer from "./ModelViewer";
import FloorDetailsModal from "./FloorDetailsModal";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import {
  MapPinIcon,
  CalendarIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

// Weather icons
import {
  WiDaySunny,
  WiNightClear,
  WiDayCloudy,
  WiNightCloudy,
  WiCloud,
  WiCloudy,
  WiRain,
  WiDayRain,
  WiNightRain,
  WiThunderstorm,
  WiSnow,
  WiDaySnow,
  WiNightSnow,
  WiDayFog,
  WiNightFog,
  WiStrongWind,
} from "react-icons/wi";

// Extend dayjs with plugins
dayjs.extend(utc);
dayjs.extend(timezone);

// Expanded fallback timezone and coordinate mapping for known cities
const CITY_MAP = {
  // North America
  Ahmedabad: { timezone: "Asia/Kolkata", lat: 23.03, lon: 72.58 },
  Windsor: { timezone: "America/Toronto", lat: 42.31, lon: -83.04 },
  "San Francisco": {
    timezone: "America/Los_Angeles",
    lat: 37.7749,
    lon: -122.4194,
  },
  "New York": { timezone: "America/New_York", lat: 40.7128, lon: -74.006 },
  "Los Angeles": {
    timezone: "America/Los_Angeles",
    lat: 34.0522,
    lon: -118.2437,
  },
  Chicago: { timezone: "America/Chicago", lat: 41.8781, lon: -87.6298 },
  Toronto: { timezone: "America/Toronto", lat: 43.6532, lon: -79.3832 },
  Vancouver: { timezone: "America/Vancouver", lat: 49.2827, lon: -123.1207 },

  // Europe
  London: { timezone: "Europe/London", lat: 51.5074, lon: -0.1278 },
  Paris: { timezone: "Europe/Paris", lat: 48.8566, lon: 2.3522 },
  Berlin: { timezone: "Europe/Berlin", lat: 52.52, lon: 13.405 },
  Madrid: { timezone: "Europe/Madrid", lat: 40.4168, lon: -3.7038 },
  Rome: { timezone: "Europe/Rome", lat: 41.9028, lon: 12.4964 },

  // Asia
  Mumbai: { timezone: "Asia/Kolkata", lat: 19.076, lon: 72.8777 },
  Delhi: { timezone: "Asia/Kolkata", lat: 28.7041, lon: 77.1025 },
  Bangalore: { timezone: "Asia/Kolkata", lat: 12.9716, lon: 77.5946 },
  Tokyo: { timezone: "Asia/Tokyo", lat: 35.6762, lon: 139.6503 },
  Singapore: { timezone: "Asia/Singapore", lat: 1.3521, lon: 103.8198 },
  Dubai: { timezone: "Asia/Dubai", lat: 25.2048, lon: 55.2708 },

  // Australia
  Sydney: { timezone: "Australia/Sydney", lat: -33.8688, lon: 151.2093 },
  Melbourne: { timezone: "Australia/Melbourne", lat: -37.8136, lon: 144.9631 },
};

function getSkyGradient(condition, isDay) {
  const c = condition ? condition.toLowerCase() : "";
  if (c.includes("rain") || c.includes("drizzle"))
    return isDay
      ? "linear-gradient(180deg, #636b8e 0%, #bbc7dd 100%)"
      : "linear-gradient(180deg, #212842 0%, #4d526b 100%)";
  if (c.includes("snow"))
    return isDay
      ? "linear-gradient(180deg, #bed3e3 0%, #f1f8fa 100%)"
      : "linear-gradient(180deg, #384556 0%, #a0b2c9 100%)";
  if (c.includes("cloud"))
    return isDay
      ? "linear-gradient(180deg, #b5bdcc 0%, #e3e7ee 100%)"
      : "linear-gradient(180deg, #2a303c 0%, #767b93 100%)";
  if (c.includes("fog") || c.includes("mist") || c.includes("haze"))
    return isDay
      ? "linear-gradient(180deg, #dfe4ed 0%, #f2f3f7 100%)"
      : "linear-gradient(180deg, #363b47 0%, #767a8b 100%)";
  if (c.includes("clear") || c.includes("sunny"))
    return isDay
      ? "linear-gradient(180deg, #539cfb 0%, #eaf2fc 100%)"
      : "linear-gradient(180deg, #20233a 0%, #71799e 100%)";
  return isDay
    ? "linear-gradient(180deg, #539cfb 0%, #eaf2fc 100%)"
    : "linear-gradient(180deg, #20233a 0%, #71799e 100%)";
}

// Thunderstorm Animation
const ThunderstormAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <RainAnimation intensity="heavy" />

      {Array.from({ length: 3 }).map((_, i) => {
        const delay = i * 4 + Math.random() * 5;
        const width = 25 + Math.random() * 15;
        const left = 20 + Math.random() * 55;
        const brightness = Math.random() * 30 + 70;

        const generateLightningPath = () => {
          let path = `M${50 + Math.random() * 10 - 5},0 `;
          const segments = 3 + Math.floor(Math.random() * 3);
          const segmentHeight = 100 / segments;

          for (let j = 1; j < segments; j++) {
            const y = j * segmentHeight;
            const xOffset = 25 - Math.random() * 50;
            path += `L${50 + xOffset},${y} `;
          }
          path += `L${40 + Math.random() * 20},100`;
          return path;
        };

        const lightningPath = generateLightningPath();

        return (
          <div
            key={`lightning-${i}`}
            className="absolute"
            style={{
              left: `${left}%`,
              top: 0,
              width: `${width}%`,
              height: "80%",
              opacity: 0,
              animation: `lightning-flash-${i} ${
                8 + Math.random() * 5
              }s linear ${delay}s infinite`,
            }}
          >
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 100 100"
              style={{
                filter: `drop-shadow(0 0 5px rgba(255, 255, ${
                  brightness + 150
                }, 0.8))`,
              }}
            >
              <path
                d={lightningPath}
                stroke={`rgba(255, 255, ${brightness + 150}, 0.9)`}
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="1, 10"
              />
              <path
                d={lightningPath}
                stroke={`rgba(255, 255, ${brightness + 180}, 0.8)`}
                strokeWidth="1"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
            <style>
              {`
                @keyframes lightning-flash-${i} {
                  0%, 98%, 100% { opacity: 0; }
                  ${98.2 + Math.random() * 0.3}% { opacity: 1; }
                  ${98.3 + Math.random() * 0.4}% { opacity: 0.3; }
                  ${98.4 + Math.random() * 0.2}% { opacity: 0.8; }
                  ${98.6 + Math.random() * 0.3}% { opacity: 0.2; }
                  ${98.8 + Math.random() * 0.2}% { opacity: 0.1; }
                }
              `}
            </style>
          </div>
        );
      })}

      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 30%, rgba(255, 255, 200, 0.2) 0%, rgba(255, 255, 200, 0.1) 30%, transparent 70%)",
          animation: "thunder-ambient 8s ease-in-out infinite alternate",
        }}
      >
        <style>
          {`
            @keyframes thunder-ambient {
              0%, 80%, 100% { opacity: 0; }
              85%, 95% { opacity: 0.2; }
            }
          `}
        </style>
      </div>

      <div
        className="absolute inset-0"
        style={{
          background: "rgba(255, 255, 220, 0)",
          animation: "thunder-flash 7s ease-out infinite",
        }}
      >
        <style>
          {`
            @keyframes thunder-flash {
              0%, 96%, 98%, 100% { background: rgba(255, 255, 220, 0); }
              96.5%, 97.5% { background: rgba(255, 255, 220, 0.3); }
            }
          `}
        </style>
      </div>
    </div>
  );
};

// Fog Animation
const FogAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 5 }).map((_, i) => {
        const duration = Math.random() * 25 + 40;
        const delay = i * 3;
        const height = Math.random() * 25 + 12;
        const top = i * 17 + Math.random() * 5;
        const opacity = 0.1 + Math.random() * 0.2;

        return (
          <div
            key={`fog-layer-${i}`}
            className="absolute"
            style={{
              background:
                i % 2 === 0
                  ? "linear-gradient(to right, transparent, rgba(255, 255, 255, 0.15) 20%, rgba(255, 255, 255, 0.2) 40%, rgba(255, 255, 255, 0.2) 60%, rgba(255, 255, 255, 0.15) 80%, transparent)"
                  : "linear-gradient(to right, transparent, rgba(255, 255, 255, 0.1) 30%, rgba(255, 255, 255, 0.15) 50%, rgba(255, 255, 255, 0.1) 70%, transparent)",
              width: "250%",
              height: `${height}px`,
              left: "-150%",
              top: `${top}%`,
              opacity,
              borderRadius: `${Math.random() * 100 + 50}px / ${
                Math.random() * 20 + 10
              }px`,
              boxShadow: "0 0 20px 5px rgba(255, 255, 255, 0.05)",
              filter: "blur(3px)",
              animation: `fog-drift-${i} ${duration}s linear ${delay}s infinite ${
                i % 2 === 0 ? "normal" : "reverse"
              }`,
            }}
          >
            <style>
              {`
                @keyframes fog-drift-${i} {
                  0% { transform: translateX(0); }
                  100% { transform: translateX(100%); }
                }
              `}
            </style>
          </div>
        );
      })}

      {Array.from({ length: 3 }).map((_, i) => {
        const size = 50 + Math.random() * 30;
        const opacity = 0.1 + Math.random() * 0.1;
        const top = 20 + i * 20 + Math.random() * 10;
        const duration = 80 + Math.random() * 40;
        const delay = i * 10;

        return (
          <div
            key={`fog-patch-${i}`}
            className="absolute"
            style={{
              width: `${size}%`,
              height: `${size / 2}%`,
              borderRadius: "50%",
              background:
                "radial-gradient(ellipse at center, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.1) 40%, rgba(255, 255, 255, 0) 70%)",
              left: "-30%",
              top: `${top}%`,
              opacity,
              filter: "blur(5px)",
              animation: `fog-patch-${i} ${duration}s linear ${delay}s infinite`,
            }}
          >
            <style>
              {`
                @keyframes fog-patch-${i} {
                  0% { transform: translateX(0) scale(0.9); opacity: ${opacity}; }
                  50% { transform: translateX(75%) scale(1.1); opacity: ${
                    opacity + 0.1
                  }; }
                  100% { transform: translateX(150%) scale(0.9); opacity: ${opacity}; }
                }
              `}
            </style>
          </div>
        );
      })}

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.05) 40%, rgba(255, 255, 255, 0.02) 70%, transparent)",
          animation: "fog-pulse 15s ease-in-out infinite alternate",
        }}
      >
        <style>
          {`
            @keyframes fog-pulse {
              0% { opacity: 0.7; backdrop-filter: blur(0.5px); }
              100% { opacity: 1; backdrop-filter: blur(1px); }
            }
          `}
        </style>
      </div>
    </div>
  );
};

// Sunny/Clear Animation - FIXED
const SunnyAnimation = React.memo(({ isDay = true }) => {
  // Memoize the sun rays to prevent random values from changing
  const sunRays = useMemo(() => {
    return Array.from({ length: 8 }).map((_, i) => ({
      angle: i * 45,
      length: 15 + Math.random() * 8,
      width: 0.5 + Math.random() * 1,
      opacity: 0.05 + Math.random() * 0.05,
      duration: 3 + Math.random(),
      delay: i * 0.2,
      index: i,
    }));
  }, []);

  // Memoize the stars
  const stars = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      size: Math.random() * 1.5 + 0.5,
      right: Math.random() * 25 + 2,
      top: Math.random() * 25 + 2,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 3,
      opacity: 0.3 + Math.random() * 0.2,
      index: i,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Sun/Moon glow with subtle pulsing effect */}
      <div
        className="absolute rounded-full"
        style={{
          background: isDay
            ? "radial-gradient(circle at 50% 50%, rgba(255, 220, 100, 0.15) 0%, rgba(255, 220, 100, 0.05) 40%, transparent 70%)"
            : "radial-gradient(circle at 50% 50%, rgba(210, 230, 255, 0.1) 0%, rgba(210, 230, 255, 0.03) 50%, transparent 80%)",
          width: "300px",
          height: "300px",
          right: "5%",
          top: "5%",
          filter: "blur(2px)",
          animationName: isDay ? "sun-subtle-pulse" : "moon-subtle-pulse",
          animationDuration: "8s",
          animationTimingFunction: "ease-in-out",
          animationIterationCount: "infinite",
          opacity: 0.8,
        }}
      >
        <style>
          {`
            @keyframes sun-subtle-pulse {
              0%, 100% { transform: scale(1); opacity: 0.7; }
              50% { transform: scale(1.03); opacity: 0.8; }
            }
            
            @keyframes moon-subtle-pulse {
              0%, 100% { transform: scale(1); opacity: 0.6; }
              50% { transform: scale(1.02); opacity: 0.7; }
            }
          `}
        </style>
      </div>

      {/* Light rays or stars */}
      {isDay ? (
        <>
          {sunRays.map((ray) => (
            <div
              key={`sunray-${ray.index}`}
              className="absolute"
              style={{
                width: `${ray.width}px`,
                height: `${ray.length}%`,
                background: `linear-gradient(to bottom, rgba(255, 230, 150, ${
                  ray.opacity + 0.02
                }), transparent)`,
                right: "calc(5% + 150px)",
                top: "calc(5% + 150px)",
                transformOrigin: "top center",
                transform: `translateX(50%) rotate(${ray.angle}deg)`,
                animationName: `subtle-sunray-${ray.index}`,
                animationDuration: `${ray.duration}s`,
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite",
                animationDelay: `${ray.delay}s`,
              }}
            >
              <style>
                {`
                  @keyframes subtle-sunray-${ray.index} {
                    0%, 100% { opacity: ${ray.opacity}; height: ${
                  ray.length
                }%; }
                    50% { opacity: ${ray.opacity + 0.03}; height: ${
                  ray.length + 3
                }%; }
                  }
                `}
              </style>
            </div>
          ))}
        </>
      ) : (
        <>
          {stars.map((star) => (
            <div
              key={`star-${star.index}`}
              className="absolute rounded-full"
              style={{
                width: `${star.size}px`,
                height: `${star.size}px`,
                right: `${star.right}%`,
                top: `${star.top}%`,
                background: "white",
                opacity: star.opacity,
                animationName: `subtle-star-${star.index}`,
                animationDuration: `${star.duration}s`,
                animationTimingFunction: "ease-in-out",
                animationDelay: `${star.delay}s`,
                animationIterationCount: "infinite",
                animationDirection: "alternate",
              }}
            >
              <style>
                {`
                  @keyframes subtle-star-${star.index} {
                    0% { opacity: ${
                      star.opacity - 0.1
                    }; transform: scale(0.8); }
                    100% { opacity: ${
                      star.opacity + 0.1
                    }; transform: scale(1.1); }
                  }
                `}
              </style>
            </div>
          ))}
        </>
      )}

      <div
        className="absolute inset-0"
        style={{
          background: isDay
            ? "linear-gradient(to bottom, rgba(255, 245, 230, 0.02), transparent)"
            : "linear-gradient(to bottom, rgba(20, 30, 60, 0.02), transparent)",
          animationName: isDay
            ? "day-subtle-atmosphere"
            : "night-subtle-atmosphere",
          animationDuration: "10s",
          animationTimingFunction: "ease-in-out",
          animationIterationCount: "infinite",
          animationDirection: "alternate",
          opacity: 0.4,
        }}
      >
        <style>
          {`
            @keyframes day-subtle-atmosphere {
              0% { opacity: 0.3; }
              100% { opacity: 0.4; }
            }
            
            @keyframes night-subtle-atmosphere {
              0% { opacity: 0.3; }
              100% { opacity: 0.5; }
            }
          `}
        </style>
      </div>
    </div>
  );
});

SunnyAnimation.displayName = "SunnyAnimation";

// Professional Sun/Moon Component - Realistic and elegant
const SunMoonAnimation = React.memo(({ isDay = true }) => {
  return (
    <div
      className="fixed top-8 right-8 pointer-events-none"
      style={{ zIndex: 1 }}
    >
      {isDay ? (
        // PROFESSIONAL SUN - Photorealistic with natural glow
        <div className="relative">
          {/* Outer atmospheric glow */}
          <div
            className="absolute rounded-full"
            style={{
              width: "280px",
              height: "280px",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(255, 235, 150, 0.25) 0%, rgba(255, 220, 120, 0.15) 30%, rgba(255, 200, 80, 0.08) 50%, transparent 70%)",
              filter: "blur(30px)",
              animation: "sun-atmosphere 8s ease-in-out infinite",
            }}
          />

          {/* Middle corona layer */}
          <div
            className="absolute rounded-full"
            style={{
              width: "200px",
              height: "200px",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(255, 240, 180, 0.4) 0%, rgba(255, 225, 140, 0.25) 40%, transparent 70%)",
              filter: "blur(20px)",
              animation: "sun-corona 6s ease-in-out infinite",
            }}
          />

          {/* Sun core - realistic gradient */}
          <div
            className="relative rounded-full"
            style={{
              width: "140px",
              height: "140px",
              background: `
                radial-gradient(circle at 35% 35%, 
                  #FFFEF5 0%,
                  #FFF9E5 10%,
                  #FFF4D0 20%,
                  #FFE8A0 35%,
                  #FFD970 50%,
                  #FFC940 65%,
                  #FFB520 80%,
                  #FF9D00 95%
                )
              `,
              boxShadow: `
                0 0 40px 8px rgba(255, 220, 100, 0.6),
                0 0 80px 20px rgba(255, 200, 80, 0.4),
                0 0 120px 35px rgba(255, 180, 60, 0.2),
                inset -15px -15px 30px rgba(255, 160, 40, 0.3),
                inset 8px 8px 20px rgba(255, 255, 240, 0.4)
              `,
              animation: "sun-pulse 10s ease-in-out infinite",
            }}
          >
            {/* Subtle surface texture overlay */}
            <div
              className="absolute inset-0 rounded-full opacity-30"
              style={{
                background: `
                  radial-gradient(circle at 30% 30%, transparent 20%, rgba(255, 200, 50, 0.1) 40%, transparent 60%),
                  radial-gradient(circle at 70% 60%, transparent 30%, rgba(255, 180, 40, 0.08) 50%, transparent 70%)
                `,
              }}
            />

            {/* Bright highlight spot */}
            <div
              className="absolute rounded-full"
              style={{
                width: "45px",
                height: "45px",
                top: "20%",
                left: "25%",
                background:
                  "radial-gradient(circle, rgba(255, 255, 250, 0.8) 0%, rgba(255, 255, 240, 0.4) 40%, transparent 70%)",
                filter: "blur(8px)",
                animation: "sun-highlight 7s ease-in-out infinite",
              }}
            />
          </div>

          <style>
            {`
              @keyframes sun-pulse {
                0%, 100% { 
                  transform: scale(1);
                  filter: brightness(1);
                }
                50% { 
                  transform: scale(1.02);
                  filter: brightness(1.05);
                }
              }
              
              @keyframes sun-corona {
                0%, 100% { 
                  opacity: 0.7;
                  transform: translate(-50%, -50%) scale(1);
                }
                50% { 
                  opacity: 0.9;
                  transform: translate(-50%, -50%) scale(1.08);
                }
              }
              
              @keyframes sun-atmosphere {
                0%, 100% { 
                  opacity: 0.5;
                  transform: translate(-50%, -50%) scale(1);
                }
                50% { 
                  opacity: 0.7;
                  transform: translate(-50%, -50%) scale(1.12);
                }
              }
              
              @keyframes sun-highlight {
                0%, 100% { 
                  opacity: 0.6;
                  transform: scale(1);
                }
                50% { 
                  opacity: 0.9;
                  transform: scale(1.15);
                }
              }
            `}
          </style>
        </div>
      ) : (
        // PROFESSIONAL MOON - Realistic with craters and earthshine
        <div className="relative">
          {/* Soft moonlight glow */}
          <div
            className="absolute rounded-full"
            style={{
              width: "200px",
              height: "200px",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(220, 235, 255, 0.2) 0%, rgba(200, 220, 245, 0.12) 40%, transparent 70%)",
              filter: "blur(25px)",
              animation: "moon-glow 10s ease-in-out infinite",
            }}
          />

          {/* Moon body */}
          <div
            className="rounded-full relative overflow-hidden"
            style={{
              width: "130px",
              height: "130px",
              background: `
                radial-gradient(circle at 38% 32%, 
                  #F8F8F8 0%,
                  #F0F0F0 15%,
                  #E5E5E5 30%,
                  #D8D8D8 50%,
                  #C8C8C8 70%,
                  #B5B5B5 90%,
                  #A0A0A0 100%
                )
              `,
              boxShadow: `
                0 0 50px 12px rgba(220, 235, 255, 0.3),
                0 0 100px 25px rgba(200, 220, 245, 0.15),
                inset -18px -18px 40px rgba(130, 140, 160, 0.5),
                inset 10px 10px 25px rgba(255, 255, 255, 0.2)
              `,
              animation: "moon-float 12s ease-in-out infinite",
            }}
          >
            {/* Large crater - upper left */}
            <div
              className="absolute rounded-full"
              style={{
                width: "28px",
                height: "28px",
                background: `
                  radial-gradient(circle at 40% 40%, 
                    rgba(160, 160, 160, 0.8) 0%, 
                    rgba(180, 180, 180, 0.5) 40%, 
                    rgba(200, 200, 200, 0.2) 80%
                  )
                `,
                top: "22%",
                left: "25%",
                boxShadow: "inset 3px 3px 8px rgba(0, 0, 0, 0.4)",
                border: "1px solid rgba(140, 140, 140, 0.3)",
              }}
            />

            {/* Medium crater - lower right */}
            <div
              className="absolute rounded-full"
              style={{
                width: "20px",
                height: "20px",
                background: `
                  radial-gradient(circle at 35% 35%, 
                    rgba(170, 170, 170, 0.7) 0%, 
                    rgba(190, 190, 190, 0.4) 50%, 
                    rgba(200, 200, 200, 0.15) 100%
                  )
                `,
                top: "58%",
                left: "52%",
                boxShadow: "inset 2px 2px 6px rgba(0, 0, 0, 0.35)",
                border: "1px solid rgba(150, 150, 150, 0.25)",
              }}
            />

            {/* Large crater - left center */}
            <div
              className="absolute rounded-full"
              style={{
                width: "32px",
                height: "32px",
                background: `
                  radial-gradient(circle at 42% 42%, 
                    rgba(165, 165, 165, 0.75) 0%, 
                    rgba(185, 185, 185, 0.45) 45%, 
                    rgba(200, 200, 200, 0.2) 85%
                  )
                `,
                top: "42%",
                left: "15%",
                boxShadow: "inset 3px 3px 9px rgba(0, 0, 0, 0.4)",
                border: "1px solid rgba(140, 140, 140, 0.3)",
              }}
            />

            {/* Small crater - upper right */}
            <div
              className="absolute rounded-full"
              style={{
                width: "14px",
                height: "14px",
                background: `
                  radial-gradient(circle at 40% 40%, 
                    rgba(175, 175, 175, 0.6) 0%, 
                    rgba(195, 195, 195, 0.35) 60%
                  )
                `,
                top: "30%",
                left: "62%",
                boxShadow: "inset 1.5px 1.5px 4px rgba(0, 0, 0, 0.3)",
                border: "0.5px solid rgba(155, 155, 155, 0.25)",
              }}
            />

            {/* Tiny crater - bottom left */}
            <div
              className="absolute rounded-full"
              style={{
                width: "10px",
                height: "10px",
                background:
                  "radial-gradient(circle, rgba(180, 180, 180, 0.5) 0%, rgba(195, 195, 195, 0.25) 70%)",
                top: "68%",
                left: "28%",
                boxShadow: "inset 1px 1px 3px rgba(0, 0, 0, 0.3)",
              }}
            />

            {/* Mare (dark regions) - larger features */}
            <div
              className="absolute"
              style={{
                width: "40px",
                height: "35px",
                background:
                  "radial-gradient(ellipse, rgba(160, 160, 160, 0.4) 0%, transparent 70%)",
                top: "35%",
                left: "45%",
                borderRadius: "40% 60% 50% 50%",
                filter: "blur(2px)",
              }}
            />

            {/* Subtle earthshine on dark side */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "linear-gradient(125deg, transparent 45%, rgba(150, 170, 200, 0.08) 70%, rgba(140, 160, 190, 0.12) 100%)",
              }}
            />

            {/* Bright highland - upper portion */}
            <div
              className="absolute rounded-full"
              style={{
                width: "55px",
                height: "55px",
                top: "15%",
                left: "28%",
                background:
                  "radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 70%)",
                filter: "blur(10px)",
              }}
            />
          </div>

          {/* Elegant starfield */}
          <div className="absolute inset-0">
            {[
              { angle: 45, distance: 95, size: 2, delay: 0 },
              { angle: 120, distance: 110, size: 1.5, delay: 0.5 },
              { angle: 200, distance: 100, size: 2.5, delay: 1 },
              { angle: 280, distance: 105, size: 1.8, delay: 1.5 },
              { angle: 340, distance: 95, size: 1.2, delay: 2 },
              { angle: 80, distance: 120, size: 1.5, delay: 2.5 },
              { angle: 160, distance: 115, size: 2, delay: 3 },
              { angle: 240, distance: 108, size: 1.3, delay: 3.5 },
            ].map((star, i) => {
              const radians = (star.angle * Math.PI) / 180;
              const x = Math.cos(radians) * star.distance;
              const y = Math.sin(radians) * star.distance;

              return (
                <div
                  key={`moon-star-${i}`}
                  className="absolute rounded-full"
                  style={{
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                    background: "white",
                    boxShadow: `0 0 ${star.size * 3}px ${
                      star.size * 1.5
                    }px rgba(255, 255, 255, 0.4)`,
                    animation: `star-twinkle ${
                      2.5 + Math.random() * 2
                    }s ease-in-out ${star.delay}s infinite`,
                  }}
                />
              );
            })}
          </div>

          <style>
            {`
              @keyframes moon-glow {
                0%, 100% { 
                  opacity: 0.6;
                  transform: translate(-50%, -50%) scale(1);
                }
                50% { 
                  opacity: 0.8;
                  transform: translate(-50%, -50%) scale(1.05);
                }
              }
              
              @keyframes moon-float {
                0%, 100% { 
                  transform: translateY(0) scale(1);
                  filter: brightness(1);
                }
                50% { 
                  transform: translateY(-3px) scale(1.01);
                  filter: brightness(1.03);
                }
              }
              
              @keyframes star-twinkle {
                0%, 100% { 
                  opacity: 0.6; 
                  transform: scale(0.9); 
                }
                50% { 
                  opacity: 1; 
                  transform: scale(1.15); 
                }
              }
            `}
          </style>
        </div>
      )}
    </div>
  );
});

SunMoonAnimation.displayName = "SunMoonAnimation";

// Memoized Rain Animation with stable animations
const RainAnimation = React.memo(({ intensity = "normal" }) => {
  const splashCount = intensity === "heavy" ? 12 : 6;

  // Generate stable random values that won't change on re-render
  const rainLayers = useMemo(() => {
    return Array.from({ length: 3 })
      .map((_, layerIndex) => {
        const layerDepth = 1 - layerIndex * 0.3;
        const layerSpeed = 0.3 + 0.2 * (3 - layerIndex);
        const dropSize = layerDepth * 0.8;
        const dropCount =
          intensity === "heavy"
            ? Math.floor(25 * layerDepth)
            : Math.floor(15 * layerDepth);

        return Array.from({ length: dropCount }).map((_, i) => ({
          duration: Math.random() * 0.4 + layerSpeed,
          delay: Math.random() * 1.2,
          angle: Math.random() * 5 + (intensity === "heavy" ? 15 : 10),
          width: Math.random() * 0.5 + dropSize * 0.3,
          height: Math.random() * 8 + dropSize * 8,
          leftPos: Math.random() * 100,
          opacity: Math.random() * 0.3 + 0.5 * layerDepth,
          layerIndex,
          index: i,
          layerDepth,
        }));
      })
      .flat();
  }, [intensity]);

  const splashes = useMemo(() => {
    return Array.from({ length: splashCount }).map((_, i) => ({
      delay: Math.random() * 2,
      duration: Math.random() * 0.4 + 0.4,
      left: Math.random() * 100,
      bottom: Math.random() * 20,
      size: Math.random() * 3 + 2,
      index: i,
    }));
  }, [splashCount]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {rainLayers.map((drop, idx) => (
        <div
          key={`rain-${drop.layerIndex}-${drop.index}`}
          className="absolute will-change-transform"
          style={{
            width: `${drop.width}px`,
            height: `${drop.height}px`,
            left: `${drop.leftPos}%`,
            top: `-10px`,
            opacity: drop.opacity,
            background: `linear-gradient(to bottom, rgba(${
              220 + drop.layerIndex * 10
            }, ${240 + drop.layerIndex * 5}, 255, 0.05), rgba(${
              220 + drop.layerIndex * 10
            }, ${240 + drop.layerIndex * 5}, 255, ${0.5 * drop.layerDepth}))`,
            borderRadius: "0 0 1px 1px",
            boxShadow: `0 0 ${drop.layerDepth}px rgba(255, 255, 255, ${
              0.3 * drop.layerDepth
            })`,
            animation: `rain-${drop.layerIndex}-${drop.index} ${drop.duration}s linear ${drop.delay}s infinite`,
            zIndex: 10 - drop.layerIndex,
          }}
        >
          <style>
            {`
              @keyframes rain-${drop.layerIndex}-${drop.index} {
                0% { transform: translateY(0) rotate(${
                  drop.angle
                }deg) scaleY(1); opacity: 0; }
                5% { opacity: ${0.5 * drop.layerDepth}; }
                90% { opacity: ${0.7 * drop.layerDepth}; }
                100% { transform: translateY(${
                  100 + Math.random() * 20
                }px) rotate(${drop.angle}deg) scaleY(${
              1 + (intensity === "heavy" ? 0.5 : 0.3)
            }); opacity: 0; }
              }
            `}
          </style>
        </div>
      ))}

      {splashes.map((splash) => (
        <div
          key={`splash-${splash.index}`}
          className="absolute will-change-transform"
          style={{
            width: `${splash.size}px`,
            height: `${splash.size}px`,
            left: `${splash.left}%`,
            bottom: `${splash.bottom}%`,
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0)",
            boxShadow: "0 0 0 0 rgba(255, 255, 255, 0)",
            animation: `splash-${splash.index} ${splash.duration}s linear ${splash.delay}s infinite`,
          }}
        >
          <style>
            {`
              @keyframes splash-${splash.index} {
                0% { transform: scale(0.1); opacity: 0; box-shadow: 0 0 0 0 rgba(255, 255, 255, 0); background: rgba(255, 255, 255, 0); }
                10% { transform: scale(0.1); opacity: 1; background: rgba(255, 255, 255, 0.8); }
                30% { background: rgba(255, 255, 255, 0.6); }
                70% { transform: scale(3); opacity: 0.5; background: rgba(255, 255, 255, 0.2); }
                100% { transform: scale(4); opacity: 0; box-shadow: 0 0 3px 1px rgba(255, 255, 255, 0); background: rgba(255, 255, 255, 0); }
              }
            `}
          </style>
        </div>
      ))}

      {intensity === "heavy" && (
        <div
          className="absolute inset-0 will-change-opacity"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255, 255, 255, 0.05), rgba(200, 225, 255, 0.1))",
            animation: "rain-mist 4s ease-in-out infinite alternate",
          }}
        >
          <style>
            {`
              @keyframes rain-mist {
                0% { opacity: 0.3; }
                100% { opacity: 0.5; }
              }
            `}
          </style>
        </div>
      )}
    </div>
  );
});

RainAnimation.displayName = "RainAnimation";

// Memoized Snow Animation
const SnowAnimation = React.memo(() => {
  const snowflakes = useMemo(() => {
    return Array.from({ length: 3 })
      .map((_, layerIndex) => {
        const depth = 1 - layerIndex * 0.3;
        const count = Math.floor(12 * depth);
        const duration = 3 + layerIndex * 2;

        return Array.from({ length: count }).map((_, i) => ({
          size: (Math.random() * 3 + 2) * depth,
          delay: Math.random() * 5,
          opacity: Math.random() * 0.3 + 0.7 * depth,
          sway: 25 + layerIndex * 15,
          rotateSpeed: Math.random() > 0.5 ? 1 : -1,
          leftPos: Math.random() * 100,
          duration: duration + Math.random(),
          depth,
          layerIndex,
          index: i,
        }));
      })
      .flat();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 will-change-opacity"
        style={{
          background:
            "linear-gradient(to bottom, rgba(255, 255, 255, 0.03), rgba(220, 240, 255, 0.07))",
          animation: "snow-overlay 8s ease-in-out infinite alternate",
        }}
      >
        <style>
          {`
            @keyframes snow-overlay {
              0% { opacity: 0.5; }
              100% { opacity: 0.8; }
            }
          `}
        </style>
      </div>

      {snowflakes.map((flake, idx) => (
        <div
          key={`snow-${flake.layerIndex}-${flake.index}`}
          className="absolute will-change-transform"
          style={{
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            left: `${flake.leftPos}%`,
            top: `-${flake.size}px`,
            opacity: flake.opacity,
            background: `radial-gradient(circle at center, rgba(255, 255, 255, ${
              0.9 * flake.depth
            }) 0%, rgba(240, 245, 255, ${
              0.5 * flake.depth
            }) 60%, rgba(240, 245, 255, 0) 100%)`,
            boxShadow: `0 0 ${3 * flake.depth}px ${
              flake.depth
            }px rgba(255, 255, 255, ${0.3 * flake.depth})`,
            borderRadius: "50%",
            animation: `snowfall-${flake.layerIndex}-${flake.index} ${flake.duration}s ease-in-out ${flake.delay}s infinite`,
            zIndex: 10 - flake.layerIndex,
          }}
        >
          <style>
            {`
              @keyframes snowfall-${flake.layerIndex}-${flake.index} {
                0% { transform: translateY(0) rotate(0deg) scale(0.8); opacity: 0; }
                10% { opacity: ${flake.opacity}; transform: translateY(${
              10 * flake.depth
            }px) translateX(${Math.random() * 10 - 5}px) rotate(${
              45 * flake.rotateSpeed
            }deg) scale(1); }
                25% { transform: translateY(${25 * flake.depth}px) translateX(${
              -flake.sway / 2 + Math.random() * 10
            }px) rotate(${90 * flake.rotateSpeed}deg) scale(${
              0.9 + Math.random() * 0.2
            }); opacity: ${flake.opacity}; }
                50% { transform: translateY(${50 * flake.depth}px) translateX(${
              flake.sway / 2 + Math.random() * 10
            }px) rotate(${180 * flake.rotateSpeed}deg) scale(${
              0.8 + Math.random() * 0.4
            }); opacity: ${flake.opacity * 0.9}; }
                75% { transform: translateY(${75 * flake.depth}px) translateX(${
              -flake.sway + Math.random() * 10
            }px) rotate(${270 * flake.rotateSpeed}deg) scale(${
              0.9 + Math.random() * 0.2
            }); opacity: ${flake.opacity * 0.8}; }
                95% { opacity: ${flake.opacity * 0.7}; }
                100% { transform: translateY(110px) translateX(${
                  flake.sway + Math.random() * 10
                }px) rotate(${360 * flake.rotateSpeed}deg) scale(${
              0.7 + Math.random() * 0.3
            }); opacity: 0; }
              }
            `}
          </style>
        </div>
      ))}
    </div>
  );
});

SnowAnimation.displayName = "SnowAnimation";

// Memoized Cloud Animation
const CloudAnimation = React.memo(() => {
  const clouds = useMemo(() => {
    return Array.from({ length: 3 }).map((_, i) => ({
      duration: 70 + Math.random() * 50,
      delay: i * 10,
      top: i === 1 ? 70 + Math.random() * 10 : 10 + Math.random() * 15,
      opacity: 0.08 + Math.random() * 0.05,
      cloudWidth: 40 + Math.random() * 30,
      cloudHeight: 15 + Math.random() * 10,
      index: i,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 will-change-opacity"
        style={{
          background:
            "linear-gradient(to bottom, rgba(255, 255, 255, 0.02), rgba(240, 240, 245, 0.01))",
          animation:
            "cloud-subtle-atmosphere 15s ease-in-out infinite alternate",
          opacity: 0.5,
        }}
      >
        <style>
          {`
            @keyframes cloud-subtle-atmosphere {
              0% { opacity: 0.4; }
              100% { opacity: 0.5; }
            }
          `}
        </style>
      </div>

      {clouds.map((cloud) => (
        <div
          key={`cloud-${cloud.index}`}
          className="absolute will-change-transform"
          style={{
            width: `${cloud.cloudWidth}%`,
            height: `${cloud.cloudHeight}%`,
            left: "-40%",
            top: `${cloud.top}%`,
            opacity: cloud.opacity,
            borderRadius: "50%",
            background: "white",
            filter: "blur(8px)",
            animation: `cloud-subtle-float-${cloud.index} ${cloud.duration}s linear ${cloud.delay}s infinite`,
          }}
        >
          <style>
            {`
              @keyframes cloud-subtle-float-${cloud.index} {
                0% { transform: translateX(0); opacity: ${
                  cloud.opacity - 0.03
                }; }
                50% { opacity: ${cloud.opacity}; }
                100% { transform: translateX(${
                  100 + cloud.cloudWidth
                }%); opacity: ${cloud.opacity - 0.03}; }
              }
            `}
          </style>
        </div>
      ))}
    </div>
  );
});

CloudAnimation.displayName = "CloudAnimation";

// Similar memoization for other animations...
const PartlyCloudyAnimation = React.memo(({ isDay = true }) => {
  const clouds = useMemo(() => {
    return Array.from({ length: 2 }).map((_, i) => ({
      duration: 90 + Math.random() * 40,
      delay: i * 15,
      top: i === 0 ? 15 + Math.random() * 10 : 75 + Math.random() * 10,
      cloudWidth: 50 + Math.random() * 20,
      cloudHeight: 12 + Math.random() * 8,
      opacity: 0.1 + Math.random() * 0.05,
      index: i,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute rounded-full will-change-transform"
        style={{
          background: isDay
            ? "radial-gradient(circle at 50% 50%, rgba(255, 220, 100, 0.1) 0%, rgba(255, 220, 100, 0.03) 50%, transparent 70%)"
            : "radial-gradient(circle at 50% 50%, rgba(210, 230, 255, 0.08) 0%, rgba(210, 230, 255, 0.02) 50%, transparent 70%)",
          width: "40%",
          height: "40%",
          left: "30%",
          top: "30%",
          opacity: 0.7,
          filter: "blur(3px)",
          animation: "partly-subtle-glow 8s ease-in-out infinite",
        }}
      >
        <style>
          {`
            @keyframes partly-subtle-glow {
              0%, 100% { transform: scale(1); opacity: 0.6; }
              50% { transform: scale(1.02); opacity: 0.7; }
            }
          `}
        </style>
      </div>

      {clouds.map((cloud) => (
        <div
          key={`partly-cloud-${cloud.index}`}
          className="absolute will-change-transform"
          style={{
            width: `${cloud.cloudWidth}%`,
            height: `${cloud.cloudHeight}%`,
            left: "-50%",
            top: `${cloud.top}%`,
            opacity: cloud.opacity,
            background: "white",
            borderRadius: "30% 70% 50% 50% / 40% 40% 60% 60%",
            filter: "blur(5px)",
            animation: `partly-cloud-drift-${cloud.index} ${cloud.duration}s linear ${cloud.delay}s infinite`,
          }}
        >
          <style>
            {`
              @keyframes partly-cloud-drift-${cloud.index} {
                0% { transform: translateX(0) scale(0.9); opacity: ${
                  cloud.opacity - 0.04
                }; }
                50% { transform: translateX(75%) scale(1.1); opacity: ${
                  cloud.opacity
                }; }
                100% { transform: translateX(${
                  100 + cloud.cloudWidth
                }%) scale(0.9); opacity: ${cloud.opacity - 0.04}; }
              }
            `}
          </style>
        </div>
      ))}
    </div>
  );
});

PartlyCloudyAnimation.displayName = "PartlyCloudyAnimation";

const BuildProgress = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [floors, setFloors] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [isDay, setIsDay] = useState(true);
  const [selectedForecastDay, setSelectedForecastDay] = useState(0);
  const [locationTime, setLocationTime] = useState(null);
  const [projectTimezone, setProjectTimezone] = useState(null);

  // Add this ref to track previous isDay value
  const prevIsDayRef = useRef(true);

  // Map WMO codes to conditions
  const wmoToCondition = (code) => {
    const map = {
      0: "Clear",
      1: "Clear",
      2: "Partly Cloudy",
      3: "Cloudy",
      45: "Fog",
      48: "Fog",
      51: "Drizzle",
      53: "Drizzle",
      55: "Drizzle",
      56: "Freezing Drizzle",
      57: "Freezing Drizzle",
      61: "Rain",
      63: "Rain",
      65: "Heavy Rain",
      66: "Freezing Rain",
      67: "Freezing Rain",
      71: "Snow",
      73: "Snow",
      75: "Heavy Snow",
      77: "Snow Grains",
      80: "Rain Showers",
      81: "Rain Showers",
      82: "Heavy Rain Showers",
      85: "Snow Showers",
      86: "Snow Showers",
      95: "Thunderstorm",
      96: "Thunderstorm with Hail",
      99: "Thunderstorm with Hail",
    };
    return map[code] || "Clear";
  };

  const getWeatherIcon = (condition, isDay = true) => {
    const conditionLower = condition.toLowerCase();

    if (conditionLower.includes("clear")) {
      return isDay ? (
        <WiDaySunny className="text-yellow-400" />
      ) : (
        <WiNightClear className="text-blue-200" />
      );
    } else if (conditionLower.includes("partly cloudy")) {
      return isDay ? (
        <WiDayCloudy className="text-gray-400" />
      ) : (
        <WiNightCloudy className="text-gray-400" />
      );
    } else if (conditionLower.includes("cloudy")) {
      return <WiCloudy className="text-gray-400" />;
    } else if (conditionLower.includes("fog")) {
      return isDay ? (
        <WiDayFog className="text-gray-400" />
      ) : (
        <WiNightFog className="text-gray-400" />
      );
    } else if (conditionLower.includes("drizzle")) {
      return <WiRain className="text-blue-400" />;
    } else if (conditionLower.includes("rain")) {
      return isDay ? (
        <WiDayRain className="text-blue-500" />
      ) : (
        <WiNightRain className="text-blue-500" />
      );
    } else if (conditionLower.includes("snow")) {
      return isDay ? (
        <WiDaySnow className="text-blue-200" />
      ) : (
        <WiNightSnow className="text-blue-200" />
      );
    } else if (conditionLower.includes("thunder")) {
      return <WiThunderstorm className="text-yellow-500" />;
    } else {
      return isDay ? (
        <WiDaySunny className="text-yellow-400" />
      ) : (
        <WiNightClear className="text-blue-200" />
      );
    }
  };

  const fetchData = useCallback(async () => {
    let isMounted = true;
    setIsLoading(true);

    try {
      const projectData = await getProjectById(id);
      if (!isMounted) return;

      if (projectData.category !== "CNST") {
        toast.error("This project is not a construction project.");
        navigate("/projects");
        return;
      }

      setProject({
        id: projectData.id,
        name: projectData.name,
        city: projectData.city,
        model3durl: projectData.model3durl,
        floors: projectData.floors,
      });

      const floorsData = await getFloors(id);
      if (!isMounted) return;

      setFloors(
        floorsData.map((floor) => ({
          id: floor.id,
          name: floor.name,
          status: floor.status || "under_construction",
          contractor: floor.contractor || "TBD",
          completionDate: floor.completion_date || "TBD",
          layoutUrl: floor.layout_url || null,
          changeHistory: floor.change_history || [],
        }))
      );

      let timezone, lat, lon;
      const cityConfig = CITY_MAP[projectData.city];

      if (cityConfig) {
        ({ timezone, lat, lon } = cityConfig);
      } else {
        const address = projectData.city;
        const geocodeResponse = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
            address
          )}&format=json&addressdetails=1`,
          { headers: { "User-Agent": "BuildVisionApp" } }
        );
        const geocodeData = await geocodeResponse.json();
        if (!geocodeData.length) {
          throw new Error(`City not found: ${address}`);
        }
        ({ lat, lon } = geocodeData[0]);

        const timezoneResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
            lat
          )}&longitude=${encodeURIComponent(
            lon
          )}&current_weather=true&timezone=auto`
        );
        const timezoneData = await timezoneResponse.json();
        if (timezoneData.error) {
          throw new Error(`Timezone fetch failed: ${timezoneData.reason}`);
        }
        timezone = timezoneData.timezone;
      }

      if (!isMounted) return;
      setProjectTimezone(timezone);

      const initialTime = dayjs().tz(timezone);
      if (!isMounted) return;
      setLocationTime(initialTime);

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
          lat
        )}&longitude=${encodeURIComponent(
          lon
        )}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=${encodeURIComponent(
          timezone
        )}`
      );
      if (!weatherResponse.ok) {
        throw new Error(`Weather fetch failed: ${weatherResponse.statusText}`);
      }
      const weatherData = await weatherResponse.json();
      if (weatherData.error) {
        throw new Error(weatherData.reason || "Failed to fetch weather");
      }

      if (!isMounted) return;

      const hours = initialTime.hour();
      const isDayTime = hours >= 6 && hours < 20;
      setIsDay(isDayTime);

      setWeather({
        condition: wmoToCondition(weatherData.current_weather.weathercode),
        temp: Math.round(weatherData.current_weather.temperature),
        city: projectData.city,
        wmoCode: weatherData.current_weather.weathercode,
        windSpeed: weatherData.current_weather.windspeed,
        time: initialTime.format("h:mm a"),
        date: initialTime.format("MMM D"),
        isDay: isDayTime,
        timezone: timezone,
      });

      setForecast(
        weatherData.daily.time.slice(0, 7).map((time, index) => ({
          date: dayjs(time).tz(timezone).format("ddd"),
          fullDate: dayjs(time).tz(timezone).format("MMM D"),
          tempMax: Math.round(weatherData.daily.temperature_2m_max[index]),
          tempMin: Math.round(weatherData.daily.temperature_2m_min[index]),
          condition: wmoToCondition(weatherData.daily.weathercode[index]),
          wmoCode: weatherData.daily.weathercode[index],
        }))
      );
    } catch (err) {
      if (!isMounted) return;
      console.error("Error fetching data:", err);
      setError("Failed to load project or weather data.");
      toast.error("Failed to load: " + err.message);
      navigate("/projects");
    } finally {
      if (isMounted) {
        setIsLoading(false);
      }
    }

    return () => {
      isMounted = false;
    };
  }, [id, navigate]);

  useEffect(() => {
    if (!projectTimezone) return;

    const updateTime = () => {
      const currentTime = dayjs().tz(projectTimezone);
      setLocationTime(currentTime);

      if (selectedForecastDay === 0) {
        const hours = currentTime.hour();
        const isDayTime = hours >= 6 && hours < 20;

        // Only update weather state when time changes (not on every render)
        setWeather((prev) => {
          // If no weather data yet, don't update
          if (!prev) return prev;

          return {
            ...prev,
            time: currentTime.format("h:mm a"),
            date: currentTime.format("MMM D"),
            isDay: isDayTime,
          };
        });

        // Only update isDay if it actually changed
        if (isDayTime !== prevIsDayRef.current) {
          prevIsDayRef.current = isDayTime;
          setIsDay(isDayTime);
        }
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, [projectTimezone, selectedForecastDay]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFloorSelect = (floorId) => {
    const floor = floors.find((f) => f.id === floorId);
    if (floor) {
      setSelectedFloor(floor);
      setIsModalOpen(true);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedFloor(null);
  };

  const handleFloorUpdate = (updatedFloor) => {
    setFloors((prev) =>
      prev.map((f) => (f.id === updatedFloor.id ? updatedFloor : f))
    );
    setSelectedFloor(updatedFloor);
  };

  const handleForecastDaySelect = (index) => {
    if (index === selectedForecastDay) return;

    setSelectedForecastDay(index);
    const selectedDay = forecast[index];

    if (index === 0 && projectTimezone) {
      const currentTime = dayjs().tz(projectTimezone);
      const hours = currentTime.hour();
      const isDayTime = hours >= 6 && hours < 20;

      setWeather((prev) => ({
        ...prev,
        condition: selectedDay.condition,
        temp: selectedDay.tempMax,
        date: currentTime.format("MMM D"),
        time: currentTime.format("h:mm a"),
        isDay: isDayTime,
        wmoCode: selectedDay.wmoCode,
      }));
      setIsDay(isDayTime);
    } else {
      setWeather((prev) => ({
        ...prev,
        condition: selectedDay.condition,
        temp: selectedDay.tempMax,
        date: selectedDay.fullDate,
        time: "12:00 PM",
        isDay: true,
        wmoCode: selectedDay.wmoCode,
      }));
      setIsDay(true);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark flex items-center justify-center md:ml-72">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="w-16 h-16 border-4 border-builderSync-accent/30 border-t-builderSync-accent rounded-full animate-spin" />
          <p className="text-builderSync-text/70 font-medium">
            Loading build progress...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-builderSync-dark flex items-center justify-center md:ml-72 p-6">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 max-w-md animate-fade-in">
          <p className="text-red-400 text-center">{error}</p>
          <button
            onClick={() => navigate("/projects")}
            className="mt-4 w-full px-6 py-3 bg-builderSync-accent text-builderSync-dark rounded-lg font-semibold hover:bg-builderSync-hover transition-all duration-200"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter relative">
      {/* Layer 1: Sky Gradient Background */}
      <div
        className="fixed inset-0"
        style={{
          zIndex: 0,
          pointerEvents: "none",
          transition: "background 1s ease-in-out",
          background: getSkyGradient(weather?.condition, weather?.isDay),
        }}
      />

      {/* Layer 2: Sun/Moon - Simple and clean */}
      {weather &&
        (weather.condition.toLowerCase().includes("clear") ||
          weather.condition.toLowerCase().includes("sunny") ||
          weather.condition.toLowerCase().includes("partly")) && (
          <SunMoonAnimation isDay={weather.isDay} />
        )}

      {/* 3D Model - z-index 2 (top) */}
      <div className="fixed inset-0" style={{ zIndex: 2 }}>
        <ModelViewer
          url={project.model3durl}
          floors={floors}
          onFloorSelect={handleFloorSelect}
          weather={weather?.condition}
          isDay={weather?.isDay}
        />
      </div>

      {/* Enhanced Weather Display - Top Left - SMALLER VERSION */}
      {weather && (
        <div className="fixed top-6 left-6 md:left-[304px] z-20 max-w-xs w-full animate-slide-in">
          <div className="bg-builderSync-card/80 backdrop-blur-xl rounded-xl border border-builderSync-border shadow-2xl overflow-hidden transition-all duration-300 hover:shadow-builderSync-accent/20 hover:border-builderSync-accent/50 group">
            {/* Current Weather Section */}
            <div className="p-4 relative">
              {/* Subtle background gradient */}
              <div
                className={`absolute inset-0 opacity-10 transition-opacity duration-500 ${
                  weather.condition.toLowerCase().includes("rain")
                    ? "bg-gradient-to-br from-blue-600 to-blue-800"
                    : weather.condition.toLowerCase().includes("snow")
                    ? "bg-gradient-to-br from-blue-200 to-blue-400"
                    : weather.condition.toLowerCase().includes("cloud")
                    ? "bg-gradient-to-br from-gray-400 to-gray-600"
                    : weather.isDay
                    ? "bg-gradient-to-br from-yellow-400 to-orange-500"
                    : "bg-gradient-to-br from-indigo-900 to-purple-900"
                }`}
              />

              {/* Weather animations */}
              {weather.condition.toLowerCase().includes("heavy rain") && (
                <RainAnimation intensity="heavy" />
              )}
              {(weather.condition.toLowerCase().includes("rain") ||
                weather.condition.toLowerCase().includes("shower") ||
                weather.condition.toLowerCase().includes("drizzle")) &&
                !weather.condition.toLowerCase().includes("heavy") && (
                  <RainAnimation intensity="normal" />
                )}
              {weather.condition.toLowerCase().includes("snow") && (
                <SnowAnimation />
              )}
              {weather.condition.toLowerCase().includes("thunder") && (
                <ThunderstormAnimation />
              )}
              {(weather.condition.toLowerCase().includes("fog") ||
                weather.condition.toLowerCase().includes("mist") ||
                weather.condition.toLowerCase().includes("haze")) && (
                <FogAnimation />
              )}
              {weather.condition.toLowerCase().includes("partly cloudy") && (
                <PartlyCloudyAnimation isDay={weather.isDay} />
              )}
              {weather.condition.toLowerCase().includes("cloud") &&
                !weather.condition.toLowerCase().includes("partly") && (
                  <CloudAnimation />
                )}

              {/* Weather Content */}
              <div className="relative">
                {/* Location and Temperature Row */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <MapPinIcon className="w-4 h-4 text-builderSync-accent flex-shrink-0" />
                      <h3 className="text-base font-bold text-builderSync-text truncate">
                        {weather.city}
                      </h3>
                    </div>
                    <div className="flex flex-col gap-0.5 text-xs text-builderSync-text/70">
                      <div className="flex items-center gap-1.5">
                        <CalendarIcon className="w-3 h-3 text-builderSync-accent/70" />
                        <span>{weather.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ClockIcon className="w-3 h-3 text-builderSync-accent/70" />
                        <span>{weather.time}</span>
                      </div>
                    </div>
                  </div>

                  {/* Temperature Display */}
                  <div className="text-right">
                    <div className="text-3xl font-bold text-builderSync-text mb-0.5 group-hover:scale-105 transition-transform duration-300">
                      {weather.temp}°
                    </div>
                    <div className="flex items-center justify-end gap-1 text-builderSync-text/70">
                      <WiStrongWind className="text-builderSync-accent text-lg" />
                      <span className="text-xs font-medium">
                        {weather.windSpeed} km/h
                      </span>
                    </div>
                  </div>
                </div>

                {/* Weather Condition */}
                <div className="flex items-center gap-2 p-2 bg-builderSync-dark/40 rounded-lg border border-builderSync-border/50">
                  <div className="text-3xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    {getWeatherIcon(weather.condition, weather.isDay)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-builderSync-text truncate">
                      {weather.condition}
                    </p>
                    <p className="text-[10px] text-builderSync-text/60">
                      Current conditions
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-builderSync-border to-transparent" />

            {/* 7-Day Forecast - More Compact */}
            <div className="p-3 bg-builderSync-dark/30">
              <h4 className="text-xs font-bold text-builderSync-accent mb-2 flex items-center gap-1.5">
                <CalendarIcon className="w-3 h-3" />
                7-Day Forecast
              </h4>
              <div className="grid grid-cols-7 gap-1">
                {forecast.map((day, index) => (
                  <button
                    key={index}
                    onClick={() => handleForecastDaySelect(index)}
                    className={`relative flex flex-col items-center p-1.5 rounded-lg transition-all duration-200 ${
                      selectedForecastDay === index
                        ? "bg-builderSync-accent text-builderSync-dark shadow-lg scale-105"
                        : "bg-builderSync-card/50 hover:bg-builderSync-card text-builderSync-text hover:scale-105"
                    }`}
                  >
                    {/* Day Label */}
                    <span
                      className={`text-[10px] font-bold mb-0.5 ${
                        selectedForecastDay === index
                          ? "text-builderSync-dark"
                          : "text-builderSync-text/80"
                      }`}
                    >
                      {index === 0 ? "Now" : day.date}
                    </span>

                    {/* Weather Icon */}
                    <div className="text-2xl my-0.5">
                      {getWeatherIcon(
                        day.condition,
                        index === 0 ? weather.isDay : true
                      )}
                    </div>

                    {/* Temperature */}
                    <div className="flex flex-col items-center text-[10px]">
                      <span
                        className={`font-bold ${
                          selectedForecastDay === index
                            ? "text-builderSync-dark"
                            : "text-builderSync-text"
                        }`}
                      >
                        {day.tempMax}°
                      </span>
                      <span
                        className={`text-[9px] ${
                          selectedForecastDay === index
                            ? "text-builderSync-dark/70"
                            : "text-builderSync-text/50"
                        }`}
                      >
                        {day.tempMin}°
                      </span>
                    </div>

                    {/* Selection Indicator */}
                    {selectedForecastDay === index && (
                      <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-builderSync-dark rounded-full" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floor Details Modal */}
      {isModalOpen && selectedFloor && (
        <FloorDetailsModal
          floor={selectedFloor}
          onClose={handleModalClose}
          onUpdate={handleFloorUpdate}
        />
      )}
    </div>
  );
};

export default BuildProgress;
