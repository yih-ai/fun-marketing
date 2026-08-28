(() => {
  const hero = document.querySelector('.approved-hero');
  if (!hero) return;

  const timing = {
    frames: [550, 1100, 1700, 2300, 2900, 3600, 4450],
    text: { eyebrow: 200, lineOne: 550, lineTwo: 1200, description: 1600, meta: 5100, cta: 5350 },
    incomingDuration: 520,
    settleDuration: 1000,
  };
  const frames = [...hero.querySelectorAll('.approved-hero-frame')];
  const copy = {
    eyebrow: hero.querySelector('[data-hero-copy="eyebrow"]'),
    lineOne: hero.querySelector('[data-hero-copy="line-one"]'),
    lineTwo: hero.querySelector('[data-hero-copy="line-two"]'),
    description: hero.querySelector('[data-hero-copy="description"]'),
    meta: hero.querySelector('[data-hero-copy="meta"]'),
    cta: hero.querySelector('[data-hero-copy="cta"]'),
  };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealAll = () => {
    frames.forEach((frame) => frame.classList.add('is-visible'));
    Object.values(copy).forEach((item) => item.classList.add('is-visible'));
  };

  if (reduceMotion) {
    revealAll();
    return;
  }

  timing.frames.forEach((time, index) => {
    window.setTimeout(() => {
      // Layers persist: each PNG adds only its new detail above all previous artwork.
      frames[index].classList.add('is-visible');
    }, time);
  });
  Object.entries(timing.text).forEach(([name, time]) => {
    window.setTimeout(() => copy[name].classList.add('is-visible'), time);
  });

  const finalFrame = frames[frames.length - 1];
  window.setTimeout(() => finalFrame.classList.add('is-settling'), timing.frames.at(-1) + timing.incomingDuration);
  window.setTimeout(() => {
    finalFrame.classList.remove('is-settling');
    finalFrame.classList.add('is-breathing');
  }, timing.frames.at(-1) + timing.incomingDuration + timing.settleDuration);
})();
