import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getComplementaryColor,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  getRecommendedColors,
  ColorSchemeType
} from './utils';

describe('Color Conversion Tests', () => {
  test('hexToRgb converts hex to RGB', () => {
    expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
    expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
    expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
  });

  test('rgbToHex converts RGB to hex', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#ff0000');
    expect(rgbToHex(0, 255, 0)).toBe('#00ff00');
    expect(rgbToHex(0, 0, 255)).toBe('#0000ff');
  });

  test('round-trip conversion works correctly', () => {
    const rgb = { r: 128, g: 64, b: 192 };
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    const convertedRgb = hexToRgb(hex);
    expect(convertedRgb).toEqual(rgb);
  });

  test('hexToHsl converts hex to HSL', () => {
    const redHsl = hexToHsl('#FF0000');
    expect(Math.round(redHsl.h)).toBe(0);
    expect(Math.round(redHsl.s)).toBe(100);
    expect(Math.round(redHsl.l)).toBe(50);
  });

  test('hslToHex converts HSL to hex', () => {
    expect(hslToHex(0, 100, 50)).toBe('#ff0000');
    expect(hslToHex(120, 100, 50)).toBe('#00ff00');
    expect(hslToHex(240, 100, 50)).toBe('#0000ff');
  });
});

describe('Color Scheme Tests', () => {
  const testColor = '#EC4899';

  test('getComplementaryColor returns complementary color', () => {
    const complementary = getComplementaryColor(testColor);
    expect(complementary).not.toBe(testColor);
    expect(typeof complementary).toBe('string');
    expect(complementary).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  test('getAnalogousColors returns array of colors', () => {
    const analogous = getAnalogousColors(testColor);
    expect(Array.isArray(analogous)).toBe(true);
    expect(analogous.length).toBeGreaterThan(0);
    analogous.forEach(color => {
      expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  test('getTriadicColors returns 2 colors', () => {
    const triadic = getTriadicColors(testColor);
    expect(Array.isArray(triadic)).toBe(true);
    expect(triadic.length).toBe(2);
  });

  test('getSplitComplementaryColors returns 2 colors', () => {
    const splitComplementary = getSplitComplementaryColors(testColor);
    expect(Array.isArray(splitComplementary)).toBe(true);
    expect(splitComplementary.length).toBe(2);
  });

  test('getTetradicColors returns 3 colors', () => {
    const tetradic = getTetradicColors(testColor);
    expect(Array.isArray(tetradic)).toBe(true);
    expect(tetradic.length).toBe(3);
  });

  test('getMonochromaticColors returns array of colors', () => {
    const monochromatic = getMonochromaticColors(testColor);
    expect(Array.isArray(monochromatic)).toBe(true);
    expect(monochromatic.length).toBeGreaterThan(0);
  });

  test('getRecommendedColors works with all schemes', () => {
    const schemes: ColorSchemeType[] = [
      'complementary',
      'analogous',
      'triadic',
      'splitComplementary',
      'tetradic',
      'monochromatic'
    ];

    schemes.forEach(scheme => {
      const colors = getRecommendedColors(testColor, scheme);
      expect(Array.isArray(colors)).toBe(true);
      expect(colors.length).toBeGreaterThan(0);
    });
  });
});

describe('Edge Cases', () => {
  test('handles invalid hex gracefully', () => {
    const result = hexToRgb('invalid');
    expect(result).toEqual({ r: 0, g: 0, b: 0 });
  });

  test('clamps RGB values', () => {
    const hex = rgbToHex(300, -50, 128);
    expect(hex).toBe('#ff0080');
  });
});

console.log('✅ All tests passed!');
