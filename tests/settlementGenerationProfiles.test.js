import test from 'node:test';
import assert from 'node:assert/strict';
import { SETTLEMENT_GENERATION_PROFILES as profiles, BRASSHAVEN_GENERATION_INSTANCE as brasshaven, GENERATION_DOMAINS, deriveGenerationSeed, assessSettlementProfile, validateSettlementGenerationInput } from '../js/text/data/settlementGenerationProfiles.js';
test('Brasshaven is a pinned candidate with explicit unknowns and no new authority',()=>{
 const profile=profiles.find(p=>p.id===brasshaven.profileId);
 assert.deepEqual(validateSettlementGenerationInput(profile,brasshaven),[]);
 assert.equal(brasshaven.population,null);
 assert.equal(brasshaven.worldSeed,null);
 assert.equal(brasshaven.localSeed,5905836);
 assert.equal(assessSettlementProfile(profile,brasshaven.siteFacts).eligible,false);
 assert.deepEqual(assessSettlementProfile(profile,brasshaven.siteFacts).missing,['freshwater-access']);
 assert.ok(Object.isFrozen(brasshaven.placeIds));
});
test('seed domains are repeatable and independent of call order',()=>{
 const seeds=GENERATION_DOMAINS.map(d=>deriveGenerationSeed(brasshaven.localSeed,brasshaven.id,d));
 assert.equal(new Set(seeds).size,seeds.length);
 assert.deepEqual([...GENERATION_DOMAINS].reverse().map(d=>deriveGenerationSeed(brasshaven.localSeed,brasshaven.id,d)),[...seeds].reverse());
 assert.throws(()=>deriveGenerationSeed(-1,'brasshaven','roads'));
});
test('invalid candidate authority, population and ancestry shares are rejected',()=>{
 const issues=validateSettlementGenerationInput(profiles[0],{...brasshaven,canonical:true,population:12,workforce:13,ancestryShares:{Human:.4}});
 assert.ok(issues.includes('candidate authority violation'));
 assert.ok(issues.includes('workforce exceeds population'));
 assert.ok(issues.includes('invalid ancestry shares'));
});
