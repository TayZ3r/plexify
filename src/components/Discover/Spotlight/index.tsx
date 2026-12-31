import ImdbLogo from '@app/assets/services/imdb.svg';
import TmdbLogo from '@app/assets/tmdb_logo.svg';
import CachedImage from '@app/components/Common/CachedImage';
import globalMessages from '@app/i18n/globalMessages';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import type { RatingResponse } from '@server/api/ratings';
import type {
  SpotlightItem,
  SpotlightResponse,
} from '@server/interfaces/api/discoverInterfaces';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import { useSpring } from 'react-spring';
import useSWR from 'swr';

const messages = defineMessages({
  spotlight: 'Trending in the library',
  trending: 'Trending',
  previous: 'Previous title',
  next: 'Next title',
  goto: 'Show {title}',
  imdbscore: 'IMDb score: {score}',
  tmdbscore: 'TMDB score: {score}',
});

// Below this count there are not enough cards to fill both sides of a loop
const MIN_LOOP_COUNT = 5;
// Distance in px from which a press becomes a swipe instead of a click
const DRAG_THRESHOLD = 6;
// Speed in px/ms from which a short swipe is enough to change card
const FLICK_VELOCITY = 0.3;
// Share of a card to drag, even slowly, to change card
const DRAG_COMMIT = 0.15;
const WHEEL_THRESHOLD = 50;
const WHEEL_COOLDOWN = 400;
// Time in ms for the current dot to fill up, after which the next card shows
const AUTOPLAY_DELAY = 5000;
// Longest frame counted in ms, so that time spent in the background is ignored
const AUTOPLAY_MAX_FRAME = 100;

const mod = (value: number, count: number) => ((value % count) + count) % count;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

interface SpotlightRatingProps {
  item: SpotlightItem;
  isNear: boolean;
}

const SpotlightRating = ({ item, isNear }: SpotlightRatingProps) => {
  const intl = useIntl();
  // IMDb scores are only available for movies
  const isMovie = item.mediaType === 'movie';
  const { data, error } = useSWR<RatingResponse>(
    isMovie && isNear ? `/api/v1/movie/${item.id}/ratingscombined` : null,
    { revalidateOnFocus: false, shouldRetryOnError: false }
  );

  if (data?.imdb?.criticsScore) {
    const score = intl.formatNumber(data.imdb.criticsScore, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });

    return (
      <span className="spotlight-rating">
        <ImdbLogo className="h-4 w-7 sm:h-5 sm:w-9" aria-hidden="true" />
        <span className="sr-only">
          {intl.formatMessage(messages.imdbscore, { score })}
        </span>
        <span aria-hidden="true">{score}</span>
      </span>
    );
  }

  if (!item.voteCount || (isMovie && !data && !error)) {
    return null;
  }

  const score = `${Math.round(item.voteAverage * 10)}%`;

  return (
    <span className="spotlight-rating">
      <TmdbLogo className="h-4 w-8" aria-hidden="true" />
      <span className="sr-only">
        {intl.formatMessage(messages.tmdbscore, { score })}
      </span>
      <span aria-hidden="true">{score}</span>
    </span>
  );
};

const Spotlight = () => {
  const intl = useIntl();
  const { data, error } = useSWR<SpotlightResponse>(
    '/api/v1/discover/spotlight',
    { revalidateOnFocus: false }
  );
  const items = data?.results ?? [];
  const count = items.length;
  const isLoop = count >= MIN_LOOP_COUNT;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const glowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const position = useRef(0);
  const target = useRef(0);
  const drag = useRef({
    pointerId: -1,
    startX: 0,
    startPosition: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    step: 1,
    isDragging: false,
  });
  const preventClick = useRef(false);
  const isHovered = useRef(false);
  const elapsed = useRef(0);
  const fillRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutomatic, setIsAutomatic] = useState(false);

  const getOffset = useCallback(
    (index: number, from: number) =>
      isLoop ? mod(index - from + count / 2, count) - count / 2 : index - from,
    [count, isLoop]
  );

  // Cards are painted straight to the DOM so that a swipe never waits for React
  const paint = useCallback(
    (newPosition: number) => {
      position.current = newPosition;

      for (let index = 0; index < count; index++) {
        const offset = getOffset(index, newPosition);
        const distance = Math.abs(offset);
        const card = cardRefs.current[index];
        const glow = glowRefs.current[index];

        if (card) {
          card.style.transform = [
            `translate3d(calc(var(--card) * var(--step) * ${offset.toFixed(
              4
            )}), 0, 0)`,
            'perspective(1200px)',
            `rotateY(${(clamp(offset, -1, 1) * -16).toFixed(2)}deg)`,
            `scale(${(1 - Math.min(distance, 2) * 0.13).toFixed(4)})`,
          ].join(' ');
          card.style.opacity = clamp(2.3 - distance, 0, 1).toFixed(3);
          card.style.visibility = distance > 2.3 ? 'hidden' : 'visible';
          card.style.zIndex = `${20 - Math.round(distance * 4)}`;
          card.style.setProperty(
            '--dim',
            (Math.min(distance, 1) * 0.6).toFixed(3)
          );
        }

        if (glow) {
          glow.style.opacity = clamp(1 - distance, 0, 1).toFixed(3);
          glow.style.visibility = distance < 1 ? 'visible' : 'hidden';
        }
      }

      if (count) {
        setActiveIndex(
          isLoop
            ? mod(Math.round(newPosition), count)
            : clamp(Math.round(newPosition), 0, count - 1)
        );
      }
    },
    [count, getOffset, isLoop]
  );

  const [, spring] = useSpring(() => ({ x: 0 }));

  const goTo = useCallback(
    (newTarget: number, velocity = 0, automatic = false) => {
      elapsed.current = 0;
      setIsAutomatic(automatic);
      target.current = isLoop ? newTarget : clamp(newTarget, 0, count - 1);
      spring.start({
        from: { x: position.current },
        to: { x: target.current },
        reset: true,
        immediate: window.matchMedia('(prefers-reduced-motion: reduce)')
          .matches,
        config: { tension: 220, friction: 28, velocity },
        onChange: (result) => paint(result.value.x),
      });
    },
    [count, isLoop, paint, spring]
  );

  useEffect(() => {
    paint(position.current);
  }, [paint]);

  // The current dot fills up, then the next card shows. Filling pauses while the
  // carousel is hovered, touched, focused with the keyboard or out of sight.
  useEffect(() => {
    if (count < 2) {
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastFrame = performance.now();
    let frame = 0;

    const fill = (progress: number) => {
      if (fillRef.current) {
        fillRef.current.style.transform = `translateX(${(
          (progress - 1) *
          100
        ).toFixed(2)}%)`;
      }
    };

    const onFrame = (now: number) => {
      const section = sectionRef.current;
      const delta = clamp(now - lastFrame, 0, AUTOPLAY_MAX_FRAME);
      lastFrame = now;
      frame = requestAnimationFrame(onFrame);

      if (reducedMotion.matches) {
        fill(1);
        return;
      }

      // Leave the previous dot as it is until the next one takes over
      if (Math.round(position.current) !== target.current) {
        elapsed.current = 0;
        return;
      }

      if (
        section &&
        !isHovered.current &&
        drag.current.pointerId === -1 &&
        !section.querySelector(':focus-visible') &&
        section.getBoundingClientRect().bottom >= window.innerHeight * 0.2
      ) {
        elapsed.current += delta;
      }

      fill(Math.min(elapsed.current / AUTOPLAY_DELAY, 1));

      if (elapsed.current >= AUTOPLAY_DELAY) {
        const next = target.current + 1;
        goTo(!isLoop && next >= count ? 0 : next, 0, true);
      }
    };

    frame = requestAnimationFrame(onFrame);

    return () => cancelAnimationFrame(frame);
  }, [count, goTo, isLoop]);

  // Horizontal wheel and trackpad gestures. React only registers passive wheel
  // listeners, and without preventDefault browsers navigate back in history.
  useEffect(() => {
    const stage = stageRef.current;

    if (!stage || count < 2) {
      return;
    }

    let travelled = 0;
    let lastChange = 0;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) {
        return;
      }

      e.preventDefault();

      if (e.timeStamp - lastChange < WHEEL_COOLDOWN) {
        travelled = 0;
        return;
      }

      travelled += e.deltaX;

      if (Math.abs(travelled) > WHEEL_THRESHOLD) {
        goTo(target.current + Math.sign(travelled));
        travelled = 0;
        lastChange = e.timeStamp;
      }
    };

    stage.addEventListener('wheel', onWheel, { passive: false });

    return () => stage.removeEventListener('wheel', onWheel);
  }, [count, goTo]);

  if (error || (data && !count)) {
    return null;
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    preventClick.current = false;

    if (e.button !== 0 || !e.isPrimary || count < 2) {
      return;
    }

    const card = cardRefs.current[activeIndex];
    const step = stageRef.current
      ? Number(getComputedStyle(stageRef.current).getPropertyValue('--step'))
      : 1;

    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startPosition: position.current,
      lastX: e.clientX,
      lastTime: e.timeStamp,
      velocity: 0,
      step: Math.max((card?.offsetWidth ?? 300) * (step || 1), 1),
      isDragging: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;

    if (state.pointerId !== e.pointerId) {
      return;
    }

    if (!state.isDragging) {
      if (Math.abs(e.clientX - state.startX) < DRAG_THRESHOLD) {
        return;
      }

      state.isDragging = true;
      state.startX = e.clientX;
      state.startPosition = position.current;
      preventClick.current = true;
      spring.stop();
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    const elapsed = e.timeStamp - state.lastTime;

    if (elapsed > 0) {
      state.velocity =
        0.6 * ((e.clientX - state.lastX) / elapsed) + 0.4 * state.velocity;
      state.lastX = e.clientX;
      state.lastTime = e.timeStamp;
    }

    let next = state.startPosition - (e.clientX - state.startX) / state.step;

    // Resist at both ends when the cards do not loop
    if (!isLoop) {
      const bound = clamp(next, 0, count - 1);
      next = bound + (next - bound) * 0.3;
    }

    paint(next);
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;

    if (state.pointerId !== e.pointerId) {
      return;
    }

    state.pointerId = -1;

    if (!state.isDragging) {
      return;
    }

    // Holding still before letting go cancels the flick
    const velocity = e.timeStamp - state.lastTime > 80 ? 0 : state.velocity;
    const start = Math.round(state.startPosition);
    let next = Math.round(position.current);

    if (next === start) {
      const travelled = position.current - state.startPosition;

      if (Math.abs(velocity) > FLICK_VELOCITY) {
        next = start - Math.sign(velocity);
      } else if (Math.abs(travelled) > DRAG_COMMIT) {
        next = start + Math.sign(travelled);
      }
    }

    goTo(next, -velocity / state.step);
  };

  const onPointerEnter = (e: React.PointerEvent) => {
    isHovered.current = e.pointerType === 'mouse';
  };

  const onPointerLeave = () => {
    isHovered.current = false;

    // A press released outside never reaches onPointerEnd
    if (!drag.current.isDragging) {
      drag.current.pointerId = -1;
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(target.current + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  };

  const activeItem = items[activeIndex] as SpotlightItem | undefined;

  const renderMeta = (item: SpotlightItem) => (
    <>
      <span>
        {intl.formatMessage(
          item.mediaType === 'movie'
            ? globalMessages.movie
            : globalMessages.tvshow
        )}
      </span>
      {item.year && <span>{item.year}</span>}
      {item.genres.length > 0 && (
        <span className="truncate">{item.genres.slice(0, 2).join(', ')}</span>
      )}
    </>
  );

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      className="spotlight"
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={intl.formatMessage(messages.spotlight)}
      onKeyDown={onKeyDown}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      data-testid="spotlight"
    >
      <div className="spotlight-glow" aria-hidden="true">
        {items.map((item, index) => (
          <div
            key={`spotlight-glow-${item.mediaType}-${item.id}`}
            style={{ opacity: index === 0 ? 1 : 0 }}
            ref={(element) => {
              glowRefs.current[index] = element;
            }}
          >
            <CachedImage
              src={`https://image.tmdb.org/t/p/w300${
                item.backdropPath ?? item.posterPath
              }`}
              alt=""
              layout="fill"
              objectFit="cover"
            />
          </div>
        ))}
      </div>

      <div
        className="spotlight-stage"
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (preventClick.current) {
            e.preventDefault();
            e.stopPropagation();
            preventClick.current = false;
          }
        }}
      >
        {!data && <div className="spotlight-card animate-pulse bg-gray-800" />}
        {items.map((item, index) => {
          const distance = Math.abs(getOffset(index, activeIndex));

          return (
            <Link
              key={`spotlight-${item.mediaType}-${item.id}`}
              href={`/${item.mediaType}/${item.id}`}
            >
              <a
                className="spotlight-card"
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                draggable={false}
                tabIndex={index === activeIndex ? 0 : -1}
                aria-hidden={index !== activeIndex}
                aria-label={item.title}
                data-testid="spotlight-card"
              >
                <span
                  className={`spotlight-face ${
                    index === activeIndex ? 'spotlight-face-active' : ''
                  }`}
                >
                  <span className="absolute inset-0 sm:hidden">
                    <CachedImage
                      src={
                        item.posterPath
                          ? `https://image.tmdb.org/t/p/w600_and_h900_bestv2${item.posterPath}`
                          : `https://image.tmdb.org/t/p/w1280${item.backdropPath}`
                      }
                      alt=""
                      layout="fill"
                      objectFit="cover"
                      draggable={false}
                    />
                  </span>
                  <span className="absolute inset-0 hidden sm:block">
                    <CachedImage
                      src={
                        item.backdropPath
                          ? `https://image.tmdb.org/t/p/w1280${item.backdropPath}`
                          : `https://image.tmdb.org/t/p/w600_and_h900_bestv2${item.posterPath}`
                      }
                      alt=""
                      layout="fill"
                      objectFit="cover"
                      draggable={false}
                    />
                  </span>
                  <span className="spotlight-shade" />
                  {item.trending && (
                    <span className="spotlight-tag">
                      <span className="chevron-mark" />
                      {intl.formatMessage(messages.trending)}
                    </span>
                  )}
                  <span className="spotlight-info">
                    <span className="hidden min-w-0 sm:block">
                      <span className="spotlight-title">{item.title}</span>
                      <span className="spotlight-meta mt-2">
                        {renderMeta(item)}
                      </span>
                    </span>
                    <SpotlightRating item={item} isNear={distance <= 1} />
                  </span>
                  <span className="spotlight-dim" />
                </span>
              </a>
            </Link>
          );
        })}
        {count > 1 && (
          <>
            <button
              type="button"
              className="spotlight-arrow left-4 lg:left-10"
              aria-label={intl.formatMessage(messages.previous)}
              onClick={() => goTo(target.current - 1)}
              disabled={!isLoop && activeIndex === 0}
            >
              <ChevronLeftIcon className="h-6 w-6" />
            </button>
            <button
              type="button"
              className="spotlight-arrow right-4 lg:right-10"
              aria-label={intl.formatMessage(messages.next)}
              onClick={() => goTo(target.current + 1)}
              disabled={!isLoop && activeIndex === count - 1}
            >
              <ChevronRightIcon className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      {/* On phones the poster already shows its title, so details sit below */}
      <div
        className="spotlight-caption"
        aria-live={isAutomatic ? 'off' : 'polite'}
      >
        {activeItem && (
          <Link href={`/${activeItem.mediaType}/${activeItem.id}`}>
            <a
              key={`spotlight-caption-${activeItem.mediaType}-${activeItem.id}`}
              className="spotlight-caption-content"
              tabIndex={-1}
            >
              <span className="block w-full truncate text-xl font-bold text-white">
                {activeItem.title}
              </span>
              <span className="spotlight-meta mt-1 justify-center">
                {renderMeta(activeItem)}
              </span>
            </a>
          </Link>
        )}
      </div>

      <div className="spotlight-dots">
        {count > 1 &&
          items.map((item, index) => (
            <button
              key={`spotlight-dot-${item.mediaType}-${item.id}`}
              type="button"
              aria-label={intl.formatMessage(messages.goto, {
                title: item.title,
              })}
              aria-current={index === activeIndex}
              onClick={() =>
                goTo(
                  target.current + Math.round(getOffset(index, target.current))
                )
              }
            >
              <span className={index === activeIndex ? 'w-8' : 'w-1.5'}>
                {index === activeIndex && (
                  <span className="spotlight-dot-fill" ref={fillRef} />
                )}
              </span>
            </button>
          ))}
      </div>
    </section>
  );
};

export default Spotlight;
