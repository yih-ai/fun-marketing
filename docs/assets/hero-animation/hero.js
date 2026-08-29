(() => {
  const hero = document.querySelector('.approved-hero');
  if (!hero) return;

  const timing = {
    // Layers remain on one shared canvas.  The final character flows into the
    // props, then architecture, instead of stopping between each detail.
    frames: [550, 1600, 2990, 4160, 5330, 5700, 6550],
    frameDurations: [1300, 1200, 1200, 1200, 1300, 1100, 1250],
    // The business context arrives before the artwork starts building.
    text: { eyebrow: 0, lineOne: 200, lineTwo: 330, english: 380, description: 430, meta: 500, cta: 560 },
    settleDuration: 1000,
  };
  const frames = [...hero.querySelectorAll('.approved-hero-frame')];
  const copy = {
    eyebrow: hero.querySelector('[data-hero-copy="eyebrow"]'),
    lineOne: hero.querySelector('[data-hero-copy="line-one"]'),
    lineTwo: hero.querySelector('[data-hero-copy="line-two"]'),
    english: hero.querySelector('[data-hero-copy="english"]'),
    description: hero.querySelector('[data-hero-copy="description"]'),
    meta: hero.querySelector('[data-hero-copy="meta"]'),
    cta: hero.querySelector('[data-hero-copy="cta"]'),
  };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealAll = () => {
    frames.forEach((frame) => frame.classList.add('is-visible', 'is-revealed'));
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
      window.setTimeout(() => {
        // The local mask belongs only to the entrance.  A completed layer must
        // render as the untouched source PNG before the next detail begins.
        frames[index].classList.add('is-revealed');

        if (index === frames.length - 1) {
          frames[index].classList.add('is-settling');
          window.setTimeout(() => {
            frames[index].classList.remove('is-settling');
            frames[index].classList.add('is-breathing');
          }, timing.settleDuration);
        }
      }, timing.frameDurations[index]);
    }, time);
  });
  Object.entries(timing.text).forEach(([name, time]) => {
    window.setTimeout(() => copy[name].classList.add('is-visible'), time);
  });

})();
