import { useState } from "react";
import type { ReactNode } from "react";
import { AGENT_ICON, EQUIPMENT_ICON, GIG_ICON, LIFESTYLE_ICON, LOCK_ICON, GOAL_ICON, PixelIcon } from "../art";
import type { PixelSprite } from "../art";
import type { Action, EquipmentView, GameView, GigView, LifestyleView, SkillView } from "../rules/rules";
import { itemIcon } from "../stages/registry";
import type { StageDefinition } from "../stages/types";
import { formatDuration, formatIncome, formatMoney, formatPayout } from "./formatMoney";
import { Button, ProgressBar, useJustBecameTrue } from "./kit";
import { SignatureControl } from "./SignatureControl";

type TabId = "gigs" | "automation" | "upgrades" | "lifestyle";

interface Tab {
  id: TabId;
  title: string;
  icon: PixelSprite;
  /** True when something in the tab can be bought now. */
  marker: boolean;
}

/**
 * The things to buy, sorted into four tabs titled with the stage's own
 * labels. A tab shows a marker when it holds something affordable.
 */
export function SidePanel({ view, stage, act }: { view: GameView; stage: StageDefinition; act: (action: Action) => void }) {
  const [tab, setTab] = useState<TabId>("gigs");
  const { labels } = view.stage;
  const tabs: Tab[] = [
    { id: "gigs", title: labels.gigs, icon: GIG_ICON, marker: view.gigs.some((gig) => gig.canUnlock) },
    { id: "automation", title: labels.automation, icon: AGENT_ICON, marker: view.gigs.some((gig) => gig.canBuyAgent) },
    {
      id: "upgrades",
      title: labels.upgrades,
      icon: EQUIPMENT_ICON,
      marker: view.skills.some((skill) => skill.canLevel) || view.equipment.some((item) => item.canBuy),
    },
    { id: "lifestyle", title: labels.lifestyle, icon: LIFESTYLE_ICON, marker: view.lifestyle.some((item) => item.canBuy) },
  ];

  return (
    <aside className="side" aria-label="Things to buy">
      <SignatureControl signature={view.signature} act={act} />
      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="side-panel"
            className="tab"
            onClick={() => setTab(t.id)}
          >
            <PixelIcon sprite={t.icon} scale={1} />
            <span className="tab-title">{t.title}</span>
            {t.marker && (
              <span className="tab-marker" aria-label="something affordable">
                !
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="side-body" id="side-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "gigs" && <GigsTab view={view} stage={stage} act={act} />}
        {tab === "automation" && <AutomationTab view={view} stage={stage} act={act} />}
        {tab === "upgrades" && <UpgradesTab view={view} stage={stage} act={act} />}
        {tab === "lifestyle" && <LifestyleTab view={view} stage={stage} act={act} />}
      </div>
    </aside>
  );
}

interface TabProps {
  view: GameView;
  stage: StageDefinition;
  act: (action: Action) => void;
}

function SectionHead({ title, figure }: { title: string; figure?: string }) {
  return (
    <h3 className="section-head">
      <span>{title}</span>
      {figure && <span className="section-figure">{figure}</span>}
    </h3>
  );
}

/** One row in the panel: an icon slot, the text, and an action on the right. */
function Item({
  icon,
  name,
  meta,
  state = "open",
  highlight,
  children,
  action,
  onPress,
  pressLabel,
}: {
  icon: PixelSprite;
  name: string;
  meta?: ReactNode;
  state?: "open" | "locked" | "owned" | "working" | "goal";
  highlight?: boolean;
  children?: ReactNode;
  action?: ReactNode;
  /** Makes the whole row a button (for gigs). */
  onPress?: () => void;
  pressLabel?: string;
}) {
  const body = (
    <>
      <span className="item-slot">
        <PixelIcon sprite={state === "locked" ? LOCK_ICON : icon} scale={2} />
      </span>
      <span className="item-text">
        <span className="item-name">{name}</span>
        {meta && <span className="item-meta">{meta}</span>}
        {children}
      </span>
      {action && <span className="item-action">{action}</span>}
    </>
  );
  const className = `frame item item-${state}${state === "goal" ? " frame-gold" : ""}`;
  if (onPress) {
    return (
      <button type="button" className={`${className} item-pressable`} data-highlight={highlight || undefined} onClick={onPress} aria-label={pressLabel}>
        {body}
      </button>
    );
  }
  return (
    <div className={className} data-highlight={highlight || undefined}>
      {body}
    </div>
  );
}

function GigsTab({ view, stage, act }: TabProps) {
  return (
    <>
      <SectionHead title={view.stage.labels.gigs} figure={view.currentGig ? "Working" : "Pick one to start"} />
      {view.gigs.map((gig) => (
        <GigItem key={gig.id} gig={gig} stage={stage} act={act} />
      ))}
    </>
  );
}

function GigItem({ gig, stage, act }: { gig: GigView; stage: StageDefinition; act: (action: Action) => void }) {
  const highlight = useJustBecameTrue(gig.canUnlock);
  if (!gig.unlocked) {
    return (
      <Item
        icon={itemIcon(stage, "gig", gig.id)}
        name={gig.name}
        state="locked"
        highlight={highlight}
        meta={
          <>
            Pays {formatPayout(gig.payout)} every {formatDuration(gig.durationSeconds)}
          </>
        }
        action={
          <Button variant="buy" size="sm" disabled={!gig.canUnlock} onClick={() => act({ type: "unlockGig", gigId: gig.id })}>
            Unlock {formatMoney(gig.unlockPrice)}
          </Button>
        }
      />
    );
  }
  return (
    <Item
      icon={itemIcon(stage, "gig", gig.id)}
      name={gig.name}
      state={gig.working ? "working" : "open"}
      onPress={() => act(gig.working ? { type: "tap" } : { type: "startGig", gigId: gig.id })}
      pressLabel={gig.working ? `Work faster on ${gig.name}` : `Start ${gig.name}`}
      meta={
        <>
          <span className="money-text">{formatPayout(gig.payout)}</span> · {formatDuration(gig.durationSeconds)}
          <span className="item-hint">{gig.working ? "Tap to hustle" : "Tap to start"}</span>
        </>
      }
    >
      <ProgressBar value={gig.progress} label={`${gig.name} progress`} />
    </Item>
  );
}

function AutomationTab({ view, stage, act }: TabProps) {
  const { labels } = view.stage;
  return (
    <>
      <SectionHead title={labels.automation} figure={`${formatIncome(view.agentIncomePerSecond)}`} />
      <p className="side-note">
        Each {labels.automationOne} repeats its {labels.gig} forever, even while you are away.
      </p>
      {view.gigs.map((gig) => (
        <AutomationItem key={gig.id} gig={gig} stage={stage} view={view} act={act} />
      ))}
    </>
  );
}

function AutomationItem({ gig, stage, view, act }: { gig: GigView; stage: StageDefinition; view: GameView; act: (action: Action) => void }) {
  const highlight = useJustBecameTrue(gig.canBuyAgent);
  const { labels } = view.stage;
  return (
    <Item
      icon={itemIcon(stage, "gig", gig.id)}
      name={gig.name}
      state={gig.unlocked ? "open" : "locked"}
      highlight={highlight}
      meta={
        gig.unlocked ? (
          <>
            <span className="count-badge">×{gig.agentCount}</span>
            {gig.agentCount > 0 && <span className="income-text">{formatIncome(gig.agentIncomePerSecond)}</span>}
          </>
        ) : (
          `Unlock the ${labels.gig} first`
        )
      }
      action={
        gig.unlocked && (
          <Button variant="buy" size="sm" disabled={!gig.canBuyAgent} onClick={() => act({ type: "buyAgent", gigId: gig.id })}>
            {labels.automationVerb} {formatMoney(gig.agentPrice)}
          </Button>
        )
      }
    >
      {gig.agentCount > 0 && <ProgressBar value={gig.agentProgress} size="sm" tone="blue" label={`${gig.name} ${labels.automation} progress`} />}
      {gig.unlocked && <MilestoneLine gig={gig} />}
    </Item>
  );
}

/** The next milestone of a gig's automation and the progress to it. */
function MilestoneLine({ gig }: { gig: GigView }) {
  const { milestone } = gig;
  if (milestone.next === null) {
    return <span className="item-meta">All milestones reached · ×{milestone.speedMultiplier} speed</span>;
  }
  return (
    <>
      <span className="item-meta">
        Next milestone: {gig.agentCount}/{milestone.next} → ×{milestone.nextSpeedMultiplier} speed
      </span>
      <ProgressBar value={milestone.progress} size="sm" tone="gold" label={`${gig.name} progress to the next milestone`} />
    </>
  );
}

function UpgradesTab({ view, stage, act }: TabProps) {
  const { labels } = view.stage;
  return (
    <>
      <SectionHead title={labels.skills} figure="Raise payouts" />
      {view.skills.map((skill) => (
        <SkillItem key={skill.id} skill={skill} stage={stage} act={act} />
      ))}
      <SectionHead title={labels.equipment} figure={`×${round(view.speedMultiplier)} speed`} />
      {view.equipment.map((item) => (
        <EquipmentItem key={item.id} item={item} stage={stage} act={act} />
      ))}
    </>
  );
}

function SkillItem({ skill, stage, act }: { skill: SkillView; stage: StageDefinition; act: (action: Action) => void }) {
  const highlight = useJustBecameTrue(skill.canLevel);
  const percent = Math.round(skill.payoutBoostPerLevel * 100);
  return (
    <Item
      icon={itemIcon(stage, "skill", skill.id)}
      name={skill.name}
      highlight={highlight}
      meta={
        <>
          <span className="level-badge">Lv {skill.level}</span> +{percent}% on{" "}
          {skill.affects.length === stage.balance.gigs.length ? (
            `every ${stage.balance.labels.gig}`
          ) : (
            <span className="skill-gigs" title={skill.affects.map((gig) => gig.name).join("\n")}>
              {skill.affects.map((gig) => (
                <PixelIcon key={gig.gigId} sprite={itemIcon(stage, "gig", gig.gigId)} scale={1} label={gig.name} />
              ))}
            </span>
          )}
        </>
      }
      action={
        <Button variant="buy" size="sm" disabled={!skill.canLevel} onClick={() => act({ type: "levelSkill", skillId: skill.id })}>
          {formatMoney(skill.nextPrice)}
        </Button>
      }
    />
  );
}

function EquipmentItem({ item, stage, act }: { item: EquipmentView; stage: StageDefinition; act: (action: Action) => void }) {
  const highlight = useJustBecameTrue(item.canBuy);
  const state = item.owned ? "owned" : item.next ? "open" : "locked";
  return (
    <Item
      icon={itemIcon(stage, "equipment", item.id)}
      name={item.name}
      state={state}
      highlight={highlight}
      meta={item.owned ? `Owned · ×${round(item.speedMultiplier)} speed` : item.next ? `×${round(item.speedMultiplier)} speed` : "Buy the one above first"}
      action={
        item.next && (
          <Button variant="buy" size="sm" disabled={!item.canBuy} onClick={() => act({ type: "buyEquipment", equipmentId: item.id })}>
            {formatMoney(item.price)}
          </Button>
        )
      }
    />
  );
}

function LifestyleTab({ view, stage, act }: TabProps) {
  return (
    <>
      <SectionHead title={view.stage.labels.lifestyle} figure={`${view.lifestyle.filter((item) => item.owned).length}/${view.lifestyle.length}`} />
      {view.lifestyle.map((item) => (
        <LifestyleItem key={item.id} item={item} stage={stage} view={view} act={act} />
      ))}
    </>
  );
}

function LifestyleItem({ item, stage, view, act }: { item: LifestyleView; stage: StageDefinition; view: GameView; act: (action: Action) => void }) {
  const highlight = useJustBecameTrue(item.canBuy);
  const state = item.owned ? "owned" : item.goal ? "goal" : item.next ? "open" : "locked";
  const goalNote = view.stage.last ? "The final goal. Completes the run." : "The stage goal: moves you to the next stage.";
  return (
    <Item
      icon={item.goal ? (stage.icons[item.id] ?? GOAL_ICON) : itemIcon(stage, "lifestyle", item.id)}
      name={item.name}
      state={state}
      highlight={highlight}
      meta={item.owned ? "Owned" : item.goal ? goalNote : item.next ? undefined : "Buy the one before first"}
      action={
        !item.owned && (
          <Button
            variant={item.goal ? "primary" : "buy"}
            size="sm"
            disabled={!item.canBuy}
            onClick={() => act({ type: "buyLifestyle", itemId: item.id })}
          >
            {formatMoney(item.price)}
          </Button>
        )
      }
    />
  );
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
