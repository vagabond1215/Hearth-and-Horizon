import { SETTLEMENT_GENERATION_PROFILES, BRASSHAVEN_GENERATION_INSTANCE, GENERATION_DOMAINS, deriveGenerationSeed, assessSettlementProfile, validateSettlementGenerationInput } from '../data/settlementGenerationProfiles.js';

export const GENERATOR_OPTIONS = Object.freeze(['world','region','city','village','wilderness','site']);
export const DEFAULT_GENERATOR_CONFIG = Object.freeze({ generator:'city', profileId:'capital-industrial', seed:'5905836' });
export function inspectGeneratorConfig(raw = DEFAULT_GENERATOR_CONFIG) {
    const config = { generator:String(raw.generator ?? ''), profileId:String(raw.profileId ?? ''), seed:String(raw.seed ?? '') };
    const errors=[];
    if (!GENERATOR_OPTIONS.includes(config.generator)) errors.push('Unknown generator.');
    const profile=SETTLEMENT_GENERATION_PROFILES.find(p=>p.id===config.profileId);
    if (!profile) errors.push('Unknown settlement profile.');
    if (!/^[0-9]{1,10}$/.test(config.seed) || Number(config.seed)>0xffffffff) errors.push('Seed must be an unsigned 32-bit integer (0–4294967295).');
    if (profile && config.generator==='city' && !['city','capital'].includes(profile.scale)) errors.push('City generator requires a city or capital profile.');
    if (profile && config.generator==='village' && !['homestead','hamlet','village'].includes(profile.scale)) errors.push('Village generator requires a rural profile.');
    const pinned=config.generator==='city' && config.profileId===BRASSHAVEN_GENERATION_INSTANCE.profileId && Number(config.seed)===BRASSHAVEN_GENERATION_INSTANCE.localSeed;
    const instance=pinned?BRASSHAVEN_GENERATION_INSTANCE:null;
    if (instance && profile) errors.push(...validateSettlementGenerationInput(profile,instance));
    const settlement=['city','village'].includes(config.generator);
    const request=errors.length?null:{contractVersion:1, generator:config.generator, seed:Number(config.seed), profileId:settlement?profile.id:null, profileRevision:settlement?profile.revision:null, instanceId:instance?.id??null, canonical:false, legalEdge:false};
    return {config,errors,request,adapterAvailable:false, suitability:instance?assessSettlementProfile(profile,instance.siteFacts):null, unresolved:instance?.unresolved??[], domainSeeds:request?Object.fromEntries(GENERATION_DOMAINS.map(d=>[d,deriveGenerationSeed(request.seed,request.instanceId??('sandbox-'+request.generator),d)])):{}};
}
// Future adapters consume validated requests and return candidate-only results.
// No adapter is registered in this unit; inspection is not generation.
