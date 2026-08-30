import { useRef } from 'react';
import HeroSearch from './HeroSearch';
import CulinareIllustration from './CulinareIllustrations';
import useCulinareMotion from './useCulinareMotion';
import './LandingPage.css';
import './CulinareMotion.css';

const SHOWCASE_RECIPES = [
  {
    name: 'South Indian Sambar',
    time: '35 min',
    category: 'Comfort food',
    image: '/sambar_recipe.png',
    className: 'showcase-card--feature',
  },
  {
    name: 'Tomato Egg Stir-Fry',
    time: '20 min',
    category: 'Weeknight',
    image: '/tomato_egg_stir_fry.png',
    className: 'showcase-card--portrait',
  },
  {
    name: 'Golden Fried Rice',
    time: '25 min',
    category: 'Pantry favorite',
    image: '/chicken_fried_rice.png',
    className: 'showcase-card--landscape',
  },
];

function scrollToStudio() {
  const studio = document.getElementById('recipe-studio');
  if (!studio) return;

  studio.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => {
    document.getElementById('recipe-search-input')?.focus({ preventScroll: true });
  }, 700);
}

export default function LandingPage({
  onSearch,
  isLoading,
  error,
  onDismissError,
  onHistory,
  onFavorites,
  onGrocery,
}) {
  const landingRef = useRef(null);
  useCulinareMotion(landingRef);

  return (
    <div ref={landingRef} className="landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="hero-motion-field" aria-hidden="true">
          <CulinareIllustration type="tomato" className="hero-ingredient hero-ingredient--tomato" />
          <CulinareIllustration type="chilli" className="hero-ingredient hero-ingredient--chilli" />
          <CulinareIllustration type="leaf" className="hero-ingredient hero-ingredient--leaf" />
          <CulinareIllustration type="onion" className="hero-ingredient hero-ingredient--onion" />
        </div>
        <div className="landing-hero__inner">
          <p className="landing-eyebrow">AI cooking, guided by what you have</p>
          <h1 id="landing-title" className="landing-hero__title">
            <span className="landing-hero__line"><span>Your</span></span>
            <span className="landing-hero__line"><span>ingredients.</span></span>
            <span className="landing-hero__line landing-hero__line--indent"><span>Infinite</span></span>
            <span className="landing-hero__line"><span>possibilities.</span></span>
          </h1>

          <div className="landing-hero__footer">
            <p>
              Culinare turns the ingredients already in your kitchen into recipes
              worth gathering around.
            </p>
            <button className="editorial-cta editorial-cta--cream" onClick={scrollToStudio}>
              Start cooking <span aria-hidden="true">&rarr;</span>
            </button>
          </div>

          <div className="landing-hero__visual">
            <div className="landing-hero__image-frame">
              <img
                src="/tomato_egg_stir_fry.png"
                alt="Tomato and egg stir-fry served in a ceramic bowl"
                width="1024"
                height="1024"
                decoding="async"
              />
            </div>
            <div className="landing-hero__stamp" aria-hidden="true">
              <span>Use what you have</span>
              <strong>Cook what you love</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="kitchen-story" aria-labelledby="kitchen-story-title">
        <div className="kitchen-motion-layer" aria-hidden="true">
          <svg className="kitchen-motion-paths" viewBox="0 0 1000 900" preserveAspectRatio="none">
            <path id="kitchen-path-tomato" className="motion-path" pathLength="1" d="M70 90C210 25 315 155 418 280S650 475 772 484" />
            <path id="kitchen-path-chilli" className="motion-path" pathLength="1" d="M20 300C155 210 180 470 356 390S590 286 748 454" />
            <path id="kitchen-path-okra" className="motion-path motion-path--guide" pathLength="1" d="M815 72C700 130 680 300 745 470" />
            <path id="kitchen-path-onion" className="motion-path motion-path--guide" pathLength="1" d="M180 420C300 510 500 520 748 474" />
            <path id="kitchen-path-capsicum" className="motion-path motion-path--guide" pathLength="1" d="M940 110C840 210 855 360 780 468" />
          </svg>
          <CulinareIllustration type="tomato" className="kitchen-ingredient kitchen-ingredient--tomato" />
          <CulinareIllustration type="chilli" className="kitchen-ingredient kitchen-ingredient--chilli" />
          <CulinareIllustration type="okra" className="kitchen-ingredient kitchen-ingredient--okra" />
          <CulinareIllustration type="onion" className="kitchen-ingredient kitchen-ingredient--onion" />
          <CulinareIllustration type="capsicum" className="kitchen-ingredient kitchen-ingredient--capsicum" />
        </div>
        <div className="kitchen-story__copy" data-reveal>
          <p className="section-kicker">01 / Pantry to plate</p>
          <h2 id="kitchen-story-title">What&apos;s in your kitchen?</h2>
          <p>
            Start with a handful of ingredients. Culinare reads the possibilities,
            finds the flavor, and turns the ordinary into a plan for dinner.
          </p>
        </div>

        <div className="kitchen-story__visual" data-reveal>
          <div className="ingredient-cloud" aria-label="Example pantry ingredients">
            {['Tomato', 'Potato', 'Onion', 'Chilli', 'Capsicum'].map((ingredient) => (
              <span key={ingredient} className="ingredient-chip">{ingredient}</span>
            ))}
          </div>
          <div className="ingredient-flow" aria-hidden="true">
            <span></span>
            <small>matched by Culinare</small>
          </div>
          <article className="recipe-match-card">
            <img
              src="/sambar_recipe.png"
              alt=""
              width="1024"
              height="1024"
              loading="lazy"
              decoding="async"
            />
            <div>
              <span>92% pantry match</span>
              <h3>Garden vegetable sambar</h3>
              <p>35 min &middot; warming &middot; deeply spiced</p>
            </div>
          </article>
        </div>
      </section>

      <HeroSearch onSearch={onSearch} isLoading={isLoading} />

      {error && (
        <div className="landing-error" role="alert">
          <strong>Something went wrong.</strong>
          <span>{error}</span>
          <button onClick={onDismissError} aria-label="Dismiss error message">&times;</button>
        </div>
      )}

      <section className="feature-stories" aria-label="What Culinare can do">
        <article className="feature-scene feature-scene--discover">
          <div className="feature-scene__copy" data-reveal>
            <p className="section-kicker">02 / Discover</p>
            <h2>Find something worth cooking.</h2>
            <p>
              Search by craving or let your pantry lead. Every suggestion is shaped
              around the way you want to eat tonight.
            </p>
            <button className="text-link" onClick={scrollToStudio}>Explore recipes &rarr;</button>
          </div>
          <div className="feature-photo feature-photo--discover" data-reveal data-parallax>
            <img
              src="/sambar_recipe.png"
              alt="South Indian vegetable sambar"
              width="1024"
              height="1024"
              loading="lazy"
              decoding="async"
            />
            <span className="feature-photo__label">A warm bowl for a slower evening</span>
          </div>
          <CulinareIllustration type="leaf" className="discover-leaf" />
        </article>

        <article className="feature-scene feature-scene--save">
          <div className="save-composition" data-reveal>
            <div className="save-composition__photo">
              <img
                src="/tomato_egg_stir_fry.png"
                alt="Tomato egg stir-fry"
                width="1024"
                height="1024"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="save-composition__heart" aria-hidden="true">
              <CulinareIllustration type="heart" />
            </div>
            <div className="save-composition__note">
              <small>Saved for later</small>
              <strong>Tomato egg stir-fry</strong>
            </div>
          </div>
          <div className="feature-scene__copy" data-reveal>
            <p className="section-kicker">03 / Save</p>
            <h2>Keep the ones you love.</h2>
            <p>
              Build a personal cookbook that remembers the dishes you would happily
              make twice.
            </p>
            <button className="text-link" onClick={onFavorites}>Open favorites &rarr;</button>
          </div>
        </article>

        <article className="feature-scene feature-scene--remember">
          <div className="feature-scene__copy" data-reveal>
            <CulinareIllustration type="history" className="history-loop" />
            <p className="section-kicker">04 / Remember</p>
            <h2>Come back to every craving.</h2>
            <p>
              Your cooking history becomes a living trail of weeknight wins,
              experiments, and dishes worth returning to.
            </p>
            <button className="text-link text-link--cream" onClick={onHistory}>View history &rarr;</button>
          </div>
          <div className="history-preview" data-reveal>
            {SHOWCASE_RECIPES.map((recipe, index) => (
              <div key={recipe.name} className="history-preview__row">
                <span>0{index + 1}</span>
                <img src={recipe.image} alt="" width="1024" height="1024" loading="lazy" decoding="async" />
                <strong>{recipe.name}</strong>
                <small>{recipe.time}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="feature-scene feature-scene--shop">
          <div className="grocery-motion-layer" aria-hidden="true">
            <svg className="grocery-motion-paths" viewBox="0 0 1000 900" preserveAspectRatio="none">
              <path id="grocery-motion-path" className="motion-path" pathLength="1" d="M860 70C720 24 620 94 500 110S300 150 170 165" />
            </svg>
            <CulinareIllustration type="tomato" className="grocery-motion__tomato" />
            <span className="grocery-motion__dot"></span>
          </div>
          <div className="grocery-preview" data-reveal>
            <div className="grocery-preview__header">
              <div>
                <small>Tonight&apos;s list</small>
                <strong>06 ingredients</strong>
              </div>
              <span>3 / 6</span>
            </div>
            {[
              ['Fresh tomatoes', true],
              ['Green chillies', true],
              ['Coriander', false],
              ['Toor dal', true],
              ['Tamarind', false],
              ['Curry leaves', false],
            ].map(([item, checked]) => (
              <div key={item} className={`grocery-preview__item ${checked ? 'is-checked' : ''}`}>
                <span aria-hidden="true">{checked ? '✓' : ''}</span>
                <p>{item}</p>
              </div>
            ))}
          </div>
          <div className="feature-scene__copy" data-reveal>
            <p className="section-kicker">05 / Shop</p>
            <h2>From recipe to grocery list.</h2>
            <p>
              Move missing ingredients into one calm, useful list and take dinner
              from idea to table.
            </p>
            <button className="text-link" onClick={onGrocery}>Open grocery list &rarr;</button>
          </div>
        </article>
        <CulinareIllustration type="chilli" className="boundary-signature-chilli" />
      </section>

      <section className="manifesto" aria-label="Less searching, more cooking">
        <CulinareIllustration type="chilli" className="manifesto-signature-chilli" />
        <p className="manifesto-line manifesto-line--left">Less searching.</p>
        <p className="manifesto-line manifesto-line--right">More cooking.</p>
        <span>Good food begins with a clear next step.</span>
      </section>

      <section className="recipe-showcase" aria-labelledby="showcase-title">
        <div className="recipe-showcase__heading" data-reveal>
          <div>
            <p className="section-kicker">From the Culinare kitchen</p>
            <h2 id="showcase-title">Three ways dinner could go.</h2>
          </div>
          <button className="editorial-cta editorial-cta--dark" onClick={scrollToStudio}>
            Find your recipe <span aria-hidden="true">&rarr;</span>
          </button>
        </div>

        <div className="showcase-grid">
          {SHOWCASE_RECIPES.map((recipe) => (
            <article key={recipe.name} className={`showcase-card ${recipe.className}`} data-reveal>
              <button
                className="showcase-card__image"
                onClick={() => onSearch(recipe.name, 'dish')}
                aria-label={`Create a recipe for ${recipe.name}`}
              >
                <img
                  src={recipe.image}
                  alt={recipe.name}
                  width="1024"
                  height="1024"
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <div className="showcase-card__meta">
                <div>
                  <span>{recipe.category}</span>
                  <h3>{recipe.name}</h3>
                </div>
                <p>{recipe.time}</p>
              </div>
            </article>
          ))}
        </div>
        <CulinareIllustration type="chilli" className="showcase-signature-chilli" />
      </section>

      <section className="final-cta" aria-labelledby="final-cta-title">
        <div className="final-motion-layer" aria-hidden="true">
          <CulinareIllustration type="tomato" className="final-ingredient final-ingredient--tomato" />
          <CulinareIllustration type="chilli" className="final-ingredient final-ingredient--chilli" />
          <CulinareIllustration type="leaf" className="final-ingredient final-ingredient--leaf" />
        </div>
        <div className="final-cta__orb final-cta__orb--one" aria-hidden="true">tomato</div>
        <div className="final-cta__orb final-cta__orb--two" aria-hidden="true">chilli</div>
        <p className="section-kicker">Dinner starts here</p>
        <h2 id="final-cta-title">
          <span className="final-cta__line"><span>What&apos;s</span></span>{' '}
          <span className="final-cta__line"><span>cooking?</span></span>
        </h2>
        <p>Tell Culinare what you have. We&apos;ll help with what comes next.</p>
        <button className="editorial-cta editorial-cta--cream" onClick={scrollToStudio}>
          Start cooking <span aria-hidden="true">&rarr;</span>
        </button>
      </section>

      <footer className="landing-footer">
        <button className="landing-footer__logo" onClick={scrollToStudio} aria-label="Culinare recipe studio">
          <img src="/culinare-logo.png" alt="Culinare" width="1254" height="1254" loading="lazy" decoding="async" />
        </button>
        <nav aria-label="Footer navigation">
          <button onClick={scrollToStudio}>Discover</button>
          <button onClick={onHistory}>History</button>
          <button onClick={onFavorites}>Favorites</button>
          <button onClick={onGrocery}>Grocery List</button>
        </nav>
        <p>Made for people who love food.</p>
      </footer>
    </div>
  );
}
