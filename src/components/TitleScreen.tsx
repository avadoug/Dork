type TitleScreenProps = {
  saveAvailable: boolean;
  onStart: () => void;
  onContinue: () => void;
  onGuide: () => void;
  onAbout: () => void;
};

export function TitleScreen({ saveAvailable, onStart, onContinue, onGuide, onAbout }: TitleScreenProps) {
  return (
    <section className="title-screen" aria-label="Title screen">
      <div className="title-panel">
        <p className="eyebrow">Private non-commercial fan project</p>
        <h1>The Fractured Vortex</h1>
        <p className="subtitle">
          A parser adventure discovered inside an impossible library terminal, where a cosmic archive is stealing the Doctor&apos;s most
          important moments and pinning them under glass.
        </p>
        <div className="title-actions">
          <button type="button" className="primary-button" onClick={onStart}>
            Start New Game
          </button>
          <button type="button" className="secondary-button" onClick={onContinue} disabled={!saveAvailable}>
            Continue
          </button>
          <button type="button" className="secondary-button" onClick={onGuide}>
            Commands
          </button>
          <button type="button" className="secondary-button" onClick={onAbout}>
            About
          </button>
        </div>
        <div className="title-disclaimer">
          Original parody artwork and fan-fiction text. No official logos, screenshots, actor likenesses, copied dialogue, or official
          promotional images.
        </div>
      </div>
    </section>
  );
}
