// Explicit authored parameters only. Missing parameters do not enable timed study.
export function validateRecipeStudyParameters(parameters) {
    const issues = [];
    if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)) {
        return ['Recipe study parameters must be an object.'];
    }
    for (const key of ['complexity', 'minimumStudyMinutes', 'checkpointMinutes']) {
        if (!Number.isSafeInteger(parameters[key]) || parameters[key] <= 0) {
            issues.push(`Recipe study ${key} must be a positive safe integer.`);
        }
    }
    return issues;
}

export function createRecipeStudyParameters(parameters) {
    const issues = validateRecipeStudyParameters(parameters);
    if (issues.length) throw new TypeError(issues.join(' '));
    return Object.freeze({
        complexity: parameters.complexity,
        minimumStudyMinutes: parameters.minimumStudyMinutes,
        checkpointMinutes: parameters.checkpointMinutes,
    });
}
