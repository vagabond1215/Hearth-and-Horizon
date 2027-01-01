// Development-only generation inputs; not runtime geography or population authority.
export const SETTLEMENT_GENERATION_CONTRACT_VERSION = 1;
export const SETTLEMENT_SCALES = Object.freeze(['homestead','hamlet','village','town','city','capital']);
export const GENERATION_DOMAINS = Object.freeze(['terrain','roads','buildings','naming','ecology','economy','npcs']);
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
export const SETTLEMENT_GENERATION_PROFILES = freeze([
    { id:'capital-industrial', revision:1, scale:'capital', required:['land','freshwater-access'], preferred:['freight-access','metalworking-inputs'], incompatible:[], specialties:['metalworking','commerce'], populationRange:null, densityPeoplePerKm2Range:null, householdSizeRange:null, morphology:null },
    { id:'village-agricultural', revision:1, scale:'village', required:['land','freshwater-access','arable-land'], preferred:['market-access'], incompatible:[], specialties:['agriculture'], populationRange:null, densityPeoplePerKm2Range:null, householdSizeRange:null, morphology:null }
]);
export const BRASSHAVEN_GENERATION_INSTANCE = freeze({
    id:'brasshaven', revision:1, canonical:false, legalEdge:false, status:'candidate-input',
    profileId:'capital-industrial', profileRevision:1, placement:'authored-pinned',
    regionName:'Redstone Reach', polityId:'brasshaven', culture:'mixed-capital',
    worldSeed:null, localSeed:5905836, seedContractRevision:1,
    alignment:'broad-bench', sourceManifest:'docs/map-pilots/brasshaven-generation-source-manifest.json',
    placeIds:['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay','brasshaven-foundry-hall'],
    routeIds:['route-brasshaven-south-redstone-road','route-crown-forge-caravan-road','route-forge-mere-caravan-road'],
    facilityIds:['facility-market-ring-fine-metal','facility-foundry-hall-metallurgy'],
    population:null, householdSize:null, densityPeoplePerKm2:null, ancestryShares:null,
    developedAreaKm2:null, regionalCarryingCapacity:null, workforce:null, freshwaterCapacity:null,
    resourceCapacity:null, tradeVolume:null, biome:null, morphology:null,
    siteFacts:{land:true,'freshwater-access':null,'freight-access':true,'metalworking-inputs':true},
    unresolved:['freshwater capacity and access','population and housing capacity','regional ecological and economic budgets','waterfront type and north approach orientation','physical access and entrance adoption']
});
// Stable independent uint32 streams; legacy local seed remains unchanged for existing pilot.
export function deriveGenerationSeed(parentSeed, stableId, domain) {
    if (!Number.isInteger(parentSeed) || parentSeed < 0 || parentSeed > 0xffffffff || typeof stableId !== 'string' || !stableId.trim() || !GENERATION_DOMAINS.includes(domain)) throw new TypeError('Invalid generation seed inputs');
    let hash = 2166136261;
    const key = JSON.stringify([1,parentSeed,stableId,domain]);
    for (let i=0;i<key.length;i++) hash = Math.imul(hash ^ key.charCodeAt(i),16777619);
    return hash >>> 0;
}
export function assessSettlementProfile(profile, facts) {
    const missing = profile.required.filter(key => facts[key] !== true);
    const incompatible = profile.incompatible.filter(key => facts[key] !== false);
    return { eligible:missing.length===0 && incompatible.length===0, missing, incompatible, preferredMatches:profile.preferred.filter(key => facts[key]===true).length };
}
export function validateSettlementGenerationInput(profile, instance) {
    const issues=[];
    if (!SETTLEMENT_SCALES.includes(profile.scale)) issues.push('invalid scale');
    if (instance.profileId!==profile.id || instance.profileRevision!==profile.revision) issues.push('profile revision mismatch');
    if (instance.canonical!==false || instance.legalEdge!==false) issues.push('candidate authority violation');
    for (const key of ['population','householdSize','densityPeoplePerKm2','developedAreaKm2','regionalCarryingCapacity','workforce','freshwaterCapacity','resourceCapacity','tradeVolume']) {
        const value=instance[key];
        if (value!==null && (!Number.isFinite(value) || value<0)) issues.push('invalid '+key);
    }
    for (const key of ['population','workforce']) if (instance[key]!==null && !Number.isInteger(instance[key])) issues.push('noninteger '+key);
    if (instance.householdSize===0 || instance.densityPeoplePerKm2===0) issues.push('zero household size or density');
    if (instance.population!==null && instance.workforce!==null && instance.workforce>instance.population) issues.push('workforce exceeds population');
    if (instance.ancestryShares!==null) {
        const shares=Object.values(instance.ancestryShares);
        if (!shares.length || shares.some(x=>!Number.isFinite(x)||x<0||x>1) || Math.abs(shares.reduce((a,b)=>a+b,0)-1)>1e-6) issues.push('invalid ancestry shares');
    }
    for (const key of ['populationRange','densityPeoplePerKm2Range','householdSizeRange']) {
        const range=profile[key];
        if (range!==null && (!Array.isArray(range)||range.length!==2||range.some(x=>!Number.isFinite(x)||x<=0)||range[0]>range[1])) issues.push('invalid '+key);
    }
    return issues;
}
