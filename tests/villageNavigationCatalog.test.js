import test from 'node:test';
import assert from 'node:assert/strict';
import { getPlace, getConnectionsFrom } from '../js/text/data/places.js';
import { getPoisForPlace } from '../js/text/data/pointsOfInterest.js';
import { findRouteLeg, getServiceJourney, getNextServiceDeparture } from '../js/text/data/routeCatalog.js';
import { getNpcScheduleByPoiId } from '../js/text/data/npcSchedules.js';
import { isSettlementLocality } from '../js/text/systems/localityClassificationEngine.js';

function registerCatalogTests(test, assert, api) {
    const villages = [
        { id: 'merewatch-landing', start: { x: 3, y: 3 }, other: 'great-mere-westshore', stop: { x: 1, y: 3 }, otherStop: { x: 0, y: 4 }, duration: 1200, route: 'route-starfen-great-mere-shore',
            pois: [['poi-great-mere-fishery-exchange','vendor',3,2],['poi-great-mere-lakesmens-hall','guild',2,2],['poi-great-mere-ferry-landing','travel',3,3],['poi-great-mere-smokehouse-loft','landmark',2,2]] },
        { id: 'tideglass-landing', start: { x: 2, y: 3 }, other: 'starfen-brackish-coast', stop: { x: 5, y: 3 }, otherStop: { x: 0, y: 4 }, duration: 2400, route: 'route-tideglass-brackish-coast-track',
            pois: [['poi-tideglass-exchange','vendor',3,2],['poi-tideglass-pilot-house','travel',3,3],['poi-tideglass-smokehouse','landmark',2,2],['poi-tideglass-tideworks','landmark',1,2]] },
    ];
    test('village adoption: safe village classification and canonical contextual points', () => {
        for (const v of villages) {
            const place = api.getPlace(v.id);
            assert.equal(place.type, 'village');
            assert.equal(place.dangerLevel, 0);
            assert.equal(api.isSettlementLocality(place), true);
            assert.equal(place.coordinateSystem.width, 6);
            assert.equal(place.coordinateSystem.height, 6);
            assert.deepEqual(place.coordinateSystem.start, v.start);
            assert.deepEqual(api.getPoisForPlace(v.id).map(p => [p.id,p.type,p.coordinate.x,p.coordinate.y]).sort(), [...v.pois, [v.id === 'merewatch-landing' ? 'poi-stop-merewatch-shore-track' : 'poi-stop-tideglass-coast-track', 'landmark', v.stop.x, v.stop.y]].sort());
            assert.deepEqual(api.getConnectionsFrom(v.id), []);
        }
    });
    test('village baseline: canonical bidirectional land stops and durations', () => {
        for (const v of villages) for (const reverse of [false,true]) {
            const leg = api.findRouteLeg(reverse ? v.other : v.id, reverse ? v.id : v.other, { mode: 'walk' });
            assert.equal(leg.route.id, v.route);
            assert.equal(leg.durationSeconds, v.duration);
            assert.deepEqual(leg.fromStop.coordinate, reverse ? v.otherStop : v.stop);
            assert.deepEqual(leg.toStop.coordinate, reverse ? v.stop : v.otherStop);
            assert.equal(leg.route.allowedModes.includes('mount'), true);
        }
    });
    test('village baseline: both ferries preserve modes, fare, cargo, schedule and stops', () => {
        for (const c of [
            ['service-great-mere-ferry','mistmere-reedport','merewatch-landing',2400,14,14,7200,3600,{x:4,y:2},{x:4,y:3}],
            ['service-great-mere-ferry','merewatch-landing','reedcrown-isle',1800,14,14,7200,3600,{x:4,y:3},{x:3,y:5}],
            ['service-mere-delta-packet','merewatch-landing','starfen-lower-delta',3600,17,16,10800,5400,{x:4,y:3},{x:4,y:7}],
            ['service-mere-delta-packet','starfen-lower-delta','tideglass-landing',2400,17,16,10800,5400,{x:4,y:7},{x:1,y:3}],
            ['service-mere-delta-packet','merewatch-landing','tideglass-landing',6000,24,16,10800,5400,{x:4,y:3},{x:1,y:3}],
        ]) {
            const [serviceId,from,to,duration,fare,cargo,cadence,offset,a,b] = c;
            for (const reverse of [false,true]) {
                const f = reverse ? to : from, t = reverse ? from : to;
                const j = api.getServiceJourney(serviceId,f,t);
                assert.equal(j.service.mode,'ferry');
                assert.equal(j.durationSeconds,duration);
                assert.equal(j.service.fare.baseAmount + j.service.fare.perSegmentAmount*j.segmentCount,fare);
                assert.equal(j.service.cargoAllowanceUnits,cargo);
                assert.equal(j.service.cadenceSeconds,cadence);
                assert.equal(j.service.boardingLeadSeconds,180);
                assert.deepEqual(j.fromStop.coordinate,reverse ? b : a);
                assert.deepEqual(j.toStop.coordinate,reverse ? a : b);
                assert.equal(api.getNextServiceDeparture(serviceId,offset+1),offset+cadence);
                assert.equal(api.findRouteLeg(f,t,{mode:'walk'}),null);
            }
        }
    });
    test('village baseline: explicit schedule windows for exchange, guild and pilot contacts', () => {
        for (const [id,start,end] of [
            ['poi-great-mere-fishery-exchange',5,15],
            ['poi-great-mere-lakesmens-hall',7,19],
            ['poi-tideglass-exchange',6,16],
            ['poi-tideglass-pilot-house',5,18],
        ]) {
            const s = api.getNpcScheduleByPoiId(id);
            assert.deepEqual(s.windows.map(w => [w.startSecond,w.endSecond]),[[start*3600,end*3600]]);
        }
    });
}

registerCatalogTests(test, assert, { getPlace, getConnectionsFrom, getPoisForPlace, findRouteLeg, getServiceJourney, getNextServiceDeparture, getNpcScheduleByPoiId, isSettlementLocality });

test('V1c.1: village classifier is reviewed-ID scoped and preserves safety exclusions', () => {
    assert.equal(isSettlementLocality({ id: 'unreviewed-village', type: 'village', dangerLevel: 0 }), false);
    for (const id of ['merewatch-landing', 'tideglass-landing']) {
        const place = getPlace(id);
        assert.equal(isSettlementLocality({ ...place, dangerLevel: 1 }), false);
        assert.equal(isSettlementLocality({ ...place, flags: { externalPlaceholder: true } }), false);
    }
});
