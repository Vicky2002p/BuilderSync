import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProjectById, getFloors, uploadFile } from "../../utils/api";
import toast from "react-hot-toast";
import ModelViewer from "./ModelViewer";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

// Extend dayjs with plugins
dayjs.extend(utc);
dayjs.extend(timezone);

// Fallback timezone and coordinate mapping for known cities
const CITY_MAP = {
  Ahmedabad: { timezone: "Asia/Kolkata", lat: 23.03, lon: 72.58 },
  Windsor: { timezone: "America/Toronto", lat: 42.31, lon: -83.04 },
};

// Fallback weather state
const FALLBACK_WEATHER = {
  condition: "Clear",
  temperature: 20,
  windSpeed: 5,
  isDay: true,
  city: "Unknown",
  timezone: "UTC",
};

// Function to get sky gradient based on weather condition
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

// Optimized Rain Animation
const RainAnimation = ({ intensity = "normal" }) => {
  const dropCount = intensity === "heavy" ? 30 : 15; // Reduced counts
  const splashCount = intensity === "heavy" ? 8 : 4;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 2 }).map((_, layerIndex) => {
        const layerDepth = 1 - layerIndex * 0.4;
        const layerSpeed = 0.4 + 0.2 * (2 - layerIndex);
        const dropSize = layerDepth * 0.8;
        const dropCountLayer =
          intensity === "heavy"
            ? Math.floor(15 * layerDepth)
            : Math.floor(10 * layerDepth);

        return Array.from({ length: dropCountLayer }).map((_, i) => {
          const duration = Math.random() * 0.3 + layerSpeed;
          const delay = Math.random() * 1;
          const angle = Math.random() * 4 + (intensity === "heavy" ? 12 : 8);
          const width = Math.random() * 0.4 + dropSize * 0.3;
          const height = Math.random() * 6 + dropSize * 6;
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
                opacity: Math.random() * 0.2 + 0.4 * layerDepth,
                background: `linear-gradient(to bottom, 
                  rgba(${220 + layerIndex * 10}, ${
                  240 + layerIndex * 5
                }, 255, 0.05), 
                  rgba(${220 + layerIndex * 10}, ${
                  240 + layerIndex * 5
                }, 255, ${0.4 * layerDepth})
                )`,
                borderRadius: "0 0 1px 1px",
                boxShadow: `0 0 ${layerDepth}px rgba(255, 255, 255, ${
                  0.2 * layerDepth
                })`,
                animation: `rain-${layerIndex}-${i} ${duration}s linear ${delay}s infinite`,
                zIndex: 10 - layerIndex,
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
                      opacity: ${0.4 * layerDepth};
                    }
                    90% { 
                      opacity: ${0.6 * layerDepth};
                    }
                    100% { 
                      transform: translateY(${
                        100 + Math.random() * 15
                      }px) rotate(${angle}deg) scaleY(${
                  1 + (intensity === "heavy" ? 0.4 : 0.2)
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

      {Array.from({ length: splashCount }).map((_, i) => {
        const delay = Math.random() * 1.5;
        const duration = Math.random() * 0.3 + 0.3;
        const left = Math.random() * 100;
        const bottom = Math.random() * 15;
        const size = Math.random() * 2 + 1.5;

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
                    opacity: 0.8;
                    background: rgba(255, 255, 255, 0.7);
                  }
                  30% {
                    background: rgba(255, 255, 255, 0.5);
                  }
                  70% {
                    transform: scale(2.5);
                    opacity: 0.4;
                    background: rgba(255, 255, 255, 0.15);
                  }
                  100% { 
                    transform: scale(3.5);
                    opacity: 0;
                    boxShadow: 0 0 2px 0.5px rgba(255, 255, 255, 0);
                    background: rgba(255, 255, 255, 0);
                  }
                }
              `}
            </style>
          </div>
        );
      })}

      {intensity === "heavy" && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255, 255, 255, 0.04), rgba(200, 225, 255, 0.08))",
            animation: "rain-mist 5s ease-in-out infinite alternate",
          }}
        >
          <style>
            {`
              @keyframes rain-mist {
                0% { opacity: 0.2; }
                100% { opacity: 0.4; }
              }
            `}
          </style>
        </div>
      )}
    </div>
  );
};

// Optimized Snow Animation
const SnowAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(255, 255, 255, 0.02), rgba(220, 240, 255, 0.05))",
          animation: "snow-overlay 10s ease-in-out infinite alternate",
        }}
      >
        <style>
          {`
            @keyframes snow-overlay {
              0% { opacity: 0.4; }
              100% { opacity: 0.7; }
            }
          `}
        </style>
      </div>

      {Array.from({ length: 2 }).map((_, layerIndex) => {
        const depth = 1 - layerIndex * 0.4;
        const count = Math.floor(8 * depth);
        const duration = 4 + layerIndex * 2;

        return Array.from({ length: count }).map((_, i) => {
          const size = (Math.random() * 2 + 1.5) * depth;
          const delay = Math.random() * 4;
          const opacity = Math.random() * 0.2 + 0.6 * depth;
          const sway = 20 + layerIndex * 10;
          const rotateSpeed = Math.random() > 0.5 ? 1 : -1;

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
                  rgba(255, 255, 255, ${0.8 * depth}) 0%, 
                  rgba(240, 245, 255, ${0.4 * depth}) 60%, 
                  rgba(240, 245, 255, 0) 100%)`,
                boxShadow: `0 0 ${2 * depth}px ${depth}px rgba(255, 255, 255, ${
                  0.2 * depth
                })`,
                borderRadius: "50%",
                animation: `snowfall-${layerIndex}-${i} ${
                  duration + Math.random() * 0.5
                }s ease-in-out ${delay}s infinite`,
                zIndex: 10 - layerIndex,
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
                                 translateX(${Math.random() * 8 - 4}px) 
                                 rotate(${45 * rotateSpeed}deg) 
                                 scale(1);
                    }
                    25% { 
                      transform: translateY(${25 * depth}px) 
                                 translateX(${-sway / 2 + Math.random() * 8}px)
                                 rotate(${90 * rotateSpeed}deg) 
                                 scale(${0.9 + Math.random() * 0.1}); 
                      opacity: ${opacity};
                    }
                    50% { 
                      transform: translateY(${50 * depth}px) 
                                 translateX(${sway / 2 + Math.random() * 8}px)
                                 rotate(${180 * rotateSpeed}deg) 
                                 scale(${0.8 + Math.random() * 0.3}); 
                      opacity: ${opacity * 0.9};
                    }
                    75% { 
                      transform: translateY(${75 * depth}px) 
                                 translateX(${-sway + Math.random() * 8}px)
                                 rotate(${270 * rotateSpeed}deg) 
                                 scale(${0.9 + Math.random() * 0.1}); 
                      opacity: ${opacity * 0.8};
                    }
                    95% {
                      opacity: ${opacity * 0.6};
                    }
                    100% { 
                      transform: translateY(100px) 
                                 translateX(${sway + Math.random() * 8}px)
                                 rotate(${360 * rotateSpeed}deg) 
                                 scale(${0.7 + Math.random() * 0.2}); 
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

// Optimized Thunderstorm Animation
const ThunderstormAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <RainAnimation intensity="heavy" />

      {Array.from({ length: 2 }).map((_, i) => {
        const delay = i * 5 + Math.random() * 4;
        const width = 20 + Math.random() * 10;
        const left = 25 + Math.random() * 50;
        const brightness = Math.random() * 20 + 80;

        const generateLightningPath = () => {
          let path = `M${50 + Math.random() * 8 - 4},0 `;
          const segments = 3;
          const segmentHeight = 100 / segments;

          for (let i = 1; i < segments; i++) {
            const y = i * segmentHeight;
            const xOffset = 20 - Math.random() * 40;
            path += `L${50 + xOffset},${y} `;
          }

          path += `L${45 + Math.random() * 10},100`;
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
              height: "70%",
              opacity: 0,
              animation: `lightning-flash-${i} ${
                10 + Math.random() * 4
              }s linear ${delay}s infinite`,
            }}
          >
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 100 100"
              style={{
                filter: `drop-shadow(0 0 4px rgba(255, 255, ${
                  brightness + 140
                }, 0.7))`,
              }}
            >
              <path
                d={lightningPath}
                stroke={`rgba(255, 255, ${brightness + 140}, 0.9)`}
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="1, 8"
                style={{
                  animation: `lightning-glow-${i} 0.15s ease-out ${delay}s infinite`,
                }}
              />
              <path
                d={lightningPath}
                stroke={`rgba(255, 255, ${brightness + 160}, 0.7)`}
                strokeWidth="0.8"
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
                  ${98.5 + Math.random() * 0.2}% { 
                    opacity: 1;
                  }
                  ${98.7 + Math.random() * 0.3}% { 
                    opacity: 0.4;
                  }
                  ${98.9 + Math.random() * 0.2}% { 
                    opacity: 0.7;
                  }
                  ${99.1 + Math.random() * 0.2}% { 
                    opacity: 0.3;
                  }
                }
                
                @keyframes lightning-glow-${i} {
                  0%, 100% { 
                    stroke-dashoffset: 0;
                  }
                  50% { 
                    stroke-dashoffset: 8;
                  }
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
            "radial-gradient(circle at 50% 30%, rgba(255, 255, 200, 0.15) 0%, rgba(255, 255, 200, 0.08) 30%, transparent 70%)",
          animation: "thunder-ambient 10s ease-in-out infinite alternate",
        }}
      >
        <style>
          {`
            @keyframes thunder-ambient {
              0%, 80%, 100% { 
                opacity: 0; 
              }
              85%, 95% { 
                opacity: 0.15; 
              }
            }
          `}
        </style>
      </div>

      <div
        className="absolute inset-0"
        style={{
          background: "rgba(255, 255, 220, 0)",
          animation: "thunder-flash 8s ease-out infinite",
        }}
      >
        <style>
          {`
            @keyframes thunder-flash {
              0%, 96%, 98%, 100% { 
                background: rgba(255, 255, 220, 0);
              }
              96.5%, 97.5% { 
                background: rgba(255, 255, 220, 0.25);
              }
            }
          `}
        </style>
      </div>
    </div>
  );
};

// Optimized Fog Animation
const FogAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 3 }).map((_, i) => {
        const duration = Math.random() * 20 + 30;
        const delay = i * 2;
        const height = Math.random() * 20 + 10;
        const top = i * 15 + Math.random() * 5;
        const opacity = 0.08 + Math.random() * 0.15;

        return (
          <div
            key={`fog-layer-${i}`}
            className="absolute"
            style={{
              background:
                i % 2 === 0
                  ? "linear-gradient(to right, transparent, rgba(255, 255, 255, 0.12) 20%, rgba(255, 255, 255, 0.15) 40%, rgba(255, 255, 255, 0.15) 60%, rgba(255, 255, 255, 0.12) 80%, transparent)"
                  : "linear-gradient(to right, transparent, rgba(255, 255, 255, 0.08) 30%, rgba(255, 255, 255, 0.12) 50%, rgba(255, 255, 255, 0.08) 70%, transparent)",
              width: "200%",
              height: `${height}px`,
              left: "-100%",
              top: `${top}%`,
              opacity,
              borderRadius: `${Math.random() * 80 + 40}px / ${
                Math.random() * 15 + 8
              }px`,
              boxShadow: "0 0 15px 4px rgba(255, 255, 255, 0.04)",
              filter: "blur(2px)",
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

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.04) 40%, rgba(255, 255, 255, 0.01) 70%, transparent)",
          animation: "fog-pulse 12s ease-in-out infinite alternate",
        }}
      >
        <style>
          {`
            @keyframes fog-pulse {
              0% { opacity: 0.6; backdrop-filter: blur(0.4px); }
              100% { opacity: 0.9; backdrop-filter: blur(0.8px); }
            }
          `}
        </style>
      </div>
    </div>
  );
};

// Optimized Sunny/Clear Animation
const SunnyAnimation = ({ isDay = true }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute rounded-full"
        style={{
          background: isDay
            ? "radial-gradient(circle at 50% 50%, rgba(255, 220, 100, 0.12) 0%, rgba(255, 220, 100, 0.04) 40%, transparent 70%)"
            : "radial-gradient(circle at 50% 50%, rgba(210, 230, 255, 0.08) 0%, rgba(210, 230, 255, 0.02) 50%, transparent 80%)",
          width: "50%",
          height: "50%",
          left: "25%",
          top: "25%",
          filter: "blur(1.5px)",
          animation: `${
            isDay ? "sun" : "moon"
          }-subtle-pulse 10s ease-in-out infinite`,
          opacity: 0.7,
        }}
      >
        <style>
          {`
            @keyframes sun-subtle-pulse {
              0%, 100% { transform: scale(1); opacity: 0.6; }
              50% { transform: scale(1.02); opacity: 0.7; }
            }
            
            @keyframes moon-subtle-pulse {
              0%, 100% { transform: scale(1); opacity: 0.5; }
              50% { transform: scale(1.01); opacity: 0.6; }
            }
          `}
        </style>
      </div>

      {isDay ? (
        <>
          {Array.from({ length: 6 }).map((_, i) => {
            const angle = i * 60;
            const length = 15 + Math.random() * 8;
            const width = 0.4 + Math.random() * 0.8;
            const opacity = 0.04 + Math.random() * 0.04;

            return (
              <div
                key={`sunray-${i}`}
                className="absolute"
                style={{
                  width: `${width}px`,
                  height: `${length}%`,
                  background: `linear-gradient(to bottom, rgba(255, 230, 150, ${
                    opacity + 0.01
                  }), transparent)`,
                  left: "50%",
                  top: "30%",
                  transformOrigin: "top center",
                  transform: `translateX(-50%) rotate(${angle}deg)`,
                  animation: `subtle-sunray-${i} ${
                    4 + Math.random() * 0.5
                  }s ease-in-out infinite`,
                  animationDelay: `${i * 0.15}s`,
                }}
              >
                <style>
                  {`
                    @keyframes subtle-sunray-${i} {
                      0%, 100% { opacity: ${opacity}; height: ${length}%; }
                      50% { opacity: ${opacity + 0.02}; height: ${
                    length + 2
                  }%; }
                    }
                  `}
                </style>
              </div>
            );
          })}
        </>
      ) : (
        <>
          {Array.from({ length: 6 }).map((_, i) => {
            const size = Math.random() * 1 + 0.4;
            const left = Math.random() * 80 + 10;
            const top = Math.random() * 80 + 10;
            const duration = Math.random() * 2 + 1.5;
            const delay = Math.random() * 2;
            const opacity = 0.2 + Math.random() * 0.15;

            return (
              <div
                key={`star-${i}`}
                className="absolute rounded-full"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  left: `${left}%`,
                  top: `${top}%`,
                  background: "white",
                  opacity: opacity,
                  animation: `subtle-star-${i} ${duration}s ease-in-out ${delay}s infinite alternate`,
                }}
              >
                <style>
                  {`
                    @keyframes subtle-star-${i} {
                      0% { opacity: ${opacity - 0.08}; transform: scale(0.7); }
                      100% { opacity: ${opacity + 0.08}; transform: scale(1); }
                    }
                  `}
                </style>
              </div>
            );
          })}
        </>
      )}

      <div
        className="absolute inset-0"
        style={{
          background: isDay
            ? "linear-gradient(to bottom, rgba(255, 245, 230, 0.01), transparent)"
            : "linear-gradient(to bottom, rgba(20, 30, 60, 0.01), transparent)",
          animation: `${
            isDay ? "day" : "night"
          }-subtle-atmosphere 12s ease-in-out infinite alternate`,
          opacity: 0.3,
        }}
      >
        <style>
          {`
            @keyframes day-subtle-atmosphere {
              0% { opacity: 0.2; }
              100% { opacity: 0.3; }
            }
            
            @keyframes night-subtle-atmosphere {
              0% { opacity: 0.2; }
              100% { opacity: 0.4; }
            }
          `}
        </style>
      </div>
    </div>
  );
};

// Optimized Cloud Animation
const CloudAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(255, 255, 255, 0.01), rgba(240, 240, 245, 0.01))",
          animation:
            "cloud-subtle-atmosphere 12s ease-in-out infinite alternate",
          opacity: 0.4,
        }}
      >
        <style>
          {`
            @keyframes cloud-subtle-atmosphere {
              0% { opacity: 0.3; }
              100% { opacity: 0.4; }
            }
          `}
        </style>
      </div>

      {Array.from({ length: 2 }).map((_, i) => {
        const duration = 60 + Math.random() * 40;
        const delay = i * 8;
        const top = i === 1 ? 65 + Math.random() * 10 : 15 + Math.random() * 10;
        const opacity = 0.06 + Math.random() * 0.04;

        const cloudWidth = 35 + Math.random() * 20;
        const cloudHeight = 12 + Math.random() * 8;

        return (
          <div
            key={`cloud-${i}`}
            className="absolute"
            style={{
              width: `${cloudWidth}%`,
              height: `${cloudHeight}%`,
              left: "-40%",
              top: `${top}%`,
              opacity: opacity,
              borderRadius: "50%",
              background: "white",
              filter: "blur(6px)",
              animation: `cloud-subtle-float-${i} ${duration}s linear ${delay}s infinite`,
            }}
          >
            <style>
              {`
                @keyframes cloud-subtle-float-${i} {
                  0% { transform: translateX(0); opacity: ${opacity - 0.02}; }
                  50% { opacity: ${opacity}; }
                  100% { transform: translateX(${
                    100 + cloudWidth
                  }%); opacity: ${opacity - 0.02}; }
                }
              `}
            </style>
          </div>
        );
      })}
    </div>
  );
};

// Optimized Partly Cloudy Animation
const PartlyCloudyAnimation = ({ isDay = true }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute rounded-full"
        style={{
          background: isDay
            ? "radial-gradient(circle at 50% 50%, rgba(255, 220, 100, 0.08) 0%, rgba(255, 220, 100, 0.02) 50%, transparent 70%)"
            : "radial-gradient(circle at 50% 50%, rgba(210, 230, 255, 0.06) 0%, rgba(210, 230, 255, 0.01) 50%, transparent 70%)",
          width: "35%",
          height: "35%",
          left: "32.5%",
          top: "32.5%",
          opacity: 0.6,
          filter: "blur(2px)",
          animation: "partly-subtle-glow 10s ease-in-out infinite",
        }}
      >
        <style>
          {`
            @keyframes partly-subtle-glow {
              0%, 100% { transform: scale(1); opacity: 0.5; }
              50% { transform: scale(1.01); opacity: 0 Center: (50, 50)
Radius: 70%
Start angle: 0
End angle: 360.6; }
            }
          `}
        </style>
      </div>

      {Array.from({ length: 2 }).map((_, i) => {
        const duration = 80 + Math.random() * 30;
        const delay = i * 12;
        const top = i === 0 ? 12 + Math.random() * 8 : 70 + Math.random() * 8;
        const cloudWidth = 40 + Math.random() * 15;
        const cloudHeight = 10 + Math.random() * 6;
        const opacity = 0.08 + Math.random() * 0.04;

        return (
          <div
            key={`partly-cloud-${i}`}
            className="absolute"
            style={{
              width: `${cloudWidth}%`,
              height: `${cloudHeight}%`,
              left: "-50%",
              top: `${top}%`,
              opacity: opacity,
              background: "white",
              borderRadius: "30% 70% 50% 50% / 40% 40% 60% 60%",
              filter: "blur(4px)",
              animation: `partly-cloud-drift-${i} ${duration}s linear ${delay}s infinite`,
            }}
          >
            <style>
              {`
                @keyframes partly-cloud-drift-${i} {
                  0% { transform: translateX(0) scale(0.9); opacity: ${
                    opacity - 0.03
                  }; }
                  50% { transform: translateX(75%) scale(1); opacity: ${opacity}; }
                  100% { transform: translateX(${
                    100 + cloudWidth
                  }%) scale(0.9); opacity: ${opacity - 0.03}; }
                }
              `}
            </style>
          </div>
        );
      })}
    </div>
  );
};

// SalesDetailsModal Component (unchanged)
const SalesDetailsModal = ({ floor, onClose, onUpdate }) => {
  const [buyerName, setBuyerName] = useState(floor.buyerName || "");
  const [cost, setCost] = useState(floor.cost || "");
  const [sellingPrice, setSellingPrice] = useState(floor.sellingPrice || "");
  const [installmentsDone, setInstallmentsDone] = useState(
    floor.installmentsDone || 0
  );
  const [installmentsTotal, setInstallmentsTotal] = useState(
    floor.installmentsTotal || 0
  );
  const [documents, setDocuments] = useState(floor.documents || []);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/jpg",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Only PDF, PNG, JPEG, or JPG files are allowed.");
      return;
    }

    setIsUploading(true);
    try {
      const filePath = `sales-documents/${floor.id}/${Date.now()}.${file.name
        .split(".")
        .pop()}`;
      const newUrl = await uploadFile(
        "sales-documents",
        file,
        filePath,
        allowedTypes
      );
      const updatedDocuments = [...documents, { name: file.name, url: newUrl }];
      setDocuments(updatedDocuments);
      onUpdate({ ...floor, documents: updatedDocuments });
      toast.success("Document uploaded!");
    } catch (err) {
      console.error("File upload error:", err);
      toast.error("Failed to upload document: " + err.message);
    } finally {
      setIsUploading(false);
      fileInputRef.current.value = "";
    }
  };

  const handleSave = () => {
    const updatedFloor = {
      ...floor,
      buyerName,
      cost: parseFloat(cost) || 0,
      sellingPrice: parseFloat(sellingPrice) || 0,
      installmentsDone: parseInt(installmentsDone) || 0,
      installmentsTotal: parseInt(installmentsTotal) || 0,
    };
    onUpdate(updatedFloor);
    toast.success("Details saved!");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-builderSync-card rounded-xl border border-builderSync-border p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-builderSync-text">
            {floor.name} Sales Details
          </h2>
          <button
            onClick={onClose}
            className="text-builderSync-text hover:text-builderSync-accent"
            aria-label="Close modal"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-builderSync-accent">Buyer/Tenant Name</p>
            <input
              type="text"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              className="w-full p-2 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent"
              placeholder="Enter name..."
            />
          </div>
          <div>
            <p className="text-sm text-builderSync-accent">Cost</p>
            <input
              type="number"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="w-full p-2 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent"
              placeholder="Enter cost..."
            />
          </div>
          <div>
            <p className="text-sm text-builderSync-accent">Selling Price</p>
            <input
              type="number"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              className="w-full p-2 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent"
              placeholder="Enter selling price..."
            />
          </div>
          <div>
            <p className="text-sm text-builderSync-accent">Installments</p>
            <div className="flex gap-4">
              <input
                type="number"
                value={installmentsDone}
                onChange={(e) => setInstallmentsDone(e.target.value)}
                className="w-full p-2 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent"
                placeholder="Done"
              />
              <input
                type="number"
                value={installmentsTotal}
                onChange={(e) => setInstallmentsTotal(e.target.value)}
                className="w-full p-2 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent"
                placeholder="Total"
              />
            </div>
          </div>
          <div>
            <p className="text-sm text-builderSync-accent">Documents</p>
            {documents.length > 0 ? (
              <ul className="list-disc pl-5 max-h-40 overflow-y-auto">
                {documents.map((doc, index) => (
                  <li key={index} className="text-builderSync-text">
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-builderSync-accent"
                    >
                      {doc.name}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="italic text-builderSync-accent">
                No documents uploaded.
              </p>
            )}
            <div className="mt-4">
              <input
                type="file"
                ref={fileInputRef}
                accept="application/pdf,image/png,image/jpeg,image/jpg"
                onChange={handleFileUpload}
                className="hidden"
                id={`file-upload-sales-${floor.id}`}
              />
              <button
                onClick={() => fileInputRef.current.click()}
                className="bg-builderSync-accent text-[#121212] px-4 py-2 rounded-md font-semibold hover:bg-builderSync-hover disabled:opacity-50"
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 mr-2 inline"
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
                    Uploading...
                  </>
                ) : (
                  "Upload Document"
                )}
              </button>
            </div>
          </div>
          <button
            onClick={handleSave}
            className="bg-builderSync-accent text-[#121212] px-4 py-2 rounded-md font-semibold hover:bg-builderSync-hover"
            disabled={
              !buyerName.trim() &&
              !cost &&
              !sellingPrice &&
              !installmentsDone &&
              !installmentsTotal
            }
          >
            Save Details
          </button>
        </div>
      </div>
    </div>
  );
};

const SalesProgress = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [floors, setFloors] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [weather, setWeather] = useState(null);
  const [isDay, setIsDay] = useState(true);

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

  const fetchData = useCallback(async () => {
    let isMounted = true;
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
          status: floor.sale_status || "unsold",
          buyerName: floor.buyer_name || "",
          cost: floor.cost || 0,
          sellingPrice: floor.selling_price || 0,
          installmentsDone: floor.installments_done || 0,
          installmentsTotal: floor.installments_total || 0,
          documents: floor.documents || [],
        }))
      );

      // Fetch weather data
      try {
        // Get timezone and coordinates
        let timezone, lat, lon;
        const cityConfig = CITY_MAP[projectData.city];

        if (cityConfig) {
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

        // Set the current time in the project timezone
        const currentTime = dayjs().tz(timezone);
        console.log(
          `Location Time: ${currentTime.format(
            "YYYY-MM-DD HH:mm:ss z"
          )} (${timezone})`
        );

        // Fetch weather data from Open-Meteo
        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
            lat
          )}&longitude=${encodeURIComponent(
            lon
          )}&current_weather=true&timezone=${encodeURIComponent(timezone)}`
        );
        if (!weatherResponse.ok) {
          const errorText = await weatherResponse.text();
          console.error(
            `Weather API error: ${weatherResponse.statusText}, ${errorText}`
          );
          throw new Error(
            `Weather fetch failed: ${weatherResponse.statusText}`
          );
        }
        const weatherData = await weatherResponse.json();
        if (weatherData.error) {
          throw new Error(weatherData.reason || "Failed to fetch weather");
        }

        if (!isMounted) return;

        // Determine if it's daytime
        const hours = currentTime.hour();
        const isDayTime = hours >= 6 && hours < 20;

        setWeather({
          condition: wmoToCondition(weatherData.current_weather.weathercode),
          temperature: Math.round(weatherData.current_weather.temperature),
          windSpeed: weatherData.current_weather.windspeed,
          isDay: isDayTime,
          city: projectData.city,
          timezone,
        });
        setIsDay(isDayTime);
      } catch (weatherErr) {
        console.error("Error fetching weather:", weatherErr);
        toast.error("Failed to load weather data. Using fallback.");
        setWeather({ ...FALLBACK_WEATHER, city: projectData.city });
        setIsDay(true);
      }
    } catch (err) {
      if (!isMounted) return;
      console.error("Error fetching data:", err);
      setError("Failed to load project or sales data.");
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
      <div className="absolute inset-0 z-0">
        {/* Sky gradient background */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
            transition: "background 1s",
            background: weather
              ? getSkyGradient(weather.condition, weather.isDay)
              : "linear-gradient(180deg, #539cfb 0%, #eaf2fc 100%)",
          }}
        />
        {/* Weather animations */}
        {weather && (
          <>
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
          </>
        )}
        <ModelViewer
          url={project.model3durl}
          floors={floors}
          onFloorSelect={handleFloorSelect}
          weather={weather ? weather.condition : FALLBACK_WEATHER.condition}
          isDay={weather ? weather.isDay : FALLBACK_WEATHER.isDay}
        />
      </div>

      {isModalOpen && selectedFloor && (
        <SalesDetailsModal
          floor={selectedFloor}
          onClose={handleModalClose}
          onUpdate={handleFloorUpdate}
        />
      )}
    </div>
  );
};

export default SalesProgress;
