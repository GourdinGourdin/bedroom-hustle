import { useState } from "react";
import { Window, formatMoney } from "../../ui/kit";
import { AppTile, Glyph } from "./glyphs";

export interface SpamPopupProps {
  /** The money in hand: what the last step asks for. */
  money: number;
  /** True when the ad blocker is owned: this one got past it anyway. */
  adblock: boolean;
  reducedMotion: boolean;
  /** The player clicked through to the end: take all the money in hand. */
  onScam: () => void;
  onClose: () => void;
}

/**
 * The spam pop-up: a scam that appears once per game. Each button leads one
 * step further; the last one takes all the money in hand. Closing it before
 * then costs nothing.
 */
export function SpamPopup({ money, adblock, reducedMotion, onScam, onClose }: SpamPopupProps) {
  const [step, setStep] = useState(0);
  const [taken, setTaken] = useState(0);

  const steps = [
    {
      title: "!! WINNER !!",
      text: adblock
        ? "This ad got past your ad blocker because you are visitor 1,000,000! Claim your FREE GPU"
        : "You are visitor 1,000,000! Claim your FREE GPU now",
      cta: "CLAIM",
      next: () => setStep(1),
    },
    {
      title: "Almost yours",
      text: "Prove you are not an AI. Click the button like a human would.",
      cta: "I AM HUMAN",
      next: () => setStep(2),
    },
    {
      title: "Final step",
      text: `A small shipping fee of ${formatMoney(money)} and the GPU is yours. Totally legit.`,
      cta: `PAY ${formatMoney(money)}`,
      next: () => {
        setTaken(money);
        onScam();
        setStep(3);
      },
    },
  ];

  if (step === 3) {
    return (
      <div className="screen-ad" data-still={reducedMotion || undefined} data-done>
        <Window title={<><Glyph name="gift" size={16} />Payment received</>} active onClose={onClose}>
          <div className="screen-ad-body">
            <p className="screen-ad-loss">-{formatMoney(taken)}</p>
            <p>Your free GPU ships in 6-8 business years. Thank you for your trust.</p>
            <button type="button" className="screen-ad-cta" onClick={onClose}>
              OK...
            </button>
          </div>
        </Window>
      </div>
    );
  }

  const current = steps[step]!;
  return (
    <div className="screen-ad" data-still={reducedMotion || undefined}>
      <Window title={<><Glyph name="gift" size={16} />{current.title}</>} active onClose={onClose}>
        <div className="screen-ad-body">
          <span className="screen-ad-gift">
            <AppTile glyph="gift" tone="gold" size={44} />
          </span>
          <p>{current.text}</p>
          <span className="screen-ad-steps">Step {step + 1} of 3</span>
          <button type="button" className="screen-ad-cta" onClick={current.next}>
            {current.cta}
          </button>
        </div>
      </Window>
    </div>
  );
}
