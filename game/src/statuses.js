export function computeAttackDamage(attacker, target, base) {
  let amount = base + (attacker.statuses.edge || 0)
  if (attacker.statuses.brittle) amount = Math.floor(amount * .75)
  return target.statuses.soaked ? Math.floor(amount * 1.5) : amount
}

export function takeHit(victim, incoming) {
  const stopped = Math.min(incoming,victim.block)
  victim.block -= stopped
  const wound = Math.min(victim.hp,incoming - stopped)
  victim.hp -= wound
  return wound
}

export function applyStatus(who, status, n) {
  who.statuses[status] = (who.statuses[status] || 0) + n
}

export function tickStatuses(who) {
  for (const effect of ['brittle','soaked']) {
    if (who.statuses[effect] && --who.statuses[effect] === 0) delete who.statuses[effect]
  }
}
