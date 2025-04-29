import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProjectById, getFloors } from "../../utils/api";
import toast from "react-hot-toast";
import ModelViewer from "./ModelViewer";
import FloorDetailsModal from "./FloorDetailsModal";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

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

// Fallback timezone and coordinate mapping for known cities
const CITY_MAP = {
  Ahmedabad: { timezone: "Asia/Kolkata", lat: 23.03, lon: 72.58 },
  Windsor: { timezone: "America/Toronto", lat: 42.31, lon: -83.04 },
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

// Ultra-realistic Rain Animation with depth, streaks and ripples
const RainAnimation = ({ intensity = "normal" }) => {
  // Create more drops for heavy rain
  const dropCount = intensity === "heavy" ? 45 : 25;
  const splashCount = intensity === "heavy" ? 12 : 6;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Rain layer with depth effect */}
      {Array.from({ length: 3 }).map((_, layerIndex) => {
        // Front layers have faster, larger drops
        const layerDepth = 1 - layerIndex * 0.3; // 1, 0.7, 0.4
        const layerSpeed = 0.3 + 0.2 * (3 - layerIndex); // Faster for foreground
        const dropSize = layerDepth * 0.8;
        const dropCount =
          intensity === "heavy"
            ? Math.floor(25 * layerDepth)
            : Math.floor(15 * layerDepth);

        return Array.from({ length: dropCount }).map((_, i) => {
          const duration = Math.random() * 0.4 + layerSpeed;
          const delay = Math.random() * 1.2;
          const angle = Math.random() * 5 + (intensity === "heavy" ? 15 : 10);
          const width = Math.random() * 0.5 + dropSize * 0.3;
          const height = Math.random() * 8 + dropSize * 8;
          const leftPos = Math.random() * 100;

          return (
            <div
              key={`layer-${layerIndex}-drop-${i}`}
              className="absolute"
              style={{
                width: `${width}px`,
                height: `${height}px`,
                left: `${leftPos}%`,
                top: `-10px`,
                opacity: Math.random() * 0.3 + 0.5 * layerDepth,
                background: `linear-gradient(to bottom, 
                  rgba(${220 + layerIndex * 10}, ${
                  240 + layerIndex * 5
                }, 255, 0.05), 
                  rgba(${220 + layerIndex * 10}, ${
                  240 + layerIndex * 5
                }, 255, ${0.5 * layerDepth})
                )`,
                borderRadius: "0 0 1px 1px",
                boxShadow: `0 0 ${layerDepth}px rgba(255, 255, 255, ${
                  0.3 * layerDepth
                })`,
                animation: `rain-${layerIndex}-${i} ${duration}s linear ${delay}s infinite`,
                zIndex: 10 - layerIndex, // Front layer on top
              }}
            >
              <style>
                {`
                  @keyframes rain-${layerIndex}-${i} {
                    0% { 
                      transform: translateY(0) rotate(${angle}deg) scaleY(1); 
                      opacity: 0;
                    }
                    5% {
                      opacity: ${0.5 * layerDepth};
                    }
                    90% { 
                      opacity: ${0.7 * layerDepth};
                    }
                    100% { 
                      transform: translateY(${
                        100 + Math.random() * 20
                      }px) rotate(${angle}deg) scaleY(${
                  1 + (intensity === "heavy" ? 0.5 : 0.3)
                }); 
                      opacity: 0;
                    }
                  }
                `}
              </style>
            </div>
          );
        });
      })}

      {/* Splash effect with ripples */}
      {Array.from({ length: splashCount }).map((_, i) => {
        const delay = Math.random() * 2;
        const duration = Math.random() * 0.4 + 0.4;
        const left = Math.random() * 100;
        const bottom = Math.random() * 20;
        const size = Math.random() * 3 + 2;

        return (
          <div
            key={`splash-${i}`}
            className="absolute"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${left}%`,
              bottom: `${bottom}%`,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0)",
              boxShadow: "0 0 0 0 rgba(255, 255, 255, 0)",
              animation: `splash-${i} ${duration}s linear ${delay}s infinite`,
            }}
          >
            <style>
              {`
                @keyframes splash-${i} {
                  0% { 
                    transform: scale(0.1);
                    opacity: 0;
                    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
                    background: rgba(255, 255, 255, 0);
                  }
                  10% { 
                    transform: scale(0.1);
                    opacity: 1;
                    background: rgba(255, 255, 255, 0.8);
                  }
                  30% {
                    background: rgba(255, 255, 255, 0.6);
                  }
                  70% {
                    transform: scale(3);
                    opacity: 0.5;
                    background: rgba(255, 255, 255, 0.2);
                  }
                  100% { 
                    transform: scale(4);
                    opacity: 0;
                    box-shadow: 0 0 3px 1px rgba(255, 255, 255, 0);
                    background: rgba(255, 255, 255, 0);
                  }
                }
              `}
            </style>
          </div>
        );
      })}

      {/* Mist overlay for heavy rain */}
      {intensity === "heavy" && (
        <div
          className="absolute inset-0"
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
};

// Enhanced Snow Animation with realistic flakes and depth
const SnowAnimation = () => {
  // Create different snow layers for depth effect
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Snow overlay for atmosphere */}
      <div
        className="absolute inset-0"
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

      {/* Generate multiple layers of snow for depth effect */}
      {Array.from({ length: 3 }).map((_, layerIndex) => {
        const depth = 1 - layerIndex * 0.3; // 1, 0.7, 0.4
        const count = Math.floor(12 * depth);
        const duration = 3 + layerIndex * 2; // Deeper layers fall slower

        return Array.from({ length: count }).map((_, i) => {
          const size = (Math.random() * 3 + 2) * depth;
          const delay = Math.random() * 5;
          const opacity = Math.random() * 0.3 + 0.7 * depth;
          const sway = 25 + layerIndex * 15; // Deeper layers sway more
          const rotateSpeed = Math.random() > 0.5 ? 1 : -1; // Random rotation direction

          // Generate a unique snowflake shape
          const rays = 6 + Math.floor(Math.random() * 3); // 6-8 rays per snowflake
          const rayLength = Math.random() * 0.5 + 0.5; // Vary ray length

          return (
            <div
              key={`snow-${layerIndex}-${i}`}
              className="absolute"
              style={{
                width: `${size}px`,
                height: `${size}px`,
                left: `${Math.random() * 100}%`,
                top: `-${size}px`,
                opacity,
                background: `radial-gradient(circle at center, 
                  rgba(255, 255, 255, ${0.9 * depth}) 0%, 
                  rgba(240, 245, 255, ${0.5 * depth}) 60%, 
                  rgba(240, 245, 255, 0) 100%)`,
                boxShadow: `0 0 ${3 * depth}px ${depth}px rgba(255, 255, 255, ${
                  0.3 * depth
                })`,
                borderRadius: "50%",
                animation: `snowfall-${layerIndex}-${i} ${
                  duration + Math.random()
                }s ease-in-out ${delay}s infinite`,
                zIndex: 10 - layerIndex, // Keep foreground on top
              }}
            >
              <style>
                {`
                  @keyframes snowfall-${layerIndex}-${i} {
                    0% { 
                      transform: translateY(0) rotate(0deg) scale(0.8);
                      opacity: 0;
                    }
                    10% {
                      opacity: ${opacity};
                      transform: translateY(${10 * depth}px) 
                                 translateX(${Math.random() * 10 - 5}px) 
                                 rotate(${45 * rotateSpeed}deg) 
                                 scale(1);
                    }
                    25% { 
                      transform: translateY(${25 * depth}px) 
                                 translateX(${-sway / 2 + Math.random() * 10}px)
                                 rotate(${90 * rotateSpeed}deg) 
                                 scale(${0.9 + Math.random() * 0.2}); 
                      opacity: ${opacity};
                    }
                    50% { 
                      transform: translateY(${50 * depth}px) 
                                 translateX(${sway / 2 + Math.random() * 10}px)
                                 rotate(${180 * rotateSpeed}deg) 
                                 scale(${0.8 + Math.random() * 0.4}); 
                      opacity: ${opacity * 0.9};
                    }
                    75% { 
                      transform: translateY(${75 * depth}px) 
                                 translateX(${-sway + Math.random() * 10}px)
                                 rotate(${270 * rotateSpeed}deg) 
                                 scale(${0.9 + Math.random() * 0.2}); 
                      opacity: ${opacity * 0.8};
                    }
                    95% {
                      opacity: ${opacity * 0.7};
                    }
                    100% { 
                      transform: translateY(110px) 
                                 translateX(${sway + Math.random() * 10}px)
                                 rotate(${360 * rotateSpeed}deg) 
                                 scale(${0.7 + Math.random() * 0.3}); 
                      opacity: 0;
                    }
                  }
                `}
              </style>
            </div>
          );
        });
      })}
    </div>
  );
};

// Enhanced Thunderstorm Animation (continued)
const ThunderstormAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <RainAnimation intensity="heavy" />

      {/* Lightning bolt streaks */}
      {Array.from({ length: 3 }).map((_, i) => {
        const delay = i * 4 + Math.random() * 5;
        const width = 25 + Math.random() * 15;
        const left = 20 + Math.random() * 55;
        const brightness = Math.random() * 30 + 70; // Random brightness

        // Create SVG lightning paths for more realistic bolts
        const generateLightningPath = () => {
          let path = `M${50 + Math.random() * 10 - 5},0 `; // Start at top with slight variation

          // Generate 3-5 random zigs and zags
          const segments = 3 + Math.floor(Math.random() * 3);
          const segmentHeight = 100 / segments;

          for (let i = 1; i < segments; i++) {
            const y = i * segmentHeight;
            const xOffset = 25 - Math.random() * 50; // Random zigzag
            path += `L${50 + xOffset},${y} `;
          }

          // End at bottom with variation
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
                style={{
                  animation: `lightning-glow-${i} 0.2s ease-out ${delay}s infinite`,
                }}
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
                  0%, 98%, 100% { 
                    opacity: 0;
                  }
                  ${98.2 + Math.random() * 0.3}% { 
                    opacity: 1;
                  }
                  ${98.3 + Math.random() * 0.4}% { 
                    opacity: 0.3;
                  }
                  ${98.4 + Math.random() * 0.2}% { 
                    opacity: 0.8;
                  }
                  ${98.6 + Math.random() * 0.3}% { 
                    opacity: 0.2;
                  }
                  ${98.8 + Math.random() * 0.2}% { 
                    opacity: 0.1;
                  }
                }
                
                @keyframes lightning-glow-${i} {
                  0%, 100% { 
                    stroke-dashoffset: 0;
                  }
                  50% { 
                    stroke-dashoffset: 10;
                  }
                }
              `}
            </style>
          </div>
        );
      })}

      {/* Full screen flash effect */}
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
              0%, 80%, 100% { 
                opacity: 0; 
              }
              85%, 95% { 
                opacity: 0.2; 
              }
            }
          `}
        </style>
      </div>

      {/* Bright flash overlay */}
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
              0%, 96%, 98%, 100% { 
                background: rgba(255, 255, 220, 0);
              }
              96.5%, 97.5% { 
                background: rgba(255, 255, 220, 0.3);
              }
            }
          `}
        </style>
      </div>
    </div>
  );
};

// Enhanced Fog Animation with volumetric fog simulation
const FogAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Volumetric fog layers */}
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

      {/* Slow-moving fog patches */}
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

      {/* Overall atmospheric effect */}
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

// Refined Sunny/Clear Animation with subtle rays that don't obscure text
const SunnyAnimation = ({ isDay = true }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Sun/Moon glow with subtle pulsing effect */}
      <div 
        className="absolute rounded-full"
        style={{
          background: isDay 
            ? 'radial-gradient(circle at 50% 50%, rgba(255, 220, 100, 0.15) 0%, rgba(255, 220, 100, 0.05) 40%, transparent 70%)' 
            : 'radial-gradient(circle at 50% 50%, rgba(210, 230, 255, 0.1) 0%, rgba(210, 230, 255, 0.03) 50%, transparent 80%)',
          width: '60%',
          height: '60%',
          left: '20%',
          top: '20%',
          filter: 'blur(2px)',
          animation: `${isDay ? 'sun' : 'moon'}-subtle-pulse 8s ease-in-out infinite`,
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
      
      {/* Light rays or stars - much more subtle */}
      {isDay ? (
        // Subtle sun rays that don't cross text areas
        <>
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = i * 45;
            const length = 20 + Math.random() * 10; // Shorter rays
            const width = 0.5 + Math.random() * 1; // Thinner rays
            const opacity = 0.05 + Math.random() * 0.05; // Much lower opacity
            
            return (
              <div
                key={`sunray-${i}`}
                className="absolute"
                style={{
                  width: `${width}px`,
                  height: `${length}%`,
                  background: `linear-gradient(to bottom, rgba(255, 230, 150, ${opacity + 0.02}), transparent)`,
                  left: '50%',
                  top: '30%',
                  transformOrigin: 'top center',
                  transform: `translateX(-50%) rotate(${angle}deg)`,
                  animation: `subtle-sunray-${i} ${3 + Math.random()}s ease-in-out infinite`,
                  animationDelay: `${i * 0.2}s`,
                }}
              >
                <style>
                  {`
                    @keyframes subtle-sunray-${i} {
                      0%, 100% { opacity: ${opacity}; height: ${length}%; }
                      50% { opacity: ${opacity + 0.03}; height: ${length + 3}%; }
                    }
                  `}
                </style>
              </div>
            );
          })}
        </>
      ) : (
        // Subtle stars for night - fewer and less bright
        <>
          {Array.from({ length: 8 }).map((_, i) => { // Reduced number of stars
            const size = Math.random() * 1.5 + 0.5; // Smaller stars
            const left = Math.random() * 80 + 10;
            const top = Math.random() * 80 + 10;
            const duration = Math.random() * 3 + 2;
            const delay = Math.random() * 3;
            const opacity = 0.3 + Math.random() * 0.2; // Lower base opacity
            
            return (
              <div
                key={`star-${i}`}
                className="absolute rounded-full"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  left: `${left}%`,
                  top: `${top}%`,
                  background: 'white',
                  opacity: opacity,
                  animation: `subtle-star-${i} ${duration}s ease-in-out ${delay}s infinite alternate`,
                }}
              >
                <style>
                  {`
                    @keyframes subtle-star-${i} {
                      0% { opacity: ${opacity - 0.1}; transform: scale(0.8); }
                      100% { opacity: ${opacity + 0.1}; transform: scale(1.1); }
                    }
                  `}
                </style>
              </div>
            );
          })}
        </>
      )}

      {/* Very subtle atmospheric effect */}
      <div
        className="absolute inset-0"
        style={{
          background: isDay
            ? 'linear-gradient(to bottom, rgba(255, 245, 230, 0.02), transparent)'
            : 'linear-gradient(to bottom, rgba(20, 30, 60, 0.02), transparent)',
          animation: `${isDay ? 'day' : 'night'}-subtle-atmosphere 10s ease-in-out infinite alternate`,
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
};

// Refined Cloud Animation that doesn't obscure text
const CloudAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Cloud overlay for very subtle atmospheric effect */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.02), rgba(240, 240, 245, 0.01))',
          animation: 'cloud-subtle-atmosphere 15s ease-in-out infinite alternate',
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
      
      {/* Subtle cloud shapes that move along edges rather than center */}
      {Array.from({ length: 3 }).map((_, i) => {
        const duration = 70 + Math.random() * 50; // Slower movement
        const delay = i * 10;
        // Position clouds more at the top and bottom to avoid text in the middle
        const top = i === 1 ? 70 + Math.random() * 10 : 10 + Math.random() * 15;
        const opacity = 0.08 + Math.random() * 0.05; // Much lower opacity
        
        // Create a unique cloud shape
        const cloudWidth = 40 + Math.random() * 30;
        const cloudHeight = 15 + Math.random() * 10;
        
        return (
          <div
            key={`cloud-${i}`}
            className="absolute"
            style={{
              width: `${cloudWidth}%`,
              height: `${cloudHeight}%`,
              left: '-40%',
              top: `${top}%`,
              opacity: opacity,
              borderRadius: '50%',
              background: 'white',
              filter: 'blur(8px)',
              animation: `cloud-subtle-float-${i} ${duration}s linear ${delay}s infinite`,
            }}
          >
            <style>
              {`
                @keyframes cloud-subtle-float-${i} {
                  0% { transform: translateX(0); opacity: ${opacity - 0.03}; }
                  50% { opacity: ${opacity}; }
                  100% { transform: translateX(${100 + cloudWidth}%); opacity: ${opacity - 0.03}; }
                }
              `}
            </style>
          </div>
        );
      })}
    </div>
  );
};

// Refined Partly Cloudy Animation with better text visibility
const PartlyCloudyAnimation = ({ isDay = true }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Very subtle sun/moon glow */}
      <div
        className="absolute rounded-full"
        style={{
          background: isDay 
            ? 'radial-gradient(circle at 50% 50%, rgba(255, 220, 100, 0.1) 0%, rgba(255, 220, 100, 0.03) 50%, transparent 70%)' 
            : 'radial-gradient(circle at 50% 50%, rgba(210, 230, 255, 0.08) 0%, rgba(210, 230, 255, 0.02) 50%, transparent 70%)',
          width: '40%',
          height: '40%',
          left: '30%',
          top: '30%',
          opacity: 0.7,
          filter: 'blur(3px)',
          animation: 'partly-subtle-glow 8s ease-in-out infinite',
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

      {/* Clouds positioned to avoid text areas */}
      {Array.from({ length: 2 }).map((_, i) => {
        const duration = 90 + Math.random() * 40;
        const delay = i * 15;
        // Position clouds at top or bottom to avoid center text
        const top = i === 0 ? 15 + Math.random() * 10 : 75 + Math.random() * 10;
        const cloudWidth = 50 + Math.random() * 20;
        const cloudHeight = 12 + Math.random() * 8;
        const opacity = 0.1 + Math.random() * 0.05; // Low opacity
        
        return (
          <div
            key={`partly-cloud-${i}`}
            className="absolute"
            style={{
              width: `${cloudWidth}%`,
              height: `${cloudHeight}%`,
              left: '-50%',
              top: `${top}%`,
              opacity: opacity,
              background: 'white',
              borderRadius: '30% 70% 50% 50% / 40% 40% 60% 60%',
              filter: 'blur(5px)',
              animation: `partly-cloud-drift-${i} ${duration}s linear ${delay}s infinite`,
            }}
          >
            <style>
              {`
                @keyframes partly-cloud-drift-${i} {
                  0% { transform: translateX(0) scale(0.9); opacity: ${opacity - 0.04}; }
                  50% { transform: translateX(75%) scale(1.1); opacity: ${opacity}; }
                  100% { transform: translateX(${100 + cloudWidth}%) scale(0.9); opacity: ${opacity - 0.04}; }
                }
              `}
            </style>
          </div>
        );
      })}
    </div>
  );
};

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
  const [selectedForecastDay, setSelectedForecastDay] = useState(0); // 0 = today
  const [locationTime, setLocationTime] = useState(null);
  const [projectTimezone, setProjectTimezone] = useState(null);

  // Map WMO codes to conditions and icons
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

  // Fetch project, floors, and weather data
  const fetchData = useCallback(async () => {
    let isMounted = true; // Flag to track if component is still mounted
    setIsLoading(true);

    try {
      // Fetch project data
      const projectData = await getProjectById(id);
      if (!isMounted) return;

      if (projectData.category !== "CNST") {
        toast.error("This project is not a construction project.");
        navigate("/projects");
        return;
      }
      console.log(`Project city: "${projectData.city}"`);

      setProject({
        id: projectData.id,
        name: projectData.name,
        city: projectData.city,
        model3durl: projectData.model3durl,
        floors: projectData.floors,
      });

      // Fetch floors data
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

      // Get timezone and coordinates
      let timezone, lat, lon;
      const cityConfig = CITY_MAP[projectData.city];

      if (cityConfig) {
        // Use predefined timezone and coordinates
        ({ timezone, lat, lon } = cityConfig);
        console.log(
          `Using fallback for ${projectData.city}: timezone=${timezone}, lat=${lat}, lon=${lon}`
        );
      } else {
        // Geocode city to coordinates using Nominatim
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
        console.log(`Geocoded ${address} to lat: ${lat}, lon: ${lon}`);

        // Get timezone for the location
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
      console.log(`Project Timezone: ${timezone}`);

      // Set the current time directly in the project timezone
      // Skip worldtimeapi.org and use client-side timezone calculation to avoid rate limits
      const initialTime = dayjs().tz(timezone);
      console.log(
        `Initial Location Time: ${initialTime.format(
          "YYYY-MM-DD HH:mm:ss z"
        )} (${timezone})`
      );

      if (!isMounted) return;
      setLocationTime(initialTime);

      // Fetch weather data from Open-Meteo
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
        const errorText = await weatherResponse.text();
        console.error(
          `Weather API error: ${weatherResponse.statusText}, ${errorText}`
        );
        throw new Error(`Weather fetch failed: ${weatherResponse.statusText}`);
      }
      const weatherData = await weatherResponse.json();
      if (weatherData.error) {
        throw new Error(weatherData.reason || "Failed to fetch weather");
      }

      if (!isMounted) return;

      // Check if it's day or night based on location time
      const hours = initialTime.hour();
      const isDayTime = hours >= 6 && hours < 20; // Simple day/night check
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
      isMounted = false; // Cleanup function to prevent state updates after unmount
    };
  }, [id, navigate]);

  // Single, combined useEffect for time updates
  useEffect(() => {
    if (!projectTimezone) return;

    // Update function that handles both initial and interval updates
    const updateTime = () => {
      const currentTime = dayjs().tz(projectTimezone);

      // Only update time if we need to
      setLocationTime(currentTime);

      // Only update weather time if we're showing today's forecast
      if (weather && selectedForecastDay === 0) {
        const hours = currentTime.hour();
        const isDayTime = hours >= 6 && hours < 20;

        setWeather((prev) => ({
          ...prev,
          time: currentTime.format("h:mm a"),
          date: currentTime.format("MMM D"),
          isDay: isDayTime,
        }));

        if (isDayTime !== isDay) {
          setIsDay(isDayTime);
        }
      }
    };

    // Run once immediately on mount or timezone change
    updateTime();

    // Then update every minute
    const interval = setInterval(updateTime, 60000);

    // Clean up on unmount or when dependencies change
    return () => clearInterval(interval);
  }, [projectTimezone, selectedForecastDay]); // Note: weather and isDay are NOT in the dependency array

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle floor selection from 3D model
  const handleFloorSelect = (floorId) => {
    const floor = floors.find((f) => f.id === floorId);
    if (floor) {
      setSelectedFloor(floor);
      setIsModalOpen(true);
    }
  };

  // Close modal
  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedFloor(null);
  };

  // Update floor data after upload or changes
  const handleFloorUpdate = (updatedFloor) => {
    setFloors((prev) =>
      prev.map((f) => (f.id === updatedFloor.id ? updatedFloor : f))
    );
    setSelectedFloor(updatedFloor);
  };

  // Handle forecast day selection
  const handleForecastDaySelect = (index) => {
    if (index === selectedForecastDay) return; // Don't update if already selected

    setSelectedForecastDay(index);

    // Update current weather display to show selected day's forecast
    const selectedDay = forecast[index];

    if (index === 0 && projectTimezone) {
      // For today, use the current time at project location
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
      // For future days, assume daytime and use forecast date
      setWeather((prev) => ({
        ...prev,
        condition: selectedDay.condition,
        temp: selectedDay.tempMax,
        date: selectedDay.fullDate,
        time: "12:00 PM", // Default to noon for future days
        isDay: true,
        wmoCode: selectedDay.wmoCode,
      }));
      setIsDay(true);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center md:ml-64">
        <svg
          className="animate-spin h-8 w-8 text-builderSync-accent"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center md:ml-64">
        <p className="text-red-400 bg-red-900/20 p-4 rounded-md">{error}</p>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter relative">
      {/* Full-screen 3D Model */}
      <div className="absolute inset-0 z-0">
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
            transition: "background 1s",
            background: getSkyGradient(weather?.condition, weather?.isDay),
          }}
        />
        <ModelViewer
          url={project.model3durl}
          floors={floors}
          onFloorSelect={handleFloorSelect}
          weather={weather?.condition}
          isDay={weather?.isDay}
        />
      </div>

      {/* Modern Weather Display and Forecast - Less prominent */}
      {weather && (
        <div className="fixed top-4 md:left-[276px] left-4 z-10 max-w-xs w-full opacity-80 hover:opacity-100 transition-opacity">
          <div className="bg-builderSync-card/70 backdrop-blur-md rounded-xl border border-builderSync-border shadow-lg overflow-hidden animate-fade-in">
            {/* Current Weather */}
            <div className="p-4 relative">
              {/* Background gradient based on weather */}
              <div
                className={`absolute inset-0 opacity-20 ${
                  weather.condition.toLowerCase().includes("rain")
                    ? "bg-gradient-to-br from-blue-700 to-blue-900"
                    : weather.condition.toLowerCase().includes("snow")
                    ? "bg-gradient-to-br from-blue-100 to-blue-300"
                    : weather.condition.toLowerCase().includes("cloud")
                    ? "bg-gradient-to-br from-gray-400 to-gray-600"
                    : weather.isDay
                    ? "bg-gradient-to-br from-yellow-400 to-orange-500"
                    : "bg-gradient-to-br from-blue-900 to-indigo-900"
                }`}
              ></div>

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
              {(weather.condition.toLowerCase().includes("clear") ||
                weather.condition.toLowerCase().includes("sunny")) && (
                <SunnyAnimation isDay={weather.isDay} />
              )}

              <div className="relative">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold">{weather.city}</h3>
                    <p className="text-builderSync-accent text-xs">
                      {weather.date}
                    </p>
                    <p className="text-builderSync-accent/80 text-xs">
                      {weather.time}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold">{weather.temp}°C</div>
                    <div className="flex items-center justify-end">
                      <WiStrongWind className="text-builderSync-accent text-base" />
                      <span className="text-builderSync-accent text-xs ml-1">
                        {weather.windSpeed} km/h
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center mt-3">
                  <div className="text-4xl">
                    {getWeatherIcon(weather.condition, weather.isDay)}
                  </div>
                  <p className="text-base font-medium ml-2">
                    {weather.condition}
                  </p>
                </div>
              </div>
            </div>

            {/* 7-day forecast */}
            <div className="bg-builderSync-dark/50 p-3">
              <h4 className="text-xs font-semibold mb-2 text-builderSync-accent">
                7-Day Forecast
              </h4>
              <div className="grid grid-cols-7 gap-1">
                {forecast.map((day, index) => (
                  <div
                    key={index}
                    className={`text-center p-1 rounded-lg cursor-pointer transition-all ${
                      selectedForecastDay === index
                        ? "bg-builderSync-accent/20 border border-builderSync-accent"
                        : "hover:bg-builderSync-card/50"
                    }`}
                    onClick={() => handleForecastDaySelect(index)}
                  >
                    <p className="text-xs font-medium mb-1">{day.date}</p>
                    <div className="text-xl mx-auto">
                      {getWeatherIcon(
                        day.condition,
                        index === 0 ? weather.isDay : true
                      )}
                    </div>
                    <div className="flex flex-col text-xs mt-1">
                      <span className="font-medium">{day.tempMax}°</span>
                      <span className="text-builderSync-accent/80 text-[10px]">
                        {day.tempMin}°
                      </span>
                    </div>
                  </div>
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
