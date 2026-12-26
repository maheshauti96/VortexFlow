/* Optical values shared by the website's interactive glass examples.
 * Motion matches Sources/VortexflowCore/Models/HubMotion.swift, not a rotating UI.
 */
(function (root, factory) {
  const optics = factory();
  if (typeof module === 'object' && module.exports) module.exports = optics;
  else root.VortexGlass = optics;
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';
  const TAU = Math.PI * 2;
  const frameInterval = 1000 / 24;
  const pulsePeriod = 3.8;
  const sheenPeriod = 7.6;
  const resting = Object.freeze({ energy: .55, phase: 0, radiusScale: 1, ripple: 0 });

  function sample(seconds, animated = true) {
    if (!animated) return resting;
    const time = Number.isFinite(seconds) ? seconds : 0;
    const breath = (time % pulsePeriod) / pulsePeriod * TAU;
    const phase = (time % sheenPeriod) / sheenPeriod * TAU;
    const energy = .5 + .5 * Math.sin(breath);
    return { energy, phase, radiusScale: 1 + .008 * Math.sin(breath),
      ripple: .018 * (.6 + .4 * energy) };
  }

  function radialScale(motion, angle) {
    return motion.radiusScale + motion.ripple *
      (Math.sin(3 * angle + motion.phase) + .32 * Math.sin(5 * angle - 2 * motion.phase));
  }

  function contour(radius, motion) {
    if (!Number.isFinite(radius) || radius <= 0) return '';
    const points = [];
    for (let index = 0; index < 180; index++) {
      const angle = index / 180 * TAU;
      const r = radius * radialScale(motion, angle);
      points.push((index ? 'L' : 'M') + (r * Math.cos(angle)).toFixed(3) + ' ' + (r * Math.sin(angle)).toFixed(3));
    }
    return points.join('') + 'Z';
  }

  function shouldAnimate({ connected, visible, hidden, reduced, paused }) {
    return Boolean(connected && visible && !hidden && !reduced && !paused);
  }

  // Each example names one pale colour taken from its icon. Everything else about the card is that
  // hue at a fixed depth, so a row of cards reads as one material. Icons are never recoloured.
  function palette(hex = '#eeeeee') {
    const valid = /^#[\da-f]{6}$/i.test(hex) ? hex : '#eeeeee';
    const rgb = [1, 3, 5].map((offset) => parseInt(valid.slice(offset, offset + 2), 16) / 255);
    const max = Math.max(...rgb), min = Math.min(...rgb), delta = max - min;
    let hue = 0;
    if (delta) {
      if (max === rgb[0]) hue = ((rgb[1] - rgb[2]) / delta) % 6;
      else if (max === rgb[1]) hue = (rgb[2] - rgb[0]) / delta + 2;
      else hue = (rgb[0] - rgb[1]) / delta + 4;
      hue = (hue * 60 + 360) % 360;
    }
    const neutral = delta < .035;
    const tone = (saturation, lightness) => `hsl(${hue.toFixed(1)} ${saturation}% ${lightness}%)`;
    // Both selected fills are held where the card's own ink still reads at 4.5:1 for every hue.
    return {
      light: valid,
      selectedLight: neutral ? '#d5dcdf' : tone(52, 82),
      dark: neutral ? '#1c2023' : tone(14, 16),
      selectedDark: neutral ? '#4a5155' : tone(24, 34),
      rim: neutral ? '#dfe5e8' : tone(46, 80),
      glow: neutral ? '#d9f1f2' : tone(62, 82)
    };
  }

  // IconTint.palette from the app, sampled once from the site's bundled icons.
  // Use the app icon even when a browser window also has a site badge.
  const hues = new Map(Object.entries({
    chrome: [45, 4, 137, 214], claude: [15], cursor: [53], figma: [197, 18, 148, 259],
    finder: [198], mail: [215], messages: [130], music: [352], notes: [48],
    safari: [204], slack: [341, 42, 194, 155], snowflake: [195], terminal: [212]
  }));
  function aurora(src) {
    const name = src?.split('/').pop().split('.')[0];
    const palette = hues.get(name);
    if (!palette) return { colors: ['#c2d4eb'], ring: '#dbe8fa', strength: .68 };
    return { colors: palette.map(h => `hsl(${h} 88% 54%)`),
      ring: `hsl(${palette[0]} 100% 78%)`, strength: 1 };
  }

  return Object.freeze({ frameInterval, pulsePeriod, sheenPeriod, resting,
    sample, radialScale, contour, shouldAnimate, palette, aurora });
});
