import {runSandboxCandidate} from './developerSandboxRun.js';

// A single independent request per worker. The DOM owner handles cancellation.
self.onmessage=({data})=>{
 const {generator,profileId,seed,sandboxConfig}=data;
 self.postMessage(runSandboxCandidate({generator,profileId,seed},sandboxConfig));
};
