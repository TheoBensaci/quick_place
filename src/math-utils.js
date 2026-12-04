export class MathUtils {
    static deg_to_rad(deg) {
        return deg*(Math.PI/180);
    }

    static lerp(a, b, t) {
        return (1 - t)*a + b*t;
    }

    static lerp_inverse(a,b,value){
        return (value-a)/(b-a);
    }

    static log_lerp(a, b, t){
        return a*Math.pow(b/a, t);
    }

    static bezier(x1, y1, x2, y2, t) {
        return {
            x: lerp(lerp(0, x1, t), lerp(x2, 1, t), t),
            y: lerp(lerp(0, y1, t), lerp(y2, 1, t), t),
        };
    }

    /**
     * Approche a value by the step
     * (from : monocle-engine)
     * @param {number} value actual value
     * @param {number} target target value
     * @param {number} step step
     * @returns {number}
     */
    static approche(value, target, step) {
        return value > target ? Math.max(value - step, target) : Math.min(value + step, target);
    }

    /**
     * Approche function but with a step function insted of a linear step
     * @param {number} value actual value
     * @param {number} target target value
     * @param {function} stepFunction step function, need to return a {number}
     * @returns {number}
     */
    static approche_none_linear(value, target, stepFunction) {
        const disatnce = target - value;
        const step = stepFunction(disatnce);
        return value > target ? Math.max(value - step, target) : Math.min(value + step, target);
    }

    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    static is_power_of_2(value){
        return (value & (value - 1)) === 0;
    }

    static matrice_3x3_mutl(m1,m2){
        return [
            MathUtils.#mult_cr_3x3(m1,m2,0,0),MathUtils.#mult_cr_3x3(m1,m2,0,1),MathUtils.#mult_cr_3x3(m1,m2,0,2),
            MathUtils.#mult_cr_3x3(m1,m2,1,0),MathUtils.#mult_cr_3x3(m1,m2,1,1),MathUtils.#mult_cr_3x3(m1,m2,1,2),
            MathUtils.#mult_cr_3x3(m1,m2,2,0),MathUtils.#mult_cr_3x3(m1,m2,2,1),MathUtils.#mult_cr_3x3(m1,m2,2,2)
        ]
    }

    static #mult_cr_3x3(m1,m2,c,r){
        return m1[c*3] * m2[r] + m1[c*3+1] * m2[r+3] + m1[c*3+2] * m2[r+6];
    }

    static rng(min=0,max=1){
        return min+(Math.random() * max);
    }

    static rng_int(min=0,max=1){
        return Math.floor(MathUtils.rng(min,max));
    }
}