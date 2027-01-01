// Candidate-only spatial input envelope. Unknown context is explicit, never synthesized.
export function validateSpatialContext(context,terrain,seed){
 const c=context,nonempty=v=>typeof v==='string'&&v.trim().length>0,revision=v=>Number.isInteger(v)&&v>0;
 if(!c||c.revision!==1||c.canonical!==false||c.legalEdge!==false||!Number.isInteger(seed)||seed<0||seed>0xffffffff||c.localSeed!==seed)throw Error('Invalid spatial context');
 if(!Array.isArray(c.profiles)||!c.profiles.length||c.profiles.some(p=>!nonempty(p.id)||!revision(p.revision))||new Set(c.profiles.map(p=>p.id)).size!==c.profiles.length)throw Error('Invalid spatial profile references');
 const f=c.frame;
 if(!f||!nonempty(f.id)||f.width!==terrain.width||f.height!==terrain.height||f.cellMeters!==terrain.cellMeters||!Array.isArray(f.originMeters)||f.originMeters.length!==2||!f.originMeters.every(Number.isFinite)||f.axis!=='x-east-y-south'||f.sampleConvention!=='cell-center')throw Error('Invalid spatial metric frame');
 const source=c.terrainSource;
 if(!source||!['regional-inherited','independent-seeded','pinned-reference'].includes(source.mode)||!nonempty(source.id)||!revision(source.revision)||!nonempty(source.provenance))throw Error('Invalid terrain provenance');
 if(source.mode==='regional-inherited'&&(!c.region||!nonempty(c.region.id)))throw Error('Missing regional context');
 for(const key of ['population','densityPeoplePerKm2'])if(c[key]!==null&&(!Number.isFinite(c[key])||c[key]<0))throw Error('Invalid spatial demographic '+key);
 if(c.population!==null&&!Number.isInteger(c.population))throw Error('Invalid population');
 for(const key of ['region','industry','landUse','authoredConstraints'])if(!Object.hasOwn(c,key)||c[key]!==null&&(typeof c[key]!=='object'||Array.isArray(c[key])))throw Error('Invalid spatial context '+key);
 return c;
}
