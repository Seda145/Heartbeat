class MathUtils {
    static clamp(inValue, inMin, inMax) {
        return (inValue < inMin ? inMin : inValue > inMax ? inMax : inValue);
    }

    static lerp(inStartVal, inEndVal, inAlpha) {
        return (1 - inAlpha) * inStartVal + inAlpha * inEndVal;
    }
}