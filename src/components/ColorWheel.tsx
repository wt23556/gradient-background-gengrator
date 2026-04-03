'use client';

import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { hexToHsl, hslToHex, getRecommendedColors, ColorSchemeType } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  colors: string[];
  onChange: (colors: string[]) => void;
  mode?: 'free' | 'recommended';
  onModeChange?: (mode: 'free' | 'recommended') => void;
}

const SIZE = 280;
const RADIUS = SIZE / 2 - 30;
const HANDLE_RADIUS = 16;

export function ColorWheel({ 
  colors, 
  onChange, 
  mode: initialMode = 'free',
  onModeChange 
}: ColorWheelProps) {
  const [mode, setMode] = useState<'free' | 'recommended'>(initialMode);
  const [scheme, setScheme] = useState<ColorSchemeType>('complementary');
  const [dragging, setDragging] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const primaryColor = colors[0] || '#EC4899';
  const primaryHsl = useMemo(() => hexToHsl(primaryColor), [primaryColor]);

  const recommendedColors = useMemo(() => {
    if (mode === 'recommended') {
      return getRecommendedColors(primaryColor, scheme);
    }
    return [];
  }, [primaryColor, mode, scheme]);

  const allColors = useMemo(() => {
    if (mode === 'recommended') {
      return [primaryColor, ...recommendedColors];
    }
    return colors;
  }, [colors, primaryColor, recommendedColors, mode]);

  const handleModeChange = (newMode: 'free' | 'recommended') => {
    setMode(newMode);
    onModeChange?.(newMode);
    if (newMode === 'recommended') {
      onChange([primaryColor, ...recommendedColors]);
    }
  };

  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = SIZE / 2;
    const cy = SIZE / 2;

    ctx.clearRect(0, 0, SIZE, SIZE);

    for (let i = 0; i < 360; i++) {
      const startAngle = (i - 90) * Math.PI / 180;
      const endAngle = (i + 1 - 90) * Math.PI / 180;
      
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, RADIUS);
      gradient.addColorStop(0, hslToHex(i, 0, 50));
      gradient.addColorStop(1, hslToHex(i, 100, 50));
      
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, RADIUS, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, RADIUS, 0, 2 * Math.PI);
    ctx.strokeStyle = 'hsl(var(--border))';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, []);

  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  const getPositionFromAngle = (angle: number, dist: number = RADIUS) => {
    const rad = (angle - 90) * Math.PI / 180;
    return {
      x: SIZE / 2 + Math.cos(rad) * dist,
      y: SIZE / 2 + Math.sin(rad) * dist
    };
  };

  const getAngleFromPosition = (x: number, y: number) => {
    const dx = x - SIZE / 2;
    const dy = y - SIZE / 2;
    let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (angle < 0) angle += 360;
    return angle;
  };

  const getDistanceFromCenter = (x: number, y: number) => {
    const dx = x - SIZE / 2;
    const dy = y - SIZE / 2;
    return Math.min(Math.sqrt(dx * dx + dy * dy), RADIUS);
  };

  const getMousePosition = (e: MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const handleMouseDown = (index: number, e: React.MouseEvent | React.TouchEvent) => {
    if (mode === 'recommended' && index > 0) return;
    e.preventDefault();
    setDragging(index);
  };

  const handleMouseMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (dragging === null) return;

    const pos = getMousePosition(e);
    const angle = getAngleFromPosition(pos.x, pos.y);
    const dist = getDistanceFromCenter(pos.x, pos.y);
    const saturation = (dist / RADIUS) * 100;

    let newColors;
    if (mode === 'recommended') {
      const newPrimary = hslToHex(angle, saturation, primaryHsl.l);
      const newRecommended = getRecommendedColors(newPrimary, scheme);
      newColors = [newPrimary, ...newRecommended];
    } else {
      newColors = [...colors];
      const currentHsl = hexToHsl(newColors[dragging]);
      newColors[dragging] = hslToHex(angle, saturation, currentHsl.l);
    }
    onChange(newColors);
  }, [dragging, colors, mode, scheme, primaryHsl.l, onChange]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  useEffect(() => {
    if (dragging !== null) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleMouseMove as any);
      window.addEventListener('touchend', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('touchmove', handleMouseMove as any);
        window.removeEventListener('touchend', handleMouseUp);
      };
    }
  }, [dragging, handleMouseMove, handleMouseUp]);

  const getColorPosition = (color: string) => {
    const hsl = hexToHsl(color);
    const dist = (hsl.s / 100) * RADIUS;
    return getPositionFromAngle(hsl.h, dist);
  };

  const addFreeColor = () => {
    if (colors.length < 8) {
      const newColor = hslToHex(
        Math.random() * 360,
        70 + Math.random() * 30,
        50 + Math.random() * 20
      );
      onChange([...colors, newColor]);
    }
  };

  const removeFreeColor = (index: number) => {
    if (colors.length > 1) {
      onChange(colors.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          onClick={() => handleModeChange('free')}
          className={cn(
            "flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all",
            mode === 'free'
              ? "bg-primary text-primary-foreground shadow-md"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          )}
        >
          自由选择
        </button>
        <button
          onClick={() => handleModeChange('recommended')}
          className={cn(
            "flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all",
            mode === 'recommended'
              ? "bg-primary text-primary-foreground shadow-md"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          )}
        >
          推荐搭配
        </button>
      </div>

      {mode === 'recommended' && (
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'complementary', label: '互补色' },
            { value: 'analogous', label: '类似色' },
            { value: 'triadic', label: '三分色' },
            { value: 'splitComplementary', label: '分裂互补' },
            { value: 'tetradic', label: '四元色' },
            { value: 'monochromatic', label: '同色系' }
          ].map((s) => (
            <button
              key={s.value}
              onClick={() => {
                setScheme(s.value as ColorSchemeType);
                onChange([primaryColor, ...getRecommendedColors(primaryColor, s.value as ColorSchemeType)]);
              }}
              className={cn(
                "py-1.5 px-3 rounded-md text-xs font-medium transition-all",
                scheme === s.value
                  ? "bg-secondary text-secondary-foreground"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <div 
        className="relative select-none"
        style={{ width: SIZE, height: SIZE, margin: '0 auto' }}
      >
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className="absolute inset-0"
        />
        
        <svg width={SIZE} height={SIZE} className="absolute inset-0 pointer-events-none">
          {allColors.map((color, index) => {
            const pos = getColorPosition(color);
            const isRecommended = mode === 'recommended' && index > 0;
            return (
              <g key={index} style={{ pointerEvents: isRecommended ? 'none' : 'auto' }}>
                {index === 0 && (
                  <line
                    x1={SIZE / 2}
                    y1={SIZE / 2}
                    x2={pos.x}
                    y2={pos.y}
                    stroke={color}
                    strokeWidth="2"
                    strokeOpacity="0.5"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={HANDLE_RADIUS}
                  fill={color}
                  stroke="white"
                  strokeWidth="3"
                  style={{
                    cursor: isRecommended ? 'default' : 'grab',
                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
                    transform: dragging === index ? 'scale(1.1)' : 'scale(1)',
                    transition: 'transform 0.1s',
                    pointerEvents: isRecommended ? 'none' : 'auto'
                  }}
                  onMouseDown={(e) => handleMouseDown(index, e)}
                  onTouchStart={(e) => handleMouseDown(index, e)}
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="bold"
                  fill={hexToHsl(color).l > 60 ? '#000' : '#fff'}
                >
                  {index + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-3">
        {allColors.map((color, index) => {
          const isRecommended = mode === 'recommended' && index > 0;
          return (
            <div key={index} className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl border-2 border-border shadow-sm flex-shrink-0"
                style={{ backgroundColor: color }}
              />
              <input
                type="text"
                value={color.toUpperCase()}
                readOnly={isRecommended}
                onChange={(e) => {
                  if (mode === 'free') {
                    const newColors = [...colors];
                    newColors[index] = e.target.value;
                    onChange(newColors);
                  }
                }}
                className={cn(
                  "flex-1 px-3 py-2 rounded-lg border font-mono text-sm",
                  isRecommended ? "bg-muted border-muted cursor-not-allowed" : "bg-background border-input"
                )}
              />
              {mode === 'free' && colors.length > 1 && (
                <button
                  onClick={() => removeFreeColor(index)}
                  className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
              {index === 0 && (
                <input
                  type="color"
                  value={color}
                  onChange={(e) => {
                    if (mode === 'recommended') {
                      onChange([e.target.value, ...getRecommendedColors(e.target.value, scheme)]);
                    } else {
                      const newColors = [...colors];
                      newColors[0] = e.target.value;
                      onChange(newColors);
                    }
                  }}
                  className="w-12 h-12 p-1 rounded-xl cursor-pointer border-2 border-border hover:border-primary transition-colors"
                />
              )}
            </div>
          );
        })}

        {mode === 'free' && colors.length < 8 && (
          <button
            onClick={addFreeColor}
            className="w-full py-2 px-4 rounded-lg border-2 border-dashed border-muted-foreground/30 text-muted-foreground hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            添加颜色
          </button>
        )}
      </div>
    </div>
  );
}
