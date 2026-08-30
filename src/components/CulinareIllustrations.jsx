const commonProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Tomato() {
  return (
    <>
      <path className="illustration-fill illustration-fill--tomato" d="M59 31C35 24 17 40 18 62c1 24 19 40 42 40 25 0 43-18 42-41-1-22-19-36-43-30Z" />
      <path {...commonProps} d="M59 31C35 24 17 40 18 62c1 24 19 40 42 40 25 0 43-18 42-41-1-22-19-36-43-30Z" />
      <path className="illustration-fill illustration-fill--green" d="m60 34-16 3 8-10-3-12 12 8 10-10-1 14 13 7-16 1-8 11Z" />
      <path {...commonProps} d="m60 34-16 3 8-10-3-12 12 8 10-10-1 14 13 7-16 1-8 11Z" />
      <path {...commonProps} d="M40 58c5-9 13-13 23-13" />
    </>
  );
}

function Chilli() {
  return (
    <>
      <path className="illustration-fill illustration-fill--green" d="M18 42c23 1 44-3 62-13 14-8 22-15 28-22-2 19-11 38-27 52-16 15-35 20-54 13-8-3-12-10-9-30Z" />
      <path {...commonProps} d="M18 42c23 1 44-3 62-13 14-8 22-15 28-22-2 19-11 38-27 52-16 15-35 20-54 13-8-3-12-9-9-30Z" />
      <path {...commonProps} d="M107 8c3-5 7-8 12-8M31 55c20 2 43-5 60-19" />
    </>
  );
}

function RedChilli() {
  return (
    <g className="illustration-fill--red-chilli">
      <path className="illustration-fill" d="M17 35c21 7 41 7 60 0 14-5 25-13 33-24-5 25-18 43-39 54-17 9-34 9-48 0-8-6-10-16-6-30Z" />
      <path {...commonProps} d="M17 35c21 7 41 7 60 0 14-5 25-13 33-24-5 25-18 43-39 54-17 9-34 9-48 0-8-6-10-16-6-30Z" />
      <path {...commonProps} d="M109 12c2-6 6-9 11-11" />
    </g>
  );
}

function Onion() {
  return (
    <>
      <path className="illustration-fill illustration-fill--onion" d="M60 19c-7 15-27 20-34 39-9 25 6 46 34 47 28-1 43-22 34-47-7-19-27-24-34-39Z" />
      <path {...commonProps} d="M60 19c-7 15-27 20-34 39-9 25 6 46 34 47 28-1 43-22 34-47-7-19-27-24-34-39Z" />
      <path {...commonProps} d="M60 20c-4-8-2-14 3-19M58 31c-11 17-15 34-11 53M62 31c11 17 15 34 11 53M43 105l-8 8M60 106v10M77 105l8 8" />
    </>
  );
}

function Okra() {
  return (
    <>
      <path className="illustration-fill illustration-fill--green" d="m29 101 4-70 15-20 13 19-3 71-15 13Z" />
      <path {...commonProps} d="m29 101 4-70 15-20 13 19-3 71-15 13Z" />
      <path {...commonProps} d="m33 31 28-1M43 34l1 68M54 34l-3 65" />
    </>
  );
}

function Capsicum() {
  return (
    <>
      <path className="illustration-fill illustration-fill--capsicum" d="M59 30c-8-8-22-5-29 3-12 14-12 50-3 64 6 10 18 11 29 6 11 6 25 5 32-5 10-14 10-51-3-64-7-8-19-11-26-4Z" />
      <path {...commonProps} d="M59 30c-8-8-22-5-29 3-12 14-12 50-3 64 6 10 18 11 29 6 11 6 25 5 32-5 10-14 10-51-3-64-7-8-19-11-26-4Z" />
      <path {...commonProps} d="M59 30c-5-10-3-19 4-27M56 38c-8 16-9 40-3 63M65 38c8 16 9 40 3 63" />
    </>
  );
}

function Potato() {
  return (
    <>
      <path className="illustration-fill illustration-fill--potato" d="M29 35c15-20 49-22 64-4 14 17 12 51-5 67-19 17-52 10-64-9-10-17-6-39 5-54Z" />
      <path {...commonProps} d="M29 35c15-20 49-22 64-4 14 17 12 51-5 67-19 17-52 10-64-9-10-17-6-39 5-54Z" />
      <path {...commonProps} d="m44 48 3 1M74 40l3 2M81 71l3 1M48 82l3 1" />
    </>
  );
}

function Leaf() {
  return (
    <>
      <path className="illustration-fill illustration-fill--leaf" d="M18 89C23 46 50 18 100 14c-1 45-28 76-72 79Z" />
      <path {...commonProps} d="M18 89C23 46 50 18 100 14c-1 45-28 76-72 79ZM23 87c23-21 43-38 70-63M50 64l-4-24M65 51l23 1" />
    </>
  );
}

function Spoon() {
  return (
    <>
      <ellipse className="illustration-fill illustration-fill--cream" cx="59" cy="27" rx="19" ry="24" />
      <ellipse {...commonProps} cx="59" cy="27" rx="19" ry="24" />
      <path className="illustration-fill illustration-fill--cream" d="M55 49h8l5 66H50Z" />
      <path {...commonProps} d="M55 49h8l5 66H50Z" />
    </>
  );
}

function Heart() {
  return (
    <>
      <path className="favorite-heart__fill" d="M60 103 19 64C-5 38 30 9 59 34 88 8 126 38 101 65Z" />
      <path className="favorite-heart__outline" {...commonProps} d="M60 103 19 64C-5 38 30 9 59 34 88 8 126 38 101 65Z" pathLength="1" />
    </>
  );
}

function HistoryLoop() {
  return (
    <>
      <path className="history-loop__path" {...commonProps} d="M96 36A43 43 0 1 0 98 80" pathLength="1" />
      <path className="history-loop__path" {...commonProps} d="m89 18 8 19-21-1M98 80l-18 2 8 17" pathLength="1" />
    </>
  );
}

function Seasoning() {
  return (
    <g className="illustration-seasoning">
      <circle cx="24" cy="42" r="5" />
      <circle cx="54" cy="22" r="3.5" />
      <circle cx="82" cy="50" r="4" />
      <circle cx="42" cy="78" r="3" />
      <circle cx="96" cy="88" r="5" />
      <circle cx="69" cy="101" r="2.5" />
    </g>
  );
}

const illustrations = {
  tomato: Tomato,
  chilli: Chilli,
  redChilli: RedChilli,
  onion: Onion,
  okra: Okra,
  capsicum: Capsicum,
  potato: Potato,
  leaf: Leaf,
  spoon: Spoon,
  heart: Heart,
  history: HistoryLoop,
  seasoning: Seasoning,
};

export default function CulinareIllustration({ type, className = '' }) {
  const Illustration = illustrations[type];
  if (!Illustration) return null;

  return (
    <svg
      className={`culinare-illustration ${className}`}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      data-illustration={type}
    >
      <Illustration />
    </svg>
  );
}
