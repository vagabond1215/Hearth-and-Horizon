import { formatCurrencyAmount } from '../data/currencyCatalog.js';
import { isCoinAmount, planCoinCredit } from './walletEngine.js';
import { consumePopulationUnits } from './ecologyEngine.js';
import { awardExperience } from './progressionEngine.js';
import { createDefeatedEnemyResourceOpportunity } from './resourceOpportunityEngine.js';

export function resolveBattleRewards(state, battle, options = {}) {
    if (!state?.player || !battle) return { ok: false, message: 'No battle rewards can be resolved.' };
    if (battle.phase !== 'victory') return { ok: false, message: 'Battle rewards require victory.' };
    if (battle.rewards?.resolved) return { ok: false, duplicate: true, message: 'Battle rewards already resolved.' };

    const defeatedEnemies = battle.combatants.filter((combatant) => combatant.type === 'enemy' && combatant.battle.defeated);
    const exp = defeatedEnemies.reduce((total, enemy) => total + (Number(enemy.expValue) || 0), 0);
    const coin = sumDefeatedEnemyCoin(battle.combatants);
    if (coin === null) return { ok: false, code: 'rewards.invalid-enemy-coin', message: 'Defeated enemy Coin values must have a valid safe-integer total.' };
    const nextCoin = planCoinCredit(state.player.wallet, coin);
    if (nextCoin === null) return { ok: false, code: 'rewards.wallet-limit', message: 'The reward cannot be credited to the current Coin balance.' };

    let populationConsumption = null;
    if (battle.source === 'population' && battle.sourcePopulationId && battle.sourcePopulationConsumed !== true) {
        const consumed = consumePopulationUnits(state, battle.sourcePopulationId, 1);
        if (!consumed.ok) {
            return {
                ok: false,
                code: 'rewards.population-consumption-failed',
                message: `Victory could not reconcile ecology population ${battle.sourcePopulationId}: ${consumed.display?.text ?? consumed.code}`,
            };
        }
        battle.sourcePopulationConsumed = true;
        populationConsumption = {
            populationId: battle.sourcePopulationId,
            speciesId: battle.sourceSpeciesId ?? consumed.data.population.speciesId,
            remaining: consumed.data.population.availableUnits,
            eventId: consumed.data.eventId,
        };
    }

    const resourceOpportunities = [];

    const progression = awardExperience(state.player, exp);
    state.player.wallet.coin = nextCoin;

    for (const enemy of defeatedEnemies) {
        const result = createDefeatedEnemyResourceOpportunity(state, enemy, {
            battleId: battle.id,
            placeId: options.placeId ?? state.currentPlaceId ?? enemy.identity?.zoneId ?? null,
            condition: options.bodyCondition ?? 1,
        });
        if (result?.ok) resourceOpportunities.push(result.data.opportunity);
    }

    battle.rewards = {
        resolved: true,
        exp,
        coin,
        progression,
        items: [],
        failedItems: [],
        resourceOpportunities,
        populationConsumption,
    };

    return {
        ok: true,
        exp,
        coin,
        progression,
        items: [],
        failedItems: [],
        resourceOpportunities,
        populationConsumption,
        message: describeRewardResult({ exp, coin, progression, resourceOpportunities, populationConsumption }),
    };
}

export function describeRewardResult(result) {
    const opportunities = result.resourceOpportunities ?? [];
    const lines = [
        'Battle rewards:',
        `- EXP: ${result.exp}`,
        `- Money: ${formatCurrencyAmount(result.coin)}`,
    ];
    if (result.progression?.levelUps?.length) {
        lines.push(`- Level up: ${result.progression.levelUps.join(', ')}`);
    }
    if (result.populationConsumption) {
        lines.push(`- Ecology: ${result.populationConsumption.populationId} reduced by 1; ${result.populationConsumption.remaining} currently available.`);
    }
    if (opportunities.length) {
        lines.push(`- Recoverable resources: ${opportunities.map((entry) => `${entry.id} ${entry.sourceName}`).join(', ')}`);
        lines.push('- Materials remain in the world until recovered through an appropriate action.');
    } else {
        lines.push('- Recoverable resources: none');
    }
    return lines.join('\n');
}

// Battle snapshots, never enemy level or current seed data, own carried cash.
export function sumDefeatedEnemyCoin(combatants) {
    let coin = 0;
    for (const enemy of combatants) {
        if (enemy?.type !== 'enemy' || enemy.battle?.defeated !== true) continue;
        if (!isCoinAmount(enemy.coinValue)) return null;
        coin += enemy.coinValue;
        if (!isCoinAmount(coin)) return null;
    }
    return coin;
}
