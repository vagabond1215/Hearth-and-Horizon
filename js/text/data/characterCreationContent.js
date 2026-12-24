import { getJob } from './jobs.js';
import { getNation } from './nations.js';
import { getOriginExperienceContent } from './playerExperienceContent.js';
import { getPlace } from './places.js';
import { getRace } from './races.js';
import { getStartingDisciplineKit } from './startingDisciplineKits.js';

export const CHARACTER_CREATION_CONTENT_VERSION = 2;

const RACE_PRESENTATION = Object.freeze({
    human: presentation('Flexible and widespread, with a balanced starting profile and no strong attribute bias.', ['Adaptable', 'Balanced']),
    lethari: presentation('Long-lived woodland and highland communities shaped by craft, oaths, and disciplined training.', ['Resolute', 'Disciplined']),
    miri: presentation('Scholarly and inventive, with strong traditions of craft, study, and practical magic.', ['Scholarly', 'Arcane']),
    veyra: presentation('Agile travelers and hunters who favor scouting, precision, mobility, and exchange.', ['Agile', 'Perceptive']),
    korren: presentation('Resilient builders and miners with deep traditions of engineering, masonry, and hard labor.', ['Resilient', 'Practical']),
});

const NATION_PRESENTATION = Object.freeze({
    thornwall: presentation('A forest crown city of guilds, foresters, stone keeps, and roads leading into Elderwood.', ['Crown City', 'Elderwood']),
    brasshaven: presentation('A forge republic of markets, foundries, engineers, and caravan trade on the Redstone Reach.', ['Forge Republic', 'Redstone Reach']),
    mistmere: presentation('A canal city of colleges, gardens, ferries, herbalists, and practical magic beside Starfen.', ['Canal City', 'Starfen']),
});

const JOB_PRESENTATION = Object.freeze({
    vanguard: presentation('Durable frontline weapon training with broad martial fundamentals.', ['Frontline', 'Weaponry']),
    pugilist: presentation('Close-quarters training built on conditioning, hand-to-hand technique, and counters.', ['Brawler', 'Endurance']),
    lifewarden: presentation('Restorative training focused on healing, protection, and group endurance.', ['Healer', 'Support']),
    elementalist: presentation('Elemental spellcraft focused on prepared, direct magical offense.', ['Caster', 'Damage']),
    spellblade: presentation('Weapon and spell training blended for control, support, and flexible combat.', ['Hybrid', 'Control']),
    shadowhand: presentation('Mobile training in precision, evasion, scouting, and exploiting openings.', ['Agile', 'Utility']),
});

// Formative memories only. Neither eligibility nor starting grants depend on these.
export const BACKSTORIES = Object.freeze([
    ['unwritten', 'Unwritten Past', 'Leave your earlier life open.', ''],
    ['local', 'Local', 'You grew up here among these streets.', ''],
    ['wayfarer', 'Wayfarer', 'Your early years were spent on the road.', 'Years on the road taught you to look past the loudest offers and see where the drivers eat.'],
    ['exile', 'Exile', 'You were forced to leave a former home.', 'Since you were driven from home, even the sound of a door being bolted carries a little farther.'],
    ['merchant-family', 'Merchant Family', 'You grew up around trade and bargaining.', 'At home a bargain was never settled until the scales stood still. Here, too, the hands on the weights tell half the story.'],
    ['workshop-raised', 'Workshop-Raised', 'You grew up among tools and repairs.', 'You know the rhythm of a busy workshop. Somewhere under the street noise a hammer misses a beat, then finds it again.'],
    ['foresters-kin', "Forester's Kin", 'Your family made a living in the woods.', 'Your family taught you to read timber. In the grain of a worn post you can still trace the lean of the tree.'],
    ['temple-ward', 'Temple Ward', 'You were raised in the care of a temple.', 'Temple mornings began with the sweep of a broom. For a moment that familiar rasp carries above the crowd.'],
    ['scholars-apprentice', "Scholar's Apprentice", 'You once studied under a scholar.', 'Long hours copying texts taught you to look in the margins. A hand has squeezed a few more words beneath a public notice.'],
    ['militia-levy', 'Militia Levy', 'You once answered a call to local service.', 'On levy duty you learned how fast a crowd could close a narrow passage. You can pick out the gaps even now.'],
].map(([id, name, description, memory]) => Object.freeze({ id, name, description, memory })));

export function getBackstory(id) {
    return BACKSTORIES.find(story => story.id === id);
}

const ORIGIN_OPENINGS = Object.freeze({
    thornwall: {
        title: 'Under the Old Gate',
        local: 'You grew up counting the blows it takes to swing the old gate wide. Today you hear the last one before you see the arch.',
        scene: 'A timber wagon rattles under the smoke-blackened arch. Axes ring in the distance as a pair of foresters argue over the state of the road.',
        lead: 'A hawker offers an essential road bundle at a remarkable price. A voice behind him suggests asking about honest work first.',
    },
    brasshaven: {
        title: 'The Weight of a Bargain',
        local: 'You grew up with the foundry bells. You know just when to pause a conversation and let the next peal roll over the roofs.',
        scene: 'A freight caravan grinds to a halt. Under striped awnings, clerks weigh ore while porters call for room to unload.',
        lead: 'A labor broker promises easy quarry pay to anyone who buys his tools. Someone in the crowd suggests checking the terms first.',
    },
    mistmere: {
        title: 'Where the Locks Open',
        local: 'You grew up beside these canals. The change in pitch as water slips under a lock tells you when to expect the rush of boats.',
        scene: 'A ferry nudges the stone steps. The smell of frying grain cakes drifts over the water as students hurry across a narrow bridge.',
        lead: 'A runner offers directions for a fee. An ink-stained hand waves the runner away. "Ask questions before you buy answers."',
    },
});

const SEX_LABELS = Object.freeze({
    male: 'Male',
    female: 'Female',
});

export function getRaceCreationPresentation(raceId) {
    const race = getRace(raceId);
    return { id: race.id, name: race.name, ...(RACE_PRESENTATION[race.id] ?? presentation(race.description, [])) };
}

export function getNationCreationPresentation(nationId) {
    const nation = getNation(nationId);
    const place = getPlace(nation.startingPlaceId);
    return {
        id: nation.id,
        name: nation.name,
        openingTitle: ORIGIN_OPENINGS[nation.id]?.title,
        startingPlaceId: nation.startingPlaceId,
        startingPlaceName: place?.name ?? nation.startingPlaceId,
        starterRegion: place?.region ?? 'Unknown',
        startingMapIds: [...nation.startingMapIds],
        startingKeyItems: [...nation.startingKeyItems],
        ...(NATION_PRESENTATION[nation.id] ?? presentation(nation.description, [])),
    };
}

export function getJobCreationPresentation(jobId) {
    const job = getJob(jobId);
    const kit = getStartingDisciplineKit(job.id);
    return {
        id: job.id,
        name: job.name,
        abbreviation: job.abbreviation,
        role: job.role,
        primaryAttributes: [...(job.primaryAttributes ?? [])],
        derivedFocus: [...(job.derivedFocus ?? [])],
        skillFocus: [...(job.skillFocus ?? [])],
        startingGear: kit.items.map((item) => ({ id: item.id, name: item.name })),
        protection: kit.protection,
        playStyle: kit.playStyle,
        ...(JOB_PRESENTATION[job.id] ?? presentation(job.role, [])),
    };
}

export function describeCreatorSex(sex) {
    return SEX_LABELS[sex] ?? capitalize(sex);
}

export function composeStartingNarrative({ name = 'Traveler', nationId = 'thornwall', mainJobId = 'vanguard', backstoryId = 'unwritten' } = {}, state) {
    const nation = getNationCreationPresentation(nationId);
    const discipline = getJobCreationPresentation(mainJobId);
    const experience = getOriginExperienceContent(nationId);
    const opening = ORIGIN_OPENINGS[nation.id];
    const story = getBackstory(backstoryId);
    if (!story) throw new RangeError('Unknown backstory.');
    const hour = state && Math.floor(state.worldTime.totalSeconds / 3600) % 24;
    const time = !state ? 'A day in' : hour < 5 || hour >= 21 ? 'Night in' : hour < 8 ? 'Early morning in'
        : hour < 12 ? 'Morning in' : hour < 17 ? 'Afternoon in' : 'Evening in';
    const gear = state?.player.inventoryState.containers.inventory.items ?? [];
    const observations = {
        vanguard: 'where the crowd would break if trouble came',
        pugilist: 'how the porters shift their weight under a load',
        lifewarden: 'a porter quietly favoring one knee',
        elementalist: 'the currents of warm air lifting dust from the stones',
        spellblade: 'the space a drawn blade would need in the crush',
        shadowhand: 'the watchers standing just beyond the busiest stretch',
    };
    return [
        `${time} ${nation.startingPlaceName}. ${opening.scene}`,
        story.id === 'local' ? opening.local : story.memory,
        `${normalizeName(name) || 'Traveler'}, your ${discipline.name} training draws your eye to ${observations[discipline.id]}.`,
        gear.length ? `You carry: ${gear.map(item => item.name).join(', ')}.` : '',
        `${opening.lead} One name comes up for advice: ${experience.guideName}.`,
        `You could ask around, watch the street a little longer, or learn what lies beyond it in ${experience.regionalHorizon}. Even a short trip can turn up useful material to keep or trade.`,
    ].filter(Boolean);
}

function presentation(blurb, tags = []) {
    return Object.freeze({ blurb, tags: Object.freeze([...tags]) });
}

function normalizeName(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
}

function capitalize(value) {
    const text = String(value ?? '');
    return text ? `${text.slice(0, 1).toUpperCase()}${text.slice(1)}` : '';
}
