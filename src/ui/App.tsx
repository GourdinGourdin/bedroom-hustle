import { useState } from "react";
import type { EquipmentView, GameStats, GigView, LifestyleView, SkillView } from "../rules/rules";
import { formatDuration, formatIncome, formatMoney, formatPayout } from "./formatMoney";
import { formatPlayTime } from "./formatPlayTime";
import { Scene } from "./Scene";
import { useGame } from "./useGame";
import type { AwaySummary } from "./useGame";

export function App() {
  const { view, act, reset, away, dismissAway } = useGame();
  const current = view.gigs.find((gig) => gig.working);

  return (
    <div className="app">
      <header className="money">
        <span className="money-label">Money</span>
        <span className="money-totals">
          <span className="money-amount">{formatMoney(view.money)}</span>
          <span className="money-income">{formatIncome(view.agentIncomePerSecond)} from agents</span>
        </span>
      </header>

      <div className="scene" onPointerDown={() => act({ type: "tap" })}>
        <Scene
          working={current !== undefined}
          progress={current?.progress ?? 0}
          equipmentIds={view.equipment.filter((item) => item.owned).map((item) => item.id)}
          lifestyleOwned={view.lifestyle.filter((item) => item.owned).map((item) => item.id)}
        />
      </div>

      <main className="panel">
        <h2 className="panel-title">Gigs</h2>
        {view.gigs.map((gig) => (
          <GigCard
            key={gig.id}
            gig={gig}
            onPress={() =>
              act(
                !gig.unlocked
                  ? { type: "unlockGig", gigId: gig.id }
                  : gig.working
                    ? { type: "tap" }
                    : { type: "startGig", gigId: gig.id },
              )
            }
          />
        ))}
        <h2 className="panel-title panel-title-spaced">
          <span>Agents</span>
          <span className="panel-title-figure">{formatIncome(view.agentIncomePerSecond)}</span>
        </h2>
        {view.gigs.map((gig) => (
          <AgentCard
            key={gig.id}
            gig={gig}
            onBuy={() => act({ type: "buyAgent", gigId: gig.id })}
          />
        ))}
        <h2 className="panel-title panel-title-gap">Skills</h2>
        {view.skills.map((skill) => (
          <SkillCard
            key={skill.id}
            skill={skill}
            onPress={() => act({ type: "levelSkill", skillId: skill.id })}
          />
        ))}
        <h2 className="panel-title panel-title-spaced">
          <span>Equipment</span>
          <span className="panel-title-figure">{formatSpeed(view.speedMultiplier)} speed</span>
        </h2>
        {view.equipment.map((item) => (
          <EquipmentCard
            key={item.id}
            item={item}
            onBuy={() => act({ type: "buyEquipment", equipmentId: item.id })}
          />
        ))}
        <h2 className="panel-title panel-title-gap">Lifestyle</h2>
        {view.lifestyle.map((item) => (
          <LifestyleCard
            key={item.id}
            item={item}
            onBuy={() => act({ type: "buyLifestyle", itemId: item.id })}
          />
        ))}
        {view.stageComplete && (
          <p className="lifestyle-done">Bedroom stage complete. The next stage is coming soon.</p>
        )}
        <ResetSave onReset={reset} />
      </main>

      {view.showEndScreen && (
        <EndScreen stats={view.stats} onDismiss={() => act({ type: "dismissEndScreen" })} />
      )}

      {away && <WhileYouWereAway away={away} onDismiss={dismissAway} />}
    </div>
  );
}

function GigCard({ gig, onPress }: { gig: GigView; onPress: () => void }) {
  if (!gig.unlocked) {
    return (
      <button
        type="button"
        className="gig"
        data-locked="true"
        disabled={!gig.canUnlock}
        onClick={onPress}
      >
        <span className="gig-row">
          <span className="gig-name">{gig.name}</span>
          <span className="gig-payout">{formatPayout(gig.payout)}</span>
        </span>
        <span className="gig-row gig-hint">
          <span className="gig-unlock">Unlock for {formatMoney(gig.unlockPrice)}</span>
          <span>{formatDuration(gig.durationSeconds)}</span>
        </span>
      </button>
    );
  }

  return (
    <button type="button" className="gig" data-working={gig.working} onClick={onPress}>
      <span className="gig-row">
        <span className="gig-name">{gig.name}</span>
        <span className="gig-payout">{formatPayout(gig.payout)}</span>
      </span>
      <span
        className="bar"
        role="progressbar"
        aria-label={`${gig.name} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(gig.progress * 100)}
      >
        <span className="bar-fill" style={{ transform: `scaleX(${gig.progress})` }} />
      </span>
      <span className="gig-row gig-hint">
        <span>{gig.working ? "Tap to hustle faster" : "Tap to start"}</span>
        <span>{formatDuration(gig.durationSeconds)}</span>
      </span>
    </button>
  );
}

/** A gig's agents: how many, their shared progress, and a button to hire the next. */
function AgentCard({ gig, onBuy }: { gig: GigView; onBuy: () => void }) {
  return (
    <div className="agent" data-locked={!gig.unlocked}>
      <span className="gig-row">
        <span className="agent-name">{gig.name}</span>
        <span className="agent-count">×{gig.agentCount}</span>
      </span>
      {gig.agentCount > 0 && (
        <span
          className="bar bar-thin"
          role="progressbar"
          aria-label={`${gig.name} agents progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(gig.agentProgress * 100)}
        >
          <span className="bar-fill" style={{ transform: `scaleX(${gig.agentProgress})` }} />
        </span>
      )}
      <button type="button" className="agent-buy" disabled={!gig.canBuyAgent} onClick={onBuy}>
        {gig.unlocked ? `Hire an agent: ${formatMoney(gig.agentPrice)}` : "Unlock the gig first"}
      </button>
    </div>
  );
}

/** A skill with its level, next price, and what the next level adds to each gig it affects. */
function SkillCard({ skill, onPress }: { skill: SkillView; onPress: () => void }) {
  const percent = Math.round(skill.payoutBoostPerLevel * 100);
  return (
    <button type="button" className="gig skill" disabled={!skill.canLevel} onClick={onPress}>
      <span className="gig-row">
        <span className="gig-name">
          {skill.name} <span className="skill-level">Lv {skill.level}</span>
        </span>
        <span className="gig-unlock">{formatMoney(skill.nextPrice)}</span>
      </span>
      <span className="gig-hint">Next level: +{percent}% payout on</span>
      <span className="skill-effects">
        {skill.affects.map((gig) => (
          <span key={gig.gigId} className="gig-row skill-effect">
            <span>{gig.name}</span>
            <span>
              {formatPayout(gig.payout)} {"\u2192"}{" "}
              <span className="gig-payout">{formatPayout(gig.nextPayout)}</span>
            </span>
          </span>
        ))}
      </span>
    </button>
  );
}

/**
 * One rung of the equipment ladder: owned, the next one to buy, or locked
 * until the one before it is bought.
 */
function EquipmentCard({ item, onBuy }: { item: EquipmentView; onBuy: () => void }) {
  const state = item.owned ? "owned" : item.next ? "next" : "locked";
  return (
    <div className="agent equipment" data-state={state}>
      <span className="gig-row">
        <span className="agent-name">{item.name}</span>
        <span className="agent-count">{formatSpeed(item.speedMultiplier)} speed</span>
      </span>
      {item.owned ? (
        <span className="gig-hint">Owned</span>
      ) : (
        <button type="button" className="agent-buy" disabled={!item.canBuy} onClick={onBuy}>
          {item.next ? `Buy: ${formatMoney(item.price)}` : `Locked: buy the one above first`}
        </button>
      )}
    </div>
  );
}

function formatSpeed(multiplier: number): string {
  return `\u00d7${Math.round(multiplier * 100) / 100}`;
}

/** A lifestyle item: owned, the next one to buy, or waiting for the ones before it. */
function LifestyleCard({ item, onBuy }: { item: LifestyleView; onBuy: () => void }) {
  return (
    <button
      type="button"
      className="gig lifestyle"
      data-owned={item.owned}
      data-locked={!item.owned && !item.next}
      disabled={!item.canBuy}
      onClick={onBuy}
    >
      <span className="gig-row">
        <span className="gig-name">{item.name}</span>
        <span className={item.owned ? "lifestyle-owned" : "gig-unlock"}>
          {item.owned ? "Owned" : formatMoney(item.price)}
        </span>
      </span>
      {!item.owned && !item.next && <span className="gig-hint">Buy the one before first</span>}
    </button>
  );
}

/** Shown once, when the last lifestyle item is bought. Dismissing it keeps everything. */
function EndScreen({ stats, onDismiss }: { stats: GameStats; onDismiss: () => void }) {
  return (
    <div className="end-backdrop">
      <div className="end" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <h2 id="end-title" className="end-title">You rented a co-working desk</h2>
        <p className="end-text">
          The bedroom stage is complete. The next stage is coming soon.
        </p>
        <dl className="end-stats">
          <div>
            <dt>Time played</dt>
            <dd>{formatPlayTime(stats.playedSeconds)}</dd>
          </div>
          <div>
            <dt>Money earned</dt>
            <dd>{formatMoney(stats.moneyEarned)}</dd>
          </div>
          <div>
            <dt>Gigs completed</dt>
            <dd>{stats.gigsCompleted.toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt>Agents owned</dt>
            <dd>{stats.agentsOwned.toLocaleString("en-US")}</dd>
          </div>
        </dl>
        <button type="button" className="end-button" onClick={onDismiss} autoFocus>
          Keep playing
        </button>
      </div>
    </div>
  );
}

/** What the agents earned while the player was away. */
function WhileYouWereAway({ away, onDismiss }: { away: AwaySummary; onDismiss: () => void }) {
  return (
    <div className="away-backdrop" onClick={onDismiss}>
      <div
        className="away"
        role="dialog"
        aria-modal="true"
        aria-labelledby="away-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="away-title" className="away-title">While you were away</h2>
        <p className="away-time">You were gone {formatPlayTime(away.seconds)}.</p>
        <p className="away-earned">
          Your agents earned <span className="away-money">{formatMoney(away.moneyEarned)}</span>
        </p>
        {away.capped && <p className="away-note">Agents only work 2 hours without you.</p>}
        <button type="button" className="away-button" autoFocus onClick={onDismiss}>
          Back to work
        </button>
      </div>
    </div>
  );
}

/** Wipes the save, but only after the player confirms. */
function ResetSave({ onReset }: { onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <div className="reset">
        <button type="button" className="reset-button" onClick={() => setConfirming(true)}>
          Reset my save
        </button>
      </div>
    );
  }

  return (
    <div className="reset" role="alertdialog" aria-label="Confirm reset">
      <p className="reset-question">Wipe all progress and start a new game?</p>
      <div className="reset-actions">
        <button type="button" className="reset-button" onClick={() => setConfirming(false)}>
          Cancel
        </button>
        <button
          type="button"
          className="reset-button reset-confirm"
          onClick={() => {
            setConfirming(false);
            onReset();
          }}
        >
          Yes, start over
        </button>
      </div>
    </div>
  );
}
